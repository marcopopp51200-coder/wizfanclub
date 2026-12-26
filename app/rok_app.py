# -*- coding: utf-8 -*-
"""
Wiz fan Club App (Testversion 0.19)
----------------------------------
* Verbinden: Code von der Website (uploader.html) eingeben -> App ist mit deinem Account gekoppelt.
* Accounts: erkennt die Governor-IDs aus dem Mailcache und bindet sie an deinen Website-Account.
* Overlay: kleines, verschiebbares Fenster ueber dem Spiel mit frei waehlbaren Werten (KP, Trades, Tote ...).
* Hochladen (optional, fuer Freunde): Kampfberichte der gebundenen IDs ueber die Website-API – ohne Service-Key.

Liest nur Dateien im Ordner <Spiel>\\save\\mailcache. Veraendert nichts am Spiel, liest keinen Netzwerkverkehr.
Braucht nur Python 3 (tkinter ist dabei). Start ohne Konsolenfenster: pythonw rok_app.py
"""
import glob, json, os, re, struct, sys, threading, time, traceback, zlib
import bisect, gc
import copy, shutil
import urllib.request, urllib.error, urllib.parse
from datetime import datetime, date, timedelta
import tkinter as tk
from tkinter import messagebox, filedialog
import tkinter.font as tkfont

APP_VERSION = "1.9.3"
FROZEN = getattr(sys, "frozen", False)          # als .exe gebaut (PyInstaller)
HERE = os.path.dirname(os.path.abspath(sys.executable if FROZEN else __file__))
DATA = os.path.join(os.environ.get("APPDATA", HERE), "WizFanClub") if FROZEN else HERE   # Einstellungen/Cache der .exe
os.makedirs(DATA, exist_ok=True)
CFG_FILE = os.path.join(DATA, "app_config.json")
CACHE_FILE = os.path.join(DATA, "app_cache.json")
LOG_FILE = os.path.join(DATA, "app_log.txt")
RES = getattr(sys, "_MEIPASS", HERE)            # mitgelieferte Dateien (Icon)
MARKER_TTL = 3600       # Ball-Marker loeschen sich nach 1 Stunde selbst
MARKER_TTL_OTHER = 1800 # alle anderen Marker nach 30 Minuten
CACHE_VER = 9          # 2: + Marker-Mails (einmal alles neu einlesen)

try:                                    # vorhandener Uploader (v16) im selben Ordner -> fuer Hochladen
    sys.path.insert(0, HERE)
    import rok_kampf_upload as UP
except Exception:
    UP = None


def log(msg):
    try:
        with open(LOG_FILE, "a", encoding="utf-8") as f:
            f.write(time.strftime("%Y-%m-%d %H:%M:%S ") + msg + "\n")
        if os.path.getsize(LOG_FILE) > 1_000_000:
            with open(LOG_FILE, "r", encoding="utf-8") as f:
                rest = f.readlines()[-1000:]
            with open(LOG_FILE, "w", encoding="utf-8") as f:
                f.writelines(rest)
    except OSError:
        pass


# ---------------------------------------------------------------- Texte DE / EN
TXT = {
    "de": {
        "tab_al": "Alarme", "sub_al": "Marker, abgelaufene Buffs und Gebäude – mit Ton und im Overlay.", "al_tab_list": "📍 Marker", "al_tab_set": "⚙ Einstellungen & Test",
    "mk_ttl": "Ball-Marker löschen sich nach 1 Stunde, alle anderen nach 30 Minuten automatisch.", "al_rules": "Marker-Arten", "al_rules_info": "Trag ein, welche Wörter eure Leader in Markern benutzen. Die erste Art ist „Ball“ (rot, blinkt). Jede Art hat ihren eigenen Ton.",
    "al_words": "Wörter:", "al_other": "Andere Marker:", "al_buffs": "Buff abgelaufen", "al_buffs_info": "Kommt die Spiel-Mail „Buff Ended“, blinkt das Overlay rot und der Ton spielt.",
    "bf_army": "Army Expansion", "bf_attack": "Angriffs-Buff", "bf_def": "Verteidigungs-Buff", "bf_shield": "Friedensschild", "bf_ended": "{b} abgelaufen!",
    "al_bld": "Gebäude & Flaggen", "al_bld_on": "Meldung bei erobert / verloren", "al_bld_filter": "Nur diese (leer = alle, z. B. 7 Pass, Altar):",
    "bld_won": "{n} erobert!", "bld_lost": "{n} gefallen!", "al_test": "Lautstärke, Anzeigedauer & Test", "al_volume": "Lautstärke", "al_show": "Im Overlay für",
    "t_ball": "Test Ball", "t_marker": "Test Marker", "t_buff": "Test Buff", "t_bld": "Test Gebäude", "mk_export_info": "falls Marker nicht erkannt werden – Datei an Claude schicken",
    "snd_alarm": "Alarm", "snd_sirene": "Sirene", "snd_doppel": "Doppel", "snd_glocke": "Glocke", "snd_ding": "Ding", "snd_tief": "Tief", "snd_aus": "Aus",
    "al_close": "Alarme schließen", "ov_mk_mode": "Marker im Overlay", "mm_off": "Aus", "mm_ball": "Nur Ball", "mm_all": "Alle",
    "since_acc": "Stats ab", "since_now": "Ab jetzt", "since_enter": "Zeitpunkt eingeben …", "since_ask": "Ab wann zählen? (TT.MM.JJJJ HH:MM)", "since_none": "alles", "since_hint": "z. B. ab wann du pilotierst",
    "al_tab_lead": "✍ Leadership", "lead_title": "Schnell-Texte für Marker", "lead_info": "Trag ein, was du als Leader oft in Marker schreibst. Ein Klick auf „Kopieren“, im Spiel einfügen (Strg+V) – fertig. Enter im Feld kopiert auch.",
    "lead_add": "Text hinzufügen", "al_names": "Dein Name im Marker", "al_names_info": "Steht einer dieser Namen in einem Marker (z. B. „Mirox Rally“), blinkt es orange in Overlay und App und der Ton spielt. Fantasie-Schrift wie „Mıʀøx“ wird erkannt – trag deinen Namen trotzdem zusätzlich in normaler Schrift ein (mit Komma).",
    "al_names_auto": "Wird gesucht: {n}", "mention_title": "Du wurdest im Marker genannt!", "t_name": "Test Name", "bld_all": "Alle",
    "opt_icons": "Symbole im Overlay", "opt_coords": "Koordinaten bei Markern", "opt_march_icons": "Bilder in der Marsch-Leiste", "opt_spacing": "Abstand Overlay",
    "al_tab_runes": "🔷 Runen", "rn_active": "Runen aktiv", "rn_newest": "Neueste", "rn_overlay": "Runen im Overlay (blau)", "rn_n": "Anzahl im Overlay",
    "rn_rune": "Rune", "rn_empty": "Noch keine Runen-Marker. Sobald ein Marker mit „Rune“ (oder deinen Wörtern unter Einstellungen → Runen) kommt, steht er hier als Kachel.",
    "pos_title": "Position", "pos_info": "Fenster wählen und per Knopf setzen – klappt auch, wenn „Durchklick“ an ist und du nicht ziehen kannst. Die Position bleibt gespeichert.",
    "pos_ov": "Overlay", "pos_march": "Marsch-Leiste", "pos_feed": "Kampf-Feed", "pos_quick": "Schnell-Platz", "pos_fine": "Feinjustieren",
    "pos_step": "Schritt", "pos_exact": "Genau eingeben", "pos_set": "Setzen",
    "march_reset": "Marsch-Werte", "mr_last": "Last Report", "mr_sum": "Total",
    "last_info": "Aktuellster Bericht: Die Leiste zeigt den neuesten Bericht des Marsches so wie im Spiel unter „Data Summary“ – alle Teil-Kämpfe (Battle Streak) zusammengerechnet. Läuft der Kampf weiter, wächst die Zahl mit. Kommt ein komplett neuer Bericht, fängt der Marsch wieder bei 0 an. Barbaren/Späher ändern nichts, solange „nur PvP“ an ist.",
    "fight_gap": "Neues Gefecht nach", "fight_info": "Gefecht: Alle Berichte eines Marsches, die dichter als die eingestellte Pause beieinander liegen, werden zusammengerechnet. Erst nach der Pause startet der Marsch wieder bei 0. Pop-up kommt nur einmal pro Gefecht.",
    "ovt_view": "Anzeige", "ovt_mods": "Module & Märsche", "ovt_pos": "Position", "ovt_vals": "Werte",
    "slot_info": "Leg fest, welcher Marsch auf welchem Platz der Leiste steht (Platz 1 = unten, wie im Spiel). „Automatisch“ nimmt die zuletzt benutzten. Rechtsklick auf die Leiste im Spiel geht auch.",
    "march_auto_s": "Automatisch", "slot_choose": "Marsch wählen ▾", "slot_all_auto": "Alle automatisch", "slot_fix_now": "Aktuelle festhalten", "slot_fixed": "Märsche festgehalten",
    "md_title": "Details zu diesem Marsch", "md_fight": "Aktueller Bericht", "md_today": "Heute", "md_all": "Alle Berichte", "md_reports": "Berichte",
    "md_info": "Jede Zeile = ein Kampfbericht dieses Marsches (neueste oben). Gleiche Nummer = ein Bericht im Spiel (Battle Streak: Hauptbericht + Teil-Berichte werden zusammengerechnet). Hell hinterlegt = der aktuellste Bericht, den die Marsch-Leiste zeigt.",
    "md_time": "Zeit", "md_kp_all": "KP inkl. NPC", "md_n": "Kämpfe", "md_enemy": "Gegner", "md_copy": "Liste kopieren (für Claude)",
    "feed_marches": "Märsche", "ms_scout": "Du wurdest gespäht!", "ms_rank": "Lost Kingdom: Rang {t}", "ms_hosp": "Lazarett {p} % voll",
    "ms_banner85": "Achtung: Lazarett {p} % voll – heilen!", "ms_dead": "Truppen im Lazarett gestorben!", "ms_died": "gestorben",
    "ms_banner_dead": "Lazarett voll – {n} Truppen gestorben!", "t_army": "Army-Buff", "t_scout": "Gespäht", "t_battle": "Kampf-Pop-up",
    "t_rank": "Lost Kingdom S+", "t_hosp70": "Lazarett 70 %", "t_hosp85": "Lazarett 85 %", "t_hospdead": "Truppen gestorben", "t_all": "Alles nacheinander testen",
    "al_msgs": "Nachrichten", "al_msgs_info": "Gespäht = rot blinkend wie ein Buff · Lost Kingdom A+/S/S+ = Pop-up wie nach einem Kampf · Lazarett 70 % = rot blinkend · 85 % = zusätzlich Warnung oben am Bildschirm · Truppen gestorben = alles + lila Rahmen um den Bildschirm.",
    "msg_scout": "Gespäht worden", "msg_rank": "Lost Kingdom Rang", "msg_hosp70": "Lazarett 70 %", "msg_hosp85": "Lazarett 85 %", "msg_hospdead": "Truppen gestorben",
    "ms_hosp_s": "Lazarett", "chain_avg": "Ø Kette", "chain": "Kette", "today_s": "heute", "goal_acc": "Acclaim-Ziel heute", "goal_barb": "Barbaren-Ziel heute", "pv_lvl": "⭐ Level", "pv_avg": "🔗 Ø Kette", "pv_last": "🔗 Letzte Kette", "pv_today": "🪓 Heute getötet", "pv_ap": "🧪 AP heute", "pv_run": "🧪 AP seit Start", "pv_waste": "🗑 AP-Waste", "pv_last_s": "Letzte", "march_pve_vals": "PvE-Werte", "march_idle": "Automatisch ausblenden nach", "feed_fields": "Mehr Daten", "ff_trade": "Trade", "ff_sum_kp": "Σ KP", "ff_sum_trade": "Σ Trade", "ff_acc": "★ Acclaim", "ff_sum_acc": "Σ Acclaim", "pos_s": "Platz", "mk_vol": "Lautstärke", "mk_dur": "Dauer", "mk_once": "1×", "pop_dur": "Pop-up sichtbar", "t_info": "Klick = Test (Ton kommt immer, der gewählte Knopf wird orange)", "t_kbuff": "Heal-Buff", "kb_heal": "Heal Buff aktiv", "goal_gems": "Edelstein-Ziel heute", "m_gems": "Edelsteine gesammelt", "m_gems_all": "Edelsteine gesamt", "m_rss": "Ressourcen gesammelt", "al_tab_snd": "Sounds", "snd_title": "Sounds für jeden Alarm", "snd_info": "Für jeden Alarm eigener Ton, Lautstärke und Dauer (wie lange er wiederholt wird). Eigene Töne (.wav/.mp3): „📁 Neu …“ – danach haben sie einen festen Knopf. Mitgelieferte Töne liegen im Build-Ordner app/sounds.", "snd_folder": "Eigene Töne liegen in: {p}", "snd_play": "Anhören", "snd_new": "Neu …", "snd_goto": "Ton einstellen (Reiter Sounds)", "snd_g_marker": "📍 Marker", "snd_g_buffs": "⏳ Buffs", "snd_g_msgs": "✉ Nachrichten", "snd_g_bld": "🏰 Gebäude", "snd_g_battle": "⚔ Kampf", "snd_i_mention": "Dein Name im Marker", "snd_i_other": "Andere Marker", "snd_i_bld_won": "Gebäude erobert", "snd_i_bld_lost": "Gebäude verloren", "snd_i_bld_other": "Gebäude sonst", "snd_i_battle": "Kampf-Pop-up (Sieg)", "snd_i_dead_march": "Marsch tot", "mumu_title": "MuMu-Farmen (Android-Emulator)", "mumu_info": "Liest die Mails deiner Farmen aus jeder laufenden MuMu-Instanz (über ADB, ohne Root – ändert in MuMu nichts). Damit zählen Sammeln/Edelsteine, Barbaren usw. der Farmen mit. Beim ersten Mal werden alle Mails kopiert (ein paar Minuten), danach nur neue.", "mumu_on": "MuMu-Farmen einlesen", "mumu_every": "Alle", "mumu_now": "Jetzt holen", "mumu_busy": "Hole Mails aus MuMu …", "mumu_ok": "✔ {n} Instanzen · {m} Mails · zuletzt {t}", "mumu_off": "MuMu läuft gerade nicht – sobald es läuft, holt die App die Mails.", "mumu_noadb": "adb.exe nicht gefunden (MuMu-Ordner unter Programme\\Netease).", "mumu_err": "Fehler beim Holen – siehe app_log.txt.", "mumu_idle": "Noch nicht geholt.", "snd_ownlist": "Eigene Töne ({n})", "snd_master": "Ton (alle Alarme)", "snd_on": "Ton an", "snd_mvol": "Gesamt-Lautstärke", "mods_title": "Im {m}-Overlay anzeigen", "mods_info": "Für diesen Modus getrennt gespeichert – z. B. Ball-Marker und Army Expansion nur in PvP, in PvE aus. Aus = keine Anzeige, kein Pop-up, kein Ton.", "mod_markers_s": "Ball-Marker", "mod_exp_s": "Army Expansion", "mod_buffs_s": "Buffs abgelaufen", "mod_kbuff_s": "Heal Buff", "mod_hosp_s": "Lazarett", "mod_scout_s": "Gespäht", "mod_bld_s": "Gebäude", "show_clock": "Datum + Uhrzeit (PC) unter dem Namen", "size_title": "Größe & Durchsichtigkeit – {w}", "tm_title": "Timer", "tm_info": "▶ drücken, Taste (nochmal = Stopp) oder Rechtsklick aufs Overlay → Timer. Bei 0: Ton + Pop-up. Zeit als 85 (Minuten), 85:30, 85,30 oder 1.25.30 eintragen (Enter).", "tm_start_s": "Timer {n}", "tm_done": "FERTIG", "tm_fin": "{n} fertig!", "tm_fin_s": "Timer ist abgelaufen", "tm_stop_all": "Alle Timer stoppen", "snd_i_timer": "Timer fertig", "pp_timer": "Timer fertig", "show_timers": "Timer im Overlay", "hk_t0_l": "Timer 1", "hk_t1_l": "Timer 2", "hk_t2_l": "Timer 3", "tab_tm": "Timer", "sub_tm": "7 Timer, 7 Gems-Timer, Flagge/Festung und das Timer-Overlay.", "tab_snd": "Sounds", "sub_snd": "Ton, Lautstärke und Dauer für jeden Alarm.", "tab_hk": "Hotkeys", "sub_hk": "Tastenkürzel – je Aktion bis zu 3, auch im Spiel.", "hk_set_info2": "Ins Feld klicken und die Taste drücken. Mit Strg/Alt/Shift oder einzeln F1–F12 / Ziffernblock. Entf oder Rücktaste = Feld leeren.", "hk_g_app": "App", "hk_g_tm": "Timer", "hk_compact_l": "Kompakt-Modus", "hk_t3_l": "Timer 4", "hk_t4_l": "Timer 5", "hk_t5_l": "Timer 6", "hk_t6_l": "Timer 7", "compact_on": "Kompakt-Modus an", "compact_off": "Kompakt-Modus aus", "tm_nodes": "Edelstein-Minen", "tm_nodes_info": "Wie lange dein Sammeln je Mine dauert (mit deinen Buffs). Timer mit „💎 Mine L…“ nehmen diese Zeit.", "tm_nonode": "eigene Zeit", "tm_ov": "Timer-Overlay", "tm_ov_on": "Eigenes Timer-Fenster (erscheint, sobald ein Timer läuft)", "tm_style": "Anzeige", "tms_num": "Zahl", "tms_bar": "Balken", "tms_both": "beides", "tm_move_info": "Zum Verschieben das Timer-Fenster mit der Maus ziehen. Rechtsklick = Timer starten/stoppen.", "tm_none": "kein Timer", "grp_mains": "Mains", "grp_farms": "Farms", "grp_pilots": "Piloten", "upd_title": "Neue Version", "upd_text": "Du nutzt eine alte Version (v{old}). Neu: v{new}.", "upd_dl": "Neue Version herunterladen", "upd_new": "Neue Version v{v} verfügbar", "cache_title": "Speicher (Cache)", "cache_size": "{mb} MB · {g} Sammel-Mails · {d} Tagessummen", "cache_info": "Sammel-Mails älter als die eingestellten Tage werden automatisch zu einer Tagessumme je Account zusammengefasst – die Summen bleiben, der Speicher wird klein. Die Mail-Dateien des Spiels werden nie gelöscht.", "cache_keep": "Einzeln behalten", "days_s": "Tage", "cache_clear": "Sammel-Cache leeren", "cache_compact": "Jetzt zusammenfassen", "cache_clear_q": "Alle gespeicherten Sammel-Daten löschen? (Kämpfe bleiben)", "tab_pve": "PvE & Bosse", "sub_pve": "Trial-Bosse, Edelsteine, Speed-ups und War Frenzy.", "pv_7d": "7 Tage", "pv_30d": "30 Tage", "pv_all": "gesamt", "boss_title": "Trial-Bosse", "boss_info": "Aus den Mails „Trial Complete“ (Ironhand Baulur, Miser Khaolak …) – mit Koordinaten und Beute.", "boss_all": "Bosse", "boss_down": "{n} besiegt", "gem_title": "Edelsteine", "gem_gat": "Gesammelt", "gem_boss": "Von Bossen", "gem_sum": "Gesamt", "gem_barb_info": "Barbaren-Beute steht im Spiel in keiner Mail – die kann die App leider nicht zählen.", "spd_title": "Speed-ups", "fr_info": "War Frenzy läuft 15 Min. nach deinem letzten PvP-Kampf (zählt nur den eingeloggten Account). Die App zählt, wie lange du heute insgesamt im War Frenzy warst, und warnt vor der Grenze.", "fr_now": "🔥 aktiv: noch {t} · am Stück {r} h", "fr_none": "gerade kein War Frenzy", "fr_today": "heute {t} h von {l} h", "fr_show": "Im Overlay anzeigen (mit Restzeit)", "fr_show_today": "Auch ohne War Frenzy die Tageszeit zeigen", "fr_warn_on": "Warnen (Ton + Pop-up)", "fr_lim": "Grenze pro Tag", "fr_pre": "Vorwarnung", "fr_on": "War Frenzy", "fr_off": "War Frenzy heute", "fr_warn_lim": "War Frenzy: {t} h – Grenze {l} h erreicht!", "fr_warn_pre": "War Frenzy: {t} h – bald {l} h", "fr_warn_s": "Zeit heute im War Frenzy", "pl_line": "Pilot {n} heute", "burn_title": "Flagge / Festung brennt", "burn_info": "Wenn die Haltbarkeit einer gegnerischen Flagge auf 0 ist, Knopf oder Taste drücken: Countdown mit den Koordinaten deines letzten PvP-Kampfes (Rechtsklick → 📋 kopiert sie). Flagge brennt 20 Min., die Festung-Zeit stellst du hier ein.", "burn_flag_n": "Flagge brennt", "burn_fort_n": "Festung brennt", "burn_fin": "{n} – Feuer aus!", "burn_fin_s": "Brennen ist vorbei", "hk_flag_l": "Flagge brennt", "hk_fort_l": "Festung brennt", "snd_i_burn": "Flagge/Festung aus", "snd_g_pve": "👹 PvE", "snd_i_frenzy": "War-Frenzy-Grenze", "snd_i_boss": "Boss besiegt", "pp_burn": "Flagge/Festung aus", "pp_frenzy": "War-Frenzy-Grenze", "pp_boss": "Boss besiegt", "mod_frenzy_s": "War Frenzy", "mod_pilot_s": "Pilot-Bilanz", "mod_boss_s": "Bosse", "goals_wm": "Wochen- & 30-Tage-Ziele", "goals_wm_info": "Woche = ab Montag 0 Uhr, 30 Tage = heute und die 29 Tage davor. Erscheinen als Balken im Overlay.", "goal_w": "{w}-Ziel Woche", "goal_m": "{w}-Ziel 30 Tage", "gk_kp": "KP", "gk_acc": "Acclaim", "gk_barb": "Barbaren", "gk_gems": "Edelstein", "m_boss": "Bosse besiegt", "m_boss_all": "Bosse gesamt", "m_gems_boss": "Edelsteine von Bossen", "m_gems_sum": "Edelsteine gesamt (Sammeln + Bosse)", "m_speed": "Speed-ups von Bossen", "m_frenzy": "War Frenzy heute", "tm_stop_one": "Diesen Timer stoppen", "gt_title": "Gems-Märsche", "gt_info": "7 Gems-Märsche – pro Marsch eine Zeit für jedes Minen-Level (L1–L4), weil die Sammelzeit vom Kommandanten abhängt. Zeit als 85 (Minuten), 85:30, 85,30 oder 1.25.30 eintragen. Klick auf ▶ L… startet. Die Taste (Reiter Hotkeys) startet das zuletzt gewählte Level, nochmal drücken = Stopp.", "tm_split": "Jeder Timer in einem eigenen Fenster (einzeln verschiebbar)", "tm_gems_pos": "Gems-Timer", "tgp_below": "unten drunter", "tgp_top": "oben", "tgp_mix": "gemischt", "tm_colors": "Farben: grün → orange → rot", "tm_orange": "Orange ab", "tm_red": "Rot ab", "pos_tm": "Timer", "hk_g_gems": "Gems-Timer", "ovc_view": "🪟 Anzeige", "ovc_vals": "📊 Werte", "ovc_march": "⚔ Märsche", "ovc_feed": "📰 Feed", "ovc_pos": "📐 Position & Größe", "ovs_gen": "Allgemein", "ovs_range": "Zeitraum", "ovs_mods": "Was anzeigen", "ovs_look": "Aussehen", "ovs_vals": "Werte", "ovs_order": "Reihenfolge", "ovs_goals": "Ziele", "ovs_ap": "AP-Kosten", "ovs_perf": "Leistung", "h_heat": "Heatmap: noch {n} Mails werden nachgeholt", "h_up_err": "Upload-Fehler – nächster Versuch gleich: {e}", "h_heat_arch": "Heatmap: Archiv wird gelesen ({f})", "heat_title": "Heatmap-Punkte", "heat_info": "Jeder Kampf, Barbar und Boss wird mit Ort, Karte und Zeit fest auf der Website gespeichert – auch wenn das Spiel die Mail später löscht. Beim ersten Start dieser Version liest die App einmal alle Mails neu ein. Zusätzlich kannst du Archiv-Ordner angeben (z. B. Uploader-Archiv oder einen entpackten/gezippten mailcache von einem Freund): Jede Zip und jede Mail darin wird einmal gelesen.", "heat_stat": "{n} Punkte gesendet (diese Sitzung) · {m} Mails erledigt", "heat_add": "Archiv-Ordner hinzufügen", "heat_resend": "Alles neu senden", "heat_resend_q": "Alle Mails und Archive noch einmal für die Heatmap lesen? (Doppelte Punkte werden erkannt)", "h_loot": "Beute hochgeladen: {r} Zeilen · {d} Barbaren-Tage (zuletzt {t})", "h_loot_left": "noch {n} Mails", "loot_on": "Beute hochladen (Barbaren, Forts, Baulurs, Kahar …)", "loot_info": "Barbaren gehen als Tagessumme hoch, alles andere einzeln. Beim ersten Start dieser Version wird einmal der ganze mailcache gelesen, damit alte Beute nachkommt. Läuft auf diesem PC schon der Python-Uploader, hier ausschalten – sonst wird Beute doppelt gezählt.", "tm_ov_moved": "Die Einstellungen für das Timer-Fenster (Größe, Farben, roter Rand …) findest du jetzt unter Overlay → Timer.", "ovc_tm": "⏱ Timer", "edge_title": "Roter Bildschirmrand", "edge_info": "Wenn ein Timer abläuft, blinkt ein roter Rahmen um den ganzen Bildschirm. Du kannst durch ihn hindurch weiterspielen.", "edge_tm": "Timer", "edge_gem": "Gems-Märsche", "edge_burn": "Flagge / Festung", "edge_lead": "Leadership-Countdown", "edge_secs": "Dauer", "edge_px": "Dicke", "edge_test": "Testen", "mode_edit": "Overlay für:", "npc_1": "Barbar", "npc_41": "Kahar", "kb_title": "Kingdom-Buff (Heilung)", "kb_info": "Kommt die Mail „Kingdom Buff Activated“ (z. B. Healing First, +30 % Heilung, 8 Std.), steht im Overlay unter „50 % aktiv“: HEAL-BUFF AKTIV mit Restzeit. Falls die Mail nicht erkannt wird: hier von Hand starten.", "kb_show": "Im Overlay anzeigen (mit Timer)", "kb_manual": "Von Hand:", "kb_stop": "Stopp", "kb_none": "kein Buff aktiv", "kb_active": "{n} aktiv", "kb_until": "noch {t}", "waste_s": "Waste", "snd_own": "Eigener Ton …", "snd_files": "Töne", "ov_width": "Breite (+/−)", "mode_badge": "Modus-Zeichen ⚔ / 🪓 im Overlay-Kopf", "feed_gap": "Abstand Feed-Karten", "mode_title": "Modus & Charakter", "mode_fight": "PvP", "mode_off": "PvE", "mode_auto": "Automatisch umschalten", "mode_auto_sw": "Modus gewechselt: {m}", "mode_info": "Jeder Modus hat sein eigenes, festes Overlay (Werte, Farben, Positionen, Märsche, Feed). Einfach umschalten und das Overlay für diesen Modus einstellen. Automatisch: 5 Barbaren-Angriffe hintereinander → PvE · Kampf mit Kill Points → Fight.", "ap_title": "AP-Kosten (PvE)", "ap_info": "1 Bericht = 1 Angriff. Barbar: Start-AP, jeder Folgeangriff desselben Marsches (ohne Heimkehr) kostet weniger, bis zum Minimum. AP-Waste = AP für Barbaren, die nicht gestorben sind.",
    "ap_barb": "Barbar AP", "ap_step": "− je Folgeangriff", "ap_min": "Minimum", "ap_kahar": "Kahar AP", "show_waste": "AP-Waste in der March-Leiste (neben Kette)",
    "feed_settle": "Feed erst nach", "feed_age": "Marsch ausblenden nach (unbenutzt)", "feed_per_march": "Nur 1 Eintrag je Marsch (neuester Bericht)", "feed_more": "Mehr Daten: Acclaim + rechts Σ ganzer Marsch (KP, Trade, Acclaim im Zeitraum)", "live": "Live (alle 5 s)", "feed_merge": "Gleicher Gegner = eine Schlacht (z. B. 4 Märsche zusammen)",
    "calc_every": "Neu rechnen alle", "calc_info": "Im großen Kampf ändern sich ständig Berichte. Die App liest laufende Berichte und rechnet nur alle X Sekunden neu – Marker kommen trotzdem sofort. Höher = weniger Last.",
    "march_kind": "Leiste zeigt", "mk_auto": "Automatisch", "mk_pvp": "Nur PvP", "mk_pve": "Nur Barbaren", "chain_gap": "Kette endet nach",
    "all_on": "Overlay (alles)", "all_on_info": "An: Overlay, Marsch-Leiste, Feed und Pop-ups laufen (je nach Einstellung im Reiter Overlay).",
    "all_off_info": "Aus: Alle Overlay-Fenster und Pop-ups sind aus. Strg+Alt+O schaltet wieder an.", "ov_settings": "Overlay einstellen",
    "icon_px": "Bildgröße", "hero_one": "Nur den ersten Kommandanten zeigen", "trade_fmt": "Trade anzeigen als", "tf_pct": "184 %", "tf_ratio": "1,84:1",
    "al_main": "Overlay", "al_toast": "Pop-ups",
    "al_dur_army": "Army Expansion anzeigen", "al_dur_other": "Alle anderen anzeigen", "buff_popup": "Zusätzlich als Pop-up",
    "toast_place": "Pop-up-Position einstellen", "toast_drag": "Zieh mich dahin, wo Pop-ups erscheinen sollen", "toast_drag2": "Dann auf „Fertig“ – danach kommt ein Test-Pop-up.", "done": "Fertig",
    "exp_title": "50 % Army Expansion (aus deinen Kampfberichten)", "exp_info": "Mit 50 % Expansion startet ein Marsch mit über 400K Truppen. Die App schaut in den neuesten Bericht (letzte 3 Std.) und zeigt im Overlay, ob deine 50 % noch aktiv ist.",
    "exp_show": "Im Overlay anzeigen", "exp_alert": "Melden, wenn die 50 % weg ist", "exp_limit": "Ab wie vielen Truppen = 50 %:", "exp_on": "50 % aktiv", "exp_off": "ohne 50 %",
    "exp_gone": "50 % Expansion weg!", "exp_troops": "Marsch nur noch {n} Truppen", "exp_now_on": "Gerade: aktiv (%s)", "exp_now_off": "Gerade: nicht aktiv (%s)", "exp_none": "Noch kein Bericht in den letzten 3 Std.",
    "rok_only": "Nur mit Rise of Kingdoms öffnen", "rok_only_info": "Zusammen mit „Mit Windows starten“: Die App wartet unsichtbar und öffnet sich erst, wenn RoK läuft. Schließt du RoK, verschwinden App und Overlay wieder.",
    "rok_now_on": "RoK läuft gerade ✓", "rok_now_off": "RoK läuft gerade nicht",
    "metric_lab_col": "Namen auch in der Farbe", "metric_col_info": "Farbpunkte: eigene Farbe je Wert (A = Standard, Trade dann grün/rot). Gilt auch für Feed (KP, Acclaim).", "order_title": "Reihenfolge im Overlay", "order_info": "Mit ▲ ▼ verschieben – z. B. Acclaim über KP-Trade. Neue Werte kommen unten dazu.",
    "hk_title": "Tastenkürzel", "hk_set_info": "Ins Feld klicken und die neue Kombination drücken (z. B. Strg+Umschalt+F2). Funktioniert auch im Spiel. ✖ = von einem anderen Programm belegt.",
    "hk_overlay_l": "Overlay an/aus", "hk_reset_l": "Session neu", "hk_click_l": "Durchklick an/aus", "hk_busy": "belegt", "hk_reset_all": "Standard (Strg+Alt+O/R/D)",
    "hk_need_mod": "Bitte mit Strg, Alt oder Shift kombinieren",
    "pp_title": "Pop-ups", "pp_info": "Wähle, was zusätzlich als Pop-up (wie nach einem Kampf) erscheinen soll. Mehrere kommen nacheinander. Die Position stellst du mit dem Knopf unten ein.",
    "pp_battle": "Kampf", "pp_ball": "Neuer Ball-Marker", "pp_marker": "Andere Marker", "pp_mention": "Dein Name im Marker", "pp_army": "Army Expansion abgelaufen",
    "pp_buff": "Andere Buffs abgelaufen", "pp_exp": "50 % Expansion weg", "pp_scout": "Gespäht", "pp_hosp": "Lazarett", "pp_rank": "Lost Kingdom Rang", "pp_bld": "Gebäude / Flaggen", "pp_kbuff": "Kingdom-Buff aktiviert",
    "pp_test": "Alle eingeschalteten testen",
    "ovt_march": "Marsch-Leiste", "ovt_feed": "Feed & Leistung", "look_title": "Aussehen", "goals_title": "Tagesziele", "march_show": "Marsch-Leiste anzeigen",
    "perf_title": "Leistung", "perf_tips": "Flüssig bleiben: Deckkraft 100 % (Durchsichtigkeit kostet Windows am meisten) · nur die Fenster an, die du brauchst · RoK im Fenster-/randlosen Modus · „Neu rechnen alle“ im großen Kampf auf 10 s.",
    "as_marker": "Marker", "as_buffs": "Buffs & 50 %", "as_msgs": "Nachrichten", "as_bld": "Gebäude", "as_popups": "Pop-ups", "as_test": "Ton & Test",
    "pp_color": "Farbe (A = Standard)",
    "streak_gap": "Streak max. Pause", "streak_info": "🔗 Battle Streak: Alle Runden desselben Marsches werden zusammengerechnet (wie „Data Summary“ im Spiel) – auch wenn du rumstehst. Erst wenn du den Marsch neu losschickst, fängt es wieder bei 0 an.",
    "md_export": "Berichte als Datei für Claude",
    "md_parts": "Aktuelle Battle Streak: {h} von {n} Teilen im Mail-Ordner.", "md_parts_miss": "Es fehlen Teile – öffne den Bericht einmal im Spiel, dann lädt RoK sie nach und die Zahl stimmt.",
    "tab_marches": "Märsche", "sub_marches": "Wie gut jeder deiner Märsche ist – kurz und knapp.", "r_30d": "30 Tage",
    "mt_pair": "Marsch", "mt_n": "Kämpfe", "mt_kp": "Kill Points", "mt_kills": "Kills", "mt_acc": "Acclaim", "mt_dead": "Tote", "mt_trade": "Trade",
    "mt_total_kp": "Kill Points gesamt", "mt_meta_kp": "{n} Kämpfe · {m} Märsche", "mt_ratio": "Tote-Ratio", "mt_trade_l": "Trade", "mt_per_fight": "KP pro Kampf",
    "mt_hint": "Spalte anklicken = sortieren · Kills = Gegner tot + schwer verwundet", "march_vals": "Werte",
    "mv_kp": "KP", "mv_kills": "Kills", "mv_acc": "Acclaim", "mv_trade": "Trade", "mv_dead": "Tote", "mv_n": "Kämpfe",
    "tab_start": "Start", "sub_start": "Status, Overlay und Link zu deinen Daten.", "open_site": "Alle Details auf der Website", "h_quick": "Overlay schnell schalten",
    "h_active": "Gerade aktiv: {n}", "h_uploaded": "Zuletzt hochgeladen {t} ({n} Zeilen)", "h_upload_none": "Noch nichts hochgeladen", "h_upload_off": "Hochladen ist aus (Einstellungen)",
    "card_modules": "Module", "mod_feed": "Kampf-Feed (letzte Kämpfe)", "mod_toast": "Pop-up nach jedem Kampf", "mod_march": "Marsch-Leiste (neben den Märschen)",
    "mod_click": "Durchklick (Maus geht ins Spiel)", "mod_feed_pve": "Feed auch mit Barbaren/NPC", "feed_n": "Feed-Kämpfe", "march_n": "Märsche",
    "march_gap": "Zeilenabstand", "goal_today": "Ziel heute", "victory": "Sieg", "defeat": "Niederlage", "kill_count": "Kill Count", "trade": "Trade",
    "feed_empty": "Noch kein Kampf", "march_empty": "Noch keine Märsche", "march_auto": "Automatisch (zuletzt benutzt)",
    "march_info": "Marsch-Leiste: links neben die Marsch-Liste im Spiel schieben, Zeilenabstand anpassen. Rechtsklick auf eine Zeile = Marsch festlegen.",
    "hk_info": "Tastenkürzel (auch im Spiel): Strg+Alt+O Overlay an/aus · Strg+Alt+R Session neu · Strg+Alt+D Durchklick an/aus",
    "ct_on": "Durchklick AN – Strg+Alt+D zum Ausschalten", "ct_off": "Durchklick aus – Overlay ist wieder verschiebbar",
    "tab_home": "Übersicht", "sub_home": "Deine Werte und die neuesten Ball-Marker auf einen Blick.", "h_last": "Letzter Kampf & Zeitraum",
    "h_nomarch": "Noch kein PvP-Gegner – nach dem nächsten Kampf siehst du hier seine Märsche.", "h_march_info": "{e}: {n} verschiedene Märsche in den letzten 7 Tagen",
    "h_noball": "Noch kein Ball-Marker. Neue erscheinen hier und im Overlay.", "off": "Aus",
    "now_active": "gerade aktiv", "acc_focus": "Account:", "f_auto": "Automatisch", "f_all": "Alle", "add_id": "ID hinzufügen (z. B. neuer Pilot-Account)", "add_btn": "Als Pilot binden", "add_alt": "Als Zweitaccount",
    "ov_source": "Zahlen von", "src_web": "Website", "src_local": "nur PC", "ov_style": "Stil", "st_tiles": "Kacheln", "st_list": "Liste", "st_bar": "Leiste",
    "ov_balls": "Ball-Marker", "ov_ball_n": "Ball-Marker im Overlay", "mk_clear": "Alle löschen", "mk_keep": "Ball-Marker behalten",
    "title": "Wiz fan Club App", "tab_conn": "Verbinden", "tab_acc": "Accounts", "tab_ov": "Overlay", "tab_set": "Einstellungen",
        "site": "Website-Adresse", "code": "Code von der Website", "pair": "Verbinden", "connected": "Verbunden als {n}",
        "not_conn": "Nicht verbunden. Öffne auf der Website die Seite „App verbinden“ (/uploader.html), erzeuge einen Code und gib ihn hier ein.",
        "disconnect": "Trennen", "open_page": "Seite öffnen",
        "acc_info": "Diese Accounts wurden in deinem Mailcache gefunden. Binde die, die dir gehören – nur deren Kämpfe zählen.",
        "c_id": "Governor-ID", "c_name": "Name", "c_mails": "Berichte", "c_last": "Zuletzt", "c_state": "Status",
        "bind": "Binden", "unbind": "Lösen", "bound": "gebunden ✔", "free": "–", "refresh": "Aktualisieren",
        "need_conn": "Bitte zuerst verbinden.", "pick_acc": "Bitte einen Account in der Liste auswählen.",
        "ov_show": "Overlay anzeigen", "ov_lock": "Position sperren", "ov_alpha": "Deckkraft", "ov_range": "Zeitraum",
        "ov_since": "Seit (JJJJ-MM-TT)", "ov_values": "Angezeigte Werte", "ov_reset": "Session neu starten", "ov_size": "Größe",
        "ov_pvp_only": "KP und Trades nur aus PvP", "ov_hint": "Overlay mit der Maus verschieben. Rechtsklick = Menü. Das Spiel im Fenster- oder randlosen Modus laufen lassen, sonst liegt es über dem Overlay.",
        "r_session": "Session", "r_today": "Heute", "r_1h": "1 Std.", "r_2h": "2 Std.", "r_4h": "4 Std.", "r_12h": "12 Std.", "r_14d": "14 Tage", "r_24h": "24 Std.", "r_2d": "2 Tage", "r_3d": "3 Tage", "r_4d": "4 Tage", "r_5d": "5 Tage", "r_6d": "6 Tage", "r_7d": "7 Tage", "r_since": "Seit Datum (z. B. KvK-Start)", "r_all": "Alles",
        "m_kp": "KP", "m_kp_all": "KP gesamt", "m_kp_last": "KP letzter Kampf", "m_kp_trade": "KP-Trade", "m_loss_trade": "Verlust-Trade",
        "m_power_trade": "Power-Trade", "m_dead": "Eigene Tote", "m_severe": "Eigene Schwerverw.", "m_wounded": "Eigene Leichtverw.",
        "m_enemy_out": "Gegner ausgeschaltet", "m_enemy_dead": "Gegner tot", "m_pvp": "PvP-Kämpfe", "m_pve": "PvE-Kämpfe", "m_kph": "KP pro Stunde",
        "m_last_enemy": "Letzter Gegner", "m_enemy_marches": "Märsche des Gegners", "m_last_marches": "Gegner-Märsche im letzten Kampf",
        "m_barb": "Barbaren getötet", "m_barb_hits": "Barbaren-Kämpfe", "m_barb_lvl": "Höchstes Barbaren-Level", "m_forts": "Kahar besiegt", "m_ap_used": "AP verbraucht", "m_ap_waste": "AP-Waste", "m_chain_avg": "Ø Kette", "m_acclaim": "Acclaim", "m_acc_all": "Acclaim gesamt",
        "folders": "Spielordner (mit save\\mailcache)", "add": "Hinzufügen…", "remove": "Entfernen", "detect": "Automatisch suchen",
        "upload": "Kampfberichte der gebundenen IDs hochladen", "upload_days": "Beim ersten Mal nur die letzten Tage",
        "upload_hint": "Nicht nötig, wenn der alte Uploader (rok_kampf_upload.py) schon läuft.", "upload_off": "Hochladen geht nur, wenn rok_kampf_upload.py im selben Ordner liegt.",
        "autostart": "Mit Windows starten", "start_min": "Minimiert starten", "lang": "Sprache", "save": "Speichern",
        "status_scan": "Lese Mailcache… {n} Dateien", "status_ok": "{b} Kampfberichte · zuletzt {t}", "status_nofolder": "Kein Spielordner gefunden – unter Einstellungen hinzufügen.",
        "uploaded": "{n} Kämpfe hochgeladen", "err": "Fehler", "menu_values": "Werte", "menu_range": "Zeitraum", "menu_hide": "Ausblenden", "menu_main": "App öffnen",
        "no_data": "noch keine Kämpfe",
    },
    "en": {
        "tab_al": "Alerts", "sub_al": "Markers, expired buffs and buildings – with sound and in the overlay.", "al_tab_list": "📍 Markers", "al_tab_set": "⚙ Settings & test",
    "mk_ttl": "Ball markers delete themselves after 1 hour, all others after 30 minutes.", "al_rules": "Marker types", "al_rules_info": "Enter the words your leaders use in markers. The first type is “Ball” (red, blinking). Each type has its own sound.",
    "al_words": "Words:", "al_other": "Other markers:", "al_buffs": "Buff expired", "al_buffs_info": "When the game mail “Buff Ended” arrives, the overlay blinks red and the sound plays.",
    "bf_army": "Army Expansion", "bf_attack": "Attack buff", "bf_def": "Defense buff", "bf_shield": "Peace shield", "bf_ended": "{b} expired!",
    "al_bld": "Buildings & flags", "al_bld_on": "Alert when taken / lost", "al_bld_filter": "Only these (empty = all, e.g. 7 Pass, Altar):",
    "bld_won": "{n} taken!", "bld_lost": "{n} lost!", "al_test": "Volume, duration & test", "al_volume": "Volume", "al_show": "Show in overlay for",
    "t_ball": "Test ball", "t_marker": "Test marker", "t_buff": "Test buff", "t_bld": "Test building", "mk_export_info": "if markers are not detected – send the file to Claude",
    "snd_alarm": "Alarm", "snd_sirene": "Siren", "snd_doppel": "Double", "snd_glocke": "Bell", "snd_ding": "Ding", "snd_tief": "Low", "snd_aus": "Off",
    "al_close": "Close alerts", "ov_mk_mode": "Markers in overlay", "mm_off": "Off", "mm_ball": "Ball only", "mm_all": "All",
    "since_acc": "Stats from", "since_now": "From now", "since_enter": "Enter date/time …", "since_ask": "Count from when? (DD.MM.YYYY HH:MM)", "since_none": "all", "since_hint": "e.g. when you started piloting",
    "al_tab_lead": "✍ Leadership", "lead_title": "Quick texts for markers", "lead_info": "Enter what you often write in markers as a leader. Click “Copy”, paste in game (Ctrl+V) – done. Enter in the field copies too.",
    "lead_add": "Add text", "al_names": "Your name in a marker", "al_names_info": "If one of these names is in a marker (e.g. “Mirox Rally”), the overlay and app blink orange and the sound plays. Fancy fonts like “Mıʀøx” are detected – still add your name in plain letters (comma separated).",
    "al_names_auto": "Searching for: {n}", "mention_title": "You were named in a marker!", "t_name": "Test name", "bld_all": "All",
    "opt_icons": "Symbols in overlay", "opt_coords": "Coordinates for markers", "opt_march_icons": "Pictures in march bar", "opt_spacing": "Overlay spacing",
    "al_tab_runes": "🔷 Runes", "rn_active": "Active runes", "rn_newest": "Newest", "rn_overlay": "Runes in overlay (blue)", "rn_n": "Count in overlay",
    "rn_rune": "Rune", "rn_empty": "No rune markers yet. As soon as a marker with “rune” (or your words under Settings → Runes) arrives, it shows up here as a tile.",
    "pos_title": "Position", "pos_info": "Pick a window and place it with the buttons – works even when click-through is on and you can't drag. Position is saved.",
    "pos_ov": "Overlay", "pos_march": "March bar", "pos_feed": "Battle feed", "pos_quick": "Quick spot", "pos_fine": "Fine tune",
    "pos_step": "Step", "pos_exact": "Exact", "pos_set": "Set",
    "march_reset": "March values", "mr_last": "Last Report", "mr_sum": "Total",
    "last_info": "Latest report: the bar always shows the newest battle report of the march. While the battle goes on, the number grows. A completely new report starts the march at 0 again.",
    "fight_gap": "New engagement after", "fight_info": "Engagement: all reports of a march closer together than the set pause are summed up. Only after the pause the march starts at 0 again. Pop-up comes once per engagement.",
    "ovt_view": "Display", "ovt_mods": "Modules & marches", "ovt_pos": "Position", "ovt_vals": "Values",
    "slot_info": "Choose which march sits on which spot of the bar (spot 1 = bottom, like in game). “Automatic” uses the last used ones. Right-click on the bar in game works too.",
    "march_auto_s": "Automatic", "slot_choose": "Choose march ▾", "slot_all_auto": "All automatic", "slot_fix_now": "Pin current", "slot_fixed": "Marches pinned",
    "md_title": "Details for this march", "md_fight": "Current report", "md_today": "Today", "md_all": "All reports", "md_reports": "Reports",
    "md_info": "Each line = one battle report of this march (newest on top). Highlighted = the latest report shown in the march bar.",
    "md_time": "Time", "md_kp_all": "KP incl. NPC", "md_n": "Fights", "md_enemy": "Enemy", "md_copy": "Copy list",
    "feed_marches": "marches", "ms_scout": "You were scouted!", "ms_rank": "Lost Kingdom: rank {t}", "ms_hosp": "Hospital {p} % full",
    "ms_banner85": "Warning: hospital {p} % full – heal!", "ms_dead": "Troops died in hospital!", "ms_died": "died",
    "ms_banner_dead": "Hospital full – {n} troops died!", "t_army": "Army buff", "t_scout": "Scouted", "t_battle": "Battle pop-up",
    "t_rank": "Lost Kingdom S+", "t_hosp70": "Hospital 70 %", "t_hosp85": "Hospital 85 %", "t_hospdead": "Troops died", "t_all": "Test everything in a row",
    "al_msgs": "Messages", "al_msgs_info": "Scouted = red blinking like a buff · Lost Kingdom A+/S/S+ = pop-up like after a battle · Hospital 70 % = red blinking · 85 % = plus warning at the top of the screen · Troops died = all + purple border around the screen.",
    "msg_scout": "Scouted", "msg_rank": "Lost Kingdom rank", "msg_hosp70": "Hospital 70 %", "msg_hosp85": "Hospital 85 %", "msg_hospdead": "Troops died",
    "ms_hosp_s": "Hospital", "chain_avg": "Ø chain", "chain": "Chain", "today_s": "today", "goal_acc": "Acclaim goal today", "goal_barb": "Barbarian goal today", "pv_lvl": "⭐ Level", "pv_avg": "🔗 Avg chain", "pv_last": "🔗 Last chain", "pv_today": "🪓 Killed today", "pv_ap": "🧪 AP today", "pv_run": "🧪 AP since start", "pv_waste": "🗑 AP waste", "pv_last_s": "Last", "march_pve_vals": "PvE values", "march_idle": "Auto-hide after", "feed_fields": "More data", "ff_trade": "Trade", "ff_sum_kp": "Σ KP", "ff_sum_trade": "Σ trade", "ff_acc": "★ Acclaim", "ff_sum_acc": "Σ acclaim", "pos_s": "Pos.", "mk_vol": "Volume", "mk_dur": "Duration", "mk_once": "1×", "pop_dur": "Pop-up visible", "t_info": "Click = test (sound always plays, the chosen button turns orange)", "t_kbuff": "Heal buff", "kb_heal": "Heal Buff active", "goal_gems": "Gem goal today", "m_gems": "Gems gathered", "m_gems_all": "Gems total", "m_rss": "Resources gathered", "al_tab_snd": "Sounds", "snd_title": "Sounds for every alert", "snd_info": "Own sound, volume and duration (how long it repeats) for every alert. Own sounds (.wav/.mp3): “📁 New …” – then they get a fixed button. Bundled sounds live in the build folder app/sounds.", "snd_folder": "Own sounds are stored in: {p}", "snd_play": "Play", "snd_new": "New …", "snd_goto": "Set sound (Sounds tab)", "snd_g_marker": "📍 Markers", "snd_g_buffs": "⏳ Buffs", "snd_g_msgs": "✉ Messages", "snd_g_bld": "🏰 Buildings", "snd_g_battle": "⚔ Battle", "snd_i_mention": "Your name in a marker", "snd_i_other": "Other markers", "snd_i_bld_won": "Building captured", "snd_i_bld_lost": "Building lost", "snd_i_bld_other": "Building other", "snd_i_battle": "Battle pop-up (victory)", "snd_i_dead_march": "March dead", "mumu_title": "MuMu farms (Android emulator)", "mumu_info": "Reads your farms' mails from every running MuMu instance (via ADB, no root – changes nothing in MuMu). Gathering/gems, barbarians etc. of the farms then count too. The first time all mails are copied (a few minutes), afterwards only new ones.", "mumu_on": "Read MuMu farms", "mumu_every": "Every", "mumu_now": "Fetch now", "mumu_busy": "Fetching mails from MuMu …", "mumu_ok": "✔ {n} instances · {m} mails · last {t}", "mumu_off": "MuMu is not running – the app fetches the mails as soon as it runs.", "mumu_noadb": "adb.exe not found (MuMu folder under Program Files\\Netease).", "mumu_err": "Error while fetching – see app_log.txt.", "mumu_idle": "Not fetched yet.", "snd_ownlist": "Own sounds ({n})", "snd_master": "Sound (all alerts)", "snd_on": "Sound on", "snd_mvol": "Master volume", "mods_title": "Show in the {m} overlay", "mods_info": "Saved separately for this mode – e.g. ball markers and army expansion only in PvP, off in PvE. Off = no display, no pop-up, no sound.", "mod_markers_s": "Ball markers", "mod_exp_s": "Army expansion", "mod_buffs_s": "Buffs expired", "mod_kbuff_s": "Heal buff", "mod_hosp_s": "Hospital", "mod_scout_s": "Scouted", "mod_bld_s": "Buildings", "show_clock": "Date + time (PC) below the name", "size_title": "Size & transparency – {w}", "tm_title": "Timer", "tm_info": "Press ▶, the hotkey (again = stop) or right-click the overlay → Timer. At 0: sound + pop-up. Enter the time as 85 (minutes), 85:30, 85,30 or 1.25.30 (Enter).", "tm_start_s": "Timer {n}", "tm_done": "DONE", "tm_fin": "{n} done!", "tm_fin_s": "Timer has finished", "tm_stop_all": "Stop all timers", "snd_i_timer": "Timer done", "pp_timer": "Timer done", "show_timers": "Timers in overlay", "hk_t0_l": "Timer 1", "hk_t1_l": "Timer 2", "hk_t2_l": "Timer 3", "tab_tm": "Timers", "sub_tm": "7 timers, 7 gem timers, flag/fortress and the timer overlay.", "tab_snd": "Sounds", "sub_snd": "Sound, volume and duration for every alert.", "tab_hk": "Hotkeys", "sub_hk": "Hotkeys – up to 3 per action, also in game.", "hk_set_info2": "Click into the field and press the key. With Ctrl/Alt/Shift or alone F1–F12 / numpad. Del or Backspace = clear field.", "hk_g_app": "App", "hk_g_tm": "Timers", "hk_compact_l": "Compact mode", "hk_t3_l": "Timer 4", "hk_t4_l": "Timer 5", "hk_t5_l": "Timer 6", "hk_t6_l": "Timer 7", "compact_on": "Compact mode on", "compact_off": "Compact mode off", "tm_nodes": "Gem nodes", "tm_nodes_info": "How long your gathering takes per node (with your buffs). Timers set to “💎 Node L…” use this time.", "tm_nonode": "own time", "tm_ov": "Timer overlay", "tm_ov_on": "Own timer window (appears as soon as a timer runs)", "tm_style": "Display", "tms_num": "Number", "tms_bar": "Bar", "tms_both": "both", "tm_move_info": "Drag the timer window with the mouse to move it. Right-click = start/stop timers.", "tm_none": "no timer", "grp_mains": "Mains", "grp_farms": "Farms", "grp_pilots": "Pilots", "upd_title": "New version", "upd_text": "You are using an old version (v{old}). New: v{new}.", "upd_dl": "Download new version", "upd_new": "New version v{v} available", "cache_title": "Storage (cache)", "cache_size": "{mb} MB · {g} gathering mails · {d} daily sums", "cache_info": "Gathering mails older than the set days are automatically merged into one daily sum per account – the sums stay, the storage gets small. The game's mail files are never deleted.", "cache_keep": "Keep single", "days_s": "days", "cache_clear": "Clear gathering cache", "cache_compact": "Merge now", "cache_clear_q": "Delete all stored gathering data? (battles stay)", "tab_pve": "PvE & bosses", "sub_pve": "Trial bosses, gems, speedups and War Frenzy.", "pv_7d": "7 days", "pv_30d": "30 days", "pv_all": "total", "boss_title": "Trial bosses", "boss_info": "From the “Trial Complete” mails (Ironhand Baulur, Miser Khaolak …) – with coordinates and loot.", "boss_all": "Bosses", "boss_down": "{n} defeated", "gem_title": "Gems", "gem_gat": "Gathered", "gem_boss": "From bosses", "gem_sum": "Total", "gem_barb_info": "Barbarian loot is not in any mail in the game – the app cannot count it.", "spd_title": "Speedups", "fr_info": "War Frenzy lasts 15 min after your last PvP battle (only the logged-in account). The app counts how long you were in War Frenzy today and warns before the limit.", "fr_now": "🔥 active: {t} left · {r} h in a row", "fr_none": "no War Frenzy right now", "fr_today": "today {t} h of {l} h", "fr_show": "Show in overlay (with time left)", "fr_show_today": "Show today's time even without War Frenzy", "fr_warn_on": "Warn (sound + pop-up)", "fr_lim": "Limit per day", "fr_pre": "Pre-warning", "fr_on": "War Frenzy", "fr_off": "War Frenzy today", "fr_warn_lim": "War Frenzy: {t} h – limit {l} h reached!", "fr_warn_pre": "War Frenzy: {t} h – soon {l} h", "fr_warn_s": "Time in War Frenzy today", "pl_line": "Pilot {n} today", "burn_title": "Flag / fortress burning", "burn_info": "When an enemy flag's durability is at 0, press the button or hotkey: countdown with the coordinates of your last PvP battle (right-click → 📋 copies them). A flag burns 20 min, set the fortress time here.", "burn_flag_n": "Flag burning", "burn_fort_n": "Fortress burning", "burn_fin": "{n} – fire out!", "burn_fin_s": "Burning is over", "hk_flag_l": "Flag burning", "hk_fort_l": "Fortress burning", "snd_i_burn": "Flag/fortress out", "snd_g_pve": "👹 PvE", "snd_i_frenzy": "War Frenzy limit", "snd_i_boss": "Boss defeated", "pp_burn": "Flag/fortress out", "pp_frenzy": "War Frenzy limit", "pp_boss": "Boss defeated", "mod_frenzy_s": "War Frenzy", "mod_pilot_s": "Pilot balance", "mod_boss_s": "Bosses", "goals_wm": "Weekly & 30-day goals", "goals_wm_info": "Week = from Monday 0:00, 30 days = today and the 29 days before. Shown as bars in the overlay.", "goal_w": "{w} goal week", "goal_m": "{w} goal 30 days", "gk_kp": "KP", "gk_acc": "Acclaim", "gk_barb": "Barbarian", "gk_gems": "Gem", "m_boss": "Bosses defeated", "m_boss_all": "Bosses total", "m_gems_boss": "Gems from bosses", "m_gems_sum": "Gems total (gathering + bosses)", "m_speed": "Speedups from bosses", "m_frenzy": "War Frenzy today", "tm_stop_one": "Stop this timer", "gt_title": "Gem marches", "gt_info": "7 gem marches – one time per node level (L1–L4) for each march, because gathering time depends on the commander. Enter the time as 85 (minutes), 85:30, 85,30 or 1.25.30. Click ▶ L… to start. The hotkey (Hotkeys tab) starts the last chosen level, press again = stop.", "tm_split": "Each timer in its own window (move each one)", "tm_gems_pos": "Gem timers", "tgp_below": "below", "tgp_top": "on top", "tgp_mix": "mixed", "tm_colors": "Colors: green → orange → red", "tm_orange": "Orange from", "tm_red": "Red from", "pos_tm": "Timers", "hk_g_gems": "Gem timers", "ovc_view": "🪟 Display", "ovc_vals": "📊 Values", "ovc_march": "⚔ Marches", "ovc_feed": "📰 Feed", "ovc_pos": "📐 Position & size", "ovs_gen": "General", "ovs_range": "Time range", "ovs_mods": "What to show", "ovs_look": "Look", "ovs_vals": "Values", "ovs_order": "Order", "ovs_goals": "Goals", "ovs_ap": "AP costs", "ovs_perf": "Performance", "h_heat": "Heatmap: {n} mails still to catch up", "h_up_err": "Upload error – retrying soon: {e}", "h_heat_arch": "Heatmap: reading archive ({f})", "heat_title": "Heatmap points", "heat_info": "Every battle, barbarian and boss is stored with location, map and time on the website for good – even if the game deletes the mail later. On the first start of this version the app reads all mails once. You can also add archive folders (e.g. the uploader archive or a zipped mailcache from a friend): every zip and mail in it is read once.", "heat_stat": "{n} points sent (this session) · {m} mails done", "heat_add": "Add archive folder", "heat_resend": "Send everything again", "heat_resend_q": "Read all mails and archives again for the heatmap? (duplicate points are detected)", "h_loot": "Loot uploaded: {r} rows · {d} barbarian days (last {t})", "h_loot_left": "{n} mails left", "loot_on": "Upload loot (barbarians, forts, Baulurs, Kahar …)", "loot_info": "Barbarians are sent as daily sums, everything else one by one. On the first start of this version the whole mailcache is read once so old loot comes in too. If the Python uploader already runs on this PC, turn this off – otherwise loot is counted twice.", "tm_ov_moved": "The settings for the timer window (size, colors, red border …) are now under Overlay → Timers.", "ovc_tm": "⏱ Timers", "edge_title": "Red screen border", "edge_info": "When a timer runs out, a red frame blinks around the whole screen. You can keep playing through it.", "edge_tm": "Timers", "edge_gem": "Gem marches", "edge_burn": "Flag / fortress", "edge_lead": "Leadership countdown", "edge_secs": "Duration", "edge_px": "Thickness", "edge_test": "Test", "mode_edit": "Overlay for:", "npc_1": "Barbarian", "npc_41": "Kahar", "kb_title": "Kingdom buff (healing)", "kb_info": "When the mail “Kingdom Buff Activated” arrives (e.g. Healing First, +30 % healing, 8 h), the overlay shows HEAL BUFF ACTIVE with time left below “50 % active”. If the mail is not detected: start it here by hand.", "kb_show": "Show in overlay (with timer)", "kb_manual": "By hand:", "kb_stop": "Stop", "kb_none": "no buff active", "kb_active": "{n} active", "kb_until": "{t} left", "waste_s": "waste", "snd_own": "Own sound …", "snd_files": "Sounds", "ov_width": "Width (+/−)", "mode_badge": "Mode sign ⚔ / 🪓 in overlay header", "feed_gap": "Feed card spacing", "mode_title": "Mode & character", "mode_fight": "PvP", "mode_off": "PvE", "mode_auto": "Switch automatically", "mode_auto_sw": "Mode switched: {m}", "mode_info": "Each mode has its own fixed overlay (values, colors, positions, marches, feed). Just switch and set up the overlay for that mode. Automatic: 5 barbarian attacks in a row → PvE · battle with kill points → fight.", "ap_title": "AP costs (PvE)", "ap_info": "1 report = 1 attack. Barbarian: start AP, each follow-up attack of the same march (without returning) costs less, down to the minimum. AP waste = AP for barbarians that did not die.",
    "ap_barb": "Barbarian AP", "ap_step": "− per follow-up", "ap_min": "Minimum", "ap_kahar": "Kahar AP", "show_waste": "AP waste in march bar (next to chain)",
    "feed_settle": "Feed only after", "feed_age": "Hide march after (unused)", "feed_per_march": "Only 1 entry per march (newest report)", "feed_more": "More data: acclaim + Σ whole march on the right (KP, trade, acclaim in period)", "live": "Live (every 5 s)", "feed_merge": "Same enemy = one battle (e.g. 4 marches together)",
    "calc_every": "Recalculate every", "calc_info": "In big fights reports change all the time. The app re-reads running reports and recalculates only every X seconds – markers still come instantly. Higher = less load.",
    "march_kind": "Bar shows", "mk_auto": "Automatic", "mk_pvp": "PvP only", "mk_pve": "Barbarians only", "chain_gap": "Chain ends after",
    "all_on": "Overlay (everything)", "all_on_info": "On: overlay, march bar, feed and pop-ups run (as set in the Overlay tab).",
    "all_off_info": "Off: all overlay windows and pop-ups are off. Ctrl+Alt+O turns them back on.", "ov_settings": "Overlay settings",
    "icon_px": "Picture size", "hero_one": "Show only the first commander", "trade_fmt": "Show trade as", "tf_pct": "184 %", "tf_ratio": "1.84:1",
    "al_main": "Overlay", "al_toast": "Pop-ups",
    "al_dur_army": "Show army expansion", "al_dur_other": "Show all others", "buff_popup": "Also as pop-up",
    "toast_place": "Set pop-up position", "toast_drag": "Drag me where pop-ups should appear", "toast_drag2": "Then click “Done” – a test pop-up follows.", "done": "Done",
    "exp_title": "50 % army expansion (from your battle reports)", "exp_info": "With 50 % expansion a march starts with more than 400K troops. The app checks the newest report (last 3 h) and shows in the overlay whether your 50 % is still active.",
    "exp_show": "Show in overlay", "exp_alert": "Alert when the 50 % is gone", "exp_limit": "From how many troops = 50 %:", "exp_on": "50 % active", "exp_off": "without 50 %",
    "exp_gone": "50 % expansion gone!", "exp_troops": "March only {n} troops", "exp_now_on": "Now: active (%s)", "exp_now_off": "Now: not active (%s)", "exp_none": "No report in the last 3 h yet.",
    "rok_only": "Only open with Rise of Kingdoms", "rok_only_info": "Together with “Start with Windows”: the app waits invisibly and only opens when RoK runs. Close RoK and app + overlay disappear again.",
    "rok_now_on": "RoK is running ✓", "rok_now_off": "RoK is not running",
    "metric_lab_col": "Names in the color too", "metric_col_info": "Color dots: own color per value (A = default, trade then green/red). Also used in the feed (KP, acclaim).", "order_title": "Order in overlay", "order_info": "Move with ▲ ▼ – e.g. acclaim above KP trade. New values are added at the bottom.",
    "hk_title": "Hotkeys", "hk_set_info": "Click into the field and press the new combination (e.g. Ctrl+Shift+F2). Works in game too. ✖ = used by another program.",
    "hk_overlay_l": "Overlay on/off", "hk_reset_l": "New session", "hk_click_l": "Click-through on/off", "hk_busy": "in use", "hk_reset_all": "Default (Ctrl+Alt+O/R/D)",
    "hk_need_mod": "Please combine with Ctrl, Alt or Shift",
    "pp_title": "Pop-ups", "pp_info": "Choose what should also appear as a pop-up (like after a battle). Several come one after another. Set the position with the button below.",
    "pp_battle": "Battle", "pp_ball": "New ball marker", "pp_marker": "Other markers", "pp_mention": "Your name in a marker", "pp_army": "Army expansion ended",
    "pp_buff": "Other buffs ended", "pp_exp": "50 % expansion gone", "pp_scout": "Scouted", "pp_hosp": "Hospital", "pp_rank": "Lost Kingdom rank", "pp_bld": "Buildings / flags", "pp_kbuff": "Kingdom buff activated",
    "pp_test": "Test all enabled",
    "ovt_march": "March bar", "ovt_feed": "Feed & performance", "look_title": "Look", "goals_title": "Daily goals", "march_show": "Show march bar",
    "perf_title": "Performance", "perf_tips": "Stay smooth: opacity 100 % (transparency costs Windows the most) · only the windows you need · RoK in windowed/borderless mode · set “Recalculate every” to 10 s in big fights.",
    "as_marker": "Markers", "as_buffs": "Buffs & 50 %", "as_msgs": "Messages", "as_bld": "Buildings", "as_popups": "Pop-ups", "as_test": "Sound & test",
    "pp_color": "Colour (A = default)",
    "streak_gap": "Streak max. pause", "streak_info": "🔗 Battle streak: all rounds of the same march are added up (like “Data Summary” in game) – even while standing still. Only when you send the march out again does it start at 0.",
    "md_export": "Export reports for Claude",
    "md_parts": "Current battle streak: {h} of {n} parts in the mail folder.", "md_parts_miss": "Parts are missing – open the report once in game, then RoK downloads them and the number is right.",
    "tab_marches": "Marches", "sub_marches": "How good each of your marches is – short and simple.", "r_30d": "30 days",
    "mt_pair": "March", "mt_n": "Fights", "mt_kp": "Kill points", "mt_kills": "Kills", "mt_acc": "Acclaim", "mt_dead": "Dead", "mt_trade": "Trade",
    "mt_total_kp": "Total kill points", "mt_meta_kp": "{n} fights · {m} marches", "mt_ratio": "dead ratio", "mt_trade_l": "trade", "mt_per_fight": "KP per fight",
    "mt_hint": "Click a column = sort · Kills = enemy dead + severely wounded", "march_vals": "Values",
    "mv_kp": "KP", "mv_kills": "Kills", "mv_acc": "Acclaim", "mv_trade": "Trade", "mv_dead": "Dead", "mv_n": "Fights",
    "tab_start": "Start", "sub_start": "Status, overlay and link to your data.", "open_site": "All details on the website", "h_quick": "Quick overlay switches",
    "h_active": "Active now: {n}", "h_uploaded": "Last upload {t} ({n} rows)", "h_upload_none": "Nothing uploaded yet", "h_upload_off": "Uploading is off (settings)",
    "card_modules": "Modules", "mod_feed": "Battle feed (last battles)", "mod_toast": "Pop-up after every battle", "mod_march": "March bar (next to marches)",
    "mod_click": "Click-through (mouse goes to game)", "mod_feed_pve": "Feed also with barbarians/NPC", "feed_n": "Feed battles", "march_n": "Marches",
    "march_gap": "Row spacing", "goal_today": "Goal today", "victory": "Victory", "defeat": "Defeat", "kill_count": "Kill Count", "trade": "Trade",
    "feed_empty": "No battle yet", "march_empty": "No marches yet", "march_auto": "Automatic (last used)",
    "march_info": "March bar: drag it left of the march list in the game, adjust row spacing. Right-click a row = choose march.",
    "hk_info": "Hotkeys (also in game): Ctrl+Alt+O overlay on/off · Ctrl+Alt+R new session · Ctrl+Alt+D click-through on/off",
    "ct_on": "Click-through ON – Ctrl+Alt+D to turn off", "ct_off": "Click-through off – overlay can be moved again",
    "tab_home": "Overview", "sub_home": "Your stats and the latest ball markers at a glance.", "h_last": "Last battle & period",
    "h_nomarch": "No PvP enemy yet – after your next battle you see their marches here.", "h_march_info": "{e}: {n} different marches in the last 7 days",
    "h_noball": "No ball marker yet. New ones appear here and in the overlay.", "off": "Off",
    "now_active": "active now", "acc_focus": "Account:", "f_auto": "Automatic", "f_all": "All", "add_id": "Add ID (e.g. new pilot account)", "add_btn": "Link as pilot", "add_alt": "As alt account",
    "ov_source": "Numbers from", "src_web": "Website", "src_local": "PC only", "ov_style": "Style", "st_tiles": "Tiles", "st_list": "List", "st_bar": "Bar",
    "ov_balls": "Ball markers", "ov_ball_n": "Ball markers in overlay", "mk_clear": "Delete all", "mk_keep": "Keep ball markers",
    "title": "Wiz fan Club App", "tab_conn": "Connect", "tab_acc": "Accounts", "tab_ov": "Overlay", "tab_set": "Settings",
        "site": "Website address", "code": "Code from the website", "pair": "Connect", "connected": "Connected as {n}",
        "not_conn": "Not connected. On the website open “Connect the app” (/uploader.html), create a code and enter it here.",
        "disconnect": "Disconnect", "open_page": "Open page",
        "acc_info": "These accounts were found in your mailcache. Link the ones you own – only their battles count.",
        "c_id": "Governor ID", "c_name": "Name", "c_mails": "Reports", "c_last": "Last", "c_state": "Status",
        "bind": "Link", "unbind": "Unlink", "bound": "linked ✔", "free": "–", "refresh": "Refresh",
        "need_conn": "Please connect first.", "pick_acc": "Please select an account in the list.",
        "ov_show": "Show overlay", "ov_lock": "Lock position", "ov_alpha": "Opacity", "ov_range": "Time range",
        "ov_since": "Since (YYYY-MM-DD)", "ov_values": "Shown values", "ov_reset": "Restart session", "ov_size": "Size",
        "ov_pvp_only": "KP and trades from PvP only", "ov_hint": "Drag the overlay with the mouse. Right-click = menu. Run the game in windowed or borderless mode, otherwise it covers the overlay.",
        "r_session": "Session", "r_today": "Today", "r_1h": "1 h", "r_2h": "2 h", "r_4h": "4 h", "r_12h": "12 h", "r_14d": "14 days", "r_24h": "24 h", "r_2d": "2 days", "r_3d": "3 days", "r_4d": "4 days", "r_5d": "5 days", "r_6d": "6 days", "r_7d": "7 days", "r_since": "Since date (e.g. KvK start)", "r_all": "All",
        "m_kp": "KP", "m_kp_all": "Total KP", "m_kp_last": "KP last battle", "m_kp_trade": "KP trade", "m_loss_trade": "Loss trade",
        "m_power_trade": "Power trade", "m_dead": "Own dead", "m_severe": "Own severely wounded", "m_wounded": "Own slightly wounded",
        "m_enemy_out": "Enemies taken out", "m_enemy_dead": "Enemies dead", "m_pvp": "PvP battles", "m_pve": "PvE battles", "m_kph": "KP per hour",
        "m_last_enemy": "Last enemy", "m_enemy_marches": "Enemy's marches", "m_last_marches": "Enemy marches in last battle",
        "m_barb": "Barbarians killed", "m_barb_hits": "Barbarian battles", "m_barb_lvl": "Highest barbarian level", "m_forts": "Kahar defeated", "m_ap_used": "AP used", "m_ap_waste": "AP waste", "m_chain_avg": "Avg chain", "m_acclaim": "Acclaim", "m_acc_all": "Total acclaim",
        "folders": "Game folders (containing save\\mailcache)", "add": "Add…", "remove": "Remove", "detect": "Search automatically",
        "upload": "Upload battle reports of linked IDs", "upload_days": "First time only the last days",
        "upload_hint": "Not needed if the old uploader (rok_kampf_upload.py) is already running.", "upload_off": "Uploading needs rok_kampf_upload.py in the same folder.",
        "autostart": "Start with Windows", "start_min": "Start minimized", "lang": "Language", "save": "Save",
        "status_scan": "Reading mailcache… {n} files", "status_ok": "{b} battle reports · last {t}", "status_nofolder": "No game folder found – add one under Settings.",
        "uploaded": "{n} battles uploaded", "err": "Error", "menu_values": "Values", "menu_range": "Time range", "menu_hide": "Hide", "menu_main": "Open app",
        "no_data": "no battles yet",
    },
}
METRICS = ["m_kp", "m_kp_all", "m_kp_trade", "m_loss_trade", "m_power_trade", "m_dead", "m_severe",
           "m_enemy_dead", "m_pvp", "m_kph", "m_last_enemy", "m_enemy_marches", "m_last_marches", "m_barb", "m_forts", "m_acclaim", "m_acc_all", "m_ap_used", "m_ap_waste", "m_chain_avg", "m_gems", "m_gems_all", "m_rss",
           "m_boss", "m_boss_all", "m_gems_boss", "m_gems_sum", "m_speed", "m_frenzy", "m_forts_all", "m_kahar", "m_barb_all",
           "m_gems_loot_all", "m_gems_sum_all", "m_ap_gain", "m_ap_net", "m_ap_mine",
           "m_ap_diff_w", "m_ap_diff_d", "m_ap_diff_m", "m_forts_main", "m_forts_farms", "m_forts_tot"]
M_FIGHT = ["m_kp", "m_kp_trade", "m_kp_all", "m_acclaim", "m_acc_all", "m_dead", "m_severe", "m_enemy_dead", "m_loss_trade", "m_power_trade",
           "m_kph", "m_pvp", "m_last_enemy", "m_enemy_marches", "m_last_marches", "m_frenzy"]
M_OFF = ["m_barb", "m_barb_all", "m_chain_avg", "m_forts", "m_forts_all", "m_forts_main", "m_forts_farms", "m_forts_tot", "m_kahar", "m_ap_diff_w", "m_ap_diff_d", "m_ap_diff_m", "m_boss", "m_boss_all", "m_ap_mine", "m_ap_used", "m_ap_waste", "m_ap_gain", "m_ap_net",
         "m_gems", "m_gems_all", "m_gems_boss", "m_gems_loot_all", "m_gems_sum", "m_gems_sum_all", "m_rss", "m_speed"]
# Werte-Auswahl in kleinen Bloecken (zusammengehoerige Werte kurz untereinander): (Modus, Titel-Schluessel, Werte)
# v1.8.4: in jedem Block steht der Gesamt-Wert (seit Beginn) oben, darunter der Zeitraum-Wert
M_GROUPS = [("fight", "mg_kp", ["m_kp_all", "m_kp", "m_kph"]),
            ("fight", "mg_acc", ["m_acc_all", "m_acclaim"]),
            ("fight", "mg_trade", ["m_kp_trade", "m_loss_trade", "m_power_trade"]),
            ("fight", "mg_loss", ["m_dead", "m_severe", "m_enemy_dead"]),
            ("fight", "mg_enemy", ["m_pvp", "m_last_enemy", "m_enemy_marches", "m_last_marches"]),
            ("fight", "mg_frenzy", ["m_frenzy"]),
            ("off", "mg_barb", ["m_barb_all", "m_barb", "m_chain_avg"]),
            ("off", "mg_forts", ["m_forts_all", "m_forts", "m_forts_main", "m_forts_farms", "m_forts_tot", "m_kahar"]),
            ("off", "mg_baulur", ["m_boss_all", "m_boss"]),
            ("off", "mg_gems", ["m_gems_sum_all", "m_gems_sum", "m_gems_all", "m_gems", "m_gems_loot_all", "m_gems_boss"]),
            ("off", "mg_ap", ["m_ap_mine", "m_ap_diff_w", "m_ap_diff_d", "m_ap_diff_m", "m_ap_net", "m_ap_used", "m_ap_gain", "m_ap_waste"]),
            ("off", "mg_misc", ["m_rss", "m_speed"])]
RANGES = ["r_session", "r_1h", "r_2h", "r_4h", "r_12h", "r_today", "r_24h", "r_2d", "r_3d", "r_4d", "r_5d", "r_6d", "r_7d", "r_14d", "r_30d", "r_since", "r_all"]


def parse_since(txt):
    """'2026-12-01' oder '2026-12-01 18:30' (auch 01.12.2026 18:30) -> Zeitstempel oder None."""
    t = str(txt or "").strip()
    for f in ("%Y-%m-%d %H:%M", "%Y-%m-%d", "%d.%m.%Y %H:%M", "%d.%m.%Y", "%d.%m.%y %H:%M", "%d.%m.%y"):
        try:
            return datetime.strptime(t, f).timestamp()
        except ValueError:
            pass
    return None


def range_since_ts(rng, since_txt, session_start, now=None):
    """Zeitraum-Schluessel -> Start-Zeitstempel (Stunden, Tage, Heute, Session, seit Datum + Uhrzeit, alles)."""
    now = now or time.time()
    if rng == "r_session":
        return session_start
    if rng == "r_today":
        return datetime.combine(date.today(), datetime.min.time()).timestamp()
    m = re.match(r"r_(\d+)h$", str(rng))
    if m:
        return (now - int(m.group(1)) * 3600) // 60 * 60
    if range_days(rng):
        return (now - range_days(rng) * 86400) // 600 * 600     # auf 10 Min gerundet -> Zahlen springen nicht
    if rng == "r_since":
        return parse_since(since_txt) or 0
    return 0


def range_days(rng):
    """r_24h -> 1, r_2d -> 2 ... r_7d -> 7, sonst None"""
    if rng == "r_24h":
        return 1
    m = re.match(r"r_(\d+)d$", str(rng))
    return int(m.group(1)) if m and int(m.group(1)) <= 30 else None

DEFAULT_CFG = {
    "api_base": "https://wiz-fanclub.vercel.app", "token": "", "user_name": "", "lang": "de",
    "game_folders": [], "links": [],
    "overlay": {"show": True, "x": 60, "y": 60, "alpha": 0.85, "locked": False, "size": 11,
                "metrics": ["m_kp", "m_kp_trade", "m_loss_trade", "m_dead", "m_kp_last"],
                "range": "r_session", "since": "", "pvp_only": True, "count_pilot": False, "ball_n": 3, "style": "tiles", "source": "web", "focus": "auto", "mk_mode": "ball",
                "feed": True, "feed_n": 4, "feed_pve": False, "toast": True, "march": False, "march_n": 4, "march_gap": 96,
                "march_slots": [None] * 7, "march_vals": ["kp", "trade"], "march_reset": "last", "goal_kp": 0, "icons": True, "spacing": 7, "mk_coords": True, "clickthrough": False},
    "upload": None, "upload_days": 14, "start_min": False,
    "alerts": {"buff_army": True, "buff_attack": True, "buff_def": True, "buff_shield": False, "buff_sound": "sirene",
               "bld": True, "bld_filter": "", "bld_sound": "glocke", "show_min": 10, "overlay": True, "volume": 80,
               "msg_scout": True, "msg_rank": True, "msg_hosp70": True, "msg_hosp85": True, "msg_hospdead": True,
               "scout_sound": "doppel", "rank_sound": "glocke", "hosp_sound": "sirene"},
    "markers": {"filter": "all", "sort": "new", "keep_ball": 5, "words": "ball, garrison, garni, stack, def, rally", "sound": True, "overlay": True,
                "rules": [{"name": "Ball", "words": "ball, stack, ballen", "sound": "alarm"},
                          {"name": "Rally", "words": "rally, ralli, hit, angriff, attack", "sound": "doppel"},
                          {"name": "Garnison", "words": "garrison, garni, gar, def, verteidig", "sound": "glocke"},
                          {"name": "Runen", "words": "rune, runes, runen, rn", "sound": "ding"}],
                "my_names": "", "mention_sound": "sirene", "snippets": ["BALL HERE", "RALLY 1", "GARNI PASS 7", "ALL TO ALTAR"],
                "other_sound": "ding",
                "alarm_all": False, "show_min": 10},
}


def load_cfg():
    cfg = json.loads(json.dumps(DEFAULT_CFG))
    try:
        with open(CFG_FILE, encoding="utf-8") as f:
            user = json.load(f)
        ov = user.pop("overlay", {})
        mk = user.pop("markers", {})
        al = user.pop("alerts", {})
        cfg.update(user); cfg["overlay"].update(ov); cfg["markers"].update(mk); cfg["alerts"].update(al)
        rl = cfg["markers"].get("rules") or []
        if len(rl) == 3:                                             # v0.20: 4. Art Runen
            rl.append({"name": "Runen", "words": "rune, runes, runen, rn", "sound": "ding"})
        if cfg.get("api_base", "").rstrip("/") == "https://rok-scanner.vercel.app":   # v0.30: alte Standard-Adresse gibt es nicht
            cfg["api_base"] = "https://wiz-fanclub.vercel.app"
        if not cfg.get("p54"):                                        # v0.54: PvE ohne Ball-Marker / Army Expansion (je Modus einstellbar)
            po = (cfg.get("profiles") or {}).get("off")
            if isinstance(po, dict) and "mod_off" not in po:
                po["mod_off"] = ["markers", "exp"]
            if cfg.get("mode") == "off" and "mod_off" not in cfg["overlay"]:
                cfg["overlay"]["mod_off"] = ["markers", "exp"]
            cfg["p54"] = True
        if not cfg.get("p49"):                                        # v0.49: Werte entfernt (KP letzter Kampf, Leichtverw. …); PvE-Maersche automatisch
            for o in [cfg["overlay"]] + list((cfg.get("profiles") or {}).values()):
                if isinstance(o, dict) and isinstance(o.get("metrics"), list):
                    o["metrics"] = [m for m in o["metrics"] if m in METRICS]
            po = (cfg.get("profiles") or {}).get("off")
            if isinstance(po, dict):
                po["march_slots"] = [None] * 7; po["march_kind"] = "pve"
            if cfg.get("mode") == "off":
                cfg["overlay"]["march_slots"] = [None] * 7; cfg["overlay"]["march_kind"] = "pve"
            cfg["p49"] = True
        if not cfg.get("f48"):                                        # v0.48: Standard-Charakter = Main (nicht der gerade gespielte)
            mn = next((x for x in cfg.get("links", []) if x.get("kind") == "main"), None)
            if mn and str(cfg["overlay"].get("focus", "auto")) == "auto":
                cfg["overlay"]["focus"] = str(mn["governor_id"])
            cfg["f48"] = True
        if not cfg.get("sg44"):                                      # v0.44: Streak ueber Truppen, Zeit nur noch als lange Grenze
            cfg["overlay"]["streak_gap"] = 1800; cfg["sg44"] = True
        if cfg["overlay"].get("march_reset") == "fight":              # v0.28: Gefecht-Modus entfernt -> aktuellster Bericht
            cfg["overlay"]["march_reset"] = "last"
        if len(rl) >= 3 and rl[2].get("name") == "Sammeln":          # v0.19: 3. Art ist jetzt Garnison
            rl[2] = {"name": "Garnison", "words": "garrison, garni, gar, def, verteidig", "sound": "glocke"}
    except Exception:
        pass
    if not cfg["game_folders"]:                         # alte config.json des Uploaders uebernehmen
        try:
            with open(os.path.join(HERE, "config.json"), encoding="utf-8") as f:
                old = json.load(f)
            cfg["game_folders"] = [g["path"] for g in old.get("game_folders", []) if g.get("path")]
        except Exception:
            pass
    if not cfg["game_folders"]:
        cfg["game_folders"] = detect_folders()
    if not cfg.get("upload_v16"):          # v0.16: sofort selbst hochladen (auch wenn der Uploader laeuft) -> Website ist gleich aktuell
        cfg["upload"], cfg["upload_v16"] = True, True
    if cfg.get("upload") is None:          # erster Start: eigener Uploader da (config.json mit Schluessel)? Dann macht der das.
        own = False
        try:
            with open(os.path.join(HERE, "config.json"), encoding="utf-8") as f:
                own = bool(json.load(f).get("supabase_key"))
        except Exception:
            pass
        cfg["upload"] = not own
    return cfg


def save_cfg(cfg):
    try:
        with open(CFG_FILE, "w", encoding="utf-8") as f:
            json.dump(cfg, f, ensure_ascii=False, indent=1)
    except OSError as e:
        log("config speichern: %s" % e)


def detect_folders():
    found = []
    subs = ["Rise of Kingdoms Game", r"Spiele\Rise of Kingdoms Game", r"Games\Rise of Kingdoms Game", r"ROK Viet\Rise of Kingdoms Game",
            r"Program Files (x86)\Rise of Kingdoms\Rise of Kingdoms Game", r"Program Files\Rise of Kingdoms\Rise of Kingdoms Game",
            r"Program Files (x86)\Rise of Kingdoms Game", r"Spieleplattformen\Rise of Kingdoms Game",
            r"Program Files (x86)\Steam\steamapps\common\Rise of Kingdoms", r"SteamLibrary\steamapps\common\Rise of Kingdoms"]
    for d in "CDEFGH":
        for s in subs:
            p = "%s:\\%s" % (d, s)
            if os.path.isdir(os.path.join(p, "save", "mailcache")) and p not in found:
                found.append(p)
    return found


# ---------------------------------------------------------------- Mailcache lesen (gleiches Format wie der Uploader)
def _rd(b, i):
    if i >= len(b):
        return None, i
    t = b[i]; i += 1
    if t == 4:
        n = struct.unpack_from("<I", b, i)[0]; i += 4
        return b[i:i + n].decode("utf-8", "replace"), i + n
    if t == 3:
        return struct.unpack_from(">d", b, i)[0], i + 8
    if t == 1:
        return bool(b[i]), i + 1
    if t == 2:
        return None, i
    if t == 5:
        d = {}
        while i < len(b) and b[i] != 0xFF:
            k, i = _rd(b, i)
            v, i = _rd(b, i)
            if isinstance(v, float) and v.is_integer():
                v = int(v)
            if isinstance(k, float):
                k = int(k)
            d[str(k)] = v
        return d, i + 1
    raise ValueError("Typ %d" % t)


_OWNER_RE = re.compile(rb"player_(\d{5,12})")
_MARK_RE = re.compile(rb"(?i)mark|sign|flag")


def read_mail(path):
    with open(path, "rb") as f:
        return read_mail_bytes(f.read())


def read_mail_bytes(b):
    start = b.find(b"\x05\x04")
    while 0 <= start <= 32:
        n = struct.unpack_from("<I", b, start + 2)[0] if start + 6 <= len(b) else 0
        if 0 < n < 64:
            return _rd(b, start)[0]
        start = b.find(b"\x05\x04", start + 1)
    return None


def _n(d, k):
    v = (d or {}).get(k) if isinstance(d, dict) else None
    return v if isinstance(v, (int, float)) else 0


def _parent_of(mail, content):
    """ID des Hauptberichts (Battle Streak) – Feldname im Spiel nicht sicher, daher alle Kandidaten."""
    for d in (mail, mail.get("body") or {}, content or {}):
        if not isinstance(d, dict):
            continue
        for k, v in d.items():
            kl = str(k).lower()
            if ("parent" in kl or "streak" in kl or kl in ("pid_mail", "groupid", "gid")) and v not in (None, "", 0, "0") \
                    and not isinstance(v, (dict, list)):
                return v
    return None


def summarize(mail):
    """Kleine Zusammenfassung eines Kampfberichts fuer das Overlay (oder None)."""
    if not isinstance(mail, dict) or mail.get("type") != "Battle":
        return None
    c = (mail.get("body") or {}).get("content") or {}
    me = c.get("SelfChar") or {}
    pid = me.get("PId")
    if not isinstance(pid, int):
        return None
    t = c.get("Bts") or mail.get("time") or 0
    if isinstance(t, (int, float)) and t > 1e14:
        t = t / 1e6
    out = {"id": str(mail.get("id")), "pid": pid, "name": me.get("PName"), "t": int(t or 0), "arch": mail.get("box") == "Archive", "fights": [],
           "par": str(_parent_of(mail, c) or mail.get("id")),       # Battle Streak: alle Teil-Berichte haengen am Hauptbericht
           "cno": int(mail.get("childNo") or 0),                      # Teil-Nr. in der Streak (1, 2, 3 …)
           "h": [me.get("HId") or 0, me.get("HId2") or 0]}                      # eigene Kommandanten (= welcher Marsch)
    if c.get("Role") == "dungeon" and str(c.get("RoomId") or "").isdigit() and int(c.get("RoomId")) > 0:
        out["aoo"] = int(c.get("RoomId"))                    # v1.8.5: Ark of Osiris (eigene Instanz-Karte, RoomId = Match)
    for a in (c.get("Attacks") or {}).values():
        if not isinstance(a, dict):
            continue
        en = a.get("CIdt") or {}
        own, opp = a.get("Damage") or {}, a.get("Kill") or {}
        pvp = isinstance(en.get("PId"), int) and en.get("PId") > 0 and bool(en.get("PName"))
        out["fights"].append([1 if pvp else 0, _n(own, "KillScore"), _n(opp, "KillScore"), _n(own, "Death"), _n(own, "BadHurt"),
                              _n(own, "Hurt"), _n(opp, "Death"), _n(opp, "BadHurt"), _n(own, "Power"), _n(opp, "Power"),
                              (en.get("PName") or "") if pvp else "",
                              en.get("PId") if pvp else 0, en.get("HId") or 0, en.get("HId2") or 0,   # Gegner + seine 2 Kommandanten = ein Marsch
                              en.get("NpcBType") if isinstance(en.get("NpcBType"), int) else 0,          # NPC-Art (1 = Barbar, 41 = Fort ...)
                              ((en.get("NpcType") - 100) if (not pvp and en.get("NpcBType") == 2 and isinstance(en.get("NpcType"), int) and 100 < en.get("NpcType") <= 199)
                               else (en.get("HLv") if (not pvp and isinstance(en.get("HLv"), int)) else 0)),  # NPC-Level (Fort: aus NpcType)
                              1 if a.get("NpcKillLoot") else 0,                                          # Beute bekommen = besiegt
                              _n(own, "Cnt"), _n(opp, "Cnt"),                                            # Resttruppen (Sieg/Niederlage)
                              _n(own, "Contribute") or _n(own, "WarExploits")])                          # Acclaim (Verdienst), wie im Uploader
        out["init"] = max(out.get("init", 0), _n(own, "InitMax"))
    for a in (c.get("Attacks") or {}).values():          # Ort des Kampfes (fuer „Flagge brennt“ mit Koordinaten)
        pos = a.get("Pos") if isinstance(a, dict) else None
        if isinstance(pos, dict) and pos.get("X"):
            out["xy"] = [int(float(pos.get("X") or 0) / 6), int(float(pos.get("Y") or 0) / 6)]
            break
    sov = c.get("SOv") if isinstance(c.get("SOv"), dict) else {}
    oov = c.get("OOv") if isinstance(c.get("OOv"), dict) else {}
    out["init"] = max(out.get("init", 0), _n(sov, "InitMax"), _n(sov, "Max"))       # Truppen beim Start (50 % Expansion -> 400K+)
    if sov and ("Cnt" in sov or "Remain" in sov):
        out["rem"] = _n(sov, "Cnt") or _n(sov, "Remain")                              # "Remaining" aus Data Summary
    # Truppen am Anfang / Ende DIESER Runde (fuer Battle Streak: naechste Runde beginnt genau mit dem Rest der vorigen)
    mx = [_n(a.get("Damage") or {}, "Max") for a in (c.get("Attacks") or {}).values() if isinstance(a, dict)]
    cn = [_n(a.get("Damage") or {}, "Cnt") for a in (c.get("Attacks") or {}).values() if isinstance(a, dict)]
    st = _n(sov, "Max") or (max(mx) if mx else 0)
    en = (_n(sov, "Cnt") if sov and "Cnt" in sov else 0) or (min([x for x in cn if x] or [0]))
    if st:
        out["st"], out["en"] = st, en
    # Marsch-ID: jeder losgeschickte Marsch bekommt im Spiel eine eigene Objekt-Nr. (STs) – steht schon LIVE in jeder Runde,
    # auch wenn parentId/childNo noch fehlen. Gleiche Marsch-ID = gleiche Battle Streak (1:1 geprueft).
    sts = c.get("STs") if isinstance(c.get("STs"), dict) else {}
    mo = next((k for k, v in sts.items() if isinstance(v, dict) and v.get("PId") == pid), None) or (sorted(sts)[0] if sts else None)
    if mo:
        out["mo"] = str(mo)
    if sov and out["fights"]:
        # Die Runden (19-1, 18-1 …) sind im Spiel oft nur die letzten paar. Die HAUPTZAHL steht in "Data Summary".
        # -> Unterschied als eine Ausgleichs-Zeile anhaengen, damit alle Summen genau die Hauptzahl ergeben.
        fs = out["fights"]
        tot = lambda i: sum(f[i] for f in fs)
        want = {1: _n(sov, "KillScore"), 2: _n(oov, "KillScore"), 3: _n(sov, "Death") or _n(sov, "Dead"), 4: _n(sov, "BadHurt"),
                5: _n(sov, "Hurt"), 6: _n(oov, "Death") or _n(oov, "Dead"), 7: _n(oov, "BadHurt"),
                19: _n(sov, "Contribute") or _n(sov, "WarExploits")}
        fix = [1 if any(f[0] for f in fs) else 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, "", 0, 0, 0, 0, 0, 0, 0, 0, 0]
        changed = False
        for i, v in want.items():
            if v and v > tot(i):
                fix[i] = v - tot(i); changed = True
        if changed:
            fix.append("sum")                            # Markierung: keine eigene Runde, nur Ausgleich zur Hauptzahl
            fs.append(fix)
        out["sum_kp"] = want[1] or tot(1)
    return out


def dedupe_streaks(battles):
    """Battle Streak: Hat der Hauptbericht schon die Summe aller Teil-Berichte, die Teil-Berichte nicht nochmal zaehlen."""
    by_par = {}
    for b in battles:
        p = b.get("par")
        if p and p != b["id"]:
            by_par.setdefault(p, []).append(b)
    if not by_par:
        return list(battles)
    skip = set()
    ids = {b["id"]: b for b in battles}
    for p, kids in by_par.items():
        par = ids.get(p)
        if not par:
            continue
        pk = sum(f[1] for f in par["fights"])
        ck = sum(f[1] for k in kids for f in k["fights"])
        if pk and pk >= ck * 0.95:                       # Hauptbericht enthaelt die Teil-Berichte schon
            skip.update(k["id"] for k in kids)
    return [b for b in battles if b["id"] not in skip]


def owner_of(mail):
    rc = str((mail or {}).get("receiver") or "")
    if rc.startswith("player_") and rc[7:].isdigit():
        return int(rc[7:])
    return None


# ---------------------------------------------------------------- Toene (werden beim Start erzeugt, keine Dateien noetig)
import math, wave, io as _io
import io, base64
SOUNDS = ["alarm", "sirene", "doppel", "glocke", "ding", "tief", "aus"]

# Jeder Alarm bekommt eigenen Ton, Lautstaerke, Dauer (Reiter „Sounds“). alt = frueherer gemeinsamer Schluessel in cfg["alerts"]
SND_GROUPS = [
    ("snd_g_marker", [("mention", "📣", "snd_i_mention", "sirene", ("m", "mention_sound")), ("other", "📍", "snd_i_other", "ding", ("m", "other_sound"))]),
    ("snd_g_buffs", [("army", "🪖", "bf_army", "sirene", ("a", "buff_sound")), ("attack", "⚔", "bf_attack", "sirene", ("a", "buff_sound")),
                     ("def", "🛡", "bf_def", "sirene", ("a", "buff_sound")), ("shield", "🕊", "bf_shield", "sirene", ("a", "buff_sound")),
                     ("exp", "🪖", "pp_exp", "sirene", ("a", "buff_sound")), ("kbuff", "💚", "kb_heal", "ding", None)]),
    ("snd_g_msgs", [("scout", "🔭", "msg_scout", "doppel", ("a", "scout_sound")), ("rank", "🏆", "msg_rank", "glocke", ("a", "rank_sound")),
                    ("hosp70", "🏥", "msg_hosp70", "sirene", ("a", "hosp_sound")), ("hosp85", "⚠", "msg_hosp85", "sirene", ("a", "hosp_sound")),
                    ("hospdead", "💀", "msg_hospdead", "sirene", ("a", "hosp_sound"))]),
    ("snd_g_bld", [("bld_won", "🏰", "snd_i_bld_won", "glocke", ("a", "bld_sound")), ("bld_lost", "💥", "snd_i_bld_lost", "glocke", ("a", "bld_sound")),
                   ("bld_other", "🏳", "snd_i_bld_other", "glocke", ("a", "bld_sound"))]),
    ("snd_g_battle", [("battle", "⚔", "snd_i_battle", "aus", None), ("dead_march", "☠", "snd_i_dead_march", "aus", None)]),
    ("tm_title", [("timer", "⏱", "snd_i_timer", "glocke", None), ("burn", "🔥", "snd_i_burn", "glocke", None)]),
    ("snd_g_pve", [("frenzy", "🔥", "snd_i_frenzy", "sirene", None), ("boss", "👹", "snd_i_boss", "aus", None)]),
    ("snd_g_lead", [("lead", "📢", "snd_i_lead", "sirene", None)]),
]


def sound_dirs():
    """Ordner mit eigenen Toenen: mitgeliefert (app/sounds im Build) + selbst hochgeladen (App-Ordner/sounds)."""
    return [os.path.join(RES, "sounds"), os.path.join(HERE, "sounds"), os.path.join(DATA, "sounds")]


def sound_lib():
    """Alle eigenen Toene (.wav/.mp3) als [(name, pfad)] – jeder bekommt einen festen Knopf."""
    seen, out = set(), []
    for d in sound_dirs():
        try:
            for f in sorted(os.listdir(d)):
                if f.lower().endswith((".wav", ".mp3")) and f.lower() not in seen:
                    seen.add(f.lower()); out.append((f, os.path.join(d, f)))
        except OSError:
            pass
    return out
_SND = {}


def _tone(parts, vol=0.8, rate=22050):
    """parts: [(freq_start, freq_end, sekunden), ...]  freq 0 = Pause"""
    frames = bytearray()
    for f1, f2, dur in parts:
        n = int(rate * dur)
        ph = 0.0
        for i in range(n):
            f = f1 + (f2 - f1) * i / max(1, n)
            env = min(1.0, i / (rate * 0.01), (n - i) / (rate * 0.02))       # weich ein/aus
            v = 0 if f <= 0 else math.sin(ph) * env * vol
            ph += 2 * math.pi * f / rate
            frames += struct.pack("<h", int(v * 30000))
    b = _io.BytesIO()
    with wave.open(b, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(bytes(frames))
    return b.getvalue()


def sound_bytes(name, vol=0.8):
    k = (name, round(vol, 2))
    if k not in _SND:
        P = {"alarm": [(880, 880, .14), (0, 0, .05), (660, 660, .14), (0, 0, .05)] * 3,
             "sirene": [(500, 1100, .35), (1100, 500, .35)] * 2,
             "doppel": [(1046, 1046, .12), (0, 0, .07), (1046, 1046, .12)],
             "glocke": [(1318, 1318, .5)],
             "ding": [(1568, 1568, .18)],
             "tief": [(330, 330, .25), (0, 0, .08), (262, 262, .3)]}.get(name)
        if not P:
            return None
        _SND[k] = _tone(P, vol)
    return _SND[k]


def _safe(fn):
    try:
        fn()
    except Exception as e:
        log("sound: %s" % e)


# ---------- MuMu Player (Farmen): Mails per ADB in den App-Ordner spiegeln ----------
MUMU_DIR = "/sdcard/Android/data/com.lilithgame.roc.gp/files/GLGData/com_lilithgame_roc_gp/doc/mailcache"
NOWIN = 0x08000000 if os.name == "nt" else 0


def _adb(adb, *args, timeout=600):
    import subprocess
    r = subprocess.run([adb] + list(args), capture_output=True, timeout=timeout, creationflags=NOWIN)
    return r.returncode, r.stdout.decode("utf-8", "replace")


def find_adb(cfg):
    a = (cfg.get("mumu") or {}).get("adb")
    if a and os.path.isfile(a):
        return a
    import glob as _g
    for base in (r"C:\Program Files\Netease", r"D:\Program Files\Netease", r"C:\Program Files (x86)\Netease", r"D:\Netease", r"C:\Netease"):
        hits = _g.glob(os.path.join(base, "MuMu*", "**", "adb.exe"), recursive=True)
        if hits:
            return sorted(hits)[0]
    return None


def mumu_running():
    if os.name != "nt":
        return False
    try:
        import subprocess
        tl = subprocess.run(["tasklist", "/FO", "CSV", "/NH"], capture_output=True, timeout=15, creationflags=NOWIN).stdout.decode("utf-8", "ignore").lower()
        return "mumu" in tl or "nemu" in tl
    except Exception:
        return True


def mumu_folders(cfg):
    """Gespiegelte Farm-Ordner (wie ein Spielordner: <ordner>/save/mailcache)."""
    if not (cfg.get("mumu") or {}).get("on"):
        return []
    root = os.path.join(DATA, "mumu")
    try:
        return [os.path.join(root, d) for d in sorted(os.listdir(root)) if os.path.isdir(os.path.join(root, d, "save", "mailcache"))]
    except OSError:
        return []


def mumu_sync(cfg, status):
    """Jede laufende MuMu-Instanz: neue/geaenderte Mails holen (liest nur, aendert in MuMu nichts)."""
    if not mumu_running():
        status["msg"] = "off"; return
    adb = find_adb(cfg)
    if not adb:
        status["msg"] = "noadb"; return
    status["adb"] = adb
    ports = (cfg.get("mumu") or {}).get("ports") or [16384 + 32 * i for i in range(16)] + [7555]
    found = {}
    for port in ports:
        dev = "127.0.0.1:%d" % port
        try:
            _adb(adb, "connect", dev, timeout=10)
            rc, st = _adb(adb, "-s", dev, "get-state", timeout=10)
            if rc != 0 or "device" not in st:
                continue
            rc, txt = _adb(adb, "-s", dev, "shell", "find %s -name 'Persistent.Mail.*' -exec stat -c '%%n|%%s' {} +" % MUMU_DIR, timeout=300)
            if rc != 0:
                continue
            local = os.path.join(DATA, "mumu", str(port), "save", "mailcache")
            os.makedirs(local, exist_ok=True)
            need = []
            for line in txt.splitlines():
                if "|" not in line:
                    continue
                path, size = line.rsplit("|", 1)
                lp = os.path.join(local, path.rsplit("/", 1)[-1])
                if not os.path.exists(lp) or str(os.path.getsize(lp)) != size.strip():
                    need.append(path)
            if len(need) > 300:                                  # erstes Mal: ganzen Ordner auf einmal
                _adb(adb, "-s", dev, "pull", MUMU_DIR, os.path.dirname(local), timeout=3600)
            else:
                for i in range(0, len(need), 100):
                    _adb(adb, "-s", dev, "pull", *(need[i:i + 100] + [local]), timeout=600)
            found[port] = (len(txt.splitlines()), len(need))
        except FileNotFoundError:                                # adb.exe gerade weg (MuMu wird aktualisiert/beendet) -> naechstes Mal neu suchen
            log("MuMu: adb.exe nicht gefunden (%s) – naechster Versuch spaeter" % adb)
            status["msg"] = "noadb"; return
        except Exception as e:
            log("MuMu %d: %s" % (port, e))
    status.update(msg="ok", ports=found, t=time.time())


_MCI_N = [0]


SOUND_MASTER = {"on": True, "vol": 100}      # Haupt-Schalter + Haupt-Lautstaerke (Start / Sounds)


def play_file(path, vol=80, dur=0):
    """Ton (.wav / .mp3) ueber Windows-MCI. dur > 0 = HARTE Grenze: das Geraet spielt selbst nur bis dur ms
    ("play … from 0 to X"), kuerzere Toene werden bis dahin wiederholt. Danach ist garantiert Ruhe."""
    if not IS_WIN or not os.path.isfile(path):
        return
    import ctypes
    _MCI_N[0] += 1
    al = "wfc%d" % _MCI_N[0]
    buf = ctypes.create_unicode_buffer(128)

    def mci(c, out=False):
        rc = ctypes.windll.winmm.mciSendStringW(c, buf if out else None, 128 if out else 0, None)
        if rc:
            log("mci %s -> %d" % (c.split(" ")[0], rc))
        return rc
    opened = False
    try:
        if mci('open "%s" type mpegvideo alias %s' % (path, al)) != 0:
            import winsound
            winsound.PlaySound(path, winsound.SND_FILENAME)
            return
        opened = True
        mci("set %s time format milliseconds" % al)
        mci("setaudio %s volume to %d" % (al, max(0, min(1000, int(vol * 10)))))
        if not dur or float(dur) <= 0:
            mci("play %s wait" % al)
            return
        length = 0
        if mci("status %s length" % al, True) == 0:
            try:
                length = int(buf.value or 0)
            except ValueError:
                length = 0
        left = int(float(dur) * 1000)
        while left > 50:
            seg = min(left, length) if length > 0 else left
            mci("play %s from 0 to %d wait" % (al, seg))
            left -= seg
            if length <= 0:
                break
    finally:
        if opened:
            mci("stop %s" % al)
            mci("close %s" % al)


def _tone_file(name):
    """Eingebaute Toene als .wav im App-Ordner (volle Lautstaerke) -> laufen ueber denselben Weg wie eigene Toene."""
    d = os.path.join(DATA, "sounds_builtin"); os.makedirs(d, exist_ok=True)
    p = os.path.join(d, name + ".wav")
    if not os.path.isfile(p):
        data = sound_bytes(name, 1.0)
        if not data:
            return None
        with open(p, "wb") as f:
            f.write(data)
    return p


def play_sound(name, vol=80, dur=0):
    """Spielt einen Ton im Hintergrund (blockiert nichts). "file:<name>" = eigene Datei.
    dur = Sekunden: nach genau so langer Zeit ist der Ton weg (0 = einmal ganz). Haupt-Schalter/-Lautstaerke gelten immer."""
    if not name or name == "aus" or not SOUND_MASTER["on"]:
        return
    vol = max(0, min(100, vol * SOUND_MASTER["vol"] / 100.0))
    p = None
    if str(name).startswith("file:"):
        p = name[5:]
        if not os.path.isfile(p):                            # nur Dateiname gespeichert -> in den Sound-Ordnern suchen
            p = next((pp for f, pp in sound_lib() if f.lower() == os.path.basename(p).lower()), p)

    def run():
        try:
            pp = p or (_tone_file(name) if IS_WIN else None)
            if pp:
                play_file(pp, vol, dur)
        except Exception as e:
            log("sound: %s" % e)
    threading.Thread(target=run, daemon=True).start()


# ---------------------------------------------------------------- Marker-Mails (Koalitions-/Allianz-Marker)
import re
import re as _re
from collections import deque

_TXT_KEYS = ("desc", "content", "comment", "text", "msg", "remark", "note", "info", "word", "sign")


def _walk(o, key=""):
    if isinstance(o, dict):
        for k, v in o.items():
            yield k, v
            yield from _walk(v, k)
    elif isinstance(o, list):
        for v in o:
            yield from _walk(v, key)


def _pos(o):
    """Erste Koordinate (X/Y) irgendwo in der Mail."""
    for _k, v in _walk(o):
        if isinstance(v, dict):
            low = {str(k).lower(): x for k, x in v.items()}
            x, y = low.get("x", low.get("posx")), low.get("y", low.get("posy"))
            if isinstance(x, (int, float)) and isinstance(y, (int, float)) and (x or y):
                return round(float(x)), round(float(y))
    return None


_FANCY = str.maketrans({"ı": "i", "ʀ": "r", "ø": "o", "ɪ": "i", "ʟ": "l", "ᴍ": "m", "ɴ": "n", "ᴀ": "a", "ʙ": "b", "ᴄ": "c", "ᴅ": "d",
                        "ᴇ": "e", "ꜰ": "f", "ɢ": "g", "ʜ": "h", "ᴊ": "j", "ᴋ": "k", "ᴏ": "o", "ᴘ": "p", "ꞯ": "q", "ꜱ": "s", "ᴛ": "t",
                        "ᴜ": "u", "ᴠ": "v", "ᴡ": "w", "ʏ": "y", "ᴢ": "z", "ł": "l", "đ": "d", "ß": "ss", "æ": "ae", "œ": "oe", "ð": "d", "þ": "th"})


# Supabase (oeffentlicher Lese-Schluessel wie auf der Website – darf in die App, Schreiben geht nur ueber den Server)
SB_URL = "https://tqkhnicaiokyckiqwvpw.supabase.co"
SB_ANON = ("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRxa2huaWNhaW9reWNraXF3dnB3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE1Nzg0NjcsImV4cCI6MjEwNzE1NDQ2N30."
           "8bNhMl2ewyIKh_PqSvGKf34stNIbXfXiOhEPFXDOev0")


def open_path(p):
    """Ordner im Explorer oeffnen (nur Windows; sonst nichts)."""
    try:
        os.makedirs(p, exist_ok=True)
        if IS_WIN:
            os.startfile(p)
    except Exception as e:
        log("open_path: %s" % e)


def norm_name(t):
    """'Mıʀøx' -> 'mirox': Fantasie-Schriften, Akzente, Zeichen weg – damit Namen in Markern sicher erkannt werden."""
    import unicodedata
    t = unicodedata.normalize("NFKD", str(t or "").lower().translate(_FANCY))
    t = "".join(ch for ch in t if not unicodedata.combining(ch))
    return re.sub(r"[^a-z0-9]", "", t)


def _marker_num(body):
    """Marker-Nummer aus der Mail (Feldname mit index/num/seq …, Wert 1–50)."""
    for k, v in _walk(body):
        kl = str(k).lower()
        if isinstance(v, (int, float)) and float(v).is_integer() and 1 <= v <= 50 and \
                any(t in kl for t in ("index", "idx", "num", "seq", "slot", "order", "markid", "signid", "markno", "no")):
            return int(v)
    return None


def marker_of(mail):
    """Marker aus einer Mail lesen (oder None). Erkennung bewusst grosszuegig – genaue Felder siehe Beispiel-Export."""
    if not isinstance(mail, dict) or mail.get("type") == "Battle":
        return None
    body = mail.get("body") or {}
    blob = json.dumps(body, ensure_ascii=False)
    if not _re.search(r"mark|sign|flag|标记|Markierung", blob, _re.I):
        return None
    p = _pos(body)
    if not p:
        return None
    title = str(body.get("title") or body.get("subTitle") or body.get("type") or "")
    author, comment = "", ""
    for k, v in _walk(body):
        kl = str(k).lower()
        if not isinstance(v, str) or not v.strip():
            continue
        if not author and ("name" in kl) and "alliance" not in kl and "aname" != kl:
            author = v.strip()
        if any(t in kl for t in _TXT_KEYS) and len(v.strip()) > len(comment) and v.strip() != title:
            comment = v.strip()
    si = mail.get("senderInfo") or {}
    author = author or si.get("Name") or ""
    t = mail.get("time") or 0
    if isinstance(t, (int, float)) and t > 1e14:
        t = t / 1e6
    x, y = p
    if x > 1300 or y > 1300:              # Weltkoordinaten (x6) -> Spielkoordinaten
        x, y = int(x / 6), int(y / 6)
    return {"id": str(mail.get("id")), "t": int(t or 0), "x": x, "y": y, "by": author[:40], "text": comment[:200], "num": _marker_num(body),
            "title": title[:80], "srv": mail.get("serverId")}


RUNE_COL = "#38bdf8"


def rune_idx(rules):
    """Index der Runen-Art (Name beginnt mit „Rune“), sonst -1."""
    return next((i for i, r in enumerate(rules or []) if str(r.get("name", "")).strip().lower().startswith("rune")), -1)


def marker_rule(mk, rules):
    """Index der ersten passenden Regel (0 = Ball) oder -1."""
    txt = ("%s %s" % (mk.get("text", ""), mk.get("title", ""))).lower()
    for i, r in enumerate(rules or []):
        if any(w.strip() and w.strip().lower() in txt for w in str(r.get("words", "")).split(",")):
            return i
    return -1


_MSG_RE = re.compile(rb"Hospital|Treatment|Lost Kingdom|[Ss]couted|[Ss]couting")


def _mail_text(b):
    parts = []
    for k in ("title", "subTitle", "content", "text", "desc"):
        v = b.get(k)
        if isinstance(v, (dict, list)):
            v = json.dumps(v, ensure_ascii=False)
        if v:
            parts.append(str(v))
    return " · ".join(parts)


def msg_event(mail, own, t):
    """System-Nachrichten: gespaeht, Lost-Kingdom-Rang (A+/S/S+), Lazarett 70 % / 85 % / Truppen gestorben."""
    if mail.get("type") == "Battle":
        return None
    b = mail.get("body") or {}
    txt = _mail_text(b)
    lo = txt.lower()
    ev = lambda kind, text, **kw: dict({"id": str(mail.get("id")), "ev": "msg", "kind": kind, "t": t, "pid": own, "text": text[:160]}, **kw)
    if "lack of treatment" in lo or ("hospital" in lo and "died" in lo):
        m = re.search(r"(\d{3,})\D{0,40}units? died|while\D{0,10}(\d{3,})", txt)
        n = int(next(g for g in m.groups() if g)) if m else 0
        return ev("hospdead", txt, n=n)
    if "hospital" in lo and ("capacity" in lo or "almost full" in lo):
        m = re.search(r"(\d{2,3})\s*%", txt)
        pct = int(m.group(1)) if m else 0
        if pct >= 100 or ("full" in lo and "almost" not in lo):
            return ev("hospfull", txt, pct=100)
        return ev("hosp85" if pct >= 85 else "hosp70", txt, pct=pct)
    if "lost kingdom" in lo and ("rank" in lo or "tier" in lo):
        m = re.search(r"reached\s+([A-S][+]?)\s*tier", txt, re.I)
        return ev("rank", txt, tier=(m.group(1).upper() if m else ""))
    if re.search(r"scouted by|been scouted|were scouted|was scouted|is scouting you|scouting you", lo):
        return ev("scout", txt, by=scout_name(txt))
    if "kingdom buff" in lo and ("activat" in lo or "aktiv" in lo):
        name = next((n for n in KBUFFS if n.lower() in lo), "")
        m = re.search(r"(\d+)\s*(?:hours?|h\b|stunden)", lo)
        hrs = min(4, int(m.group(1)) if m else KBUFFS.get(name, 4))          # Kingdom-Buffs laufen hoechstens 4 Std.
        return ev("kbuff", txt, name=name or "Kingdom Buff", until=t + hrs * 3600)
    return None


_GATHER_RE = re.compile(rb"ResValue")
RES_TYPES = {1: "food", 2: "wood", 3: "stone", 4: "gold", 5: "gems"}
RES_ICON = {"food": "🌾", "wood": "🪵", "stone": "🪨", "gold": "🪙", "gems": "💎"}


def gather_of(m):
    """Sammel-Mail (type "Rss") -> {id, t, res: {food/wood/stone/gold/gems: Menge}}. Inhalt: ResType, ResValue (wie Website „Ressourcen“)."""
    if not isinstance(m, dict) or m.get("type") != "Rss":
        return None
    b = m.get("body") if isinstance(m.get("body"), dict) else {}
    c = b.get("content") if isinstance(b.get("content"), dict) else b
    tn = RES_TYPES.get(int(c.get("ResType") or 0))
    val = float(c.get("ResValue") or 0)
    if not tn or val <= 0:
        return None
    t = m.get("time") or m.get("sendTime") or 0
    t = int(t / 1e6) if t > 1e14 else (int(t / 1e3) if t > 1e11 else int(t or time.time()))
    out = {"id": str(m.get("id")), "t": t, "res": {tn: val}}
    for k_, q_ in (("ta", "talentAdd"), ("cr", "ResCollectCrystal"), ("lv", "Level")):      # v1.9.2: fuer die Website („Gesammelt“)
        v_ = c.get(q_)
        if isinstance(v_, (int, float)) and v_ > 0:
            out[k_] = int(v_)
    h = []                                                   # Kommandanten des Sammel-Marsches (falls die Mail sie nennt)
    for k_ in ("HeroId", "HId", "MainHeroId", "Hero", "HeroID"):
        v_ = c.get(k_)
        if isinstance(v_, int) and v_ > 0:
            h.append(v_); break
    for k_ in ("ViceHeroId", "SecHeroId", "Hero2", "DeputyHeroId"):
        v_ = c.get(k_)
        if isinstance(v_, int) and v_ > 0 and h:
            h.append(v_); break
    if h:
        out["h"] = h
    return out


GATHER_REF = {"d": {}, "boss": {}}
RES_NO = {v: k for k, v in RES_TYPES.items()}

# Trial-Bosse (Mail „BarCanyonKillBoss“, z. B. Ironhand Baulur, Miser Khaolak): Beute je Gegenstand
BOSS_GEM_ITEMS = {26: 10}                         # Edelstein-Paket = 10 Edelsteine
BOSS_SPEED_ITEMS = {60: 30, 65: 30, 85: 30}       # Speed-ups je 30 Min.


def boss_of(m):
    """Boss besiegt -> {id, t, pid, n, lvl, x, y, gems, speed (Min.), items} oder None."""
    if not isinstance(m, dict) or m.get("type") != "BarCanyonKillBoss":
        return None
    c = (m.get("body") or {}).get("content") or {}
    infos = [i for i in (c.get("infos") or {}).values() if isinstance(i, dict)]
    own = owner_of(m)
    me = next((i for i in infos if i.get("playerId") == own), infos[0] if infos else {})
    gems = speed = items = 0
    for l in (me.get("loots") or {}).values():
        try:
            st, v = int(l.get("SubType") or 0), int(l.get("Value") or 0)
        except (TypeError, ValueError):
            continue
        if st in BOSS_GEM_ITEMS:
            gems += v * BOSS_GEM_ITEMS[st]
        elif st in BOSS_SPEED_ITEMS:
            speed += v * BOSS_SPEED_ITEMS[st]
        else:
            items += v
    t = m.get("time") or 0
    t = int(t / 1e6) if t > 1e14 else (int(t / 1e3) if t > 1e11 else int(t or time.time()))
    pos = c.get("pos") or {}
    return {"id": str(m.get("id")), "t": t, "pid": me.get("playerId") or own, "n": c.get("eliteBarName") or "Boss", "lvl": c.get("npcLevel") or 0,
            "x": int(float(pos.get("x") or 0) / 6), "y": int(float(pos.get("y") or 0) / 6), "gems": gems, "speed": speed, "items": items}


HEAT_VER = 2        # hochsetzen = jede App liest beim naechsten Start einmal ALLE Mails neu fuer die Heatmap-Punkte


def _iso(ts):
    try:
        ts = float(ts or 0)
    except (TypeError, ValueError):
        return None
    if ts > 1e14:
        ts /= 1e6
    elif ts > 1e11:
        ts /= 1e3
    if ts <= 0:
        return None
    return datetime.utcfromtimestamp(ts).strftime("%Y-%m-%dT%H:%M:%SZ")


def _tile(pos, k):
    """Bericht rechnet 6 Einheiten pro Feld -> Spiel-Koordinate (Feld)."""
    try:
        v = float((pos or {}).get(k))
    except (TypeError, ValueError):
        return None
    return int(round(v / 6))


def _xy1(p, k):
    v = p.get(k) if isinstance(p, dict) else None
    return round(float(v), 1) if isinstance(v, (int, float)) else None


def heat_points(m):
    """Feste Heatmap-Punkte – gleiches Format wie der Uploader v34 (Tabelle rok_heat_points, Schluessel mail_id + opp).
    x/y = Rohwerte aus dem Bericht (6 Einheiten pro Feld), kind = NPC-Art (0 = Spieler), lv = NPC-Level, grp = Gruppengroesse."""
    if not isinstance(m, dict) or m.get("type") != "Battle":
        return []
    c = (m.get("body") or {}).get("content") or {}
    me = c.get("SelfChar") or {}
    pid = me.get("PId")
    if not (isinstance(pid, int) and pid > 0):
        return []
    t = _iso(c.get("Bts"))
    grp = len(c.get("STs") or {}) or 1
    out = []
    for opp, a in (c.get("Attacks") or {}).items():
        if not isinstance(a, dict):
            continue
        en = a.get("CIdt") or {}
        x, y = _xy1(a.get("Pos"), "X"), _xy1(a.get("Pos"), "Y")
        if x is None or y is None or not t:
            continue
        pvp = isinstance(en.get("PId"), int) and en.get("PId") > 0 and bool(en.get("PName"))
        out.append({"mail_id": str(m.get("id")), "opp": str(opp), "player_id": pid, "t": t,
                    "server_id": c.get("GsId") or m.get("serverId"), "map_role": c.get("Role"), "x": x, "y": y,
                    "cx": _xy1(me.get("CastlePos"), "X"), "cy": _xy1(me.get("CastlePos"), "Y"),
                    "kind": (en.get("NpcBType") if isinstance(en.get("NpcBType"), int) else 0) or 0,
                    "lv": None if pvp else (en.get("HLv") if isinstance(en.get("HLv"), int) else None),
                    "grp": grp, "pvp": bool(pvp)})
    return out


# ---------- v1.8.8: doppelte Berichte ----------
# Derselbe Kampf kann in mehreren Spiel-Installationen / MuMu-Instanzen als eigene Mail (andere Mail-Nummer) liegen.
# Gleicher Account + gleiche Zeit + gleiche Koordinaten + gleicher Marsch + gleiche Starttruppen = derselbe Kampf -> nur 1x zaehlen.
def battle_key(s):
    return "%s|%s|%s|%s|%s|%s" % (s.get("pid"), s.get("t"), ",".join(str(x) for x in (s.get("xy") or ())), s.get("mo") or "", s.get("init") or "", s.get("st") or "")


def lloot_key(e):
    return "%s|%s|%s|%s|%s|%s" % (e.get("pid"), e.get("t"), e.get("src"), e.get("gems"), e.get("crys"), json.dumps(e.get("sp") or {}, sort_keys=True))


def loot_row_key(r):
    return "%s|%s|%s|%s|%s|%s|%s" % (r.get("player_id"), r.get("got_at"), r.get("source"), r.get("item_type"), r.get("item_id"), r.get("amount"), r.get("npc_level"))


# ---------- Beute (wie Uploader v34: rok_loot + Barbaren-Tagessummen in rok_barb_daily) ----------
LOOT_VER = 4        # hochsetzen = jede App liest beim naechsten Start einmal ALLE Mails neu fuer die Beute


def _loot_items(loot):
    """{"1": {"Type":2,"SubType":142,"Value":176}, ...} -> [(typ, id, menge)]"""
    out = []
    for v in (loot or {}).values() if isinstance(loot, dict) else []:
        if isinstance(v, dict) and isinstance(v.get("Value"), (int, float)):
            out.append((v.get("Type"), v.get("SubType"), v.get("Value")))
    return out


def _mail_pid(m):
    rc = str(m.get("receiver") or "")
    if rc.startswith("player_") and rc[7:].isdigit():
        return int(rc[7:])
    pid = (((m.get("body") or {}).get("content") or {}).get("SelfChar") or {}).get("PId")
    return pid if isinstance(pid, int) else None


def loot_of(m, ids):
    """-> (rok_loot-Zeilen, Barbaren-Beute [(pid, tag, bid, level, [(typ,id,menge)])]).
    Barbaren (NPC-Art 1, allein, besiegt) kommen NICHT einzeln, sondern in die Tagessumme – wie barb_collect im Uploader v34."""
    if not isinstance(m, dict):
        return [], []
    mid, rows, barbs = str(m.get("id")), [], []
    body = m.get("body") or {}
    c = body.get("content") if isinstance(body, dict) else None
    t = m.get("time")
    t = t / 1e6 if isinstance(t, (int, float)) and t > 1e14 else t

    def add(pid, src, ev, key, items, when, btype=None, lvl=None):
        if str(pid) not in ids:
            return
        for n, (typ, iid, val) in enumerate(items):
            rows.append({"mail_id": mid, "idx": "%s_%d" % (key, n), "player_id": pid, "got_at": _iso(when), "source": src,
                         "event_name": ev, "item_type": typ, "item_id": iid, "amount": val, "npc_btype": btype, "npc_level": lvl})
    if m.get("type") == "Battle" and isinstance(c, dict):
        pid = (c.get("SelfChar") or {}).get("PId")
        grp = len(c.get("STs") or {}) or 1
        bts = c.get("Bts") or t
        for oid, a in (c.get("Attacks") or {}).items():
            if not isinstance(a, dict):
                continue
            en = a.get("CIdt") or {}
            items = _loot_items(a.get("NpcKillLoot"))
            if not items:
                continue
            bt = en.get("NpcBType") if isinstance(en.get("NpcBType"), int) else None
            pvp = isinstance(en.get("PId"), int) and en.get("PId") > 0
            if bt == 1 and grp <= 1 and not pvp:            # Barbar allein -> Tagessumme
                k = a.get("Kill") or {}
                try:
                    init = float(k.get("InitMax") or 0)
                    gone = float(k.get("Death") or 0) + float(k.get("BadHurt") or 0) + float(k.get("Hurt") or 0)
                except (TypeError, ValueError):
                    init, gone = 0, 0
                if str(pid) in ids and init and gone >= init * 0.999:
                    ts = _epoch_any(bts)
                    if ts:
                        barbs.append((pid, time.strftime("%Y-%m-%d", time.localtime(ts)), "%s|%s" % (mid, oid),
                                      en.get("HLv") if isinstance(en.get("HLv"), int) else 0, items))
                continue
            add(pid, "npc", None, "b%s" % oid, items, bts, bt, en.get("HLv"))
    elif m.get("type") == "System" and isinstance(body, dict) and body.get("subType") == 149:
        # Trial of Kau Karuak: je Level eine Belohnungs-Mail ("Lvl 5 Trial Completed At NIGHTMARE Difficulty")
        items = []
        for att in (m.get("attachments") or {}).values():
            if isinstance(att, dict):
                items += _loot_items(att.get("loot"))
        mt = _KAR_RE.search(str(body.get("subTitle") or ""))
        ev = "KaruakReward" + (" %s" % mt.group(2).upper() if mt else "")
        add(_mail_pid(m), "event", ev, "m", items, t, None, int(mt.group(1)) if mt else None)
    elif m.get("type") == "System" and isinstance(body, dict) and body.get("subType") in (11, 29):
        # Belohnungs-Mails: subType 11 = Barbarenfestung zerstoert, subType 29 + subParam 11 = Kahar besiegt
        st, sp = body.get("subType"), body.get("subParam")
        ev = "FortReward" if st == 11 else ("KaharReward" if sp == 11 or "Kahar" in str(body.get("subTitle") or "") else None)
        if ev:
            items = []
            for att in (m.get("attachments") or {}).values():
                if isinstance(att, dict):
                    items += _loot_items(att.get("loot"))
            add(_mail_pid(m), "event", ev, "m", items, t, 2 if st == 11 else 41, None)
    elif isinstance(c, dict) and isinstance(c.get("infos"), dict):        # z. B. Baulur / Khaolak (BarCanyonKillBoss), Raid-Boss
        for k, inf in c["infos"].items():
            if isinstance(inf, dict):
                items = _loot_items(inf.get("loots")) + _loot_items(inf.get("extLoots"))
                add(inf.get("playerId"), "event", c.get("EventName") or c.get("title") or m.get("type"), "e%s" % k, items, t, None, None)
    return rows, barbs


# ---------- Beute lokal (fuer Overlay/PvE-Seite): Edelsteine + Speed-ups aus ALLEN Quellen ----------
LLOOT_VER = 1
GEM_ITEMS = {26: 10, 28: 100}                       # Edelstein-Pakete (Type 2)
SPEED_ITEMS = {34: ("uni", 1), 58: ("uni", 5), 60: ("uni", 30)}
for _b, _c in ((61, "build"), (71, "train"), (81, "research"), (91, "heal")):
    for _i, _mn in enumerate((1, 5, 10, 15, 30, 60, 180, 480, 900, 1440)):
        SPEED_ITEMS[_b + _i] = (_c, _mn)
SPEED_CATS = ("heal", "uni", "train", "build", "research")
BAULUR_NAMES = ("Baulur", "Khaolak")                # Trial-Bosse, die als „Baulur“ zaehlen (Bargha u. a. nicht)
KARUAK_ITEMS = {234: "season_coin", 147: "tome", 148: "tome2", 910: "ckey1", 911: "ckey2", 912: "ckey3", 190: "cspeed", 567: "cspeed"}
_KAR_RE = re.compile(r"Lvl\s*(\d+).*?At\s+([A-Za-z]+)", re.I)


def _speed_add(sp, iid, val):
    c = SPEED_ITEMS.get(iid)
    if c:
        sp[c[0]] = sp.get(c[0], 0) + c[1] * (val or 0)
        return True
    return False


def loot_local(m):
    """Eine Mail -> [{t, pid, src, gems, sp:{art: Min.}, crys, it, lvl, diff, n}] (nur Mails mit Beute).
    src: barb (Barbar), fort (Barbarenfestung), kahar, baulur (Ironhand Baulur / Miser Khaolak), boss (andere Trial-Bosse), karuak, npc."""
    if not isinstance(m, dict):
        return []
    body = m.get("body") or {}
    c = body.get("content") if isinstance(body, dict) else None
    t = _epoch_any(m.get("time")) or 0
    out = []

    def entry(pid, src, items, keep_items=False, **kw):
        e = {"t": int(t), "pid": pid, "src": src, "gems": 0, "sp": {}, "crys": 0}
        it = {}
        for typ, iid, val in items:
            try:
                typ, iid, val = int(typ or 0), int(iid or 0), int(val or 0)
            except (TypeError, ValueError):
                continue
            if typ == 2 and iid in GEM_ITEMS:
                e["gems"] += GEM_ITEMS[iid] * val
            elif typ == 2 and _speed_add(e["sp"], iid, val):
                pass
            elif typ == 1 and iid == 9:
                e["crys"] += val
            if keep_items:
                it["%d_%d" % (typ, iid)] = it.get("%d_%d" % (typ, iid), 0) + val
        if keep_items:
            e["it"] = it
        e.update(kw)
        out.append(e)
    if m.get("type") == "Battle" and isinstance(c, dict):
        pid = (c.get("SelfChar") or {}).get("PId")
        t = _epoch_any(c.get("Bts")) or t
        for oid, a in (c.get("Attacks") or {}).items():
            if not isinstance(a, dict):
                continue
            items = _loot_items(a.get("NpcKillLoot"))
            if not items:
                continue
            en = a.get("CIdt") or {}
            bt = en.get("NpcBType") if isinstance(en.get("NpcBType"), int) else None
            entry(pid, {1: "barb", 2: "fort", 41: "kahar"}.get(bt, "npc"), items, key=str(oid))
    elif m.get("type") == "BarCanyonKillBoss" and isinstance(c, dict):
        own = owner_of(m)
        name = c.get("eliteBarName") or "Boss"
        for inf in (c.get("infos") or {}).values():
            if isinstance(inf, dict) and (inf.get("playerId") == own or own is None):
                items = _loot_items(inf.get("loots")) + _loot_items(inf.get("extLoots"))
                entry(inf.get("playerId"), "baulur" if any(x in name for x in BAULUR_NAMES) else "boss", items, True, n=name)
    elif m.get("type") == "System" and isinstance(body, dict):
        st, sp = body.get("subType"), body.get("subParam")
        items = []
        for att in (m.get("attachments") or {}).values():
            if isinstance(att, dict):
                items += _loot_items(att.get("loot"))
        if not items:
            return out
        pid = _mail_pid(m)
        if st == 149 or "Kau Karuak" in str(body.get("title") or ""):
            mt = _KAR_RE.search(str(body.get("subTitle") or ""))
            entry(pid, "karuak", items, True, lvl=int(mt.group(1)) if mt else 0, diff=(mt.group(2).upper() if mt else ""))
        elif st == 11:
            entry(pid, "fort", items)
        elif st == 29 and (sp == 11 or "Kahar" in str(body.get("subTitle") or "")):
            entry(pid, "kahar", items)
    return out


def loot_sum(ids, since_ts, srcs=None):
    """Summe ueber die lokal gelesene Beute: {gems: {src: n}, sp: {art: Min.}, crys, n: {src: Mails}}."""
    out = {"gems": {}, "sp": {}, "crys": 0, "n": {}}
    for e in list(GATHER_REF.get("loot", {}).values()):
        if e["t"] < since_ts or (ids is not None and e.get("pid") not in ids) or (srcs and e["src"] not in srcs):
            continue
        s = e["src"]
        out["gems"][s] = out["gems"].get(s, 0) + e.get("gems", 0)
        out["n"][s] = out["n"].get(s, 0) + 1
        out["crys"] += e.get("crys", 0)
        for k, v in (e.get("sp") or {}).items():
            out["sp"][k] = out["sp"].get(k, 0) + v
    return out


def _epoch_any(v):
    if isinstance(v, (int, float)):
        return v / 1e6 if v > 1e14 else (v / 1e3 if v > 1e11 else v)
    return None


GEM_SRCS = ("barb", "fort", "baulur")              # Edelsteine aus Beute: nur Barbaren, Forts, Baulurs (kein Karuak/Kahar)
GEMS_SRC = {"v": "both", "speed": "sep"}       # von der App gesetzt: Edelsteine gesamt = gather / loot / both · Speed-ups getrennt / Heal+Uni zusammen


def gems_total(ids, since_ts, mode=None):
    """Edelsteine gesamt je nach Einstellung: Sammeln, Beute (Barbaren, Forts, Baulurs, Kahar, Karuak …) oder beides."""
    mode = mode or GEMS_SRC["v"]
    g = gather_sum(GATHER_REF.get("d", {}), ids, since_ts).get("gems", 0) if mode in ("gather", "both") else 0
    l = sum(loot_sum(ids, since_ts, GEM_SRCS)["gems"].values()) if mode in ("loot", "both", "baulur") else 0
    if mode == "baulur":
        l = loot_sum(ids, since_ts, ("baulur",))["gems"].get("baulur", 0)
    return g + l


def fmt_days(mins):
    return ("%.1f d" % (mins / 1440.0)).replace(".", ",") if mins >= 1440 else fmt_min(mins)


def speed_text(sp, mode=None):
    """Speed-ups: Heilung, Universal, Training (optional Heal + Universal zusammen in Tagen)."""
    mode = mode or GEMS_SRC["speed"]
    h, u, t = sp.get("heal", 0), sp.get("uni", 0), sp.get("train", 0)
    if mode == "comb":
        parts = ["❤+🌐 " + fmt_days(h + u)] + (["🪖 " + fmt_days(t)] if t else [])
    else:
        parts = [p for p in (("❤ " + fmt_days(h)) if h else "", ("🌐 " + fmt_days(u)) if u else "", ("🪖 " + fmt_days(t)) if t else "") if p]
    return " · ".join(parts) or "0"


def boss_sum(ids, since_ts):
    """Trial-Bosse – nur die Baulurs (Ironhand Baulur, Miser Khaolak); Bargha u. a. zaehlen nicht."""
    out = {"n": 0, "gems": 0, "speed": 0, "items": 0, "by": {}}
    for b in list(GATHER_REF.get("boss", {}).values()):
        if not any(x in str(b.get("n", "")) for x in BAULUR_NAMES):
            continue
        if b["t"] >= since_ts and (ids is None or b.get("pid") in ids):
            out["n"] += 1; out["gems"] += b["gems"]; out["speed"] += b["speed"]; out["items"] += b["items"]
            out["by"][b["n"]] = out["by"].get(b["n"], 0) + 1
    return out


def fmt_min(m):
    """Minuten -> '2T 4Std' / '4h 30m'"""
    m = int(m or 0)
    if m >= 1440:
        return "%dd %dh" % (m // 1440, (m % 1440) // 60)
    return "%dh %02dm" % (m // 60, m % 60) if m >= 60 else "%dm" % m


def fmt_hm(sec):
    sec = max(0, int(sec))
    return "%d:%02d" % (sec // 3600, (sec % 3600) // 60)


FRENZY_SEC = 15 * 60                              # War Frenzy: 15 Min. nach dem letzten PvP-Kampf


def frenzy_ivs(battles, ids, since_ts):
    """Zeitraeume mit War Frenzy (zusammengefasst): [[start, ende], …]"""
    iv = []
    for b in battles:
        if b["t"] < since_ts or (ids is not None and b["pid"] not in ids) or b.get("arch"):
            continue
        if not any(f[0] for f in b["fights"]):
            continue
        mt = b.get("mt") or 0
        end = mt if b["t"] <= mt <= b["t"] + 3600 else b["t"]
        iv.append((b["t"], end + FRENZY_SEC))
    iv.sort()
    out = []
    for a, e in iv:
        if out and a <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([a, e])
    return out


def frenzy_state(iv, now, day):
    """(noch aktiv s, am Stueck s, heute s)"""
    today = sum(max(0, min(e, now) - max(a, day)) for a, e in iv)
    if iv and iv[-1][1] > now:
        return iv[-1][1] - now, now - iv[-1][0], today
    return 0, 0, today


def gather_sum(gather, ids, since_ts):
    out = {}
    for g in list(gather.values()) + list(GATHER_REF.get("days", {}).values()):
        if g["t"] >= since_ts and (ids is None or g.get("pid") in ids):
            for k, v in g["res"].items():
                out[k] = out.get(k, 0) + v
    return out


KBUFFS = {"Healing First": 4, "Rapid Healing": 4, "Healing": 4}      # Kingdom-Buffs (Name -> Stunden, falls die Mail keine Zeit nennt)


def scout_name(txt):
    """Wer hat gespaeht? z. B. "… · Evá Scouted Our City · …" oder "scouted by <color=…>NAME</color>"."""
    t = re.sub(r"<[^>]+>", "", str(txt or ""))
    for pat in (r"·\s*([^·]{1,40}?)\s+Scouted Our City", r"scouted by\s+(?:\[[^\]]*\])?\s*([^\s·,.!][^·,.!]{0,38})", r"([^·]{1,40}?)\s+is scouting"):
        m = re.search(pat, t, re.I)
        if m and m.group(1).strip():
            return m.group(1).strip()
    return ""


def event_of(mail, own):
    """Buff abgelaufen / Gebaeude erobert oder verloren – gleiche Regeln wie im Uploader."""
    if not isinstance(mail, dict):
        return None
    b = mail.get("body") or {}
    t = mail.get("time") or 0
    if isinstance(t, (int, float)) and t > 1e14:
        t = t / 1e6
    t = int(t or 0)
    me = msg_event(mail, own, t)
    if me:
        return me
    if mail.get("type") == "System" and (b.get("title") == "Buff Ended" or str(b.get("subType")) in ("340", "340.0")):
        sub = str(b.get("subTitle") or b.get("content") or "")
        for key, kind in (("peace shield", "shield"), ("army expansion", "army"), ("attack", "attack"), ("defen", "def")):
            if key in sub.lower():
                return {"id": str(mail.get("id")), "ev": "buff", "kind": kind, "t": t, "pid": own, "text": sub[:120]}
        return None
    kv = b.get("kvs") if isinstance(b.get("kvs"), dict) else {}
    pos = kv.get("stronghold_pos") if isinstance(kv.get("stronghold_pos"), dict) else None
    if mail.get("type") == "Alliance" and pos:
        title, sub = str(b.get("title") or ""), str(b.get("subTitle") or "")
        lost = title.lower().startswith("fall of")
        name = title[8:] if lost else (title[:-9] if title.endswith(" Occupied") else title)
        ours = "our coalition" in sub.lower() or "our alliance" in sub.lower()
        return {"id": str(mail.get("id")), "ev": "bld", "t": t, "pid": own, "name": name[:60], "ours": ours, "lost": lost,
                "ally": kv.get("legion_abbr") or "", "x": int(float(pos.get("X") or 0) / 6), "y": int(float(pos.get("Y") or 0) / 6),
                "text": (title + " · " + sub)[:140]}
    return None


def is_ball(mk, words):
    txt = ("%s %s" % (mk.get("text", ""), mk.get("title", ""))).lower()
    return any(w and w in txt for w in words)


# ---------------------------------------------------------------- Ein-Klick-Verbindung von der Website (wizfanclub://pair?c=CODE&s=ADRESSE)
import socket
from urllib.parse import urlparse, parse_qs

PROTO = "wizfanclub"
IPC_PORT = 47851                     # nur lokal (127.0.0.1): uebergibt Links an die schon laufende App
# Nur diese Websites duerfen die App verbinden (Schutz vor gefaelschten Links)
SITE_OK = re.compile(r"^https://((rok-scanner|wiz-fanclub)[a-z0-9-]*\.vercel\.app|([a-z0-9-]+\.)*wiz-?fanclub\.[a-z]+)$", re.I)


def register_protocol():
    """Meldet wizfanclub:// bei Windows an (nur fuer den eigenen Benutzer, keine Admin-Rechte)."""
    if not IS_WIN:
        return
    try:
        import winreg
        if FROZEN:
            cmd = '"%s" "%%1"' % sys.executable
        else:
            cmd = '"%s" "%s" "%%1"' % (sys.executable.replace("python.exe", "pythonw.exe"), os.path.abspath(__file__))
        base = r"Software\Classes\%s" % PROTO
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, base) as k:
            winreg.SetValueEx(k, "", 0, winreg.REG_SZ, "URL:Wiz fan Club App")
            winreg.SetValueEx(k, "URL Protocol", 0, winreg.REG_SZ, "")
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, base + r"\DefaultIcon") as k:
            winreg.SetValueEx(k, "", 0, winreg.REG_SZ, sys.executable if FROZEN else "")
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, base + r"\shell\open\command") as k:
            winreg.SetValueEx(k, "", 0, winreg.REG_SZ, cmd)
    except Exception as e:
        log("Protokoll: %s" % e)


def parse_link(url):
    """wizfanclub://pair?c=ABC123&s=https://... -> (code, site) oder None."""
    try:
        u = urlparse(str(url).strip())
        if u.scheme.lower() != PROTO:
            return None
        q = parse_qs(u.query)
        code = re.sub(r"[^A-Z0-9]", "", (q.get("c") or [""])[0].upper())
        site = (q.get("s") or [""])[0].strip().rstrip("/")
        if len(code) != 6 or not SITE_OK.match(site):
            return None
        return code, site
    except Exception:
        return None


# ---------- v1.9.2: Update mit einem Klick ----------
REPOS = ("marcopopp51200-coder/wizfanclub", "marcopopp51200-coder/rok-scanner")      # neuer Name zuerst, alter Name als Ersatz
UPD_DIR = os.path.join(DATA, "update")


def _ver(v):
    return tuple(int(x) for x in re.findall(r"\d+", str(v).split("-")[0])[:3])


def _gh(url, head=None, timeout=20):
    import urllib.request
    return urllib.request.urlopen(urllib.request.Request(url, headers=dict({"User-Agent": "WizFanClubApp/" + APP_VERSION}, **(head or {}))), timeout=timeout)


def upd_info(br):
    """Welche Version steckt WIRKLICH in der fertigen .exe auf GitHub? (Der Code ist einige Minuten frueher da als die gebaute .exe.)
    -> {ver, url, size, sha} oder Fehler."""
    err = None
    for repo in REPOS:
        try:
            with _gh("https://api.github.com/repos/%s/releases/tags/app-%s" % (repo, br), {"Accept": "application/vnd.github+json"}) as r:
                d = json.loads(r.read().decode("utf-8"))
            a = next(x for x in d.get("assets") or [] if x.get("name") == "WizFanClubApp.exe")
            sha = re.search(r"\b([0-9a-f]{40})\b", d.get("body") or "").group(1)       # „Automatisch gebaut aus Commit …“
            with _gh("https://raw.githubusercontent.com/%s/%s/app/rok_app.py" % (repo, sha), {"Range": "bytes=0-4095"}) as r:
                v = re.search(r'APP_VERSION = "([^"]+)"', r.read(8192).decode("utf-8", "ignore")).group(1)
            dg = str(a.get("digest") or "")
            if not dg.startswith("sha256:"):
                raise ValueError("keine Pruefsumme")
            return {"ver": v, "url": "https://github.com/%s/releases/download/app-%s/WizFanClubApp.exe" % (repo, br), "size": int(a["size"]), "sha": dg[7:].lower()}
        except Exception as e:
            err = e
    raise RuntimeError("GitHub: %s" % err)


def upd_download(info, dst, step=None):
    """Neue .exe laden und pruefen (Groesse + Pruefsumme von GitHub). Erst danach bekommt sie ihren richtigen Namen."""
    import hashlib
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    tmp, h, n = dst + ".part", hashlib.sha256(), 0
    with _gh(info["url"], timeout=60) as r, open(tmp, "wb") as f:
        while True:
            b = r.read(262144)
            if not b:
                break
            f.write(b); h.update(b); n += len(b)
            if step:
                step(min(99, int(n * 100 / max(1, info["size"]))))
    with open(tmp, "rb") as f:
        mz = f.read(2)
    if n != info["size"] or h.hexdigest() != info["sha"] or mz != b"MZ":
        os.remove(tmp)
        raise RuntimeError("Download unvollstaendig (%d von %d Bytes)" % (n, info["size"]))
    os.replace(tmp, dst)
    return dst


def app_launch(exe, args):
    """Andere Kopie der App starten – mit sauberer Umgebung, sonst benutzt sie die entpackten Dateien dieser Kopie weiter (PyInstaller)."""
    import subprocess
    env = {k: v for k, v in os.environ.items() if not k.startswith("_PYI") and not k.startswith("_MEI")}
    env["PYINSTALLER_RESET_ENVIRONMENT"] = "1"
    if sys.platform == "win32":
        try:
            import ctypes
            ctypes.windll.kernel32.SetDllDirectoryW(None)
        except Exception:
            pass
    subprocess.Popen([exe] + list(args), env=env, cwd=os.path.dirname(exe), close_fds=True)


def pid_wait(pid, sec=25):
    """Warten, bis die alte Kopie wirklich beendet ist."""
    end = time.time() + sec
    if sys.platform == "win32":
        try:
            import ctypes
            k = ctypes.windll.kernel32
            k.OpenProcess.restype = ctypes.c_void_p
            h = k.OpenProcess(0x00100000, False, int(pid))
            if h:
                k.WaitForSingleObject(ctypes.c_void_p(h), int(sec * 1000)); k.CloseHandle(ctypes.c_void_p(h))
        except Exception as e:
            log("update warten: %s" % e); time.sleep(3)
        return
    while time.time() < end:
        try:
            os.kill(int(pid), 0)
        except OSError:
            return
        time.sleep(0.2)


def upd_args(argv):
    """--upd-wait=<pid> und --upd-to=<Pfad> aus der Befehlszeile."""
    d = {}
    for a in argv:
        m = re.match(r"^--upd-(wait|to)=(.+)$", a, re.S)
        if m:
            d[m.group(1)] = m.group(2)
    return d


def upd_finish(argv, me=None, launch=app_launch, sec=30):
    """Laeuft in der NEUEN .exe: wartet auf das Ende der alten, legt sich an deren Platz und startet dort neu. True = diese Kopie ist fertig.
    Klappt das Ersetzen nicht (Ordner schreibgeschuetzt), laeuft die neue Version einfach von hier aus weiter."""
    a = upd_args(argv)
    if a.get("wait", "").isdigit():
        pid_wait(a["wait"])
    to = a.get("to")
    if not to:
        return False
    me = me or sys.executable
    import shutil
    new, err, end = to + ".neu", None, time.time() + sec
    while time.time() < end:
        try:
            shutil.copyfile(me, new)
            os.replace(new, to)
            log("update: v%s eingespielt -> %s" % (APP_VERSION, to))
            launch(to, ["--upd-wait=%d" % os.getpid()])
            return True
        except OSError as e:
            err = e; time.sleep(0.7)
    log("update: %s konnte nicht ersetzt werden (%s) – laeuft jetzt aus %s" % (to, err, me))
    try:
        os.remove(new)
    except OSError:
        pass
    return False


def hand_over(arg):
    """Laeuft die App schon? Dann Link uebergeben und True zurueck (diese zweite Kopie beendet sich)."""
    try:
        with socket.create_connection(("127.0.0.1", IPC_PORT), timeout=1.5) as c:
            c.sendall(("ver:%s|%s" % (APP_VERSION, arg or "show")).encode("utf-8")[:2000])
            try:
                c.settimeout(2)
                reply = c.recv(100)
            except OSError:
                reply = b""
    except OSError:
        return False
    if reply == b"quit":                 # alte Version laeuft noch -> sie beendet sich, diese neue startet
        for _ in range(40):
            time.sleep(0.25)
            try:
                socket.create_connection(("127.0.0.1", IPC_PORT), timeout=0.3).close()
            except OSError:
                return False
        return False
    return True


def dump_parts(v, n=400):
    """v1.9.1: grosse Woerterbuecher in Stuecken zu JSON machen – sonst steht die ganze App ~0,3 s, solange der Speicher geschrieben wird."""
    if not isinstance(v, (list, dict)) or len(v) <= n:
        return json.dumps(v, separators=(",", ":"))
    out = []
    if isinstance(v, dict):
        it = list(v.items())
        for i in range(0, len(it), n):
            out.append(json.dumps(dict(it[i:i + n]), separators=(",", ":"))[1:-1]); time.sleep(0.001)
        return "{" + ",".join(out) + "}"
    for i in range(0, len(v), n):
        out.append(json.dumps(v[i:i + n], separators=(",", ":"))[1:-1]); time.sleep(0.001)
    return "[" + ",".join(out) + "]"


class Scanner:
    """Liest neue/geaenderte Mails im Hintergrund, merkt sich Zusammenfassungen in app_cache.json."""

    def __init__(self, app):
        self.app = app
        self.lock = threading.Lock()
        self.seen = {}        # datei -> signatur
        self.battles = {}     # mail_id -> summary
        self.markers = {}     # schluessel -> marker
        self.samples = deque(maxlen=12)   # Pfade der letzten Nicht-Kampf-Mails (fuer Beispiel-Export)
        self.new_markers = []             # waehrend die App laeuft neu dazugekommen
        self.deleted = set()              # vom Nutzer geloeschte Marker (kommen nicht wieder)
        self.dirty, self.saved_at = False, 0.0
        self.active = (None, 0)           # (Governor-ID, Zeit) des gerade gespielten Accounts
        self.events = {}                  # Buff abgelaufen / Gebaeude (letzte 24 h)
        self.gather = {}                  # Sammel-Berichte: mail_id -> {pid, t, res: {typ: menge}}
        self.gather_days = {}             # aeltere Sammel-Mails als Tagessumme: "pid|tag" -> {pid, t, res}
        self.new_events = []
        self.ver = 0                 # steigt bei jedem neuen/aktualisierten Kampfbericht -> App rechnet neu
        self._bl = (None, [])
        self.parsed_at = {}          # Datei -> wann zuletzt entschluesselt
        self.calc_every = 5          # laufende Berichte hoechstens alle X s neu lesen (grosser Kampf = viele Aenderungen)
        self.owners = {}      # pid -> {"name", "mails", "last"}
        self.bosses = {}      # Trial-Bosse: id -> boss_of()
        self.heat_done = set()   # Mails, deren Heatmap-Punkte schon auf der Website sind ("ordner|nr")
        self.heat_ver = 0
        self.loot_done = set()   # Mails, deren Beute schon hochgeladen ist
        self.loot_ver = 0
        self.barb_loot = {}      # Barbaren-Beute je Tag: {pid: {tag: {"loot": {"typ_id": [menge<41, anzahl<41, menge>=41, anzahl>=41]}, "ids": [...]}}}
        self.loot_stat = {"rows": 0, "days": 0, "last": 0}
        self.arch_done = set()   # Mails, die schon im Monats-Archiv (Zip) liegen
        self.lloot = {}          # Beute lokal: "mail|nr" -> loot_local()-Eintrag (Edelsteine, Speed-ups, Karuak …)
        self.ll_done = set()
        self.ll_ver = 0
        self.uploaded = set()
        self.dup = set()          # v1.8.8: Mail-IDs, die nur eine Kopie eines schon bekannten Kampfes sind
        self.bkey = {}            # Kampf-Schluessel -> Mail-ID
        self.lsig = {}            # Beute-Schluessel -> Mail (lokal)
        self.loot_sigs = {}       # hochgeladene Beute-Zeilen -> Mail-ID (Kopien nicht nochmal hochladen)
        self.gath_up = set()      # v1.9.2: Sammel-Mails, die schon auf der Website sind (nur die letzten Tage)
        self.gath_days = set()    # v1.9.2: aeltere Tagessummen, die schon gesendet sind: "pid|tag|typ"
        self._gath_skip = {}      # pid -> bis wann nicht senden (der PC-Uploader laedt diesen Account schon hoch)
        self._gath_wait = self._gath_dt = 0
        self.barb_pend = set()    # v1.9.1: (pid, tag) – Barbaren-Tagessummen, die noch nicht auf der Website sind
        self.status = ""
        self.last_new = None
        self._load()

    def _load(self):
        try:
            with open(CACHE_FILE, encoding="utf-8") as f:
                d = json.load(f)
            if d.get("v") == CACHE_VER:
                self.seen, self.battles = d.get("seen", {}), d.get("battles", {})
                if "seen2" in d:                           # v1.2: kompakt gespeichert {ordner: {nr: sig}}
                    self.seen = {}
                    for g, names in d["seen2"].items():
                        for n, sig in names.items():
                            self.seen[g + "|Persistent.Mail." + n] = sig
                self.gather_days = d.get("gather_days", {})
                self.markers = d.get("markers", {})
                self.deleted = set(d.get("deleted", []))
                self.events = d.get("events", {})
                self.gather = d.get("gather", {})
                self.bosses = d.get("bosses", {})
                self.heat_ver = int(d.get("heat_ver") or 0)
                self.loot_ver = int(d.get("loot_ver") or 0)
                self.barb_loot = d.get("barb_loot") or {}
                self.loot_sigs = d.get("loot_sigs") or {}
                if "barb_pend" in d:
                    self.barb_pend = {(str(a), str(b)) for a, b in d["barb_pend"]}
                else:                                      # einmal nach dem Update: die letzten 21 Tage neu senden (Uploads schlugen seit 15.12. fehl)
                    lim = time.strftime("%Y-%m-%d", time.localtime(time.time() - 21 * 86400))
                    self.barb_pend = {(p_, d_) for p_, ds_ in self.barb_loot.items() for d_ in ds_ if d_ >= lim}
                self.lloot = d.get("lloot") or {}
                self.gath_up = set(d.get("gath_up") or []); self.gath_days = set(d.get("gath_days") or [])
                for g, nums in (d.get("arch_done") or {}).items():
                    for n in nums:
                        self.arch_done.add(g + "|Persistent.Mail." + n)
                self.ll_ver = int(d.get("ll_ver") or 0)
                for g, nums in (d.get("ll_done") or {}).items():
                    for n in nums:
                        self.ll_done.add(g + "|Persistent.Mail." + n)
                self.loot_stat = d.get("loot_stat") or self.loot_stat
                for g, nums in (d.get("loot_done") or {}).items():
                    for n in nums:
                        self.loot_done.add(g + "|Persistent.Mail." + n)
                for g, nums in (d.get("heat_done") or {}).items():
                    for n in nums:
                        self.heat_done.add(g + "|Persistent.Mail." + n)
                a = d.get("active") or [None, 0]
                self.active = (a[0], a[1])
                for k, m in self.markers.items():
                    m["key"] = k
                self.owners = {int(k): v for k, v in d.get("owners", {}).items()}
                self.uploaded = set(d.get("uploaded", []))
                self.dup = set(d.get("dup") or [])
                self.dedupe()
                for b in self.battles.values():          # v0.29: Hauptbericht (parentId) fehlt -> diese Datei neu lesen
                    if "par" not in b and b.get("file") and b.get("dir"):
                        self.seen.pop(b["dir"] + "|" + os.path.basename(b["file"]), None)
        except Exception:
            pass

    def dedupe(self):
        """Kopien desselben Kampfes / derselben Beute entfernen (aus mehreren Installationen / MuMu-Instanzen)."""
        keep, n = {}, 0
        for bid in sorted(self.battles, key=lambda i: (-len(self.battles[i].get("fights") or []), i)):
            b = self.battles[bid]
            k = battle_key(b)
            if k in keep and keep[k] != bid:
                self.dup.add(bid); n += 1
                continue
            keep[k] = bid
        for bid in list(self.battles):
            if bid in self.dup and keep.get(battle_key(self.battles[bid])) != bid:
                del self.battles[bid]
        self.bkey = keep
        ls, m = {}, 0
        for k in sorted(self.lloot):
            sig = lloot_key(self.lloot[k])
            if sig in ls:
                del self.lloot[k]; m += 1
            else:
                ls[sig] = k
        self.lsig = ls
        if n or m:
            log("doppelte Berichte entfernt: %d Kaempfe, %d Beute-Eintraege" % (n, m))
            self.ver += 1
        return n + m

    def add_event(self, ev):
        """Buff-/Gebaeude-Meldung merken (gleiche Mail auf mehreren Accounts nur einmal bei Gebaeuden)."""
        if time.time() - ev["t"] > 86400:
            return
        if ev["ev"] == "buff":
            key = "b|%s|%s|%d" % (ev["pid"], ev["kind"], ev["t"] // 60)
        elif ev["ev"] == "msg":
            key = "m|%s|%s|%d" % (ev["pid"], ev["kind"], ev["t"] // 60)
        else:
            key = "g|%s|%d" % (ev["name"], ev["t"] // 60)
        with self.lock:
            if key in self.events:
                return
            ev["key"] = key
            self.events[key] = ev
            if len(self.events) > 60:
                keep = lambda e: e.get("kind") == "kbuff" and e.get("until", 0) > time.time()   # laufende Kingdom-Buffs behalten
                for k in [k for k in sorted(self.events, key=lambda k: self.events[k]["t"]) if not keep(self.events[k])][:len(self.events) - 60]:
                    del self.events[k]
            if self.app.started and ev["t"] >= self.app.started - 300:
                self.new_events.append(ev)

    def battle_list(self):
        """Alle Berichte, Battle-Streak-Teile bereinigt (zwischengespeichert, bis sich etwas aendert)."""
        with self.lock:
            if self._bl[0] == self.ver and self._bl[1]:
                return self._bl[1]
            bs = list(self.battles.values())
            v = self.ver
        res = dedupe_streaks(bs)
        self._bl = (v, res)
        return res

    def ttl(self, mk):
        """Ball-Marker 1 Stunde, alle anderen 30 Minuten."""
        return MARKER_TTL if marker_rule(mk, self.app.cfg["markers"].get("rules", [])) == 0 else MARKER_TTL_OTHER

    def add_marker(self, mk):
        if time.time() - mk["t"] > self.ttl(mk):      # zu alt: gar nicht erst aufnehmen
            return
        if mk.get("num"):                              # Marker Nr. 2 neu gesetzt -> ersetzt den alten Nr. 2 (Zeit faengt neu an)
            mkey = "num%d" % mk["num"]
            with self.lock:
                old = self.markers.get(mkey)
            if old and (old["x"], old["y"], old.get("text")) != (mk["x"], mk["y"], mk.get("text")) and mk["t"] >= old["t"]:
                with self.lock:
                    self.markers.pop(mkey, None)
        else:
            mkey = "%d_%d_%s" % (mk["x"], mk["y"], mk["text"][:30])   # gleicher Marker bei Main + Filler nur einmal
        with self.lock:
            if mkey in self.deleted:
                return
            old = self.markers.get(mkey)
            if old and mk["t"] <= old["t"] + 600:                  # schon bekannt
                return
            mk["key"] = mkey
            self.markers[mkey] = mk
            self.dirty = True
            if self.app.started and mk["t"] >= self.app.started - 300:
                self.new_markers.append(mk)
        self.prune_markers()

    def prune_markers(self):
        """Nur die neuesten Ball-Marker (Standard 5) und 60 normale behalten – aeltere loeschen sich selbst."""
        keep_b = max(1, int(self.app.cfg["markers"].get("keep_ball", 5)))
        words = self.app.ball_words()
        now = time.time()
        with self.lock:
            for k in [k for k, m in self.markers.items() if now - m["t"] > self.ttl(m)]:   # Ball 1 h, andere 30 min
                del self.markers[k]
            items = sorted(self.markers.items(), key=lambda kv: -kv[1]["t"])
            nb = nn = 0
            for k, m in items:
                if is_ball(m, words):
                    nb += 1
                    if nb > keep_b:
                        del self.markers[k]
                else:
                    nn += 1
                    if nn > 60:
                        del self.markers[k]

    def delete_marker(self, key):
        with self.lock:
            self.markers.pop(key, None)
            self.deleted.add(key)
            self.dirty = True

    def compact_gather(self, days=None):
        """Sammel-Mails aelter als X Tage -> eine Tagessumme pro Account (Summen bleiben, Cache wird klein)."""
        days = int(days if days is not None else (self.app.cfg.get("gather_keep", 14) or 14))
        lim = time.time() - days * 86400
        with self.lock:
            old = [k for k, g in self.gather.items() if g["t"] < lim]
            for k in old:
                g = self.gather.pop(k)
                day = int(datetime.fromtimestamp(g["t"]).replace(hour=12, minute=0, second=0, microsecond=0).timestamp())
                dk = "%s|%d" % (g.get("pid"), day)
                d = self.gather_days.setdefault(dk, {"id": dk, "pid": g.get("pid"), "t": day, "res": {}})
                for r, v in g["res"].items():
                    d["res"][r] = d["res"].get(r, 0) + v
                    n_ = d.setdefault("n", {}); n_[r] = n_.get(r, 0) + 1
        return len(old)

    def clear_gather(self):
        with self.lock:
            self.gather, self.gather_days = {}, {}
            self.ver += 1; self.dirty = True
        self.save(force=True)

    def save(self, force=False):
        """Cache speichern – kompakt (Ordnerpfad nur einmal je Ordner) und nur wenn sich etwas geaendert hat."""
        self.saved_at = time.time(); self.dirty = False
        try:
            self.compact_gather()
        except Exception as e:
            log("compact: %s" % e)
        with self.lock:
            seen2 = {}
            for k, sig in self.seen.items():
                g, _, n = k.partition("|")
                seen2.setdefault(g, {})[n[16:] if n.startswith("Persistent.Mail.") else n] = sig
            hd = {}
            for k in self.heat_done:
                g, _, n = k.partition("|")
                hd.setdefault(g, []).append(n[16:] if n.startswith("Persistent.Mail.") else n)
            ld = {}
            for k in self.loot_done:
                g, _, n = k.partition("|")
                ld.setdefault(g, []).append(n[16:] if n.startswith("Persistent.Mail.") else n)
            lld = {}
            for k in self.ll_done:
                g, _, n = k.partition("|")
                lld.setdefault(g, []).append(n[16:] if n.startswith("Persistent.Mail.") else n)
            ad = {}
            for k in self.arch_done:
                g, _, n = k.partition("|")
                ad.setdefault(g, []).append(n[16:] if n.startswith("Persistent.Mail.") else n)
            d = {"v": CACHE_VER, "seen2": seen2, "arch_done": ad, "heat_done": hd, "heat_ver": self.heat_ver, "lloot": self.lloot, "ll_done": lld, "ll_ver": self.ll_ver,
                 "loot_sigs": dict(list(self.loot_sigs.items())[-15000:]), "barb_pend": [list(x) for x in sorted(self.barb_pend)],
                 "loot_done": ld, "loot_ver": self.loot_ver, "barb_loot": self.barb_loot, "loot_stat": self.loot_stat, "battles": self.battles, "markers": self.markers, "events": self.events, "gather": self.gather,
                 "gather_days": self.gather_days, "bosses": self.bosses, "active": list(self.active), "deleted": sorted(self.deleted)[-500:], "owners": self.owners,
                 "gath_up": sorted(self.gath_up), "gath_days": sorted(self.gath_days),
                 "uploaded": sorted(self.uploaded), "dup": sorted(self.dup)[-20000:]}
        try:
            txt = "{" + ",".join(json.dumps(k) + ":" + dump_parts(v) for k, v in d.items()) + "}"
            tmp = CACHE_FILE + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                f.write(txt)
            os.replace(tmp, CACHE_FILE)
            self.cache_bytes = len(txt)
        except OSError as e:
            log("cache: %s" % e)

    def prune_seen(self, g, names):
        """Mails, die das Spiel geloescht hat, aus der Liste werfen (sonst waechst der Cache endlos)."""
        pre = g + "|"
        with self.lock:
            gone = [k for k in self.seen if k.startswith(pre) and k[len(pre):] not in names]
            for k in gone:
                del self.seen[k]
            for k in [k for k in self.heat_done if k.startswith(pre) and k[len(pre):] not in names]:
                self.heat_done.discard(k)
            for k in [k for k in self.loot_done if k.startswith(pre) and k[len(pre):] not in names]:
                self.loot_done.discard(k)
            for k in [k for k in self.ll_done if k.startswith(pre) and k[len(pre):] not in names]:
                self.ll_done.discard(k)
        if gone:
            self.dirty = True

    def scan_once(self):
        T = self.app.t
        folders = [g for g in self.app.cfg["game_folders"] + mumu_folders(self.app.cfg) if os.path.isdir(os.path.join(g, "save", "mailcache"))]
        if not folders:
            self.status = T("status_nofolder"); return 0
        new = 0
        for g in folders:
            mdir = os.path.join(g, "save", "mailcache")
            try:
                entries = [e for e in os.scandir(mdir) if e.name.startswith("Persistent.Mail.")]
            except OSError:
                continue
            pk = "_pruned|" + g
            if time.time() - getattr(self, "_pr", {}).get(pk, 0) > 600 and entries:      # alle 10 Min: geloeschte Mails vergessen
                self.__dict__.setdefault("_pr", {})[pk] = time.time()
                self.prune_seen(g, {e.name for e in entries})
            todo = []
            for e in entries:
                try:
                    st = e.stat()
                except OSError:
                    continue
                key = g + "|" + e.name
                sig = "%d_%d" % (st.st_size, int(st.st_mtime))
                if self.seen.get(key) != sig:
                    todo.append((key, sig, e.path, st.st_mtime))
                    self.ll_done.discard(key)                  # geaendert -> Beute neu lesen
            for i, (key, sig, path, mt) in enumerate(todo):
                if len(todo) > 50 and i % 20 == 0:
                    time.sleep(0.004)            # beim grossen Einlesen Luft lassen -> Fenster und Spiel ruckeln nicht
                if i % 200 == 0 and len(todo) > 200:
                    self.status = T("status_scan", n="%d/%d" % (i, len(todo)))
                m = s = mk = None
                try:
                    with open(path, "rb") as f:
                        raw = f.read()
                    if os.path.getsize(path) != len(raw):      # Spiel schreibt gerade noch -> beim naechsten Durchgang
                        continue
                except OSError:
                    raw = b""
                is_battle = b"Battle" in raw
                if is_battle and key in self.seen and b"isMergeChild" not in raw and time.time() - self.parsed_at.get(key, 0) < self.calc_every:
                    continue                            # laeuft noch -> spaeter in einem Rutsch neu lesen (weniger Last im grossen Kampf)
                if is_battle:
                    self.parsed_at[key] = time.time()
                    if len(self.parsed_at) > 4000:
                        self.parsed_at.clear()
                is_mark = not is_battle and _MARK_RE.search(raw) is not None
                is_ev = not is_battle and (b"Buff" in raw or b"stronghold_pos" in raw or _MSG_RE.search(raw) is not None)
                is_boss = not is_battle and b"BarCanyonKillBoss" in raw
                is_gat = not is_battle and not is_ev and not is_boss and _GATHER_RE.search(raw) is not None and b"Carriage" not in raw
                if is_boss:
                    try:
                        bo = boss_of(read_mail_bytes(raw))
                        if bo:
                            with self.lock:
                                self.bosses[bo["id"]] = bo
                                self.ver += 1
                    except Exception as e:
                        log("boss: %s" % e)
                if is_ev and not is_mark:
                    try:
                        m = read_mail_bytes(raw)
                    except Exception:
                        m = None
                if is_battle or is_mark:            # nur diese Mails komplett entschluesseln (spart ~90 % Rechenzeit)
                    try:
                        m = read_mail_bytes(raw)
                    except Exception:
                        m = None
                    s = summarize(m) if is_battle else None
                    mk = None if s else marker_of(m)
                if is_mark or (b"Alliance" in raw and not is_battle):
                    self.samples.append(path)
                own = owner_of(m) if m else None
                if own is None:
                    om = _OWNER_RE.search(raw[:4000])
                    own = int(om.group(1)) if om else None
                if is_gat:
                    try:
                        gm = read_mail_bytes(raw); g_ = gather_of(gm)
                        if g_:
                            g_["pid"] = owner_of(gm) or own
                            with self.lock:
                                self.gather[g_["id"]] = g_
                                self.ver += 1
                    except Exception as e:
                        log("gather: %s" % e)
                if mk:
                    self.add_marker(mk)
                elif is_ev and m:
                    ev = event_of(m, own if own is not None else owner_of(m))
                    if ev:
                        self.add_event(ev)
                if own and mt >= self.active[1]:            # neueste Mail -> dieser Account ist gerade eingeloggt
                    alli = is_mark or b"Alliance" in raw
                    if own == self.active[0] or not self.active[0] or (s is not None) or (not alli and mt > self.active[1] + 60):
                        self.active = (own, mt)                # Wechsel nur bei Kampfbericht oder deutlich neuerer eigener Mail
                with self.lock:
                    self.seen[key] = sig
                    if own:
                        o = self.owners.setdefault(own, {"name": "", "mails": 0, "last": 0})
                        o["mails"] += 1
                        if os.path.normcase(os.path.abspath(g)).startswith(os.path.normcase(os.path.join(DATA, "mumu"))):
                            o["farm"] = 1                       # kommt aus MuMu -> Farm
                        if s and s["pid"] == own and s.get("name"):
                            o["name"] = s["name"]
                        if s:
                            o["last"] = max(o["last"], s["t"])
                    if s:
                        s["dir"] = g
                        s["file"] = path
                        s["mt"] = int(mt)
                        old = self.battles.get(s["id"])
                        k_ = battle_key(s)
                        o_ = self.bkey.get(k_)
                        if old is None and o_ and o_ != s["id"] and o_ in self.battles:
                            self.dup.add(s["id"])               # v1.8.8: Kopie eines schon bekannten Kampfes (andere Installation/MuMu)
                            continue
                        if old is None:
                            self.bkey[k_] = s["id"]
                            new += 1
                            self.ver += 1
                            self.battles[s["id"]] = s
                        elif len(s["fights"]) >= len(old["fights"]):   # gleicher Bericht, nur weitergeschrieben -> aktualisieren
                            if s["fights"] != old["fights"]:
                                self.changed_at = time.time()
                                self.ver += 1
                            self.battles[s["id"]] = s
                        # weniger Kaempfe als vorher = halb gelesen -> alten Stand behalten (kein Sprung auf 0)
                if i and i % 3000 == 0:          # beim ersten grossen Einlesen zwischendurch sichern
                    self.save()
        if new:
            self.last_new = time.time()
        with self.lock:
            nb = len(self.battles)
        self.status = T("status_ok", b=nb, t=time.strftime("%H:%M:%S"))
        return new

    def loop(self):
        if IS_WIN:                                # Hintergrund-Thread mit niedriger Prioritaet (Spiel hat Vorrang)
            try:
                import ctypes
                ctypes.windll.kernel32.SetThreadPriority(ctypes.windll.kernel32.GetCurrentThread(), -2)
            except Exception:
                pass
        while True:
            gap = time.time() - getattr(self, "_last_scan", 0)
            if gap < 1.5:                            # hoechstens alle 1,5 s den Ordner durchgehen (Spiel schreibt oft mehrmals hintereinander)
                time.sleep(1.5 - gap)
            self._last_scan = time.time()
            try:
                n = self.scan_once()
                if (n or self.dirty) and time.time() - self.saved_at > 120:    # hoechstens alle 2 Min auf die Platte (Rest beim Beenden)
                    self.save()
                if self.app.cfg.get("upload") and self.app.cfg.get("token") and time.time() >= getattr(self, "_up_wait", 0):
                    try:
                        if time.time() - getattr(self, "_up_last", 0) >= 60:     # gesammelt hochladen: hoechstens 1x pro Minute
                            self._up_last = time.time()
                            self.upload_new()
                        self._up_fail = 0
                    except Exception as e:                       # Server-Fehler: warten (1, 2, 5, 10 Min.) statt pausenlos neu zu versuchen
                        self._up_fail = getattr(self, "_up_fail", 0) + 1
                        self._up_wait = time.time() + 60 * [1, 2, 5, 10][min(3, self._up_fail - 1)]
                        self.app.up_err = "%s" % e
                        log("upload: %s" % e)
            except Exception:
                log("scan:\n" + traceback.format_exc())
            self.wait_change(5)

    # ---------- Heatmap-Punkte: jede Mail einmal, fest in der Website gespeichert ----------
    def heat_loop(self):
        """Eigener Hintergrund-Thread: liest Kampf- und Boss-Mails und schickt nur die Orte (rok_heat_points).
        Beim ersten Start einer neuen Version (HEAT_VER) einmal ALLES im mailcache – so kommen alte Koordinaten zurueck."""
        if IS_WIN:
            try:
                import ctypes
                ctypes.windll.kernel32.SetThreadPriority(ctypes.windll.kernel32.GetCurrentThread(), -2)
            except Exception:
                pass
        time.sleep(20)
        fail = 0
        while True:
            wait = 30
            try:
                if self.ll_ver != LLOOT_VER:
                    with self.lock:
                        self.ll_done.clear()
                    self.ll_ver = LLOOT_VER; self.dirty = True
                if self.lloot_once():
                    wait = 3
            except Exception as e:
                log("beute lokal: %s" % e)
            try:
                ar = self.app.cfg.get("archive") or {}
                if ar.get("on") and time.time() - getattr(self, "_arch_t", 0) > 1800:
                    self._arch_t = time.time()
                    self.archive_once()
            except Exception as e:
                log("archiv: %s" % e)
            step = "heatmap"
            try:
                if self.app.cfg.get("upload") and self.app.cfg.get("token"):
                    if self.heat_ver != HEAT_VER:
                        with self.lock:
                            self.heat_done.clear()
                        self.heat_ver = HEAT_VER; self.dirty = True
                        log("heatmap: alles neu einlesen (v%d)" % HEAT_VER)
                    left, err_h = 0, None
                    try:
                        n, left = self.heat_once()
                    except Exception as e:                   # v1.9.1: ein Heatmap-Fehler haelt die Beute nicht mehr auf (und umgekehrt)
                        err_h = e
                    step = "beute"
                    if self.app.cfg.get("loot_up", True):    # Beute (rok_loot + Barbaren-Tagessummen)
                        if self.loot_ver != LOOT_VER:
                            with self.lock:
                                self.loot_done.clear()
                                self.barb_loot = {}          # v1.8.8: Tagessummen ohne doppelte Mails neu aufbauen
                                self.barb_pend = set(); self.loot_sigs = {}
                            self.loot_ver = LOOT_VER; self.dirty = True
                            log("beute: alles neu einlesen (v%d)" % LOOT_VER)
                        l2 = self.loot_once()
                        left = left or l2
                        try:
                            self.gather_once()               # v1.9.2: Gesammeltes (Edelsteine, Nahrung, Holz, Stein, Gold)
                        except Exception as e:               # haelt den Rest nicht auf
                            self._gath_wait = time.time() + 600
                            log("sammeln: %s" % e)
                    if err_h:
                        step = "heatmap"
                        raise err_h
                    fail = 0
                    if getattr(self.app, "up_err", "") and getattr(self, "_up_err_mine", False):
                        self.app.up_err = ""; self._up_err_mine = False
                    if left:
                        wait = 3                             # beim grossen Nachholen zuegig weiter
            except Exception as e:
                fail += 1
                wait = 60 * [1, 2, 5, 10][min(3, fail - 1)]  # Server-Fehler: Pause statt Dauerschleife
                self.app.up_err = "%s" % e; self._up_err_mine = True
                log("%s: %s" % (step, e))
            time.sleep(wait)

    def heat_once(self, max_files=400):
        ids = self.up_ids()
        if not ids:
            return 0, 0
        folders = [g for g in self.app.cfg["game_folders"] + mumu_folders(self.app.cfg) if os.path.isdir(os.path.join(g, "save", "mailcache"))]
        todo = []
        for g in folders:
            mdir = os.path.join(g, "save", "mailcache")
            try:
                for e in os.scandir(mdir):
                    if e.name.startswith("Persistent.Mail.") and (g + "|" + e.name) not in self.heat_done:
                        todo.append((g + "|" + e.name, e.path))
            except OSError:
                continue
        if not todo:
            return self.heat_archive(ids)
        batch, pts, keys = todo[:max_files], [], []
        for i, (key, path) in enumerate(batch):
            if i % 25 == 0:
                time.sleep(0.01)                             # Spiel und Fenster nicht ausbremsen
            keys.append(key)
            try:
                with open(path, "rb") as f:
                    raw = f.read()
                if b"Battle" not in raw and b"BarCanyonKillBoss" not in raw:
                    continue
                if key.rsplit(".", 1)[-1] in self.dup:       # v1.8.8: Kopie eines bekannten Kampfes -> keine doppelten Punkte
                    continue
                pts.extend(p for p in heat_points(read_mail_bytes(raw)) if str(p["player_id"]) in ids)
            except Exception as e:
                log("heatmap lesen %s: %s" % (key, e))
        for i in range(0, len(pts), 500):
            self.app.api("heat", {"points": pts[i:i + 500]})
            time.sleep(0.5)                                  # Server nicht mit vielen Anfragen am Stueck belasten
        with self.lock:
            self.heat_done.update(keys)
        self.dirty = True
        self.heat_left = len(todo) - len(batch)
        self.app.heat_sent = getattr(self.app, "heat_sent", 0) + len(pts)
        if pts:
            log("heatmap: %d Punkte aus %d Mails (noch %d)" % (len(pts), len(batch), self.heat_left))
        return len(pts), self.heat_left

    def archive_dir(self):
        return (self.app.cfg.get("archive") or {}).get("dir") or os.path.join(DATA, "archiv")

    def archive_once(self, max_files=3000):
        """Monats-Archiv: jede Mail einmal in <Archiv>/<Jahr-Monat>.zip (nach Mail-Datum). Alte Zips nach X Tagen loeschen.
        So bleiben Kampf- und Beute-Mails erhalten, auch wenn das Spiel sie spaeter loescht."""
        import zipfile
        ar = self.app.cfg.get("archive") or {}
        root = self.archive_dir()
        os.makedirs(root, exist_ok=True)
        folders = [g for g in self.app.cfg["game_folders"] + mumu_folders(self.app.cfg) if os.path.isdir(os.path.join(g, "save", "mailcache"))]
        todo = {}
        for g in folders:
            tag = re.sub(r"[^A-Za-z0-9]+", "_", g)[-40:].strip("_") or "mails"
            try:
                for e in os.scandir(os.path.join(g, "save", "mailcache")):
                    key = g + "|" + e.name
                    if e.name.startswith("Persistent.Mail.") and key not in self.arch_done:
                        try:
                            ts = int(e.name[-12:-2])
                            if not 1.4e9 < ts < 2.5e9:
                                raise ValueError
                        except ValueError:
                            ts = int(e.stat().st_mtime)
                        if time.time() - e.stat().st_mtime < 600:
                            continue                         # noch frisch (laufender Kampf) -> naechstes Mal
                        mon = time.strftime("%Y-%m", time.localtime(ts))
                        todo.setdefault(mon, []).append((key, e.path, tag + "/" + e.name))
            except OSError:
                continue
        n = 0
        for mon, items in sorted(todo.items()):
            zp = os.path.join(root, "mails_%s.zip" % mon)
            done = []
            with zipfile.ZipFile(zp, "a", zipfile.ZIP_DEFLATED) as z:
                have = set(z.namelist())
                for key, path, arc in items:
                    if n >= max_files:
                        break
                    try:
                        if arc not in have:
                            z.write(path, arc)
                        done.append(key); n += 1
                    except OSError:
                        continue
            with self.lock:
                self.arch_done.update(done)
            if n >= max_files:
                break
        if n:
            self.dirty = True
            log("archiv: %d Mails gesichert" % n)
        keep = int(ar.get("keep_days") or 0)                 # 0 = nie loeschen
        if keep:
            for f in os.listdir(root):
                p = os.path.join(root, f)
                if f.startswith("mails_") and f.endswith(".zip") and time.time() - os.path.getmtime(p) > keep * 86400:
                    try:
                        os.remove(p); log("archiv: %s geloescht (aelter als %d Tage)" % (f, keep))
                    except OSError:
                        pass
        return n

    def lloot_once(self, max_files=600):
        """Beute lokal lesen (fuer Overlay + PvE-Seite): Barbaren, Forts, Kahar, Baulurs, Karuak. Gibt die Zahl offener Mails zurueck."""
        folders = [g for g in self.app.cfg["game_folders"] + mumu_folders(self.app.cfg) if os.path.isdir(os.path.join(g, "save", "mailcache"))]
        todo = []
        for g in folders:
            try:
                for e in os.scandir(os.path.join(g, "save", "mailcache")):
                    if e.name.startswith("Persistent.Mail.") and (g + "|" + e.name) not in self.ll_done:
                        todo.append((g + "|" + e.name, e.path, e))
            except OSError:
                continue
        if not todo:
            return 0
        first = not self.lloot
        batch, keys, fresh = todo[:max_files], [], []
        for i, (key, path, de) in enumerate(batch):
            if i % 25 == 0:
                time.sleep(0.01)
            try:
                if time.time() - de.stat().st_mtime < 60:   # wird evtl. noch geschrieben (laufender Kampf) -> spaeter
                    continue
                with open(path, "rb") as f:
                    raw = f.read()
                keys.append(key)
                if not (b"NpcKillLoot" in raw or b"BarCanyonKillBoss" in raw or (b"SystemBox" in raw and b"loot" in raw)):
                    continue
                for n, e in enumerate(loot_local(read_mail_bytes(raw))):
                    k = "%s|%s" % (key.rsplit(".", 1)[-1], e.pop("key", n))
                    with self.lock:
                        sig = lloot_key(e)
                        o_ = self.lsig.get(sig)
                        if o_ and o_ != k and o_ in self.lloot:
                            continue                         # v1.8.8: dieselbe Beute aus einer Mail-Kopie
                        new = k not in self.lloot
                        self.lloot[k] = e; self.lsig[sig] = k
                    if new and e["src"] == "karuak":
                        fresh.append(e)
            except Exception as e:
                log("beute lokal %s: %s" % (key, e))
        with self.lock:
            self.ll_done.update(keys)
            self.ver += 1
        self.dirty = True
        if fresh and not first:
            self.app.new_karuak = getattr(self.app, "new_karuak", []) + [e for e in fresh if time.time() - e["t"] < 3600]
        return len(todo) - len(batch)

    def loot_once(self, max_files=400):
        """Beute aus neuen (oder beim ersten Start: allen) Mails hochladen. Gibt die Zahl der noch offenen Mails zurueck."""
        ids = self.up_ids()
        if not ids:
            return 0
        folders = [g for g in self.app.cfg["game_folders"] + mumu_folders(self.app.cfg) if os.path.isdir(os.path.join(g, "save", "mailcache"))]
        todo = []
        for g in folders:
            try:
                for e in os.scandir(os.path.join(g, "save", "mailcache")):
                    if e.name.startswith("Persistent.Mail.") and (g + "|" + e.name) not in self.loot_done:
                        todo.append((g + "|" + e.name, e.path))
            except OSError:
                continue
        self.loot_left = len(todo)
        if not todo and not self.barb_pend:
            return 0
        batch, rows, keys, changed, inb = todo[:max_files], [], [], self.barb_pend, set()
        for i, (key, path) in enumerate(batch):
            if i % 25 == 0:
                time.sleep(0.01)
            keys.append(key)
            try:
                with open(path, "rb") as f:
                    raw = f.read()
                if b"oot" not in raw:                        # loot / Loot / loots kommt nicht vor -> keine Beute
                    continue
                mid_ = key.rsplit(".", 1)[-1]
                if mid_ in self.dup:
                    continue                                 # v1.8.8: Mail ist nur eine Kopie
                r, barbs = loot_of(read_mail_bytes(raw), ids)
                r2 = []
                for row in r:
                    rk_ = (row.get("player_id"), row.get("mail_id"), row.get("idx"))
                    if rk_ in inb:                           # v1.9.1: dieselbe Mail liegt in zwei Ordnern (Spiel + MuMu) -> im Paket nur 1x (sonst lehnt der Server alles ab)
                        continue
                    inb.add(rk_)                                # dieselbe Beute aus einer anderen Mail-Kopie nicht doppelt
                    sig = loot_row_key(row); o_ = self.loot_sigs.get(sig)
                    if o_ and o_ != row.get("mail_id"):
                        continue
                    self.loot_sigs[sig] = row.get("mail_id"); r2.append(row)
                # (Kopien derselben Beute aus einer anderen Mail fallen oben raus)
                if len(r2) < len(r) and not r2:
                    continue
                rows.extend(r2)
                with self.lock:
                    for pid, day, bid, lv, items in barbs:
                        D = self.barb_loot.setdefault(str(pid), {}).setdefault(day, {"loot": {}, "ids": []})
                        if bid in D["ids"] or str(bid).split("|")[0] in self.dup:
                            continue                         # schon gezaehlt (Mail neu eingelesen)
                        D["ids"].append(bid)
                        j = 2 if (lv or 0) >= 41 else 0     # Level ab 41 = KvK-Barbaren
                        for typ, iid, val in items:
                            e = D["loot"].setdefault("%s_%s" % (typ, iid), [0, 0, 0, 0])
                            e[j] += val or 0
                            e[j + 1] += 1
                        changed.add((str(pid), day))
            except Exception as e:
                log("beute lesen %s: %s" % (key, e))
        send = sorted(changed)                               # offene Tage bleiben gemerkt, bis der Server sie wirklich hat
        barb = [{"player_id": int(pid), "day": day, "loot": self.barb_loot[pid][day]["loot"]} for pid, day in send if day in (self.barb_loot.get(pid) or {})]
        for i in range(0, max(len(rows), len(barb)), 500):
            if rows[i:i + 500] or barb[i:i + 500]:
                self.app.api("loot", {"loot": rows[i:i + 500], "barb": barb[i:i + 500]})
                time.sleep(0.5)
        with self.lock:
            self.loot_done.update(keys)
            self.barb_pend.difference_update(send)
        self.dirty = True
        st = self.loot_stat
        st["rows"] = st.get("rows", 0) + len(rows); st["days"] = st.get("days", 0) + len(barb)
        if rows or barb:
            st["last"] = time.time()
            log("beute: %d Zeilen, %d Barbaren-Tage aus %d Mails (noch %d)" % (len(rows), len(barb), len(batch), len(todo) - len(batch)))
        self.loot_left = len(todo) - len(batch)
        return self.loot_left

    def gather_once(self):
        """v1.9.2: Sammel-Berichte an die Website („Gesammelt“, Edelsteine). Letzte 7 Tage einzeln, aeltere Tage einmal als Summe.
        Der Server erkennt jede Mail an ihrer Nummer – mehrfach senden zaehlt nichts doppelt."""
        now = time.time()
        ids = self.up_ids()
        if not ids or now < self._gath_wait:
            return 0
        lim = int(now // 86400) * 86400 - 6 * 86400          # ab 0:00 UTC vor 6 Tagen (aeltere fasst die Datenbank schon zusammen)
        ok = lambda p: p and str(p) in ids and self._gath_skip.get(str(p), 0) < now
        with self.lock:
            G = list(self.gather.values()); GD = list(self.gather_days.values())
        rows = [{"mail_id": g["id"], "player_id": int(g["pid"]), "t": int(g["t"]), "type": RES_NO.get(k), "val": int(v), "talent": g.get("ta", 0),
                 "crystal": g.get("cr", 0), "lvl": g.get("lv", 0)}
                for g in G if g["t"] >= lim and g["id"] not in self.gath_up and ok(g.get("pid")) for k, v in g["res"].items()]
        days = []
        if now - self._gath_dt > 3600:                       # aeltere Tage: hoechstens einmal pro Stunde nachsehen
            self._gath_dt = now
            last, S = time.strftime("%Y-%m-%d", time.gmtime(now - 9 * 86400)), {}
            for g in G + GD:
                if not ok(g.get("pid")):
                    continue
                day = time.strftime("%Y-%m-%d", time.localtime(g["t"]))
                if day > last:
                    continue
                for k, v in g["res"].items():
                    e = S.setdefault((str(g["pid"]), day, RES_NO.get(k)), [0, 0])
                    e[0] += v; e[1] += (g.get("n") or {}).get(k, 1)
            days = [{"player_id": int(p), "day": d, "type": k, "total": int(e[0]), "cnt": e[1]} for (p, d, k), e in sorted(S.items(), key=lambda x: str(x[0]))
                    if "%s|%s|%s" % (p, d, k) not in self.gath_days]
        n = 0
        for i in range(0, max(len(rows), len(days)), 400):
            R, D = rows[i:i + 400], days[i:i + 400]
            r = self.app.api("gather", {"rows": R, "days": D}) or {}
            skip = {str(x) for x in r.get("skip") or []}
            for p in skip:
                self._gath_skip[p] = now + 3600
            with self.lock:
                self.gath_up.update(x["mail_id"] for x in R if str(x["player_id"]) not in skip)
                self.gath_days.update("%s|%s|%s" % (x["player_id"], x["day"], x["type"]) for x in D if str(x["player_id"]) not in skip)
            n += int(r.get("rows") or 0) + int(r.get("days") or 0)
            time.sleep(0.5)
        if rows or days:
            with self.lock:
                self.gath_up &= {g["id"] for g in G if g["t"] >= lim}
            self.dirty = True
            if n:
                log("sammeln: %d Eintraege hochgeladen" % n)
        return n

    @staticmethod
    def zip_fp(infos):
        """Fingerabdruck der ersten n Eintraege einer Zip (Name + Pruefsumme)."""
        h = 0
        for i in infos:
            h = zlib.crc32(("%s|%d" % (i.filename, i.CRC)).encode("utf-8", "replace"), h)
        return "%08x" % h

    def heat_archive(self, ids):
        """Zusaetzlich: Archiv-Ordner (z. B. Uploader-Archiv oder ein gezippter mailcache von einem Freund).
        Jede Zip / jede Mail-Datei darin wird einmal gelesen – so kommen auch Koordinaten zurueck, die das Spiel schon geloescht hat."""
        import zipfile
        done = self.app.cfg.setdefault("heat_arch_done", {})
        pos = self.app.cfg.setdefault("heat_arch_pos", {})   # Zip -> [gelesene Mails, Fingerabdruck davon]
        for root in self.app.cfg.get("heat_archives") or []:
            if not os.path.isdir(root):
                continue
            for dp, _dn, fns in os.walk(root):
                for fn in sorted(fns):
                    path = os.path.join(dp, fn)
                    try:
                        st = os.stat(path)
                    except OSError:
                        continue
                    sig = "%d_%d" % (st.st_size, int(st.st_mtime))
                    if done.get(path) == sig:
                        if fn.lower().endswith(".zip") and path not in pos:      # schon vor v1.9.1 fertig gelesen -> Stand merken, nicht neu lesen
                            try:
                                with zipfile.ZipFile(path) as z:
                                    infos = [i for i in z.infolist() if not i.filename.endswith("/")]
                                pos[path] = [len(infos), self.zip_fp(infos)]; save_cfg(self.app.cfg)
                            except Exception as e:
                                pos[path] = [0, ""]; log("heatmap archiv %s: %s" % (path, e))
                        continue
                    pts, n0, n1, full, fp = [], 0, 0, True, None

                    def take(raw):
                        if b"Battle" in raw or b"BarCanyonKillBoss" in raw:
                            try:
                                pts.extend(p for p in heat_points(read_mail_bytes(raw)) if str(p["player_id"]) in ids)
                            except Exception:
                                pass
                    try:
                        if fn.lower().endswith(".zip"):
                            with zipfile.ZipFile(path) as z:     # v1.9.1: der Uploader haengt nur hinten an -> nur die NEUEN Mails lesen, nicht jedes Mal alles
                                infos = [i for i in z.infolist() if not i.filename.endswith("/")]
                                old_ = pos.get(path) or [0, ""]
                                if 0 < old_[0] <= len(infos) and self.zip_fp(infos[:old_[0]]) == old_[1]:
                                    n0 = old_[0]
                                n1 = min(len(infos), n0 + 4000)
                                full = n1 >= len(infos)
                                for i, inf in enumerate(infos[n0:n1]):
                                    if i % 50 == 0:
                                        time.sleep(0.01)
                                    take(z.read(inf))
                                fp = [n1, self.zip_fp(infos[:n1])]
                        elif fn.startswith("Persistent.Mail."):
                            with open(path, "rb") as f:
                                take(f.read())
                    except Exception as e:
                        log("heatmap archiv %s: %s" % (path, e))
                        if fp is None and fn.lower().endswith(".zip") and time.time() - st.st_mtime < 900:
                            continue                             # Zip wird gerade geschrieben -> naechster Durchgang
                    for i in range(0, len(pts), 500):
                        self.app.api("heat", {"points": pts[i:i + 500]})
                        time.sleep(0.5)                                  # Server nicht mit vielen Anfragen am Stueck belasten
                    if fp:
                        pos[path] = fp
                    if full:
                        done[path] = sig
                    save_cfg(self.app.cfg)
                    self.app.heat_sent = getattr(self.app, "heat_sent", 0) + len(pts)
                    if pts or n1 - n0 > 50:
                        log("heatmap archiv: %d Punkte aus %s (Mails %d–%d)" % (len(pts), path, n0, n1))
                    self.heat_arch = fn                      # weiter: naechste Datei im naechsten Durchgang
                    return len(pts), 1
        self.heat_left, self.heat_arch = 0, None
        return 0, 0

    # ---------- sofort reagieren, sobald das Spiel eine neue Mail speichert ----------
    def wait_change(self, timeout):
        """Wartet, bis Windows meldet, dass sich im mailcache etwas getan hat (max. timeout Sekunden).
        So kommen neue Marker und Kaempfe sofort – statt nur alle paar Sekunden nachzuschauen."""
        if not IS_WIN:
            time.sleep(2); return
        try:
            import ctypes
            from ctypes import wintypes
            k = ctypes.windll.kernel32
            k.FindFirstChangeNotificationW.restype = wintypes.HANDLE
            dirs = tuple(os.path.join(g, "save", "mailcache") for g in self.app.cfg["game_folders"] + mumu_folders(self.app.cfg)
                         if os.path.isdir(os.path.join(g, "save", "mailcache")))
            if dirs != getattr(self, "_w_dirs", None):            # Ordner geaendert -> Beobachter neu anlegen
                for h in getattr(self, "_w_handles", []):
                    k.FindCloseChangeNotification(h)
                self._w_handles = []
                for d in dirs:
                    h = k.FindFirstChangeNotificationW(d, False, 0x1 | 0x10)   # neue Datei / Datei geschrieben
                    if h and h != wintypes.HANDLE(-1).value:
                        self._w_handles.append(h)
                self._w_dirs = dirs
            hs = self._w_handles
            if not hs:
                time.sleep(timeout); return
            arr = (wintypes.HANDLE * len(hs))(*hs)
            r = k.WaitForMultipleObjects(len(hs), arr, False, int(timeout * 1000))
            if 0 <= r < len(hs):
                k.FindNextChangeNotification(hs[r])
                time.sleep(0.25)          # kurz warten, bis das Spiel die Datei fertig geschrieben hat
        except Exception as e:
            log("watch: %s" % e)
            time.sleep(timeout)

    # ---------- Hochladen ueber die Website-API (fuer Freunde) ----------
    def up_ids(self):
        """Welche Accounts hochgeladen werden (12/2026): alle gebundenen IDs + JEDER Account, der an diesem PC gespielt wird
        (PC-Client-Mails, z. B. Saif oder Dane beim Pilotieren). Ohne eigene Bindung nichts. MuMu-Farmen nur, wenn gebunden.
        Ob ein Kampf als „gepilotet“ zählt, entscheidet die Website: alles, was nicht dein Main/Zweitaccount ist."""
        links = self.app.cfg.get("links", [])
        ids = {str(x["governor_id"]) for x in links if x.get("status", "ok") == "ok" or x.get("kind") == "pilot"}
        if not ids:
            return ids
        with self.lock:
            ids |= {str(p) for p, o in self.owners.items() if p and not o.get("farm")}
        return ids

    def upload_new(self):
        if UP is None:
            return
        ids = self.up_ids()
        if not ids:
            return
        cutoff = time.time() - 86400 * max(1, int(self.app.cfg.get("upload_days") or 14))
        with self.lock:
            todo = [b for b in self.battles.values() if str(b["pid"]) in ids and b["id"] not in self.uploaded
                    and not b.get("arch") and b["t"] >= cutoff and b["id"] not in self.dup]                     # PvP und PvE (Barbaren, Forts …)
        if not todo:
            return
        heroes = {}
        rows, done = [], []
        for b in todo[:300]:
            try:
                if b["dir"] not in heroes:
                    try:
                        heroes[b["dir"]] = UP.load_hero_names(b["dir"], "en")
                    except Exception:
                        heroes[b["dir"]] = {}
                m = read_mail(b["file"])
                r = UP.battle_rows(m, "App", heroes[b["dir"]])     # jede Runde einer Battle Streak ist eine eigene Mail-Datei
                rows.extend(x for x in r if str(x.get("player_id")) in ids)
                done.append(b["id"])
            except Exception as e:
                log("upload lesen %s: %s" % (b["id"], e)); done.append(b["id"])
        for i in range(0, len(rows), 200):
            self.app.api("upload", {"rows": rows[i:i + 200]})
        with self.lock:
            self.uploaded.update(done)
        self.save()
        log("hochgeladen: %d Zeilen aus %d Berichten" % (len(rows), len(done)))
        self.app.flash(self.app.t("uploaded", n=len(rows)))
        self.app._last_upload = (time.time(), len(rows))
        self.app._web_due = 0                       # Overlay gleich mit den neuen Website-Zahlen auffrischen


# ---------------------------------------------------------------- Werte berechnen
def fmt_num(v, lang):
    v = float(v or 0)
    a = abs(v)
    if a >= 1e9:
        s, u = v / 1e9, (" Mrd." if lang == "de" else "B")
    elif a >= 1e6:
        s, u = v / 1e6, (" Mio." if lang == "de" else "M")
    elif a >= 1e4:
        s, u = v / 1e3, ("K")
    else:
        s = int(round(v)); return ("{:,}".format(s)).replace(",", "." if lang == "de" else ",")
    txt = ("%.2f" % s) if abs(s) < 100 else ("%.1f" % s)
    if lang == "de":
        txt = txt.replace(".", ",")
    return txt + u


def ratio(a, b, lang):
    if not b:
        return "–" if not a else "∞"
    r = ("%.2f" % (a / b))
    return (r.replace(".", ",") if lang == "de" else r) + ":1"


DEMO_PAIRS = [(595, 545), (595, 621), (99, 9), (7, 509), (140, 596)]


def demo_battles(now=None):
    """Testmodus: ausgedachte Kampfberichte (PvP, Barbaren, Forts) – fuer jeden gleich, unabhaengig von echten Daten."""
    import random
    now = now or time.time()
    base = int(now // 900) * 900
    key = getattr(demo_battles, "_key", None)
    if key == base:
        return demo_battles._cache
    rnd = random.Random(1079)

    def fight(pvp, kp, ekp, dead, sev, edead, esev, name, npc, lvl, loot, own_rem, en_rem, acc):
        return [1 if pvp else 0, kp, ekp, dead, sev, 0, edead, esev, 0, 0, name if pvp else "", 4242 if pvp else 0, 0, 0,
                npc, lvl, loot, own_rem, en_rem, acc]
    out = []
    for i, h in enumerate(DEMO_PAIRS[:2]):                   # 2 PvP-Maersche
        for j in range(6):
            t = base - 2700 + j * 420 + i * 70
            kp = rnd.randint(180000, 950000)
            f = fight(1, kp, int(kp / rnd.uniform(1.4, 4.0)), rnd.randint(600, 4200), rnd.randint(2500, 9500), rnd.randint(2500, 9000),
                      rnd.randint(6000, 21000), "[DEMO]Gegner%d" % (j + 1), 0, 0, 0, 90000, 0 if j % 3 == 0 else 30000, rnd.randint(20000, 95000))
            out.append({"id": "demo_p%d_%d" % (i, j), "pid": 1, "name": "Demo", "t": int(t), "fights": [f], "h": list(h),
                        "par": "demo_p%d_%d" % (i, j), "cno": 0, "xy": [600 + j, 610 + i]})
    for i, h in enumerate(DEMO_PAIRS[2:]):                   # 3 Barbaren-Maersche, dazwischen Forts
        for j in range(8):
            t = base - 3300 + j * 380 + i * 95
            fs = [fight(0, 0, 0, 0, rnd.randint(0, 300), 3000, 0, "", NPC_BARB, rnd.choice([40, 45, 50]), 1, 90000, 0, 0)
                  for _ in range(rnd.randint(1, 3))]
            if j % 4 == 3:
                fs.append(fight(0, 0, 0, 0, 0, 40000, 0, "", 2, 7, 0, 90000, 0, 0))
            out.append({"id": "demo_b%d_%d" % (i, j), "pid": 1, "name": "Demo", "t": int(t), "fights": fs, "h": list(h),
                        "par": "demo_b%d_%d" % (i, j), "cno": 0, "xy": [700 + j, 650 + i]})
    out.sort(key=lambda b: -b["t"])
    demo_battles._key, demo_battles._cache = base, out
    return out


def compute(battles, ids, rng, since_ts, pvp_only, lang):
    tot = dict(kp=0, ekp=0, dead=0, sev=0, wnd=0, edead=0, esev=0, pw=0, epw=0, pvp=0, pve=0, kp_all=0)
    t_first = t_last = None
    last_kp, last_enemy, last_t, last_b = None, "", 0, None
    own = own_list(battles, ids)
    for b in own:
        in_r = b["t"] >= since_ts
        for f in b["fights"]:
            pvp, kp, ekp, dead, sev, wnd, edead, esev, pw, epw, en = f[:11]
            if pvp:
                tot["kp_all"] += kp
            if not in_r:
                continue
            if len(f) > 20 and f[20] == "sum":
                pass                                     # Ausgleich zur Hauptzahl: zaehlt in den Summen, ist aber kein eigener Kampf
            elif pvp:
                tot["pvp"] += 1
            else:
                tot["pve"] += 1
            if pvp_only and not pvp:
                continue
            tot["kp"] += kp; tot["ekp"] += ekp; tot["dead"] += dead; tot["sev"] += sev; tot["wnd"] += wnd
            tot["edead"] += edead; tot["esev"] += esev; tot["pw"] += pw; tot["epw"] += epw
        if in_r:
            t_first = b["t"] if t_first is None else min(t_first, b["t"])
            t_last = b["t"] if t_last is None else max(t_last, b["t"])
    # "Letzter Kampf" = der ganze Bericht wie im Spiel (alle Teile der Battle Streak zusammen), nie nur der letzte Teil
    for g in reports(battles, ids, True):
        if (g["t0"], g["t"]) > (last_t, 0) or last_b is None:
            last_t, last_b = g["t0"], g
    if last_b is not None:
        last_kp = sum(f[1] for f in last_b["fights"] if f[0])
        last_enemy = next((f[10] for f in last_b["fights"] if f[0] and f[10]), "")
    out = fmt_totals(tot, t_first, t_last, last_kp, last_enemy, lang)
    out.update(enemy_marches(battles, ids, last_b, lang))
    out.update(npc_counts(battles, ids, since_ts, lang))
    out["_tone"] = dict(out.get("_tone") or {}, **(out.pop("_tone2", None) or {}))
    gs, ga = gather_sum(GATHER_REF["d"], ids, since_ts), gather_sum(GATHER_REF["d"], ids, 0)       # Sammeln (PvE)
    out["m_gems"], out["m_gems_all"] = fmt_num(gs.get("gems", 0), lang), fmt_num(ga.get("gems", 0), lang)
    out["m_rss"] = fmt_num(sum(v for k, v in gs.items() if k != "gems"), lang)
    bs_, ba = boss_sum(ids, since_ts), boss_sum(ids, 0)                     # Trial-Bosse (Baulur, Khaolak …)
    out["m_boss"], out["m_boss_all"] = str(bs_["n"]), str(ba["n"])
    ls_ = loot_sum(ids, since_ts)
    out["m_gems_boss"] = fmt_num(sum(v for k, v in ls_["gems"].items() if k in GEM_SRCS), lang)                # Edelsteine aus Beute (alle Quellen)
    out["m_gems_sum"] = fmt_num(gems_total(ids, since_ts), lang)
    la_ = loot_sum(ids, 0)
    out["m_gems_loot_all"] = fmt_num(sum(v for k, v in la_["gems"].items() if k in GEM_SRCS), lang)
    out["m_gems_sum_all"] = fmt_num(gems_total(ids, 0), lang)
    out["m_speed"] = speed_text(ls_["sp"])
    day = datetime.combine(date.today(), datetime.min.time()).timestamp()
    out["m_frenzy"] = fmt_hm(frenzy_state(frenzy_ivs(battles, ids, day - 3600), time.time(), day)[2]) + " h"
    acc = sum(f[19] for b in own if b["t"] >= since_ts for f in b["fights"] if len(f) > 19)
    out["m_acclaim"] = fmt_num(acc, lang)
    acc_all = sum(f[19] for b in own for f in b["fights"] if len(f) > 19)
    out["m_acc_all"] = fmt_num(acc_all, lang)                  # wie "KP gesamt (alles)": ohne Zeitraum
    return out


AP_COST = {"barb": 50, "step": 2, "min": 40, "kahar": 150, "fort_gain": 0, "fort_lv": {}}     # Barbar: 50 AP, je Folgeangriff desselben Marsches −2 bis 40 (wie Website)
NPC_BARB, NPC_KAHAR, NPC_FORT = 1, 41, 2
NPC_KARUAK = frozenset((66, 67, 71, 72, 73))      # v1.9.2: Karuaks (Fährtenleser, Raufbolde, Flammenspucker, Ramme, Pfeilturm) – 0 AP, keine Barbaren


def _is_barb(f):
    """Barbar = NPC-Art 1. v1.9.2: auch die Kommandanten 598–610 (Rudel-Streuner, Blitzjäger, Schwerbogenschützen …) sind laut Spieldateien
    normale Karten-Barbaren zu Hause – sie waren seit v1.8.4 fälschlich als Baulur-Wachen ausgenommen."""
    return f[14] == NPC_BARB


def _barb_mix(fights):
    """Womit wurden die Barbaren in diesem Bericht zusammen getroffen?
    "fort" = Fort-Rally (Barbaren daneben starben durch Flächenschaden: zählen als Kill, aber kein eigener Angriff -> keine AP, keine Kette)
    "karuak" = Karuaks im selben Bericht (zählt nicht für Ø Kette) · "" = normaler Barbaren-Angriff."""
    ts = {f[14] for f in fights if len(f) > 14 and not f[0]}
    return "fort" if NPC_FORT in ts else "karuak" if ts & NPC_KARUAK else ""


# NpcBType im Bericht: 1 = Barbar, 2 = Barbarenfestung (NpcType 101–110 = Level 1–10), 41 = Kahar.
# 28–37 = Trial-Gegner (0 AP), 9 = Event-NPC – werden (vorerst) nirgends gezaehlt.
NPC_NAMES = {1: "Barbar", 2: "Fort", 41: "Kahar", 47: "Baulur"}
NPC_ICON = {1: "🪓", 2: "🏯", 41: "👹"}
NPC_NAMES.update({k: "Karuak" for k in NPC_KARUAK}); NPC_ICON.update({k: "👺" for k in NPC_KARUAK})      # im Feed stand dort bisher „Fort“


def fmt_dec(v, lang, d=1):
    return ("%.*f" % (d, v)).replace(".", "," if lang == "de" else ".")


def _npc_dead(f):
    """NPC besiegt: Beute im Bericht ODER keine Gegner-Truppen mehr uebrig (Beute-Limit erreicht)."""
    return bool(f[16]) or (len(f) > 18 and f[18] == 0 and f[6] > 0)


# v1.8.8: Forts-Korrektur (Spielwert der Woche, z. B. vom Handy gemacht) und Farm-Forts
FORT_CTX = {"wk0": 0, "d0": 0, "m0": 0, "fix": {}, "farms": set(), "names": {}, "detail": False}


def fort_gain_of(lv):
    t = AP_COST.get("fort_lv") or {}
    try:
        v = t.get(str(int(lv or 0)))
    except (TypeError, ValueError):
        v = None
    return float(v) if v not in (None, "", 0, "0") else float(AP_COST.get("fort_gain", 0) or 0)


def fort_extra(ids, since_ts):
    """Forts, die die App nicht sieht (Handy): Spielwert − App-Wert, gilt nur in der laufenden Woche ab Reset-Tag."""
    wk0, n = FORT_CTX.get("wk0", 0), 0
    if not wk0 or since_ts > wk0 + 60:
        return 0
    for gid, v in (FORT_CTX.get("fix") or {}).items():
        try:
            if v and abs(float(v[0]) - wk0) < 3700 and (ids is None or int(gid) in ids):
                n += int(v[1])
        except (TypeError, ValueError, IndexError):
            continue
    return n


def ap_diff(battles, ids, since_ts):
    a = pve_ap(battles, ids, since_ts)
    return a["gain"] + fort_extra(ids, since_ts) * float(AP_COST.get("fort_gain", 0) or 0) - a["ap"]


_PVE_ROWS = {"b": None, "k": None, "rows": [], "ts": []}


def _pve_rows(battles):
    """v1.9.1: Barbaren-/Kahar-/Fort-Berichte einmal je Aenderung vorsortieren (vorher ~45x je Auswertung ueber alle Berichte)."""
    k = (len(battles), AP_COST["barb"], AP_COST["step"], AP_COST["min"])
    c = _PVE_ROWS
    if c["b"] is battles and c["k"] == k:
        return c["rows"], c["ts"]
    raw = []
    for b in battles:
        if b.get("arch"):
            continue
        bb = [f for f in b["fights"] if len(f) > 18 and not f[0] and f[14] in (NPC_BARB, NPC_KAHAR, NPC_FORT)]
        if bb:
            raw.append((b["t"], b, bb))
    raw.sort(key=lambda r: r[0])
    runs, rows = {}, []
    for t, b, bb in raw:
        rk = (b["pid"], b.get("mo") or tuple(b.get("h") or ()))
        barbs = [f for f in bb if _is_barb(f)]
        mix = _barb_mix(b["fights"]) if barbs else ""
        cost, nxt = 0.0, AP_COST["barb"]
        if barbs and mix != "fort":
            i = runs.get(rk, 0); runs[rk] = i + 1            # wievielter Angriff dieses Marsches (ohne Heimkehr)
            cost = max(AP_COST["min"], AP_COST["barb"] - AP_COST["step"] * i)
            nxt = max(AP_COST["min"], AP_COST["barb"] - AP_COST["step"] * (i + 1))
        kah = [f for f in bb if f[14] == NPC_KAHAR]
        rows.append((t, b["pid"], rk, tuple(b.get("h") or ()), len(barbs), sum(1 for f in barbs if _npc_dead(f)), cost, nxt,
                     bool(kah), sum(1 for f in kah if _npc_dead(f)), [f[15] for f in bb if f[14] == NPC_FORT and f[18] == 0 and f[6] > 0], mix))
    c.update(b=battles, k=k, rows=rows, ts=[r[0] for r in rows])
    return rows, c["ts"]


def pve_ap(battles, ids, since_ts):
    """AP je Angriff (1 Bericht = 1 Angriff): Barbar 50 AP, Folgeangriffe desselben Marsches (gleiche Marsch-ID) je −2 bis 40.
    AP-Waste = AP fuer Barbaren, die NICHT gestorben sind (Anteil am Angriff). Liefert Summen + je Marsch."""
    out = {"ap": 0.0, "waste": 0.0, "atk": 0, "kills": 0, "kahar": 0, "forts": 0, "gain": 0.0, "per": {}, "outs": set(), "ch_n": 0, "ch_k": 0}
    rows, ts = _pve_rows(battles)
    for t, pid, rk, k, nb, dead, cost, nxt, kah, kdead, fts, mix in rows[bisect.bisect_left(ts, since_ts):]:
        if ids is not None and pid not in ids:
            continue
        p = out["per"].get(k)
        if p is None:
            p = out["per"][k] = {"ap": 0.0, "waste": 0.0, "atk": 0, "kills": 0, "forts": 0, "rk": None, "t0": 0, "run_ap": 0.0, "next": AP_COST["barb"]}
        if nb and mix == "fort":                               # Fort-Rally: Barbaren daneben mitgetroffen -> nur als Kill zaehlen
            out["kills"] += dead; p["kills"] += dead
        elif nb:
            if not mix:
                out["ch_n"] += 1; out["ch_k"] += dead          # Ø Kette nur aus reinen Barbaren-Angriffen
            if p["rk"] != rk:                                  # neuer Ausflug (Marsch kam heim / volle Truppen) -> AP-Zaehlung neu
                p["rk"], p["t0"], p["run_ap"] = rk, t, 0.0
            p["run_ap"] += cost
            p["next"] = nxt
            w = cost * (nb - dead) / nb
            for d in (out, p):
                d["ap"] += cost; d["waste"] += w; d["atk"] += 1; d["kills"] += dead
            out["outs"].add(rk)                                # Ausflug (Marsch-ID) = eine Kette
        if kah:
            out["ap"] += AP_COST["kahar"]; p["ap"] += AP_COST["kahar"]
            out["kahar"] += kdead
        if fts:                                                # Fort gefallen = danach 0 Truppen; AP-Belohnung je Fort-Level (Lv1–10), sonst Standardwert
            out["forts"] += len(fts); p["forts"] += len(fts)
            for lv in fts:
                out["gain"] += fort_gain_of(lv)
    return out


def npc_counts(battles, ids, since_ts, lang):
    """Barbaren & Kahar im Zeitraum: besiegt = Beute im Bericht oder Gegner ohne Truppen. Dazu AP verbraucht, AP-Waste, Ø Kette."""
    barb = hits = 0
    mx = 0
    for b in battles:
        if b["t"] < since_ts or b.get("arch") or (ids is not None and b["pid"] not in ids):
            continue
        for f in b["fights"]:
            if len(f) < 17 or f[0]:
                continue
            if _is_barb(f):
                hits += 1
                if _npc_dead(f):
                    barb += 1
                    mx = max(mx, f[15] or 0)
    ap = pve_ap(battles, ids, since_ts)
    F = lambda v: fmt_num(v, lang)
    ch = (ap["ch_k"] / ap["ch_n"]) if ap["ch_n"] else 0              # Ø Kette = getoetete Barbaren je Angriff (ohne Berichte mit Karuaks / Fort-Rallys)
    ap_all = pve_ap(battles, ids, 0)
    ex_r, ex_a = fort_extra(ids, since_ts), fort_extra(ids, 0)
    fg = float(AP_COST.get("fort_gain", 0) or 0)
    ap["gain"] += ex_r * fg
    S = lambda v: ("+" if v > 0 else "") + F(round(v))
    tone, extra = {}, {}
    for k, t0 in (("m_ap_diff_w", FORT_CTX.get("wk0")), ("m_ap_diff_d", FORT_CTX.get("d0")), ("m_ap_diff_m", FORT_CTX.get("m0"))):
        if t0:
            v = ap_diff(battles, ids, t0)
            extra[k] = S(v)
            if round(v):
                tone[k] = "good" if v > 0 else "bad"
        else:
            extra[k] = "–"
    wk0 = FORT_CTX.get("wk0") or 0
    farms = set(FORT_CTX.get("farms") or ())
    if ids is not None:
        farms -= set(ids)
    fm = pve_ap(battles, ids, wk0)["forts"] + fort_extra(ids, wk0) if wk0 else 0
    ff, per = 0, []
    if wk0 and farms:
        for fid in sorted(farms):
            n_ = pve_ap(battles, {fid}, wk0)["forts"] + fort_extra({fid}, wk0)
            ff += n_
            if n_:
                per.append((FORT_CTX.get("names", {}).get(fid) or str(fid), n_))
    extra["m_forts_main"], extra["m_forts_farms"], extra["m_forts_tot"] = F(fm), F(ff), F(fm + ff)
    if FORT_CTX.get("detail") and per:
        extra["m_forts_farms"] = F(ff) + "  (" + " · ".join("%s %s" % (n[:10], F(v)) for n, v in per[:4]) + ")"
    extra["_forts_main_w"], extra["_forts_farms_w"] = fm, ff
    extra["_tone2"] = tone
    return dict(extra, **{"m_barb": F(barb), "m_barb_hits": F(hits), "m_barb_lvl": str(mx) if mx else "–", "m_forts": F(ap["forts"] + ex_r),
            "m_forts_all": F(ap_all["forts"] + ex_a), "m_kahar": F(ap["kahar"]), "m_barb_all": F(ap_all["kills"]),
            "m_ap_used": F(round(ap["ap"])), "m_ap_waste": F(round(ap["waste"])),
            "m_ap_gain": F(round(ap["gain"])), "m_ap_net": ("+" if ap["gain"] - ap["ap"] > 0 else "") + F(round(ap["gain"] - ap["ap"])),
            "m_ap_mine": _ap_mine(battles, ids, F),
            "m_chain_avg": (("%.2f" % ch).replace(".", "," if lang == "de" else ".") if ch else "–"), "_barb_n": barb})


def _ap_mine(battles, ids, F):
    """v1.8.7 „Dein AP“: AP gesamt aus dem letzten Scan (Leiste + Traenke) minus seitdem verbrauchte, plus Fort-AP."""
    gid = next(iter(ids)) if ids and len(ids) == 1 else None
    s = SCAN_AP.get(str(gid)) if gid else None
    if not s and not gid and len(SCAN_AP) == 1:
        gid, s = next(iter(SCAN_AP.items()))
    if not s:
        return "–"
    gi = {int(gid)} if str(gid).isdigit() else None
    a = pve_ap(battles, gi, s[1])
    return F(max(0, round(s[0] - a["ap"] + a["gain"] + fort_extra(gi, s[1]) * float(AP_COST.get("fort_gain", 0) or 0))))


def battle_card(b):
    """Ein Kampf als Kurzinfo (Feed / Pop-up): Sieg?, KP, Trade %, Kommandanten, Gegner."""
    fs = [f for f in b["fights"] if len(f) > 18]
    if not fs:
        return None
    pvp = any(f[0] for f in fs)
    kp = sum(f[1] for f in fs)
    own_l = sum(f[3] + f[4] for f in fs); en_l = sum(f[6] + f[7] for f in fs); ekp = sum(f[2] for f in fs)
    own_rem = b["rem"] if "rem" in b else sum(f[17] for f in fs)
    en_rem = sum(f[18] for f in fs)
    if own_rem <= 0:
        win = False
    elif en_rem <= 0:
        win = True
    else:
        win = en_l >= own_l
    bt = next((f[14] for f in fs if not f[0] and f[14]), 0)
    enemy = next((f[10] for f in fs if f[10]), "") or ("" if pvp else NPC_NAMES.get(bt, "Fort"))
    lvl = next((f[15] for f in fs if f[15]), 0)
    return {"t": b["t"], "win": win, "kp": kp, "ekp": ekp, "bt": bt, "trade": trade_of({"kp": kp, "ekp": ekp, "en": en_l, "own": own_l}),
            "h": list(b.get("h") or [0, 0]), "enemy": enemy, "pvp": pvp, "lvl": lvl, "id": b["id"], "n": sum(1 for f in fs if not (len(f) > 20 and f[20] == "sum")),
            "parts": (b.get("nrep", 1), b.get("cmax", 0)), "dead_march": own_rem <= 0, "ol": own_l, "el": en_l, "acc": sum(f[19] for f in fs if len(f) > 19), "kills": sum(f[6] + f[7] for f in fs)}


STREAK_GAP = {"v": 1800}     # s: Berichte desselben Marsches dichter als das = eine Battle Streak (nur wenn die Mail keine Hauptbericht-ID hat)


def streak_ids(battles):
    """Battle Streak zuordnen – auch WAEHREND des Kampfes. Das Spiel schreibt die Runden zuerst OHNE Streak-Nummer
    (parentId/childNo kommen erst spaeter). Jede Runde hat aber schon die Marsch-ID (STs): ein Marsch = eine Streak.
    Neuer Marsch losgeschickt -> neue ID -> neue Streak (faengt bei 0 an). Rumstehen aendert nichts.
    Sobald die echte Streak-Nummer da ist, bekommen alle Runden dieses Marsches diese Nummer."""
    res, mo_par, rest = {}, {}, []
    for b in battles:
        real = b.get("par") if b.get("par") and b["par"] != b["id"] else None
        if real and b.get("mo") and any(f[0] for f in b["fights"]):
            mo_par.setdefault((b["pid"], b["mo"]), real)
    for b in battles:
        real = b.get("par") if b.get("par") and b["par"] != b["id"] else None
        if real:
            res[b["id"]] = real
        elif b.get("mo") and any(f[0] for f in b["fights"]):     # nur PvP: Barbaren-Angriffe bleiben einzelne Berichte (= Kette je Angriff)
            res[b["id"]] = mo_par.get((b["pid"], b["mo"])) or "m%s_%s" % (b["pid"], b["mo"])
        elif not any(f[0] for f in b["fights"]):
            res[b["id"]] = b["id"]                                # PvE ohne Streak-Nr.: jeder Bericht = ein Angriff
        else:
            rest.append(b)
    if rest:
        res.update(_streak_ids_old(rest))
    return res


def _streak_ids_old(battles):
    """Nur fuer alte Daten ohne Marsch-ID. Das Spiel schreibt die Runden zuerst OHNE Streak-Nummer
    und traegt parentId/childNo erst spaeter nach. Darum ueber die TRUPPEN:
    jede Runde einer Streak beginnt mit dem Rest der vorigen Runde (408.158 -> 408.158; mit Heil-Kommandant ca. +0,7 %).
    Hat der Marsch am Anfang MEHR Truppen als zuletzt uebrig (wieder voll / geheilt / neu losgeschickt) -> neue Streak.
    Rumstehen ohne Kampf trennt also nicht; nur eine sehr lange Pause (STREAK_GAP, Standard 30 Min) trennt immer.
    Sobald eine Runde die echte Streak-Nummer hat, bekommt die ganze Gruppe diese Nummer."""
    gap = max(60, STREAK_GAP["v"] or 1800)
    per = {}
    for b in battles:
        if b.get("h") and b["h"][0]:
            per.setdefault((b["pid"], b["h"][0], b["h"][1]), []).append(b)
    res = {}
    for lst in per.values():
        lst.sort(key=lambda b: (b["t"], b.get("cno") or 0))
        groups = []
        for b in lst:
            real = b.get("par") if b.get("par") and b["par"] != b["id"] else None
            cur = groups[-1] if groups else None
            cont = False
            if cur is not None and b["t"] - cur["last"] <= gap:
                st, en = b.get("st") or 0, cur.get("en") or 0
                if st and en:
                    cont = st <= en * 1.02 + 500             # beginnt mit dem Rest der letzten Runde (+ etwas Heilung) -> gleiche Streak
                else:
                    cont = b["t"] - cur["last"] <= 300       # alte Daten ohne Truppenzahl: nur Zeit
            if real:
                if cur and cur["key"] == real:
                    pass
                elif cur and cont and not cur["real"]:
                    cur["key"], cur["real"] = real, True      # Runden ohne Nummer davor gehoeren zu dieser Streak
                else:
                    cur = {"key": real, "real": True, "ids": [], "last": b["t"]}; groups.append(cur)
            elif not cont:
                cur = {"key": b["id"], "real": False, "ids": [], "last": b["t"]}; groups.append(cur)
            cur["ids"].append(b["id"])
            if b["t"] >= cur["last"]:
                cur["last"] = b["t"]
                if b.get("en"):
                    cur["en"] = b["en"]
        for g in groups:
            for i in g["ids"]:
                res[i] = g["key"]
    return res


_REP_MEMO = {}


def reports(battles, ids, pvp_only):
    """v1.8.4: zwischengespeichert, solange sich die Berichte nicht aendern (war der groesste Bremser: 3x je Auswertung ueber alle Berichte)."""
    key = (id(battles), len(battles), None if ids is None else frozenset(ids), bool(pvp_only))
    hit = _REP_MEMO.get(key)
    if hit is not None and hit[0] is battles:
        return list(hit[1])
    if len(_REP_MEMO) > 12 or any(v[0] is not battles for v in _REP_MEMO.values()):
        _REP_MEMO.clear()
    if pvp_only:                                             # v1.9.1: die PvP-Liste ist nur ein Filter der ganzen Liste -> nicht zweimal rechnen
        out = [g for g in reports(battles, ids, False) if any(f[0] for f in g["fights"])]
    else:
        out = _reports(battles, ids, False)
    _REP_MEMO[key] = (battles, out)
    return list(out)


def _reports(battles, ids, pvp_only):
    """Ein Bericht wie im Spiel: Hauptbericht + alle Teil-Berichte (Battle Streak, gleiche parentId) zusammengerechnet.
    Waechst, solange der Kampf weiterlaeuft; ein neuer Hauptbericht = neuer Bericht (faengt bei 0 an)."""
    per = {}
    sid = streak_ids(battles)
    for b in battles:
        if (ids is not None and b["pid"] not in ids) or b.get("arch"):
            continue
        k = (b["pid"], sid.get(b["id"]) or b.get("par") or b["id"])     # Streak (echte Nummer oder Zeit-Zuordnung)
        g = per.get(k)
        if g is None:
            g = per[k] = {"id": k[1], "pid": b["pid"], "h": list(b.get("h") or (0, 0)), "t0": b["t"], "t": b["t"], "mt": b.get("mt", 0),
                          "fights": [], "nrep": 0, "cmax": 0}
        g["fights"].extend(b["fights"])          # (vorher jedes Mal neue Liste -> im grossen Kampf sehr langsam)
        g["cmax"] = max(g["cmax"], b.get("cno") or 0)          # hoechste Teil-Nr. = so viele Teile hat die Streak mindestens
        g["nrep"] += 1
        if "rem" in b and (b["t"], b.get("mt", 0)) >= (g.get("_rt", 0), 0):
            g["rem"], g["_rt"] = b["rem"], b["t"]          # Resttruppen aus dem neuesten Teil
        g["t0"] = min(g["t0"], b["t"]); g["t"] = max(g["t"], b["t"]); g["mt"] = max(g["mt"], b.get("mt", 0))
        if b["id"] == k[1] and b.get("h") and b["h"][0]:                # (bei Notfall-Gruppe = erster Bericht)
            g["h"] = list(b["h"])                       # Kommandanten vom Hauptbericht
    out = list(per.values())
    if pvp_only:
        out = [g for g in out if any(f[0] for f in g["fights"])]
    return out


_OWN_MEMO = {"b": None, "m": {}}


def own_list(battles, ids):
    """v1.9.1: nur die Berichte dieser Accounts (ohne Archiv-Kopien) – einmal je Aenderung gefiltert statt in jeder Rechnung neu."""
    if _OWN_MEMO["b"] is not battles or _OWN_MEMO.get("n") != len(battles):
        _OWN_MEMO.update(b=battles, n=len(battles), m={})
    k = None if ids is None else frozenset(ids)
    r = _OWN_MEMO["m"].get(k)
    if r is None:
        r = _OWN_MEMO["m"][k] = [b for b in battles if (k is None or b["pid"] in k) and not b.get("arch")]
    return r


_PL_MEMO = {"b": None, "m": {}}


def pvp_last(battles, ids):
    """Wann hat jeder Marsch zuletzt gegen SPIELER gekaempft? (ein Durchlauf fuer alle, zwischengespeichert)"""
    if _PL_MEMO["b"] is not battles or _PL_MEMO.get("n") != len(battles):
        _PL_MEMO.update(b=battles, n=len(battles), m={})
    k = None if ids is None else frozenset(ids)
    res = _PL_MEMO["m"].get(k)
    if res is None:
        res = {}
        for b in battles:
            h = b.get("h")
            if h and (k is None or b["pid"] in k) and b["t"] > res.get((h[0], h[1]), 0) and any(f[0] for f in b["fights"]):
                res[(h[0], h[1])] = b["t"]
        _PL_MEMO["m"][k] = res
    return dict(res)


def acc_since(battles, ids, since_ts):
    return sum(f[19] for b in own_list(battles, ids) if b["t"] >= since_ts for f in b["fights"] if len(f) > 19 and f[0])


def pve_stats(battles, ids, gap=0, day_ts=0):
    """Barbaren-Kette wie im Spiel: Kette = Barbaren in EINEM Angriff (ein Bericht bzw. ein Teil der Battle Streak),
    z. B. Lvl 49 + Lvl 51 in einem Angriff = 2er-Kette. Jeder Teil der Streak ist eine eigene Kette.
    Liefert ({marsch: {lvl, chain (letzte), avg (Ø heute), today, last}}, Ø Kette aller Maersche heute).
    pve_stats.chain_of[bericht_id / streak_id] = (Kette, Level) des neuesten Angriffs – fuer den Feed."""
    rows = []
    for b in own_list(battles, ids):
        if not b.get("h") or not b["h"][0]:
            continue
        bb = [f for f in b["fights"] if len(f) > 16 and not f[0] and _is_barb(f)]
        if bb:
            rows.append((b["t"], b, bb))
    rows.sort(key=lambda r: (r[0], r[1].get("cno") or 0))
    per, chain_of, today_chains = {}, {}, []
    for t, b, bb in rows:
        n = sum(1 for f in bb if _npc_dead(f)) or len(bb)          # Kette = Barbaren in diesem Angriff
        lv = [f[15] for f in bb if f[15]]
        k = tuple(b["h"])
        p = per.setdefault(k, {"chains": [], "today": 0, "last": 0, "lv": [], "chain": 0})
        mix = _barb_mix(b["fights"])
        if t >= day_ts:
            p["today"] += sum(1 for f in bb if _npc_dead(f))      # getoetet zaehlt immer
        if mix != "fort":                                         # Fort-Rally macht aus dem Marsch keinen Barbaren-Marsch
            p["last"], p["lv"] = t, lv
        if mix:                                                   # v1.9.2: Karuaks oder ein Fort im selben Bericht -> keine Kette
            continue
        chain_of[b["id"]] = chain_of[b.get("par") or b["id"]] = (n, max(lv) if lv else 0)
        p["chains"].append((t, n)); p["chain"] = n
        if t >= day_ts:
            today_chains.append(n)
    res = {}
    for k, p in per.items():
        td = [n for t, n in p["chains"] if t >= day_ts]
        base = td or [n for t, n in p["chains"]]
        lv = p["lv"]
        res[k] = {"lvl": max(lv) if lv else 0, "chain": p["chain"], "avg": sum(base) / len(base) if base else 0,
                  "hits": p["chain"], "today": p["today"], "last": p["last"], "n": len(td)}
    pve_stats.chain_of = chain_of
    avg = (sum(today_chains) / len(today_chains)) if today_chains else 0
    return res, avg


pve_stats.chain_of = {}


def recent_cards(battles, ids, n, pvp_only, settle=0, merge=True, now=None, per_march=False, max_age=0):
    """Feed/Pop-up: ein Eintrag je Bericht wie im Spiel. settle: Bericht erst zeigen, wenn er X s nicht mehr waechst (= End-Bericht).
    merge: Berichte gegen denselben Gegner innerhalb von 3 Min = EINE Schlacht (z. B. 4 Maersche auf denselben Gegner)."""
    now = now or time.time()
    bs = sorted(reports(battles, ids, False), key=lambda b: (-b["t0"], -b["mt"]))
    cards = []
    recent_cards.pending = False
    for b in bs:
        if settle and b.get("mt") and now - b["mt"] < settle:
            recent_cards.pending = True
            continue                                   # Kampf laeuft noch -> erst den fertigen Bericht zeigen
        if max_age and now - max(b["t"], b.get("t0") or 0) > max_age:
            continue                                   # Marsch laenger nicht benutzt -> faellt aus dem Feed
        c = battle_card(b)
        if c and (c["pvp"] or not pvp_only):
            if per_march and c.get("h") and any(o.get("h") == c["h"] for o in cards):
                continue                               # nur der neueste Bericht je Marsch
            cards.append(c)
        if len(cards) >= n * 6:
            break
    out = []
    for c in cards:
        g = None
        if merge and c["pvp"] and c["enemy"]:
            g = next((o for o in out if o["pvp"] and o["enemy"] == c["enemy"] and abs(o["t"] - c["t"]) <= 180), None)
        if g:
            g["kp"] += c["kp"]; g["ol"] += c["ol"]; g["el"] += c["el"]; g["acc"] += c["acc"]; g["kills"] += c["kills"]; g["ekp"] = g.get("ekp", 0) + c.get("ekp", 0)
            g["marches"] += 1; g["win"] = g["win"] or c["win"]
            g["trade"] = trade_of({"kp": g["kp"], "ekp": g.get("ekp", 0), "en": g["el"], "own": g["ol"]})
            if c["h"] not in g["hs"]:
                g["hs"].append(c["h"])
        else:
            c = dict(c, marches=1, hs=[c["h"]])
            out.append(c)
        if len(out) > n:
            break
    return out[:n]


def march_stats(battles, ids, since_ts, last_only=False, pvp_only=True):
    """Pro eigenem Marsch (Kommandanten-Paar): KP, Kills, Acclaim, Tote, Verluste, Trade, Anzahl Berichte, zuletzt benutzt.
    last_only: nur der NEUESTE Bericht je Marsch zaehlt – jeder neue Bericht setzt die Werte zurueck."""
    res = {}
    if last_only:                                        # aktuellster Bericht je Marsch (Hauptbericht + Teil-Berichte)
        newest = {}
        for g in reports(battles, ids, pvp_only):
            k = tuple(g["h"])
            if not k[0]:
                continue
            if k not in newest or (g["t0"], g["mt"]) > (newest[k]["t0"], newest[k]["mt"]):
                newest[k] = g
        battles, since_ts = list(newest.values()), 0
    else:
        battles = own_list(battles, ids)
    for b in battles:
        if (ids is not None and b["pid"] not in ids) or b.get("arch") or not b.get("h") or not b["h"][0]:
            continue
        k = (b["h"][0], b["h"][1])
        r = res.setdefault(k, {"kp": 0, "own": 0, "en": 0, "ekp": 0, "last": 0, "n": 0, "kills": 0, "acc": 0, "dead": 0, "sev": 0, "edead": 0, "esev": 0})
        r["last"] = max(r["last"], b["t"])
        if b["t"] < since_ts:
            continue
        pv = False
        for f in b["fights"]:
            if len(f) > 19:
                r["acc"] += f[19]
            if f[0]:
                pv = True
                r["kp"] += f[1]; r["own"] += f[3] + f[4]; r["en"] += f[6] + f[7]; r["ekp"] += f[2]
                r["kills"] += f[6] + f[7]; r["dead"] += f[3]; r["sev"] += f[4]; r["edead"] += f[6]; r["esev"] += f[7]
        if pv:
            r["n"] += 1
    return res


def kp_since(battles, ids, since_ts):
    return sum(f[1] for b in own_list(battles, ids) if b["t"] >= since_ts for f in b["fights"] if f[0])


MODE_ICON = {"fight": "⚔", "off": "🪓", "ark": "🏛"}
TRADE_FMT = {"v": "pct", "kind": "loss"}   # v: "pct" = 184 % · "ratio" = 1,84:1 · kind: "loss" = Verluste-Trade, "kp" = KP-Trade (wie Website)


def trade_of(d, kind=None):
    """Trade aus einem Werte-Dict: Verluste (Gegner tot + schwer ÷ eigene) oder KP (deine KP ÷ KP des Gegners an dir)."""
    if (kind or TRADE_FMT.get("kind")) == "kp":
        a, b = d.get("kp", 0) or 0, d.get("ekp", 0) or 0
    else:
        a, b = d.get("en", 0) or 0, d.get("own", 0) or 0
    return (a / b) if b else (float("inf") if a else None)


def fmt_trade(tr, mode=None):
    if tr is None:
        return "–"
    if tr == float("inf"):
        return "∞"
    if (mode or TRADE_FMT["v"]) == "ratio":
        return ("%.2f:1" % tr).replace(".", ",") if TRADE_FMT.get("lang") == "de" else "%.2f:1" % tr
    return "%d %%" % round(tr * 100)


def enemy_marches(battles, ids, last_b, lang):
    """Wie viele Maersche hat der Gegner? = verschiedene Kommandanten-Paare, mit denen er dir in den letzten 7 Tagen begegnet ist."""
    res = {"m_enemy_marches": "–", "m_last_marches": "–", "_marches": [], "_enemy": ""}
    if not last_b:
        return res
    pf = [f for f in last_b["fights"] if f[0] and len(f) > 13 and f[11]]
    if not pf:
        return res
    res["m_last_marches"] = str(len({(f[11], f[12], f[13]) for f in pf}))       # Gegner-Maersche im letzten Kampf
    epid, name = pf[0][11], pf[0][10]
    since = last_b["t"] - 7 * 86400
    seen = {}
    for b in battles:
        if b["t"] < since or (ids is not None and b["pid"] not in ids):
            continue
        for f in b["fights"]:
            if len(f) > 13 and f[0] and f[11] == epid and f[12]:
                k = (f[12], f[13])
                seen[k] = max(seen.get(k, 0), b["t"])
    if seen:
        n = len(seen)
        res["m_enemy_marches"] = "%d · %s" % (n, name) if name else str(n)
        res["_marches"] = sorted(seen.items(), key=lambda kv: -kv[1])
        res["_enemy"] = name
    return res


def fmt_totals(tot, t_first, t_last, last_kp, last_enemy, lang):
    span = (t_last - t_first) if t_first and t_last else 0
    hours = span / 3600 if span >= 600 else 0            # erst ab 10 Min. Kampfzeit sinnvoll
    F = lambda v: fmt_num(v, lang)
    tone = {}
    for k, a, b in (("m_kp_trade", tot["kp"], tot["ekp"]), ("m_loss_trade", tot["edead"] + tot["esev"], tot["dead"] + tot["sev"]),
                    ("m_power_trade", tot["epw"], tot["pw"])):
        if a or b:
            tone[k] = "good" if (not b or a / b >= 1) else "bad"
    return {"_tone": tone, "_n": tot["pvp"] + tot["pve"],
        "m_kp": F(tot["kp"]), "m_kp_all": F(tot["kp_all"]), "m_kp_last": F(last_kp) if last_kp is not None else "–",
        "m_kp_trade": ratio(tot["kp"], tot["ekp"], lang),
        "m_loss_trade": ratio(tot["edead"] + tot["esev"], tot["dead"] + tot["sev"], lang),
        "m_power_trade": ratio(tot["epw"], tot["pw"], lang),
        "m_dead": F(tot["dead"]), "m_severe": F(tot["sev"]), "m_wounded": F(tot["wnd"]),
        "m_enemy_out": F(tot["edead"] + tot["esev"]), "m_enemy_dead": F(tot["edead"]),
        "m_pvp": F(tot["pvp"]), "m_pve": F(tot["pve"]),
        "m_kph": F(tot["kp"] / hours) if tot["kp"] and hours else "–",
        "m_last_enemy": last_enemy or "–",
    }




# ---------------------------------------------------------------- Design (wie die Website: dunkel + Gold)
C = {"bg": "#07090f", "side": "#0b0e16", "card": "#111725", "card2": "#161e2f", "line": "#212b40", "line2": "#2e3a55",
     "gold": "#f5c542", "gold2": "#e0a91b", "gold_dim": "#3a2f12", "text": "#e2e8f0", "muted": "#94a3b8", "dim": "#64748b",
     "good": "#4ade80", "bad": "#f87171", "input": "#0c1019", "key": "#010203"}
IS_WIN = sys.platform.startswith("win")

TXT["de"].update({
    "sub_conn": "Koppel die App mit deinem Website-Account.", "sub_acc": "Wähle, welche Accounts dir gehören.",
    "sub_ov": "Dein Live-Fenster über dem Spiel.", "sub_set": "Spielordner, Hochladen und Start.",
    "card_status": "Status", "card_new": "Neu verbinden", "steps": "1.  Auf der Website „App verbinden“ öffnen\n2.  „Code erzeugen“ klicken\n3.  Code hier eingeben",
    "no_acc": "Noch keine Accounts gefunden. Starte das Spiel einmal oder prüfe unter Einstellungen den Spielordner.",
    "reports": "{n} Berichte · zuletzt {t}", "card_view": "Anzeige", "card_range": "Zeitraum", "card_values": "Werte (Klick = an/aus)",
    "card_folders": "Spielordner", "card_upload": "Hochladen", "card_start": "Start & Sprache", "auto_found": "automatisch gefunden",
    "live": "live", "unlinked_hint": "Ohne gebundene IDs zählt das Overlay alle Accounts aus dem Mailcache.",
    "b_main": "Als Main binden", "b_alt": "Mein Zweitaccount", "b_pilot": "Ich pilotiere ihn",
    "k_main": "Main", "k_alt": "Zweitaccount", "k_pilot": "Pilot", "pending": "wartet auf Besitzer",
    "prof_id": "Governor-ID in deinem Website-Profil: {id}", "prof_none": "In deinem Website-Profil ist noch keine Governor-ID eingetragen – trag sie dort ein, dann kannst du deinen Main binden.",
    "pending_info": "Der Besitzer muss das auf der Website unter „App verbinden“ erlauben.", "ov_pilot": "Pilot-Accounts mitzählen",
    "err_protected": "Diese Website-Version ist bei Vercel geschützt (nur für dich im Browser sichtbar). Die App kann sie nicht erreichen – verbinde die App mit deiner normalen Website.",
    "link_bad": "Dieser Verbindungs-Link ist ungültig oder kommt nicht von der Wiz-fan-Club-Website.", "link_busy": "Verbinde mit der Website …",
    "link_ok": "✔ Verbunden als {n}", "link_ask": "Mit dieser Website verbinden?\n\n{s}", "steps1": "Am einfachsten: Auf der Website „🚀 Mit App verbinden“ klicken – fertig.",
    "err_404": "Unter {u} gibt es die App-Verbindung (noch) nicht.\n\nTrag bei „Website-Adresse“ genau die Adresse ein, auf der du den Code erzeugt hast – sie steht auf der Seite „App verbinden“ zum Kopieren.",
    "dev_name": "Name für diesen PC", "tab_mk": "Marker", "sub_mk": "Koalitions- und Allianz-Marker aus deinen Mails.", "mk_all": "Alle", "mk_ball": "Nur Ball", "mk_sort_new": "Neueste zuerst", "mk_sort_ball": "Ball zuerst",
    "mk_none": "Gerade keine Marker (älter als 1 Stunde werden gelöscht). Werden deine Marker nie erkannt: unter „⚙ Einstellungen & Test“ → „Beispiel speichern“ und mir die Datei schicken.",
    "mk_copy": "Kopieren", "mk_copied": "Koordinaten kopiert", "mk_ago_m": "vor {n} Min.", "mk_ago_h": "vor {n} Std.", "mk_ago_d": "vor {n} Tg.",
    "mk_words": "Ball-Wörter (mit Komma)", "mk_sound": "Ton bei neuem Ball-Marker", "mk_overlay": "Neuen Ball-Marker im Overlay zeigen",
    "mk_export": "Beispiel speichern", "mk_exported": "Gespeichert: {p}", "mk_by": "von {n}", "mk_new_ball": "NEUER BALL", "mk_new": "Neuer Marker",
    "mk_all_alarm": "Alarm auch bei normalen Markern", "mk_clear": "Alle löschen", "mk_keep": "Ball-Marker behalten",
    "kinds_info": "Main = die ID aus deinem Website-Profil · Zweitaccount = gehört auch dir (Filler, Farm) · Pilot = Account eines anderen, den du spielst",
})
TXT["en"].update({
    "sub_conn": "Pair the app with your website account.", "sub_acc": "Choose which accounts are yours.",
    "sub_ov": "Your live window on top of the game.", "sub_set": "Game folders, uploading and startup.",
    "card_status": "Status", "card_new": "Connect again", "steps": "1.  Open “Connect the app” on the website\n2.  Click “Create code”\n3.  Enter the code here",
    "no_acc": "No accounts found yet. Start the game once or check the game folder under Settings.",
    "reports": "{n} reports · last {t}", "card_view": "Display", "card_range": "Time range", "card_values": "Values (click = on/off)",
    "card_folders": "Game folders", "card_upload": "Uploading", "card_start": "Startup & language", "auto_found": "found automatically",
    "live": "live", "unlinked_hint": "Without linked IDs the overlay counts all accounts from the mailcache.",
    "b_main": "Link as main", "b_alt": "My alt account", "b_pilot": "I pilot it",
    "k_main": "Main", "k_alt": "Alt account", "k_pilot": "Pilot", "pending": "waiting for owner",
    "prof_id": "Governor ID in your website profile: {id}", "prof_none": "There is no governor ID in your website profile yet – add it there, then you can link your main.",
    "pending_info": "The owner has to allow this on the website under “Connect the app”.", "ov_pilot": "Count pilot accounts",
    "err_protected": "This website version is protected by Vercel (only visible to you in the browser). The app cannot reach it – connect the app to your normal website.",
    "link_bad": "This connection link is invalid or does not come from the Wiz fan Club website.", "link_busy": "Connecting to the website …",
    "link_ok": "✔ Connected as {n}", "link_ask": "Connect with this website?\n\n{s}", "steps1": "Easiest: click “🚀 Connect with app” on the website – done.",
    "err_404": "There is no app connection at {u} (yet).\n\nUnder “Website address” enter exactly the address where you created the code – it is shown on the “Connect the app” page for copying.",
    "dev_name": "Name for this PC", "tab_mk": "Markers", "sub_mk": "Coalition and alliance markers from your mails.", "mk_all": "All", "mk_ball": "Ball only", "mk_sort_new": "Newest first", "mk_sort_ball": "Ball first",
    "mk_none": "No markers right now (older than 1 hour are deleted). If your markers are never detected: “⚙ Settings & test” → “Save example” and send me the file.",
    "mk_copy": "Copy", "mk_copied": "Coordinates copied", "mk_ago_m": "{n} min ago", "mk_ago_h": "{n} h ago", "mk_ago_d": "{n} d ago",
    "mk_words": "Ball words (comma separated)", "mk_sound": "Sound on new ball marker", "mk_overlay": "Show new ball marker in overlay",
    "mk_export": "Save example", "mk_exported": "Saved: {p}", "mk_by": "by {n}", "mk_new_ball": "NEW BALL", "mk_new": "New marker",
    "mk_all_alarm": "Alert for normal markers too", "mk_clear": "Delete all", "mk_keep": "Keep ball markers",
    "kinds_info": "Main = the ID from your website profile · Alt = also yours (filler, farm) · Pilot = someone else's account that you play",
})
# --- v1.7 Texte
TXT["de"].update({
    "goals2_info": "Je Modus eigene Ziele: PvP = Kill Points + Acclaim, PvE = Barbaren, Forts und Edelsteine. Jedes Ziel hat seinen Zeitraum (Tag ab 0 Uhr, 3 Tage, Woche ab dem gewählten Reset-Tag, Monat ab dem 1.). Erscheinen als Balken im Overlay.",
    "sw_title": "Fenster:", "sw_main": "Haupt", "sw_march": "Märsche", "sw_feed": "Feed", "sw_tm": "Timer", "sw_lead": "Leadership", "sw_pop": "Pop-ups", "sw_click": "Durchklicken",
    "reset_tab": "Zurücksetzen", "reset_tab_q": "„{t}“ auf Standard zurücksetzen? (Nur dieser Reiter, nur dieser Modus.)", "reset_done": "Zurückgesetzt",
    "live_info": "Live-Vorschau: das geänderte Fenster blinkt kurz gelb.", "gen_wins": "Fenster", "gen_wins_info": "Jedes Overlay-Fenster einzeln anzeigen und seine Position sperren (dann lässt es sich nicht mehr verschieben).",
    "ov_show_s": "Anzeigen", "ov_lock_s": "Position sperren", "pilot_top_info": "Du pilotierst gerade – der Name aus der Startseite steht oben im Overlay mit seinen Werten (Modul „Pilot-Bilanz“).",
    "gen_data": "Daten & Stil", "r_like_main": "wie Haupt", "ov_since2": "Seit (Datum + Uhrzeit):", "since_bad": "Format?", "since_now": "Jetzt",
    "since_fmt": "z. B. 07.12.2026 18:30 oder 2026-12-07 18:30 (ohne Uhrzeit = ab 0 Uhr)", "range_main": "Zeitraum – Haupt-Overlay", "range_march": "Zeitraum – Marsch-Leiste",
    "range_all": "Marsch-Leiste wieder wie Haupt-Overlay", "session_info": "Session = seit dem App-Start oder seit „Neu starten“.",
    "mod_test": "Testmodus", "mod_test_info": "An: Klick auf ein Modul zeigt ein Beispiel im Overlay – deine Einstellungen bleiben unverändert.",
    "demo_marker": "Beispiel-Marker", "demo_s": "Beispiel", "vals_for": "Werte für:", "tm_vals": "Was im Timer-Fenster steht",
    "pops_master_t": "Pop-ups", "pops_master": "Pop-ups an (Hauptschalter)", "pops_master_info": "Aus = gar keine Pop-ups mehr (Kampf, Marker, Buffs …). Töne und Overlay bleiben.",
    "ovc_pops": "💬 Pop-ups", "alpha_moved": "Durchsichtigkeit stellst du jetzt unter Anzeige → Aussehen ein.", "fold_n": "{n} Einträge", "gk_gems": "Edelsteine",
    "m_gems_sum": "Edelsteine gesamt", "m_karuak": "Karuak (höchstes Level)", "m_coins": "Saison-Münzen (Karuak)", "m_gems_boss": "Edelsteine aus Beute", "m_speed": "Speed-ups aus Beute",
    "m_boss": "Baulurs besiegt", "m_boss_all": "Baulurs gesamt",
    "boss_info2": "Nur die Baulurs: Ironhand Baulur und Miser Khaolak (Bargha und andere zählen nicht).", "kar_title": "Trial of Kau Karuak",
    "kar_info": "Aus den Belohnungs-Mails „Trial of Kau Karuak Reward“ – je geschafftem Level eine Mail.", "kar_lvl": "Höchstes Level", "kar_n": "Level geschafft",
    "kar_coin": "Saison-Münzen", "kar_key": "Kristall-Schlüssel", "kar_cspeed": "Kristall-Sammeltempo", "kar_tome": "Wissensbücher", "kar_crys": "Kristalle",
    "kar_last": "Zuletzt: {t} · Level {l} · {d}", "kar_done": "Karuak Level {l} geschafft ({d})", "pp_karuak": "Karuak geschafft",
    "src_barb": "Barbaren", "src_fort": "Forts", "src_kahar": "Kahar", "src_baulur": "Baulurs", "src_karuak": "Karuak",
    "gem_src": "Gesamt =", "gs_gather": "nur Sammeln", "gs_loot": "nur Beute", "gs_both": "beides",
    "gem_src_info": "Beute = Barbaren, Forts, Kahar, Baulurs und Karuak (aus den Kampf- und Belohnungs-Mails). Gilt auch für „Edelsteine gesamt“ im Overlay und das Edelstein-Ziel.",
    "sp_heal": "Heilung", "sp_uni": "Universal", "sp_hu": "Heilung + Universal", "sp_train": "Training", "sp_build": "Bau", "sp_research": "Forschung",
    "sp_mode": "Anzeige", "spm_sep": "getrennt", "spm_comb": "Heal + Uni zusammen",
    "spd_info2": "Aus allen Quellen: Barbaren, Forts, Kahar, Baulurs, Karuak. Ab 1 Tag in Tagen (z. B. 2,5 d).",
    "tab_marches": "Übersicht", "sub_marches": "PvP und PvE auf einen Blick – Zeitstrahl, Werte und deine Märsche.",
    "ovw_view_info": "nur Ansicht – der Modus selbst wird auf der Startseite gewechselt", "ovw_test": "Test: letzte Märsche", "ovw_test_s": "Test (letzte Märsche)",
    "ovw_barbs": "Barbaren getötet", "ovw_forts": "Forts", "ovw_chains": "Ø Kette", "ovw_chain_meta": "Barbaren je Angriff", "ovw_marches": "Märsche",
    "ovw_tl_pve": "Barbaren im Zeitraum", "ovw_tl_pvp": "Kill Points im Zeitraum", "mt_atk": "Angriffe", "mt_barbs": "Barbaren", "mt_chain": "Ø Kette", "mt_lvl": "Level",
    "mt_meta_m": "{m} Märsche",
    "arc_title": "Mail-Archiv", "arc_info": "Sichert jede Mail einmal in ein Monats-Zip (z. B. mails_2026-12.zip) – Kämpfe, Beute, Marker bleiben so erhalten, auch wenn das Spiel sie löscht. Läuft alle 30 Min. im Hintergrund. Das Zip kannst du unter Einstellungen → Heatmap als Archiv-Ordner angeben.",
    "arc_on": "Mails archivieren", "arc_dir": "Ordner wählen", "arc_keep": "Alte Zips löschen nach", "arc_never": "nie", "arc_stat": "{n} Zips · {mb} MB · {m} Mails gesichert",
    "dc_title": "Discord: Name im Marker", "dc_info": "Steht dein Name in einem Allianz-Marker (z. B. „Mirox Rally Pass 7“), postet der Server das EINMAL in den Discord-Kanal und markiert dich – egal wessen App den Marker zuerst sieht. Erkannt wird nur dein Main-Name in normalen Buchstaben, keine Farms.",
    "dc_need_conn": "Erst die App mit der Website verbinden.", "dc_name": "Dein Name für Discord: {n}", "dc_id": "Deine Discord-ID", "dc_on": "Ich wurde erwähnt → Discord (mich markieren)",
    "dc_save": "Speichern", "dc_bad": "Discord-ID (Zahl, 17–20 Stellen) fehlt.", "dc_ok_on": "Gespeichert – du wirst markiert.", "dc_ok_off": "Gespeichert – aus.",
    "dc_how": "Discord-ID: In Discord Einstellungen → Erweitert → Entwicklermodus an, dann Rechtsklick auf deinen Namen → „Benutzer-ID kopieren“.",
    "dc_share": "Neue Marker anonym an den Server melden (damit andere markiert werden können)",
    "lm_title": "Leadership-Nachrichten", "lm_info": "Nachrichten der Leitung (z. B. „Rally in 5 Min. am Pass 7“) erscheinen oben als Banner mit Countdown, Ton und Pop-up. Läuft der Countdown ab, blinkt der rote Rand (Overlay → Timer). Die App fragt alle 30 s nach.",
    "lead_on": "Leadership-Nachrichten anzeigen", "lead_kd": "Mein Königreich", "lead_demo_t": "Test: Rally am Pass 7", "lead_demo_b": "Alle Märsche raus – Treffpunkt X 512 Y 384",
    "lead_in": "noch {t}", "snd_g_lead": "📢 Leadership", "snd_i_lead": "Leadership-Nachricht", "pp_lead": "Leadership-Nachricht",
    "trade_kind": "Welcher Trade", "tk_loss": "Verluste (tot + schwer)", "tk_kp": "KP-Trade (wie Website)",
    "mg_kp": "⚔ Kill Points & Trade", "mg_loss": "☠ Verluste", "mg_acc": "★ Acclaim & Gegner", "mg_barb": "🪓 Barbaren & Forts", "mg_ap": "🧪 AP",
    "mg_gems": "💎 Edelsteine", "mg_misc": "🌾 Sonstiges",
    "m_forts": "Forts besiegt", "m_forts_all": "Forts gesamt", "m_kahar": "Kahar besiegt", "m_gems_all": "Edelsteine gesammelt (gesamt)",
    "since_d": "Datum", "since_t": "Uhrzeit", "ovw_today_all": "heute {d} · gesamt {a}", "ovw_only": "nur dieser Wert",
    "ovw_click_hint": "Kennzahl anklicken = Märsche zeigen nur diesen Wert · nochmal = alle",
    "tab_lead": "Leadership", "sub_lead": "Flagge/Festung brennt, Schnell-Texte für Marker und Nachrichten der Leitung.",
    "burn_moved": "Flagge/Festung brennt → Reiter Leadership", "burn_auto": "Automatisch starten",
    "burn_auto_info": "An: Kommt ein Kampfbericht gegen ein Gebäude (Flagge/Festung) und danach sind 0 Gegner übrig, startet der Timer von selbst mit den Koordinaten aus dem Bericht.",
    "burn_running": "Läuft gerade", "burn_since": "seit",
    "tm_g_norm": "{n} Timer", "tm_g_gems": "{n} Gems-Timer", "tm_add": "Timer hinzufügen", "tm_add_g": "Gems-Timer hinzufügen", "tm_del_last": "Letzten entfernen",
    "pops_pos_info": "Wo die Pop-ups erscheinen: Knopf drücken, Beispiel mit der Maus an die gewünschte Stelle ziehen, „Fertig“.",
    "spd_info3": "Aus Barbaren, Forts, Kahar und Baulurs. Ab 1 Tag in Tagen (z. B. 2,5 d). Bau und Forschung siehst du auf der Website.",
    "kh_n": "Kahar besiegt",
    "gem_src_info": "Beute = Barbaren, Forts und Baulurs (aus den Kampf- und Belohnungs-Mails). Gilt auch für „Edelsteine gesamt“ im Overlay und das Edelstein-Ziel.",
    "demo_mode": "Testmodus (Beispieldaten)", "demo_info_s": "Beispieldaten – deine echten Daten bleiben unverändert", "demo_on": "Testmodus an – Overlay zeigt Beispieldaten",
    "demo_off": "Testmodus aus – wieder deine Daten", "on_s": "an",
    "mg_kp": "⚔ Kill Points", "mg_trade": "⚖ Trades", "mg_loss": "☠ Verluste", "mg_acc": "★ Acclaim", "mg_enemy": "🎯 Gegner",
    "mg_barb": "🪓 Barbaren", "mg_forts": "🏯 Forts", "mg_baulur": "🗡 Baulurs", "mg_kahar": "👹 Kahar", "mg_gems": "💎 Edelsteine", "mg_misc": "🌾 Sonstiges (AP, Ressourcen …)",
    "m_barb_all": "Barbaren gesamt", "m_kp": "KP (Zeitraum)", "m_kp_all": "KP gesamt", "m_acclaim": "Acclaim (Zeitraum)", "m_acc_all": "Acclaim gesamt",
    "m_kp_trade": "KP-Trade", "m_loss_trade": "Trade Tote + Schwerverwundete", "m_power_trade": "Trade Macht", "m_dead": "Tote (eigene)",
    "m_severe": "Schwerverwundete (eigene)", "m_enemy_dead": "Tote (Gegner)", "m_boss": "Baulurs besiegt", "m_boss_all": "Baulurs gesamt",
    "hosp_at": "Lazarett-Warnung bei:", "hosp_full": "voll", "msg_hospfull": "Lazarett voll",
    "tab_pve": "Offseason", "sub_pve": "Edelsteine, Speed-ups und Kahar.",
    "pp_look": "Pop-ups – Farben", "pp_look_info": "Farbe je Pop-up-Art (leer = Standardfarbe). ▶ zeigt ein Beispiel.",
    "pp_pos": "Position", "pp_pos_info": "Jede Pop-up-Art kann an einer eigenen Stelle erscheinen: „✥ Platzieren“, Beispiel hinziehen, „Fertig“. ↺ = wieder die Standard-Position.",
    "pp_place": "Platzieren", "pp_place_all": "Standard-Position für alle", "pp_lead": "Leadership-Nachricht",
    "march_vals_info": "Was jede Marsch-Karte zeigt – PvP bis 4 Werte, PvE bis 5.", "ff_report": "Dieser Bericht", "ff_march": "Summe des Marsches",
    "calc_short": "Größerer Wert = die App rechnet seltener (weniger Last im großen Kampf), die Zahlen kommen dafür ein paar Sekunden später.",
    "march_sort": "Automatisch sortieren", "msort_kp": "meiste KP oben", "msort_last": "zuletzt benutzt oben",
    "goal_wday": "Wochen-Reset am", "goal_wday_info": "Wochen-Ziele laufen von diesem Tag 0:00 bis zum nächsten gleichen Tag (z. B. Montag → Montag) und starten dann wieder bei 0.",
    "wd_0": "Mo", "wd_1": "Di", "wd_2": "Mi", "wd_3": "Do", "wd_4": "Fr", "wd_5": "Sa", "wd_6": "So", "goal_from": "ab",
    "goal_reset": "Zurücksetzen", "goal_reset_all": "Alle Ziele zurücksetzen", "goal_reset_info": "Zählt ab jetzt neu – bis der nächste Zeitraum beginnt.",
    "goal_reset_done": "Ziel zurückgesetzt", "goal_since": "seit",
    "reread": "Alle Mails neu auswerten", "reread_q": "Alle Mails im Spiel-Ordner neu auswerten? Das kann ein paar Minuten dauern. Nichts wird doppelt gezählt.",
    "reread_busy": "Mails werden neu ausgewertet …", "reread_info": "Falls Zahlen (z. B. Forts) falsch sind: rechnet alles aus den Mails neu. Ältere Kämpfe, deren Mails nicht mehr im Spiel liegen, bleiben erhalten.",
    "gk_fort": "Forts", "gp_d": "Tag", "gp_3d": "3 Tage", "gp_w": "Woche", "gp_m": "Monat",
})
TXT["en"].update({
    "goals2_info": "Own goals per mode: PvP = kill points + acclaim, PvE = barbarians, forts and gems. Each goal has its own period (day from 0:00, 3 days, week from the chosen reset day, month from the 1st). Shown as bars in the overlay.",
    "sw_title": "Windows:", "sw_main": "Main", "sw_march": "Marches", "sw_feed": "Feed", "sw_tm": "Timers", "sw_lead": "Leadership", "sw_pop": "Pop-ups", "sw_click": "Click-through",
    "reset_tab": "Reset tab", "reset_tab_q": "Reset “{t}” to default? (Only this tab, only this mode.)", "reset_done": "Reset done",
    "live_info": "Live preview: the changed window blinks yellow briefly.", "gen_wins": "Windows", "gen_wins_info": "Show each overlay window on its own and lock its position (then it can no longer be moved).",
    "ov_show_s": "Show", "ov_lock_s": "Lock position", "pilot_top_info": "You are piloting – the name chosen on the start page shows at the top of the overlay with its values (module “Pilot balance”).",
    "gen_data": "Data & style", "r_like_main": "like main", "ov_since2": "Since (date + time):", "since_bad": "Format?", "since_now": "Now",
    "since_fmt": "e.g. 07.12.2026 18:30 or 2026-12-07 18:30 (no time = from 0:00)", "range_main": "Time range – main overlay", "range_march": "Time range – march bar",
    "range_all": "March bar like the main overlay again", "session_info": "Session = since the app start or since “Restart”.",
    "mod_test": "Test mode", "mod_test_info": "On: clicking a module shows an example in the overlay – your settings stay unchanged.",
    "demo_marker": "Example marker", "demo_s": "Example", "vals_for": "Values for:", "tm_vals": "What the timer window shows",
    "pops_master_t": "Pop-ups", "pops_master": "Pop-ups on (master switch)", "pops_master_info": "Off = no pop-ups at all (battle, markers, buffs …). Sounds and overlay stay.",
    "ovc_pops": "💬 Pop-ups", "alpha_moved": "Transparency is now under Display → Look.", "fold_n": "{n} entries", "gk_gems": "Gems",
    "m_gems_sum": "Gems total", "m_karuak": "Karuak (highest level)", "m_coins": "Season coins (Karuak)", "m_gems_boss": "Gems from loot", "m_speed": "Speedups from loot",
    "m_boss": "Baulurs defeated", "m_boss_all": "Baulurs total",
    "boss_info2": "Only the Baulurs: Ironhand Baulur and Miser Khaolak (Bargha and others don't count).", "kar_title": "Trial of Kau Karuak",
    "kar_info": "From the “Trial of Kau Karuak Reward” mails – one mail per completed level.", "kar_lvl": "Highest level", "kar_n": "Levels done",
    "kar_coin": "Season coins", "kar_key": "Crystal keys", "kar_cspeed": "Crystal gain speed", "kar_tome": "Tomes of knowledge", "kar_crys": "Crystals",
    "kar_last": "Last: {t} · level {l} · {d}", "kar_done": "Karuak level {l} completed ({d})", "pp_karuak": "Karuak completed",
    "src_barb": "Barbarians", "src_fort": "Forts", "src_kahar": "Kahar", "src_baulur": "Baulurs", "src_karuak": "Karuak",
    "gem_src": "Total =", "gs_gather": "gathering only", "gs_loot": "loot only", "gs_both": "both",
    "gem_src_info": "Loot = barbarians, forts, Kahar, Baulurs and Karuak (from battle and reward mails). Also used for “Gems total” in the overlay and the gem goal.",
    "sp_heal": "Healing", "sp_uni": "Universal", "sp_hu": "Healing + universal", "sp_train": "Training", "sp_build": "Building", "sp_research": "Research",
    "sp_mode": "Display", "spm_sep": "separate", "spm_comb": "heal + uni combined",
    "spd_info2": "From all sources: barbarians, forts, Kahar, Baulurs, Karuak. From 1 day on in days (e.g. 2.5 d).",
    "tab_marches": "Overview", "sub_marches": "PvP and PvE at a glance – timeline, values and your marches.",
    "ovw_view_info": "view only – the mode itself is switched on the start page", "ovw_test": "Test: last marches", "ovw_test_s": "Test (last marches)",
    "ovw_barbs": "Barbarians killed", "ovw_forts": "Forts", "ovw_chains": "Avg chain", "ovw_chain_meta": "barbarians per attack", "ovw_marches": "Marches",
    "ovw_tl_pve": "Barbarians in range", "ovw_tl_pvp": "Kill points in range", "mt_atk": "Attacks", "mt_barbs": "Barbarians", "mt_chain": "Avg chain", "mt_lvl": "Level",
    "mt_meta_m": "{m} marches",
    "arc_title": "Mail archive", "arc_info": "Saves every mail once into a monthly zip (e.g. mails_2026-12.zip) – battles, loot and markers are kept even if the game deletes them. Runs every 30 min in the background. You can add the zip folder under Settings → Heatmap as an archive folder.",
    "arc_on": "Archive mails", "arc_dir": "Choose folder", "arc_keep": "Delete old zips after", "arc_never": "never", "arc_stat": "{n} zips · {mb} MB · {m} mails saved",
    "dc_title": "Discord: name in a marker", "dc_info": "If your name is in an alliance marker (e.g. “Mirox rally pass 7”), the server posts it ONCE into the Discord channel and tags you – no matter whose app sees the marker first. Only your main name in plain letters is detected, no farms.",
    "dc_need_conn": "Connect the app to the website first.", "dc_name": "Your name for Discord: {n}", "dc_id": "Your Discord ID", "dc_on": "I was mentioned → Discord (tag me)",
    "dc_save": "Save", "dc_bad": "Discord ID (number, 17–20 digits) missing.", "dc_ok_on": "Saved – you will be tagged.", "dc_ok_off": "Saved – off.",
    "dc_how": "Discord ID: in Discord Settings → Advanced → turn on Developer Mode, then right-click your name → “Copy User ID”.",
    "dc_share": "Report new markers anonymously to the server (so others can be tagged)",
    "lm_title": "Leadership messages", "lm_info": "Messages from leadership (e.g. “Rally in 5 min at pass 7”) appear at the top as a banner with countdown, sound and pop-up. When the countdown ends the red border blinks (Overlay → Timers). The app checks every 30 s.",
    "lead_on": "Show leadership messages", "lead_kd": "My kingdom", "lead_demo_t": "Test: rally at pass 7", "lead_demo_b": "All marches out – meet at X 512 Y 384",
    "lead_in": "{t} left", "snd_g_lead": "📢 Leadership", "snd_i_lead": "Leadership message", "pp_lead": "Leadership message",
    "trade_kind": "Which trade", "tk_loss": "Losses (dead + severe)", "tk_kp": "KP trade (like website)",
    "mg_kp": "⚔ Kill points & trade", "mg_loss": "☠ Losses", "mg_acc": "★ Acclaim & enemies", "mg_barb": "🪓 Barbarians & forts", "mg_ap": "🧪 AP",
    "mg_gems": "💎 Gems", "mg_misc": "🌾 Other",
    "m_forts": "Forts defeated", "m_forts_all": "Forts total", "m_kahar": "Kahar defeated", "m_gems_all": "Gems gathered (total)",
    "since_d": "Date", "since_t": "Time", "ovw_today_all": "today {d} · total {a}", "ovw_only": "this value only",
    "ovw_click_hint": "Click a stat = marches show only that value · again = all",
    "tab_lead": "Leadership", "sub_lead": "Flag/fortress burning, quick texts for markers and leadership messages.",
    "burn_moved": "Flag/fortress burning → Leadership tab", "burn_auto": "Start automatically",
    "burn_auto_info": "On: if a battle report against a building (flag/fortress) leaves 0 enemies, the timer starts by itself with the coordinates from the report.",
    "burn_running": "Running now", "burn_since": "since",
    "tm_g_norm": "{n} timers", "tm_g_gems": "{n} gem timers", "tm_add": "Add timer", "tm_add_g": "Add gem timer", "tm_del_last": "Remove last",
    "pops_pos_info": "Where pop-ups appear: press the button, drag the example to the spot you want, “Done”.",
    "spd_info3": "From barbarians, forts, Kahar and Baulurs. From 1 day on in days (e.g. 2.5 d). Building and research are on the website.",
    "kh_n": "Kahar defeated",
    "gem_src_info": "Loot = barbarians, forts and Baulurs (from battle and reward mails). Also used for “Gems total” in the overlay and the gem goal.",
    "demo_mode": "Test mode (sample data)", "demo_info_s": "Sample data – your real data stays unchanged", "demo_on": "Test mode on – overlay shows sample data",
    "demo_off": "Test mode off – your data again", "on_s": "on",
    "mg_kp": "⚔ Kill points", "mg_trade": "⚖ Trades", "mg_loss": "☠ Losses", "mg_acc": "★ Acclaim", "mg_enemy": "🎯 Enemies",
    "mg_barb": "🪓 Barbarians", "mg_forts": "🏯 Forts", "mg_baulur": "🗡 Baulurs", "mg_kahar": "👹 Kahar", "mg_gems": "💎 Gems", "mg_misc": "🌾 Other (AP, resources …)",
    "m_barb_all": "Barbarians total", "m_kp": "KP (range)", "m_kp_all": "Total KP", "m_acclaim": "Acclaim (range)", "m_acc_all": "Total acclaim",
    "m_kp_trade": "KP trade", "m_loss_trade": "Dead + severely wounded trade", "m_power_trade": "Power trade", "m_dead": "Deads (own)",
    "m_severe": "Severely wounded (own)", "m_enemy_dead": "Deads (enemy)", "m_boss": "Baulurs defeated", "m_boss_all": "Baulurs total",
    "hosp_at": "Hospital warning at:", "hosp_full": "full", "msg_hospfull": "Hospital full",
    "tab_pve": "Offseason", "sub_pve": "Gems, speedups and Kahar.",
    "pp_look": "Pop-ups – colors", "pp_look_info": "Color per pop-up type (empty = default color). ▶ shows an example.",
    "pp_pos": "Position", "pp_pos_info": "Every pop-up type can appear at its own spot: “✥ Place”, drag the example, “Done”. ↺ = back to the default position.",
    "pp_place": "Place", "pp_place_all": "Default position for all", "pp_lead": "Leadership message",
    "march_vals_info": "What each march card shows – PvP up to 4 values, PvE up to 5.", "ff_report": "This report", "ff_march": "March total",
    "calc_short": "Higher value = the app calculates less often (less load in big fights), numbers appear a few seconds later.",
    "march_sort": "Sort automatically", "msort_kp": "most KP on top", "msort_last": "last used on top",
    "goal_wday": "Weekly reset on", "goal_wday_info": "Weekly goals run from this day 0:00 to the same day next week (e.g. Monday → Monday) and then start at 0 again.",
    "wd_0": "Mon", "wd_1": "Tue", "wd_2": "Wed", "wd_3": "Thu", "wd_4": "Fri", "wd_5": "Sat", "wd_6": "Sun", "goal_from": "from",
    "goal_reset": "Reset", "goal_reset_all": "Reset all goals", "goal_reset_info": "Counts again from now – until the next period starts.",
    "goal_reset_done": "Goal reset", "goal_since": "since",
    "reread": "Re-read all mails", "reread_q": "Re-read all mails in the game folder? This can take a few minutes. Nothing is counted twice.",
    "reread_busy": "Re-reading mails …", "reread_info": "If numbers (e.g. forts) are wrong: recalculates everything from the mails. Older fights whose mails are gone from the game stay.",
    "gk_fort": "Forts", "gp_d": "Day", "gp_3d": "3 days", "gp_w": "Week", "gp_m": "Month",
})
# ---------- v1.8.4 Texte ----------
TXT["de"].update({
    "m_kp": "KP · Zeitraum", "m_kp_all": "KP · seit Beginn", "m_acclaim": "Acclaim · Zeitraum", "m_acc_all": "Acclaim · seit Beginn",
    "m_barb": "Barbaren · Zeitraum", "m_barb_all": "Barbaren · seit Beginn", "m_forts": "Forts · Zeitraum", "m_forts_all": "Forts · seit Beginn",
    "m_kahar": "Kahar · Zeitraum", "m_boss": "Baulurs · Zeitraum", "m_boss_all": "Baulurs · seit Beginn",
    "m_gems": "Gesammelt · Zeitraum", "m_gems_all": "Gesammelt · seit Beginn", "m_gems_boss": "Aus Beute · Zeitraum", "m_gems_loot_all": "Aus Beute · seit Beginn",
    "m_gems_sum": "Beides · Zeitraum", "m_gems_sum_all": "Beides · seit Beginn",
    "m_ap_used": "AP verbraucht", "m_ap_gain": "AP gewonnen (Forts)", "m_ap_net": "AP netto", "m_ap_waste": "AP-Waste", "m_frenzy": "War Frenzy heute",
    "mg_ap": "🧪 AP", "mg_misc": "🌾 Sonstiges", "mg_frenzy": "🔥 War Frenzy", "mg_forts": "🏯 Forts & Kahar",
    "vals_explain": "„Zeitraum“ = der Zeitraum, den du unter „Zeitraum“ einstellst (z. B. Heute, 7 Tage). „seit Beginn“ = alles, was die App je gespeichert hat.",
    "ap_fort_gain": "AP je Fort (Belohnung)", "ap_fort_info": "Die AP-Belohnung der Forts steht in keiner Mail (sie landet direkt im Rucksack). Trag hier ein, wie viele AP du je Fort bekommst – daraus rechnet die App „AP gewonnen“ und „AP netto“.",
})
TXT["en"].update({
    "m_kp": "KP · range", "m_kp_all": "KP · since start", "m_acclaim": "Acclaim · range", "m_acc_all": "Acclaim · since start",
    "m_barb": "Barbarians · range", "m_barb_all": "Barbarians · since start", "m_forts": "Forts · range", "m_forts_all": "Forts · since start",
    "m_kahar": "Kahar · range", "m_boss": "Baulurs · range", "m_boss_all": "Baulurs · since start",
    "m_gems": "Gathered · range", "m_gems_all": "Gathered · since start", "m_gems_boss": "From loot · range", "m_gems_loot_all": "From loot · since start",
    "m_gems_sum": "Both · range", "m_gems_sum_all": "Both · since start",
    "m_ap_used": "AP used", "m_ap_gain": "AP gained (forts)", "m_ap_net": "AP net", "m_ap_waste": "AP waste", "m_frenzy": "War Frenzy today",
    "mg_ap": "🧪 AP", "mg_misc": "🌾 Other", "mg_frenzy": "🔥 War Frenzy", "mg_forts": "🏯 Forts & Kahar",
    "vals_explain": "“range” = the time range you set under “Time range” (e.g. today, 7 days). “since start” = everything the app has ever stored.",
    "ap_fort_gain": "AP per fort (reward)", "ap_fort_info": "The forts' AP reward is in no mail (it goes straight into the bag). Enter how many AP you get per fort – the app uses it for “AP gained” and “AP net”.",
})
TXT["de"].update({"mv_kp": "KP · Zeitraum", "mv_kp_all": "KP · seit Beginn", "mv_acc": "Acclaim · Zeitraum", "mv_acc_all": "Acclaim · seit Beginn", "pv_gems": "💎 Edelsteine heute"})
TXT["en"].update({"mv_kp": "KP · range", "mv_kp_all": "KP · since start", "mv_acc": "Acclaim · range", "mv_acc_all": "Acclaim · since start", "pv_gems": "💎 Gems today"})
TXT["de"].update({"gp_y": "Jahr", "goal_mday": "Monats-Reset am", "goal_mday_info": "Tag im Monat (1–28), z. B. 1 oder 10", "goal_reset_info": "Zählt ab jetzt neu – nur hier in der App. Auf der Website bleibt alles unverändert."})
TXT["en"].update({"gp_y": "Year", "goal_mday": "Monthly reset on", "goal_mday_info": "day of month (1–28), e.g. 1 or 10", "goal_reset_info": "Counts again from now – only here in the app. Nothing changes on the website."})
TXT["de"].update({"ovc_all": "⚙ Allgemein"})
TXT["en"].update({"ovc_all": "⚙ General"})
TXT["de"].update({"ls_title": "Nachricht an alle senden", "ls_info": "Schickt eine Meldung mit Countdown an alle Apps deines Königreichs (Banner, Ton, Pop-up, danach läuft der Countdown im Timer-Fenster weiter). Senden dürfen nur freigegebene IDs. „Test an mich“ schickt sie nur an dich.", "ls_text": "Text", "ls_in": "in", "ls_min": "Min. (z. B. 10 oder 5:30)", "ls_quick": "Schnell:", "ls_send": "An alle senden", "ls_test": "Test an mich", "ls_preview": "Vorschau hier", "ls_secs": "Im Overlay einblenden für", "ls_secs_info": "Sek. – danach weg, Countdown läuft im Timer weiter (✕ = sofort weg)", "ls_empty": "Bitte einen Text eingeben", "ls_err": "Senden fehlgeschlagen: {e}", "ls_ok": "Nachricht an alle gesendet", "ls_test_ok": "Test gesendet – kommt gleich bei dir an", "tab_notes": "Notizen", "sub_notes": "Eigene Notizen und Listen – auch im Overlay.", "tab_cal": "Kalender", "sub_cal": "Events von der Website (Egg, Hammer …) und deine Erinnerungen.", "tab_gear": "Gear", "sub_gear": "Deine Gear-Sets von der Website: Stufe, Refine, gecrittet, Blaupausen.", "tab_set_gen": "Allgemein", "tab_set": "Settings"})
TXT["en"].update({"ls_title": "Send a message to everyone", "ls_info": "Sends a message with countdown to all apps of your kingdom (banner, sound, pop-up, then the countdown keeps running in the timer window). Only approved IDs can send. “Test to me” sends it only to you.", "ls_text": "Text", "ls_in": "in", "ls_min": "min (e.g. 10 or 5:30)", "ls_quick": "Quick:", "ls_send": "Send to everyone", "ls_test": "Test to me", "ls_preview": "Preview here", "ls_secs": "Show in overlay for", "ls_secs_info": "s – then gone, the countdown keeps running in the timer (✕ = close now)", "ls_empty": "Please enter a text", "ls_err": "Sending failed: {e}", "ls_ok": "Message sent to everyone", "ls_test_ok": "Test sent – arrives in a moment", "tab_notes": "Notes", "sub_notes": "Own notes and lists – also in the overlay.", "tab_cal": "Calendar", "sub_cal": "Events from the website (Egg, Hammer …) and your reminders.", "tab_gear": "Gear", "sub_gear": "Your gear sets from the website: tier, refine, crit, blueprints.", "tab_set_gen": "General", "tab_set": "Settings"})
TXT["de"].update({"note_new": "Neue Notiz", "note_add": "Neue Notiz", "note_info": "Listen zum Abhaken – z. B. „Gear“: 1. Schuhe, 2. Hose. Mit „Im Overlay“ stehen die offenen Punkte im Overlay.", "note_none": "Noch keine Notiz – oben „＋ Neue Notiz“.", "note_ov": "Im Overlay", "note_del_q": "Notiz „{n}“ löschen?", "note_item_add": "Punkt", "rem_in": "in {t}", "rem_now": "Jetzt!", "rem_title": "Erinnerungen", "rem_info": "Wiederkehrend an Wochentagen (keiner gewählt = jeden Tag) oder einmalig aus dem Kalender. Vorwarnung = so viele Minuten vorher: Ton, Pop-up und Countdown im Timer-Fenster (z. B. „Sonntag Reset in 58 Min.“).", "rem_pre": "Vorwarnung", "rem_min": "Min.", "rem_wd_info": "(keiner = täglich)", "rem_ov": "Countdown im Overlay", "rem_new": "Erinnerung", "rem_add": "Erinnerung", "rem_added": "Erinnerung angelegt", "sync_now": "Von der Website holen", "sync_busy": "Hole Daten von der Website …", "sync_at": "Stand der Website: {t}", "sync_never": "Noch nichts von der Website geholt", "gear_none": "Noch keine Gear-Sets von der Website. Öffne auf der Website einmal den Bereich Gear/Craft (dann wird die Kurzfassung für die App gespeichert) und klick oben „Von der Website holen“.", "gear_ov": "Im Overlay", "gear_info": "Die App liest nur – ändern kannst du alles auf der Website. 🔴 = gecrittet (100 % refined), Zahl in % = Refine-Fortschritt, 📜 = Blaupausen vorhanden / benötigt.", "cal_title": "Events (von der Website)", "cal_none": "Noch keine Events – öffne auf der Website einmal den Gems-/Mats-Kalender und klick oben „Von der Website holen“.", "cal_planned": "geplant: {n}", "cal_frag": "Fragm.", "cal_today": "heute", "cal_in": "in {n} T."})
TXT["en"].update({"note_new": "New note", "note_add": "New note", "note_info": "Checklists – e.g. “Gear”: 1. boots, 2. legs. With “In overlay” the open items show in the overlay.", "note_none": "No note yet – “＋ New note” above.", "note_ov": "In overlay", "note_del_q": "Delete note “{n}”?", "note_item_add": "Item", "rem_in": "in {t}", "rem_now": "Now!", "rem_title": "Reminders", "rem_info": "Repeating on weekdays (none chosen = every day) or once from the calendar. Pre-warning = that many minutes before: sound, pop-up and countdown in the timer window (e.g. “Sunday reset in 58 min”).", "rem_pre": "Pre-warning", "rem_min": "min", "rem_wd_info": "(none = daily)", "rem_ov": "Countdown in overlay", "rem_new": "Reminder", "rem_add": "Reminder", "rem_added": "Reminder added", "sync_now": "Fetch from website", "sync_busy": "Fetching data from the website …", "sync_at": "Website state: {t}", "sync_never": "Nothing fetched from the website yet", "gear_none": "No gear sets from the website yet. Open the Gear/Craft section on the website once (that saves the summary for the app) and click “Fetch from website” above.", "gear_ov": "In overlay", "gear_info": "The app only reads – change everything on the website. 🔴 = crit (100 % refined), number in % = refine progress, 📜 = blueprints owned / needed.", "cal_title": "Events (from the website)", "cal_none": "No events yet – open the gems/mats calendar on the website once and click “Fetch from website” above.", "cal_planned": "planned: {n}", "cal_frag": "frag.", "cal_today": "today", "cal_in": "in {n} d"})
TXT["de"].update({"hk_sound_l": "Ton an/aus", "snd_on_now": "Ton an", "snd_off_now": "Ton aus (stumm)"})
TXT["en"].update({"hk_sound_l": "Sound on/off", "snd_on_now": "Sound on", "snd_off_now": "Sound off (muted)"})
TXT["de"].update({"bk_title": "Backup", "bk_info": "Die App sichert einmal am Tag deine Einstellungen und den Cache (die letzten 7 Tage). Geht etwas kaputt, ist mit „Wiederherstellen“ sofort alles wieder da – ohne alles neu einzulesen.", "bk_now": "Jetzt sichern", "bk_open": "Ordner öffnen", "bk_count": "{n} Backups", "bk_done": "Backup gespeichert", "bk_err": "Backup fehlgeschlagen – siehe app_log.txt", "bk_restore": "Wiederherstellen", "bk_restore_q": "Backup „{f}“ wiederherstellen? Der jetzige Stand wird vorher noch gesichert. Danach schließt sich die App – einfach neu starten.", "bk_restored": "Wiederhergestellt. Die App schließt sich jetzt – bitte neu starten.", "search_ph": "Suchen … (Enter)", "search_none": "Nichts gefunden", "su_title": "Einrichtung", "su_s1": "Sprache", "su_s2": "Website verbinden", "su_s3": "Spiel & Main", "su_s4": "Overlay", "su_lang": "Welche Sprache soll die App haben?", "su_conn": "Verbinde die App mit deinem Website-Konto – dann landen deine Kämpfe auf der Website und dein Main wird automatisch erkannt.", "su_folders": "Wo liegt dein Spiel? Die App sucht selbst – falls nicht gefunden, den Ordner „Rise of Kingdoms Game“ hinzufügen.", "su_main": "Dein Main: {n}", "su_nomain": "Dein Main wird automatisch gebunden, sobald du verbunden bist und die ID in deinem Website-Profil steht.", "su_ov": "Soll das Overlay im Spiel laufen? PvP oder PvE kannst du jederzeit oben umschalten.", "su_back": "Zurück", "su_next": "Weiter", "su_done": "Fertig", "su_skip": "Überspringen"})
TXT["en"].update({"bk_title": "Backup", "bk_info": "Once a day the app backs up your settings and the cache (last 7 days). If something breaks, “Restore” brings everything back at once – without reading everything again.", "bk_now": "Back up now", "bk_open": "Open folder", "bk_count": "{n} backups", "bk_done": "Backup saved", "bk_err": "Backup failed – see app_log.txt", "bk_restore": "Restore", "bk_restore_q": "Restore backup “{f}”? The current state is backed up first. Then the app closes – just start it again.", "bk_restored": "Restored. The app closes now – please start it again.", "search_ph": "Search … (Enter)", "search_none": "Nothing found", "su_title": "Setup", "su_s1": "Language", "su_s2": "Connect website", "su_s3": "Game & main", "su_s4": "Overlay", "su_lang": "Which language should the app use?", "su_conn": "Connect the app to your website account – then your battles go to the website and your main is detected automatically.", "su_folders": "Where is your game? The app searches by itself – if not found, add the folder “Rise of Kingdoms Game”.", "su_main": "Your main: {n}", "su_nomain": "Your main is bound automatically once you are connected and the ID is in your website profile.", "su_ov": "Should the overlay run in the game? You can switch PvP or PvE at the top any time.", "su_back": "Back", "su_next": "Next", "su_done": "Done", "su_skip": "Skip"})
TXT["de"].update({"mod_notes_s": "Notizen", "mod_gear_s": "Gear-Sets"})
TXT["en"].update({"mod_notes_s": "Notes", "mod_gear_s": "Gear sets"})
TXT["de"].update({"grp_plan": "Planer", "gks_kp": "KP", "gks_acc": "Acclaim", "gks_barb": "Barbs", "gks_gems": "Gems", "gks_fort": "Forts", "cal_cd": "Countdown", "cal_cd_stop": "Countdown aus", "cal_cd_on": "Countdown läuft im Timer-Fenster", "cal_cd_off": "Countdown entfernt", "aoo_all": "Alle", "aoo_kvk": "Ohne Ark of Osiris", "aoo_only": "🏛 Ark of Osiris ({n} Matches)", "aoo_title": "Ark of Osiris – Matches", "aoo_none": "Keine Ark-of-Osiris-Kämpfe gefunden. Ältere Mails bekommen die Markierung erst nach „Alle Mails neu auswerten“ (Settings).", "aoo_reports": "Berichte", "aoo_count": "Ark-of-Osiris-Kämpfe in Overlay-Werten mitzählen", "sw_gear": "Gear", "sw_notes": "Notizen", "ovc_gear": "🛡 Gear", "ovc_notes": "📝 Notizen", "gw_title": "Gear-Fenster", "gw_info": "Deine Gear-Sets von der Website als Raute wie im Spiel: Helm oben, Brust, Waffe links / Handschuhe rechts, Beine, Accessoires, Schuhe unten. Unten I–V = Stufe, roter Punkt = gecrittet, sonst Refine in %. Darunter die Blaupausen je Teil.", "gw_on": "Gear-Fenster anzeigen", "gw_src": "Welche Sets", "gw_auto": "Gruppe mit Main", "gw_pick": "Selbst wählen", "gw_max": "Höchstens", "gw_bp": "Blaupausen unter jedem Set", "gw_compact": "Kompakt (kleine Bilder, ohne Blaupausen)", "gw_legend": "Rechtsklick aufs Fenster: Gruppe wechseln, neu laden, ausblenden. Taste: Hotkeys → Gear-Fenster. Gruppen legst du auf der Website unter Gear → Sets an.", "gear_win_none": "Keine Gear-Sets – auf der Website unter Gear eintragen und „Sync“ drücken.", "nw_title": "Notizen-Fenster", "nw_info": "Jede Notiz kannst du einzeln zeigen: aus, im Haupt-Overlay (Anzeige) oder im eigenen Notizen-Fenster. Das Fenster erscheint, sobald eine Notiz auf „Fenster“ steht.", "nw_on": "Notizen-Fenster anzeigen", "nw_max": "Punkte je Notiz", "ns_lbl": "Zeigen:", "ns_off": "Aus", "ns_ov": "Overlay", "ns_win": "Fenster", "note_all_done": "alles erledigt", "notes_win_none": "Keine Notiz auf „Fenster“", "hk_gear_l": "Gear-Fenster an/aus", "hk_notes_l": "Notizen-Fenster an/aus"})
TXT["en"].update({"grp_plan": "Planner", "gks_kp": "KP", "gks_acc": "Acclaim", "gks_barb": "Barbs", "gks_gems": "Gems", "gks_fort": "Forts", "cal_cd": "Countdown", "cal_cd_stop": "Countdown off", "cal_cd_on": "Countdown runs in the timer window", "cal_cd_off": "Countdown removed", "aoo_all": "All", "aoo_kvk": "Without Ark of Osiris", "aoo_only": "🏛 Ark of Osiris ({n} matches)", "aoo_title": "Ark of Osiris – matches", "aoo_none": "No Ark of Osiris battles found. Older mails only get the tag after “Re-read all mails” (Settings).", "aoo_reports": "reports", "aoo_count": "Count Ark of Osiris battles in overlay values", "sw_gear": "Gear", "sw_notes": "Notes", "ovc_gear": "🛡 Gear", "ovc_notes": "📝 Notes", "gw_title": "Gear window", "gw_info": "Your gear sets from the website as a diamond like in game: helmet on top, chest, weapon left / gloves right, legs, accessories, boots at the bottom. I–V at the bottom = tier, red dot = crit, otherwise refine in %. Below: blueprints per piece.", "gw_on": "Show gear window", "gw_src": "Which sets", "gw_auto": "Group with main", "gw_pick": "Pick myself", "gw_max": "At most", "gw_bp": "Blueprints below each set", "gw_compact": "Compact (small pictures, no blueprints)", "gw_legend": "Right-click the window: switch group, reload, hide. Hotkey: Hotkeys → Gear window. Create groups on the website under Gear → Sets.", "gear_win_none": "No gear sets – add them on the website under Gear and press “Sync”.", "nw_title": "Notes window", "nw_info": "Show each note separately: off, in the main overlay (Display) or in its own notes window. The window appears as soon as a note is set to “Window”.", "nw_on": "Show notes window", "nw_max": "Items per note", "ns_lbl": "Show:", "ns_off": "Off", "ns_ov": "Overlay", "ns_win": "Window", "note_all_done": "all done", "notes_win_none": "No note set to “Window”", "hk_gear_l": "Gear window on/off", "hk_notes_l": "Notes window on/off"})
TXT["de"].update({"note_info": "Listen zum Abhaken – z. B. „Gear“: 1. Schuhe, 2. Hose. „Zeigen“: Aus, im Haupt-Overlay oder im eigenen Notizen-Fenster (Overlay → Notizen)."})
TXT["en"].update({"note_info": "Checklists – e.g. “Gear”: 1. boots, 2. legs. “Show”: off, in the main overlay or in its own notes window (Overlay → Notes)."})
TXT["de"].update({"tab_aoo": "AoO-Replays", "sub_aoo": "Angeschaute Ark-of-Osiris-Replays aus save\\abrecords – Liste, Vollständigkeit, Hochladen per Knopf.", "aoo_rescan": "Neu einlesen", "aoo_reading": "Lese Replays …", "aoo_up_new": "Alle neuen hochladen ({n})", "aoo_folder": "Ordner öffnen", "aoo_info": "Schau dir im Spiel ein Ark-of-Osiris-Replay an – die App merkt das von selbst und zeigt hier, wer gegen wen gespielt hat und ob alle Minuten da sind (jedes Stück = 30 Sekunden). Hochgeladen wird nur, wenn du den Knopf drückst: Dann öffnet sich die Website, holt die Dateien direkt von der App und liest sie dort aus. Danach dort nur noch speichern.", "aoo_nodir": "Kein abrecords-Ordner gefunden. Er liegt neben mailcache: <Spiel>\\save\\abrecords. Spielordner unter Settings → Allgemein prüfen.", "aoo_none": "Noch keine Replays. Im Spiel: Ark of Osiris → Replay anschauen – dann erscheint es hier.", "aoo_login": "Zum Hochladen muss die App mit der Website verbunden sein (Startseite → Verbinden).", "aoo_live": "wird gerade angeschaut", "aoo_on_site": "auf der Website", "aoo_not_site": "noch nicht hochgeladen", "aoo_nohead": "Kopf-Datei fehlt", "aoo_full": "komplett – alle {t} Minuten da", "aoo_part": "unvollständig – {m} von {t} Minuten", "aoo_missing": "Fehlt (Min.):", "aoo_up": "Hochladen", "aoo_up_again": "Nochmal hochladen", "aoo_files": "Dateien", "aoo_part_hint": "Tipp: Replay ganz durchlaufen lassen, dann ist alles da.", "aoo_opts": "Einstellungen", "aoo_opt_live": "Beim Anschauen Fortschritt im Overlay zeigen", "aoo_opt_note": "Pop-up, wenn ein neues Replay auftaucht", "aoo_opt_on": "Replays überwachen", "aoo_bridge_info": "So kommt es auf die Website: Die App gibt die Dateien nur an deinen eigenen Browser weiter (127.0.0.1, mit Einmal-Schlüssel) – nichts läuft über fremde Server. Fragt der Browser nach „Zugriff auf Geräte im lokalen Netzwerk“, bitte erlauben.", "aoo_bridge_err": "Weitergabe an den Browser konnte nicht starten – siehe app_log.txt", "aoo_opened": "Website geöffnet – dort einlesen lassen und speichern", "aoo_new": "Neues AoO-Replay", "aoo_min": "Min.", "aoo_gaps": "Lücken", "aoo_loading": "lädt …"})
TXT["en"].update({"tab_aoo": "AoO replays", "sub_aoo": "Watched Ark of Osiris replays from save\\abrecords – list, completeness, upload with one click.", "aoo_rescan": "Read again", "aoo_reading": "Reading replays …", "aoo_up_new": "Upload all new ({n})", "aoo_folder": "Open folder", "aoo_info": "Watch an Ark of Osiris replay in game – the app notices it by itself and shows who played whom and whether all minutes are there (each piece = 30 seconds). Nothing is uploaded until you press the button: then the website opens, takes the files straight from the app and reads them there. Then just save it there.", "aoo_nodir": "No abrecords folder found. It sits next to mailcache: <game>\\save\\abrecords. Check the game folders under Settings → General.", "aoo_none": "No replays yet. In game: Ark of Osiris → watch a replay – then it shows up here.", "aoo_login": "To upload, the app has to be connected to the website (start page → Connect).", "aoo_live": "being watched right now", "aoo_on_site": "on the website", "aoo_not_site": "not uploaded yet", "aoo_nohead": "header file missing", "aoo_full": "complete – all {t} minutes there", "aoo_part": "incomplete – {m} of {t} minutes", "aoo_missing": "Missing (min):", "aoo_up": "Upload", "aoo_up_again": "Upload again", "aoo_files": "files", "aoo_part_hint": "Tip: let the replay run to the end, then everything is there.", "aoo_opts": "Settings", "aoo_opt_live": "Show progress in the overlay while watching", "aoo_opt_note": "Pop-up when a new replay appears", "aoo_opt_on": "Watch for replays", "aoo_bridge_info": "How it gets to the website: the app hands the files only to your own browser (127.0.0.1, with a one-time key) – nothing goes through other servers. If the browser asks for “access to devices on your local network”, please allow it.", "aoo_bridge_err": "Could not start the hand-over to the browser – see app_log.txt", "aoo_opened": "Website opened – let it read the replay there and save", "aoo_new": "New AoO replay", "aoo_min": "min", "aoo_gaps": "gaps", "aoo_loading": "loading …"})
TXT["de"].update({"m_ap_mine": "Dein AP (gesamt)", "tab_scan": "Scannen", "sub_scan": "Werte direkt aus dem RoK-Fenster lesen (Edelsteine, AP, Speed-ups, Ressourcen, VIP, Blaupausen, Truhen) und an die Website schicken.", "hk_scan_l": "RoK-Fenster scannen", "scan_nowin": "RoK-Fenster nicht gefunden (PC-Client oder MuMu offen und nicht minimiert?)", "scan_covered": "RoK-Fenster ist verdeckt – bitte nach vorne holen und nochmal scannen", "scan_fail": "Bild konnte nicht aufgenommen werden", "sc_for": "Scan für:", "sc_info": "Ansicht im Spiel öffnen (z. B. Gegenstände, Ressourcen, VIP) und Scannen drücken. Die App nimmt nur ein Bild vom RoK-Fenster – andere Fenster und Bildschirme nicht – liest die Zahlen und verwirft das Bild sofort. Gesendet wird erst mit „An Website senden“.", "sc_btn_auto": "Scannen (automatisch)", "sc_btn_grid": "Gegenstände / Lager", "sc_v_gems": "Edelsteine", "sc_v_ap": "AP", "sc_u_ap": "AP je Stück", "sc_v_res": "Ressourcen", "sc_v_vip": "VIP", "sc_regions": "Bereiche festlegen", "sc_catalog": "Gelernte Symbole ({n})", "sc_hotkey": "Taste", "sc_busy": "Lese RoK-Fenster …", "sc_grid_ok": "{n} Felder gelesen", "sc_new": "{n} neu", "sc_amb": "{n} unsicher", "sc_text_ok": "{n} Werte gelesen", "sc_need_regions": "Für diese Ansicht sind noch keine Bereiche festgelegt – bitte einmal markieren.", "sc_text_none": "Keine Zahl erkannt – Bereiche prüfen oder Wert unten eintragen", "sc_grid_none": "Keine Gegenstands-Felder gefunden – ist die Lager-Ansicht offen?", "sc_result": "Ergebnis (noch nicht gesendet)", "sc_empty": "Noch nichts gescannt. Mehrere Seiten sammeln geht: runterscrollen und nochmal scannen – die App fügt alles zusammen.", "sc_new_n": "{n} neue Symbole – einmal benennen, dann erkennt die App sie immer", "sc_teach": "Anlernen", "sc_amb_info": "{n} Felder sehen gleich aus wie ein anderes Item (z. B. zwei gleiche Truhen). Zuordnung nach Reihenfolge im Lager – im Anlernen prüfen.", "sc_frag": "Fragmente", "sc_whole": "ganze BP", "sc_other": "Sonstiges", "sc_plaus": "{w}: {b} statt zuletzt {a} – stimmt das?", "sc_plaus_ok": "Stimmt", "sc_plaus_first": "Erst die markierten Werte prüfen", "sc_send": "An Website senden", "sc_discard": "Verwerfen", "sc_nothing": "Nichts zum Senden", "sc_sending": "Sende …", "sc_sent": "Gesendet – auf der Website unter My Data → PvE → 📸 Scans", "sc_web": "Zuletzt auf der Website", "sc_web_none": "Noch keine Scans auf der Website für diesen Account.", "sc_open_web": "Website öffnen", "sc_k_aptotal": "AP gesamt", "sc_k_apbar": "AP-Leiste", "sc_k_apitems": "AP in Tränken", "sc_k_vippts": "VIP-Punkte", "sc_k_vipnext": "bis nächste VIP-Stufe", "sc_c_ap": "AP-Trank", "sc_c_heal": "Speed-up Heilen", "sc_c_train": "Speed-up Training", "sc_c_uni": "Speed-up Universal", "sc_c_food": "Nahrung-Item", "sc_c_wood": "Holz-Item", "sc_c_stone": "Stein-Item", "sc_c_gold": "Gold-Item", "sc_c_bp": "Blaupause", "sc_c_chest": "Blaupausen-Truhe", "sc_c_mat": "Material", "sc_c_tp": "Teleport", "sc_c_other": "Sonstiges", "sc_c_ignore": "Nicht zählen", "sc_u_min": "Minuten je Stück", "sc_u_amt": "Menge je Stück", "sc_f_gems": "Edelsteine", "sc_f_apbar": "AP-Leiste (z. B. 450/1000)", "sc_f_viplvl": "VIP-Stufe", "sc_f_vippts": "VIP-Punkte (x/y)", "sc_f_cfood": "Nahrung – Stadt", "sc_f_cwood": "Holz – Stadt", "sc_f_cstone": "Stein – Stadt", "sc_f_cgold": "Gold – Stadt", "sc_f_ifood": "Nahrung – Items", "sc_f_iwood": "Holz – Items", "sc_f_istone": "Stein – Items", "sc_f_igold": "Gold – Items", "sc_s_all": "alle Slots", "sc_s_helm": "Helm", "sc_s_chest": "Brust", "sc_s_weapon": "Waffe", "sc_s_gloves": "Handschuhe", "sc_s_legs": "Beine", "sc_s_boots": "Schuhe", "sc_s_acc": "Accessoire", "sc_teach_info": "Für jedes neue Symbol einmal sagen, was es ist. Bei Speed-ups/AP/Ressourcen den Wert je Stück eintragen (z. B. 60 Minuten, 1000 AP). Blaupausen und Truhen: Item von der Website wählen – dann landen sie in ⚒️ Craft → Gear. Gleich aussehende Truhen werden nach Reihenfolge im Lager unterschieden.", "sc_teach_none": "Gerade nichts zum Anlernen – erst scannen.", "sc_st_new": "neu", "sc_st_cov": "verdeckt / neu", "sc_st_amb": "sieht aus wie ein anderes – prüfen", "sc_name": "Name", "sc_bp_noitem": "Item wählen (optional)", "sc_bp_sync": "Item-Liste kommt von der Website (einmal ⚒️ Craft öffnen, dann ↻ Sync)", "sc_save_learn": "Speichern", "sc_close": "Schließen", "sc_learned": "{n} Symbole gelernt", "sc_reg_info": "Einmal festlegen, wo die Zahl im RoK-Fenster steht: Feld links wählen, dann im Bild ein Rechteck um die Zahl ziehen. Gilt danach immer (auch bei anderer Fenstergröße).", "sc_reg_done": "Fertig", "sc_reg_saved": "Bereiche gespeichert", "sc_reg_pick": "Erst links ein Feld wählen", "pilot_mode": "Pilot", "pilot_pick": "Account wählen", "pilot_none": "keine anderen Accounts", "pilot_piloting": "Piloting"})
TXT["en"].update({"m_ap_mine": "Your AP (total)", "tab_scan": "Scan", "sub_scan": "Read values straight from the RoK window (gems, AP, speedups, resources, VIP, blueprints, chests) and send them to the website.", "hk_scan_l": "Scan RoK window", "scan_nowin": "RoK window not found (PC client or MuMu open and not minimized?)", "scan_covered": "RoK window is covered – bring it to the front and scan again", "scan_fail": "Could not take the picture", "sc_for": "Scan for:", "sc_info": "Open the view in game (e.g. items, resources, VIP) and press Scan. The app takes a picture of the RoK window only – no other windows or screens – reads the numbers and drops the picture right away. Nothing is sent until “Send to website”.", "sc_btn_auto": "Scan (automatic)", "sc_btn_grid": "Items / bag", "sc_v_gems": "Gems", "sc_v_ap": "AP", "sc_u_ap": "AP each", "sc_v_res": "Resources", "sc_v_vip": "VIP", "sc_regions": "Set areas", "sc_catalog": "Learned icons ({n})", "sc_hotkey": "Hotkey", "sc_busy": "Reading RoK window …", "sc_grid_ok": "{n} slots read", "sc_new": "{n} new", "sc_amb": "{n} unsure", "sc_text_ok": "{n} values read", "sc_need_regions": "No areas set for this view yet – please mark them once.", "sc_text_none": "No number found – check the areas or enter the value below", "sc_grid_none": "No item slots found – is the bag view open?", "sc_result": "Result (not sent yet)", "sc_empty": "Nothing scanned yet. Several pages work: scroll down and scan again – the app merges everything.", "sc_new_n": "{n} new icons – name them once, then the app always knows them", "sc_teach": "Teach", "sc_amb_info": "{n} slots look the same as another item (e.g. two identical chests). Matched by their order in the bag – check under Teach.", "sc_frag": "fragments", "sc_whole": "whole BP", "sc_other": "Other", "sc_plaus": "{w}: {b} instead of {a} last time – is that right?", "sc_plaus_ok": "It's right", "sc_plaus_first": "Check the marked values first", "sc_send": "Send to website", "sc_discard": "Discard", "sc_nothing": "Nothing to send", "sc_sending": "Sending …", "sc_sent": "Sent – on the website under My Data → PvE → 📸 Scans", "sc_web": "Last on the website", "sc_web_none": "No scans on the website for this account yet.", "sc_open_web": "Open website", "sc_k_aptotal": "AP total", "sc_k_apbar": "AP bar", "sc_k_apitems": "AP in potions", "sc_k_vippts": "VIP points", "sc_k_vipnext": "to next VIP level", "sc_c_ap": "AP potion", "sc_c_heal": "Healing speedup", "sc_c_train": "Training speedup", "sc_c_uni": "Universal speedup", "sc_c_food": "Food item", "sc_c_wood": "Wood item", "sc_c_stone": "Stone item", "sc_c_gold": "Gold item", "sc_c_bp": "Blueprint", "sc_c_chest": "Blueprint chest", "sc_c_mat": "Material", "sc_c_tp": "Teleport", "sc_c_other": "Other", "sc_c_ignore": "Don't count", "sc_u_min": "Minutes each", "sc_u_amt": "Amount each", "sc_f_gems": "Gems", "sc_f_apbar": "AP bar (e.g. 450/1000)", "sc_f_viplvl": "VIP level", "sc_f_vippts": "VIP points (x/y)", "sc_f_cfood": "Food – city", "sc_f_cwood": "Wood – city", "sc_f_cstone": "Stone – city", "sc_f_cgold": "Gold – city", "sc_f_ifood": "Food – items", "sc_f_iwood": "Wood – items", "sc_f_istone": "Stone – items", "sc_f_igold": "Gold – items", "sc_s_all": "all slots", "sc_s_helm": "Helmet", "sc_s_chest": "Chest", "sc_s_weapon": "Weapon", "sc_s_gloves": "Gloves", "sc_s_legs": "Legs", "sc_s_boots": "Boots", "sc_s_acc": "Accessory", "sc_teach_info": "Tell the app once what each new icon is. For speedups/AP/resources enter the value per item (e.g. 60 minutes, 1000 AP). Blueprints and chests: pick the item from the website – then they go to ⚒️ Craft → Gear. Identical-looking chests are told apart by their order in the bag.", "sc_teach_none": "Nothing to teach right now – scan first.", "sc_st_new": "new", "sc_st_cov": "covered / new", "sc_st_amb": "looks like another – check", "sc_name": "Name", "sc_bp_noitem": "pick item (optional)", "sc_bp_sync": "The item list comes from the website (open ⚒️ Craft once, then ↻ Sync)", "sc_save_learn": "Save", "sc_close": "Close", "sc_learned": "{n} icons learned", "sc_reg_info": "Set once where the number is in the RoK window: pick a field on the left, then drag a rectangle around the number in the picture. Works from then on (also with another window size).", "sc_reg_done": "Done", "sc_reg_saved": "Areas saved", "sc_reg_pick": "Pick a field on the left first", "pilot_mode": "Pilot", "pilot_pick": "Pick account", "pilot_none": "no other accounts", "pilot_piloting": "Piloting"})
TXT["de"].update({"sc_cov_hint": "Verdeckt (z. B. eine Meldung über dem Feld) – nicht anlernen. Nochmal scannen, wenn die Meldung weg ist."})
TXT["en"].update({"sc_cov_hint": "Covered (e.g. a message over the slot) – not taught. Scan again once the message is gone."})
TXT["de"].update({"sc_win": "Fenster", "sc_win_own": "eigener Fenstername (optional, z. B. MuMu-Instanz):"})
TXT["en"].update({"sc_win": "Window", "sc_win_own": "own window name (optional, e.g. MuMu instance):"})
TXT["de"].update({"m_ap_diff_w": "AP-Differenz · Woche", "m_ap_diff_d": "AP-Differenz · heute", "m_ap_diff_m": "AP-Differenz · Monat", "m_forts_main": "Forts · Main (Woche)", "m_forts_farms": "Forts · Farmen (Woche)", "m_forts_tot": "Forts · gesamt (Woche)", "ff_title": "Forts diese Woche", "ff_info": "Forts, die du am Handy machst, kommen nie als Mail auf den PC. Trag hier den Wert aus dem Spiel ein (z. B. Fort-Destroyer-Rangliste: 118) – die App zählt die Differenz als „vom Handy“ für diese Woche dazu. Ab dem Reset-Tag (Ziele → Woche) fängt es automatisch neu an. Gilt für Forts-Werte, Ziele und AP.", "ff_noacc": "Erst einen Account binden.", "ff_line": "{n}: laut Mails {a} · gezählt {g}", "ff_game": "Spielwert diese Woche", "ff_apply": "Übernehmen", "ff_clear": "Zurücksetzen", "ff_saved": "Forts-Korrektur gespeichert", "ff_phone": "{d} vom Handy (nur diese Woche)", "ff_detail": "Im Overlay bei „Forts · Farmen“ jede Farm einzeln zeigen", "ff_goal": "Forts-Ziel zählt Main + Farmen", "ff_lv_title": "AP je Fort nach Level", "ff_lv_info": "Die AP-Belohnung der Forts steht in keiner Mail (geprüft: Kampf- und Belohnungs-Mails). Trag ein, wie viele AP ein Fort je Level bringt – leer = Standardwert „AP je Fort“ oben. Daraus kommen „AP gewonnen“, „AP-Differenz“ und „Dein AP“."})
TXT["en"].update({"m_ap_diff_w": "AP difference · week", "m_ap_diff_d": "AP difference · today", "m_ap_diff_m": "AP difference · month", "m_forts_main": "Forts · main (week)", "m_forts_farms": "Forts · farms (week)", "m_forts_tot": "Forts · total (week)", "ff_title": "Forts this week", "ff_info": "Forts you do on your phone never reach the PC as a mail. Enter the in-game value here (e.g. Fort Destroyer ranking: 118) – the app adds the difference as “from phone” for this week. It starts over on the reset day (Goals → week). Used for fort values, goals and AP.", "ff_noacc": "Bind an account first.", "ff_line": "{n}: from mails {a} · counted {g}", "ff_game": "In-game value this week", "ff_apply": "Apply", "ff_clear": "Reset", "ff_saved": "Fort correction saved", "ff_phone": "{d} from phone (this week only)", "ff_detail": "Show every farm in “Forts · farms” in the overlay", "ff_goal": "Fort goal counts main + farms", "ff_lv_title": "AP per fort by level", "ff_lv_info": "The forts' AP reward is in no mail (checked: battle and reward mails). Enter how many AP a fort gives per level – empty = the default “AP per fort” above. Used for “AP gained”, “AP difference” and “Your AP”."})
TXT["de"].update({"aoo_count": "{n} Matches · {d} komplett · {s} auf der Website", "aoo_watching": "Wird gerade angeschaut", "aoo_eta": "noch ca. {t} Min.", "aoo_watch_hint": "Das Spiel lädt beim Anschauen das ganze Replay im Hintergrund (ca. 2–3 Min.). Erst hochladen, wenn es ✅ komplett ist.", "aoo_nohead_wait": "Kopf (Teil 0) noch nicht geladen", "aoo_nohead_info": "Ohne Kopf fehlen Allianz-Namen und Zeiten. Das Spiel lädt Teil 0 erst, wenn man das Replay von Anfang an anschaut – einmal öffnen und kurz laufen lassen. Fehlen auch die ersten Minuten (z. B. 0:00–5:30), wurde ab später angeschaut."})
TXT["en"].update({"aoo_count": "{n} matches · {d} complete · {s} on the website", "aoo_watching": "Being watched right now", "aoo_eta": "about {t} min left", "aoo_watch_hint": "While you watch, the game downloads the whole replay in the background (about 2–3 min). Upload only when it is ✅ complete.", "aoo_nohead_wait": "Header (part 0) not loaded yet", "aoo_nohead_info": "Without the header, alliance names and times are missing. The game loads part 0 only when the replay is watched from the start – open it once and let it run briefly. If the first minutes are missing too (e.g. 0:00–5:30), it was watched from later on."})
TXT["de"].update({"mode_ark": "Ark", "r_ark": "Aktuelles Ark-Match", "ark_over": "Ark-Match vorbei", "ark_sum": "⚔ {kp} KP · 💀 {d} Tote · ✚ {s} Schwerverw. · ⚖ {t} · {n} Kämpfe", "ark_auto": "Ark-Match automatisch erkennen (Overlay → Ark, danach zurück)", "ark_info": "Ark of Osiris hat ein eigenes Overlay (Werte, Fenster, Märsche, Feed). Die App erkennt Ark-Berichte (eigene Ark-Karte) und schaltet um; 10 Min. nach dem letzten Ark-Bericht kommt eine Zusammenfassung und es geht zurück in den vorherigen Modus."})
TXT["en"].update({"mode_ark": "Ark", "r_ark": "Current ark match", "ark_over": "Ark match over", "ark_sum": "⚔ {kp} KP · 💀 {d} dead · ✚ {s} severe · ⚖ {t} · {n} fights", "ark_auto": "Detect ark matches automatically (overlay → Ark, then back)", "ark_info": "Ark of Osiris has its own overlay (values, windows, marches, feed). The app detects ark reports (own ark map) and switches; 10 min after the last ark report you get a summary and it goes back to the previous mode."})
TXT["de"].update({"ai_snip_title": "Ausschnitt wählen", "ai_snip_info": "Rechteck um den Bereich ziehen, den die KI lesen soll (z. B. nur die Gegenstände). Wird für diese Ansicht gemerkt.", "ai_snip_need": "Bitte erst ein Rechteck ziehen", "ai_snip_ok": "Übernehmen", "ai_snip_full": "Ganzes Fenster", "ai_snip_keep": "Ausschnitt merken", "ai_snip_cancel": "Abgebrochen", "ai_v_items": "Lager / Gegenstände", "ai_v_speedups": "Speed-ups", "ai_v_res": "Ressourcen", "ai_v_ap": "AP", "ai_v_vip": "VIP", "ai_v_gems": "Edelsteine", "ai_v_gear": "Ausrüstung", "ai_login": "Für den KI-Scan muss die App mit der Website verbunden sein", "ai_busy": "KI liest den Ausschnitt …", "ai_bad": "KI-Antwort nicht lesbar – bitte nochmal", "ai_ok": "{n} Werte/Items erkannt", "ai_unknown": "unbekannt", "ai_title": "Scannen mit KI (empfohlen)", "ai_info": "Ansicht im Spiel öffnen und Knopf drücken: Beim ersten Mal ziehst du einen Rahmen um den Bereich (wie beim Snipping-Tool) – danach merkt die App ihn. Die Overlays verschwinden kurz. Der Ausschnitt geht an die Website, die KI liest Namen + Anzahl (nur Namen aus der Website-Liste, sonst „unbekannt“), das Bild wird nirgends gespeichert. Tageslimit je Account.", "ai_resnip": "Ausschnitt neu wählen", "sc_local_title": "Ohne KI (kostenlos, lokal)", "sc_c_build": "Speed-up Bauen", "sc_c_research": "Speed-up Forschung", "ge_edit": "Bearbeiten", "ge_send": "An Website senden", "ge_undo": "Verwerfen", "ge_pending": "Noch nicht gesendet – das Overlay zeigt es schon.", "ge_wait": "Gesendet – wartet, bis die Website es übernimmt (beim nächsten Öffnen von ⚒️ Craft)", "ge_info": "Neuere Änderung gewinnt: Änderst du danach auf der Website, gilt die Website.", "ge_sent": "An die Website geschickt", "ge_scan_title": "Ausrüstung scannen (KI)", "ge_scan_info": "Im Spiel die Ausrüstung eines Kommandanten öffnen (Rauten-Ansicht) und scannen. Die KI erkennt Item (aus der Website-Liste), Stufe I–V, Seltenheit und das rote Refine-Symbol (komplett rot = gecrittet). Danach ein Set wählen und übernehmen.", "ge_scan_btn": "Ausrüstung scannen", "ge_scan_to": "In welches Set übernehmen?", "ge_scan_apply": "In Set übernehmen (Website)", "ge_scan_none": "Kein Item sicher erkannt – nichts zu übernehmen", "ge_scan_sent": "Gesendet – die Website übernimmt es beim nächsten Öffnen von ⚒️ Craft"})
TXT["en"].update({"ai_snip_title": "Pick area", "ai_snip_info": "Drag a rectangle around the area the AI should read (e.g. only the items). It is remembered for this view.", "ai_snip_need": "Please drag a rectangle first", "ai_snip_ok": "Use", "ai_snip_full": "Whole window", "ai_snip_keep": "Remember area", "ai_snip_cancel": "Cancelled", "ai_v_items": "Bag / items", "ai_v_speedups": "Speedups", "ai_v_res": "Resources", "ai_v_ap": "AP", "ai_v_vip": "VIP", "ai_v_gems": "Gems", "ai_v_gear": "Equipment", "ai_login": "The AI scan needs the app to be connected to the website", "ai_busy": "AI is reading the area …", "ai_bad": "AI answer not readable – please try again", "ai_ok": "{n} values/items found", "ai_unknown": "unknown", "ai_title": "Scan with AI (recommended)", "ai_info": "Open the view in game and press the button: the first time you drag a frame around the area (like the snipping tool) – then the app remembers it. The overlays disappear briefly. The area goes to the website, the AI reads names + counts (only names from the website list, otherwise “unknown”), the picture is not stored anywhere. Daily limit per account.", "ai_resnip": "Pick area again", "sc_local_title": "Without AI (free, local)", "sc_c_build": "Building speedup", "sc_c_research": "Research speedup", "ge_edit": "Edit", "ge_send": "Send to website", "ge_undo": "Discard", "ge_pending": "Not sent yet – the overlay already shows it.", "ge_wait": "Sent – waiting for the website to take it over (next time ⚒️ Craft is opened)", "ge_info": "Newer change wins: if you change it on the website afterwards, the website counts.", "ge_sent": "Sent to the website", "ge_scan_title": "Scan equipment (AI)", "ge_scan_info": "Open a commander's equipment in game (diamond view) and scan. The AI detects the item (from the website list), tier I–V, rarity and the red refine symbol (fully red = crit). Then pick a set and apply.", "ge_scan_btn": "Scan equipment", "ge_scan_to": "Apply to which set?", "ge_scan_apply": "Apply to set (website)", "ge_scan_none": "No item detected for sure – nothing to apply", "ge_scan_sent": "Sent – the website takes it over next time ⚒️ Craft is opened"})
TXT["de"].update({"sc_k_vipitems": "VIP-Punkte in Items", "sc_k_gemitems": "Edelsteine in Items"})
TXT["en"].update({"sc_k_vipitems": "VIP points in items", "sc_k_gemitems": "Gems in items"})
TXT["de"].update({"sc_k_gemshand": "Edelsteine (auf der Hand)", "sc_k_gemstot": "Edelsteine gesamt", "sc_k_ap50": "AP 50 (Anzahl)", "sc_k_ap100": "AP 100 (Anzahl)", "sc_k_ap500": "AP 500 (Anzahl)", "sc_k_ap1000": "AP 1.000 (Anzahl)", "sc_min_hint": "in Minuten (Klick zum Ändern)", "sc_k_vipcur": "Aktuelle VIP-Punkte", "sc_k_vipafter": "Nach dem Einlösen", "sc_res_city": "Stadt", "sc_res_bag": "Rucksack", "sc_res_tot": "Gesamt", "sc_r_food": "Nahrung", "sc_r_wood": "Holz", "sc_r_stone": "Stein", "sc_r_gold": "Gold", "sc_edit_info": "So rechnet auch die Website. Stimmt eine Zahl nicht: draufklicken, korrigieren, Enter.", "sc_send_info": "Landet auf der Website im Scanner (Verlauf, Dashboards, Rangliste) – wie ein Bild-Upload.", "sc_empty": "Noch nichts gescannt. Ansicht im Spiel öffnen und oben den passenden Knopf drücken. Mehrere Seiten gehen: runterscrollen und nochmal – die App fügt alles zusammen."})
TXT["en"].update({"sc_k_gemshand": "Gems (on hand)", "sc_k_gemstot": "Gems total", "sc_k_ap50": "AP 50 (count)", "sc_k_ap100": "AP 100 (count)", "sc_k_ap500": "AP 500 (count)", "sc_k_ap1000": "AP 1,000 (count)", "sc_min_hint": "in minutes (click to change)", "sc_k_vipcur": "Current VIP points", "sc_k_vipafter": "After using items", "sc_res_city": "City", "sc_res_bag": "Backpack", "sc_res_tot": "Total", "sc_r_food": "Food", "sc_r_wood": "Wood", "sc_r_stone": "Stone", "sc_r_gold": "Gold", "sc_edit_info": "The website calculates the same way. If a number is wrong: click it, fix it, Enter.", "sc_send_info": "Goes into the website scanner (history, dashboards, ranking) – like an image upload.", "sc_empty": "Nothing scanned yet. Open the view in game and press the matching button above. Several pages work: scroll down and scan again – the app merges everything."})
TXT["de"].update({"al_title": "Match-Overlay (Replay)", "al_info": "Ein Match mit 📺 wählen (oder einfach im Spiel anschauen – die App erkennt es). Dann zeigt ein eigenes Overlay Punkte, +Punkte/Min, Gebäude, Märsche, verlorene Märsche, Kills, Teleports, Hochrechnung und die letzten Ereignisse.", "al_loading": "Replay wird gelesen …", "al_fail": "Replay konnte nicht gelesen werden", "al_ph0": "Vorbereitung", "al_ph1": "Phase 1", "al_ph2": "Phase 2", "al_bld": "Gebäude", "al_march": "Märsche auf dem Feld", "al_lost": "Märsche verloren", "al_kills": "Kills (live)", "al_tp": "Teleports", "al_proj": "Hochrechnung", "al_m_end": "Endstand – Uhr in der App eingeben", "al_m_sync": "läuft mit", "al_m_ocr": "Uhr wird gelesen", "al_m_pause": "Pause", "al_pause": "Pause / weiter", "al_end": "Endstand", "al_close": "Overlay schließen", "al_clock": "Replay-Uhr jetzt (oben im Spiel, z. B. 48:25):", "al_clock_bad": "Bitte als mm:ss eingeben, z. B. 48:25", "al_sync": "Ab hier mitlaufen", "al_fin": "Endstand {a} · MVP {m}", "al_o_win": "Overlay anzeigen", "al_o_auto": "Angeschautes Match automatisch nehmen", "al_o_ocr": "Replay-Uhr automatisch lesen (Bildschirm)", "al_ocr_info": "Uhr lesen: Die App liest alle ~4 s die Uhr oben im Replay (oder unten „14:49 / 1:00:02“) und läuft damit genau mit – auch bei 2×/4× und Pause. Ohne: Uhrzeit einmal eintragen + Tempo wählen.", "al_e_fb": "{a} erobert zuerst {b}", "al_e_occ": "{a} besetzt {b}", "al_e_chg": "{a} übernimmt {b}", "al_e_ark1": "🏺 {n} {a} hat die Arche", "al_e_ark2": "🏺 {a} bringt die Arche ein", "al_e_boss": "Boss erscheint", "al_e_bossk": "{a} besiegt den Boss (Welle {w})", "al_e_tp": "teleportiert"})
TXT["en"].update({"al_title": "Match overlay (replay)", "al_info": "Pick a match with 📺 (or just watch it in game – the app detects it). Its own overlay then shows points, +points/min, buildings, marches, lost marches, kills, teleports, projection and the latest events.", "al_loading": "Reading replay …", "al_fail": "Replay could not be read", "al_ph0": "Preparation", "al_ph1": "Phase 1", "al_ph2": "Phase 2", "al_bld": "Buildings", "al_march": "Marches on the field", "al_lost": "Marches lost", "al_kills": "Kills (live)", "al_tp": "Teleports", "al_proj": "Projection", "al_m_end": "Final – enter the clock in the app", "al_m_sync": "running", "al_m_ocr": "reading clock", "al_m_pause": "Paused", "al_pause": "Pause / resume", "al_end": "Final", "al_close": "Close overlay", "al_clock": "Replay clock now (top of the game, e.g. 48:25):", "al_clock_bad": "Please enter mm:ss, e.g. 48:25", "al_sync": "Run from here", "al_fin": "Final {a} · MVP {m}", "al_o_win": "Show overlay", "al_o_auto": "Take the watched match automatically", "al_o_ocr": "Read the replay clock automatically (screen)", "al_ocr_info": "Reading the clock: every ~4 s the app reads the clock at the top of the replay (or “14:49 / 1:00:02” at the bottom) and follows it exactly – also at 2×/4× and pause. Without: enter the time once + pick the speed.", "al_e_fb": "{a} first captures {b}", "al_e_occ": "{a} occupies {b}", "al_e_chg": "{a} takes over {b}", "al_e_ark1": "🏺 {n} {a} has the ark", "al_e_ark2": "🏺 {a} delivers the ark", "al_e_boss": "Boss appears", "al_e_bossk": "{a} defeats the boss (wave {w})", "al_e_tp": "teleports"})
TXT["de"].update({"al_title": "Match-Overlay + Live-Feed (Replay)", "al_info": "Ein Match mit 📺 wählen (oder einfach im Spiel anschauen – die App erkennt es). Match-Overlay: Punkte, +Punkte/Min, Gebäude, Märsche, Kills, Teleports, Hochrechnung. Live-Feed: wie viele Märsche unterwegs sind, kämpfen, stehen oder sammeln, wohin sie laufen, wo gekämpft wird und was zuletzt passiert ist.", "al_m_end": "Endstand", "al_o_win": "Match-Overlay", "af_o_win": "Live-Feed", "af_o_tp": "Teleports im Feed", "al_size": "Größe Match-Overlay", "af_size": "Größe Live-Feed", "af_n": "Meldungen im Feed", "al_ocr_info": "Uhr lesen: Die App sucht die Replay-Uhr selbst im Spielfenster (oben oder unten, auch „14:49 / 1:00:02“) und läuft dann mit – auch bei 2×/4×, Pause und Vorspulen. Ist die Uhr nicht lesbar, nimmt sie den Punktestand. Findet sie nichts: „✂ Uhr-Bereich wählen“ und die Uhr im Spielbild markieren. Es wird nur das RoK-Fenster gelesen, nichts wird hochgeladen.", "al_e_fb": "{a} greift zuerst an: {b}", "al_e_occ": "{a} hat besetzt: {b}", "al_e_chg": "{a} nimmt ein: {b}", "al_e_fight": "Großer Kampf: {b} {n} : {m}", "al_e_flag0": "Arche erscheint gleich", "al_e_flag1": "Arche ist da", "al_e_ph": "Phase {n} beginnt", "af_title": "Live-Feed", "af_go": "unterwegs", "af_fight": "im Kampf", "af_stand": "stehen / halten", "af_back": "auf dem Rückzug", "af_gat": "sammeln", "af_tr": "Truppen auf dem Feld", "af_dest": "Wohin sie laufen", "af_fz": "Kämpfe jetzt", "af_nofight": "gerade kein Kampf", "af_ev": "Zuletzt", "af_side": "Seite {a}", "af_home": "zurück zur Basis", "af_field": "freies Feld", "af_ark": "Arche", "af_hide": "Live-Feed ausblenden", "ck_off": "Uhr wird nicht automatisch gelesen", "ck_lock": "Uhr gefunden: {c} (vor {s} s gelesen)", "ck_score": "Uhr nicht lesbar – läuft nach dem Punktestand mit: {c} (vor {s} s)", "ck_scan_nowin": "RoK-Fenster nicht gefunden (minimiert?) – die App sucht weiter", "ck_scan_covered": "RoK-Fenster ist verdeckt – die App sucht weiter", "ck_noocr": "Windows hat keine Texterkennung installiert (Einstellungen → Zeit und Sprache → Sprache → Optionen → Texterkennung)", "ck_stop": "Keine Uhr gefunden. „🔎 Nochmal suchen“ oder „✂ Uhr-Bereich wählen“ und die Uhr im Spielbild markieren.", "ck_wait": "Uhr gerade nicht lesbar – die App versucht es weiter", "ck_search": "Suche die Uhr im Spielbild … (Versuch {n})", "ck_again": "Nochmal suchen", "ck_pick": "Uhr-Bereich wählen", "ck_unpick": "Bereich vergessen"})
TXT["en"].update({"al_title": "Match overlay + live feed (replay)", "al_info": "Pick a match with 📺 (or just watch it in game – the app detects it). Match overlay: points, +points/min, buildings, marches, kills, teleports, projection. Live feed: how many marches are moving, fighting, holding or gathering, where they are heading, where fights happen and what happened last.", "al_m_end": "Final", "al_o_win": "Match overlay", "af_o_win": "Live feed", "af_o_tp": "Teleports in feed", "al_size": "Match overlay size", "af_size": "Live feed size", "af_n": "Messages in feed", "al_ocr_info": "Reading the clock: the app finds the replay clock in the game window by itself (top or bottom, also “14:49 / 1:00:02”) and then follows it – also at 2×/4×, pause and seeking. If the clock can't be read it uses the score. If nothing is found: “✂ Pick clock area” and mark the clock in the game picture. Only the RoK window is read, nothing is uploaded.", "al_e_fb": "{a} attacks first: {b}", "al_e_occ": "{a} has occupied {b}", "al_e_chg": "{a} is taking {b}", "al_e_fight": "Big fight: {b} {n} : {m}", "al_e_flag0": "Ark appears soon", "al_e_flag1": "Ark has appeared", "al_e_ph": "Phase {n} starts", "af_title": "Live feed", "af_go": "moving", "af_fight": "fighting", "af_stand": "holding", "af_back": "retreating", "af_gat": "gathering", "af_tr": "Troops on the field", "af_dest": "Where they are heading", "af_fz": "Fights now", "af_nofight": "no fight right now", "af_ev": "Latest", "af_side": "{a} side", "af_home": "back to base", "af_field": "open field", "af_ark": "Ark", "af_hide": "Hide live feed", "ck_off": "Clock is not read automatically", "ck_lock": "Clock found: {c} (read {s} s ago)", "ck_score": "Clock not readable – following the score: {c} ({s} s ago)", "ck_scan_nowin": "RoK window not found (minimized?) – still looking", "ck_scan_covered": "RoK window is covered – still looking", "ck_noocr": "Windows has no text recognition installed (Settings → Time & language → Language → Options → OCR)", "ck_stop": "No clock found. “🔎 Search again” or “✂ Pick clock area” and mark the clock in the game picture.", "ck_wait": "Clock not readable right now – still trying", "ck_search": "Looking for the clock in the game picture … (try {n})", "ck_again": "Search again", "ck_pick": "Pick clock area", "ck_unpick": "Forget area"})
TXT["de"].update({"upd_s_find": "Nach Update suchen", "upd_s_new": "Update auf v{v}", "upd_s_check": "Suche Update …", "upd_s_load": "Lade Update … {p} %", "upd_s_start": "Startet neu …", "upd_s_ok": "Du hast die neueste Version", "upd_s_err": "Update hat nicht geklappt", "upd_now": "Jetzt aktualisieren", "upd_web": "Lieber im Browser laden", "upd_nofrozen": "Geht nur in der fertigen .exe"})
TXT["en"].update({"upd_s_find": "Check for update", "upd_s_new": "Update to v{v}", "upd_s_check": "Checking …", "upd_s_load": "Downloading … {p} %", "upd_s_start": "Restarting …", "upd_s_ok": "You have the latest version", "upd_s_err": "Update failed", "upd_now": "Update now", "upd_web": "Download in browser instead", "upd_nofrozen": "Only works in the built .exe"})
#@@V184_TXT_END
# --- v1.7 Texte Ende


def web_vals(st, local, lang):
    """Summen von der Website + 'letzter Kampf' vom PC (der ist lokal immer am aktuellsten)."""
    tot = {k: float(st.get(k) or 0) for k in ("kp", "ekp", "dead", "sev", "wnd", "edead", "esev", "pw", "epw", "pvp", "pve", "kp_all")}
    v = fmt_totals(tot, st.get("first"), st.get("last"), None, "", lang)
    for k in ("m_kp_last", "m_last_enemy", "m_enemy_marches", "m_last_marches", "_marches", "_enemy",
              "m_barb", "m_barb_hits", "m_barb_lvl", "m_forts", "m_acclaim", "m_acc_all", "m_ap_used", "m_ap_waste", "m_chain_avg", "m_gems", "m_gems_all", "m_rss",
              "m_boss", "m_boss_all", "m_gems_boss", "m_gems_sum", "m_speed", "m_frenzy", "m_forts_all", "m_kahar", "m_barb_all"):
        v[k] = local.get(k, "–")
    v["_n"] = local.get("_n", 0)
    v["_src"] = "web"
    return v


# ---------------------------------------------------------------- Design-Bausteine (rund, scharf auf hochaufloesenden Bildschirmen)
SCALE = 1.0          # wird beim Start aus der Bildschirm-DPI gesetzt


def px(n):
    return int(round(n * SCALE))


def pick_font(root, *names):
    try:
        fams = {f.lower() for f in tkfont.families(root)}
    except Exception:
        fams = set()
    for n in names:
        if n.lower() in fams:
            return n
    return names[-1]


def rrect(cv, x1, y1, x2, y2, r, **kw):
    """Abgerundetes Rechteck auf einem Canvas."""
    r = max(1, min(r, (x2 - x1) / 2, (y2 - y1) / 2))
    pts = [x1 + r, y1, x2 - r, y1, x2, y1, x2, y1 + r, x2, y2 - r, x2, y2, x2 - r, y2, x1 + r, y2, x1, y2, x1, y2 - r, x1, y1 + r, x1, y1]
    return cv.create_polygon(pts, smooth=True, **kw)


def bg_of(w):
    try:
        return w.cget("bg")
    except tk.TclError:
        return C["bg"]


class Btn(tk.Canvas):
    """Runder Button mit Hover (gold / ghost / danger)."""
    STY = {"gold": (C["gold"], "#0b0e16", "#fde68a", C["gold"]), "ghost": (C["card2"], C["text"], C["line2"], C["line2"]),
           "danger": (C["card2"], C["bad"], "#3b1d24", "#5b2530")}

    def __init__(self, parent, text, cmd, kind="gold", small=False, width=None, **kw):
        self.fill, self.fg, self.hov, self.out = self.STY[kind]
        self.font = fnt(FONT, 9 if small else 10, "bold")
        tw = self.font.measure(text)
        h = px(28 if small else 36)
        w = width or (tw + px(24 if small else 34))
        super().__init__(parent, width=w, height=h, bg=bg_of(parent), highlightthickness=0, bd=0, cursor="hand2", **kw)
        self.text, self._cmd, self._on, self._hover = text, cmd, True, False
        self.bind("<Configure>", lambda e=None: self.draw())
        self.bind("<Enter>", lambda e=None: self._h(True))
        self.bind("<Leave>", lambda e=None: self._h(False))
        self.bind("<ButtonRelease-1>", lambda e=None: self._on and self._cmd and self._cmd())
        self.draw()

    def _h(self, on):
        self._hover = on; self.draw()

    def draw(self):
        self.delete("all")
        w, h = int(self.winfo_width()) if self.winfo_width() > 1 else int(self["width"]), int(self["height"])
        fill = (self.hov if self._hover else self.fill) if self._on else C["line"]
        rrect(self, 1, 1, w - 1, h - 1, h / 2.4, fill=fill, outline=self.out if self._on else C["line"])
        self.create_text(w / 2, h / 2, text=self.text, fill=self.fg if self._on else C["dim"], font=self.font)

    def enable(self, on=True):
        self._on = on; self.configure(cursor="hand2" if on else "arrow"); self.draw()


_FONTS, _MEAS = {}, {}


def fnt(family=None, size=10, weight="normal", font=None):
    """Schrift nur EINMAL anlegen und wiederverwenden (jedes tkfont.Font kostet Zeit und Speicher)."""
    key = font if font is not None else (family, size, weight)
    f = _FONTS.get(key)
    if f is None:
        f = _FONTS[key] = tkfont.Font(font=font) if font is not None else tkfont.Font(family=family, size=size, weight=weight)
    return f


def measure(f, text):
    k = (str(f), text)
    v = _MEAS.get(k)
    if v is None:
        if len(_MEAS) > 5000:
            _MEAS.clear()
        v = _MEAS[k] = f.measure(text)
    return v


class Chip(tk.Canvas):
    """Runde Auswahl-Pille (an/aus)."""

    def __init__(self, parent, text, active, cmd):
        self.font = fnt(FONT, 9, "bold")
        super().__init__(parent, width=measure(self.font, text) + px(26), height=px(28), bg=bg_of(parent), highlightthickness=0, bd=0, cursor="hand2")
        self.text, self.cmd, self._hover = text, cmd, False
        self.bind("<ButtonRelease-1>", lambda e=None: self.cmd())
        self.bind("<Enter>", lambda e=None: (setattr(self, "_hover", True), self.draw()))
        self.bind("<Leave>", lambda e=None: (setattr(self, "_hover", False), self.draw()))
        self.bind("<Configure>", lambda e=None: self.draw())
        self.set(active)

    def set(self, active):
        self.active = active; self.draw()

    def draw(self):
        w, h = max(int(self["width"]), self.winfo_width()), int(self["height"])
        a = self.active
        st = (w, h, a, self._hover)
        if st == getattr(self, "_st", None):
            return
        self._st = st
        self.delete("all")
        rrect(self, 1, 1, w - 1, h - 1, h / 2, fill=C["gold_dim"] if a else (C["card2"] if self._hover else C["input"]),
              outline=C["gold2"] if a else C["line2"])
        self.create_text(w / 2, h / 2, text=self.text, fill=C["gold"] if a else C["muted"], font=self.font)


class DropDown(Chip):
    """Aufklappfeld (Pille mit ▾). Die Liste ist scrollbar – auch mit vielen Accounts (Piloten)."""

    def __init__(self, parent, text, items, cur, on_pick, rows=8):
        self.items, self.cur, self.on_pick, self.rows = items, cur, on_pick, rows
        super().__init__(parent, text + "  ▾", True, self.open)

    def open(self):
        top = tk.Toplevel(self); top.overrideredirect(True); top.attributes("-topmost", True)
        top.configure(bg=C["line2"])
        fr = tk.Frame(top, bg=C["card"]); fr.pack(fill="both", expand=True, padx=1, pady=1)
        n = len(self.items)
        lb = tk.Listbox(fr, height=min(self.rows, max(1, n)), bg=C["card"], fg=C["text"], selectbackground=C["gold_dim"], selectforeground=C["gold"],
                        activestyle="none", highlightthickness=0, bd=0, font=(FONT, 10), width=max(18, max((len(t) for _v, t in self.items), default=10) + 2))
        sb = tk.Scrollbar(fr, orient="vertical", command=lb.yview)
        lb.configure(yscrollcommand=sb.set)
        lb.pack(side="left", fill="both", expand=True, padx=(px(4), 0), pady=px(4))
        if n > self.rows:
            sb.pack(side="right", fill="y")
        for i, (v, t) in enumerate(self.items):
            lb.insert("end", "  " + t)
            if v is None:
                lb.itemconfigure(i, foreground=C["gold"], selectbackground=C["card"], selectforeground=C["gold"])
            if str(v) == str(self.cur):
                lb.selection_set(i); lb.see(i)
        x, y = self.winfo_rootx(), self.winfo_rooty() + self.winfo_height() + px(2)
        top.geometry("+%d+%d" % (x, y))

        def pick(_e=None):
            sel = lb.curselection()
            if sel and self.items[sel[0]][0] is None:            # Gruppen-Ueberschrift
                lb.selection_clear(0, "end"); return
            top.destroy()
            if sel:
                self.on_pick(self.items[sel[0]][0])
        lb.bind("<ButtonRelease-1>", pick); lb.bind("<Return>", pick)
        lb.bind("<MouseWheel>", lambda e=None: (lb.yview_scroll(-1 if e.delta > 0 else 1, "units"), "break")[1])
        top.bind("<Escape>", lambda e=None: top.destroy())
        top.bind("<FocusOut>", lambda e=None: top.after(150, lambda: top.winfo_exists() and top.destroy()))
        top.focus_force(); lb.focus_set()


POP_COLORS = [("", None), ("rot", "#f87171"), ("orange", "#fb923c"), ("gold", "#f5c542"), ("gelb", "#fde047"), ("lime", "#a3e635"), ("gruen", "#4ade80"),
              ("tuerkis", "#2dd4bf"), ("cyan", "#22d3ee"), ("blau", "#38bdf8"), ("indigo", "#818cf8"), ("lila", "#c084fc"), ("pink", "#f472b6"),
              ("grau", "#94a3b8"), ("weiss", "#e5e7eb")]


MCOL_DEFAULT = {"m_acclaim": "#c084fc", "m_acc_all": "#c084fc"}      # Acclaim = lila (wie Acclaim-Ziel)


def mcol(cfg, k, dflt=None):
    """Eigene Farbe eines Wertes (Overlay-Werte → Farbe). "" = Standard."""
    mc = cfg["overlay"].get("metric_cols")
    if mc is None:
        mc = MCOL_DEFAULT
    return mc.get(k) or dflt


class ColorDots(tk.Canvas):
    """Kleine Farbpunkte zum Anklicken (erster = Standard)."""
    def __init__(self, parent, cur, on_pick):
        n = len(POP_COLORS)
        super().__init__(parent, width=px(20) * n + px(4), height=px(22), bg=parent["bg"], highlightthickness=0, bd=0, cursor="hand2")
        self.cur, self.on_pick = cur or "", on_pick
        self.bind("<Button-1>", self._click)
        self.draw()

    def draw(self):
        self.delete("all")
        for i, (name, col) in enumerate(POP_COLORS):
            x, y, r = px(11) + i * px(20), px(11), px(7)
            if col:
                self.create_oval(x - r, y - r, x + r, y + r, fill=col, outline="")
            else:                                          # Standard
                self.create_oval(x - r, y - r, x + r, y + r, fill="", outline=C["dim"], width=1)
                self.create_text(x, y, text="A", fill=C["dim"], font=(FONT, 7, "bold"))
            if (col or "") == self.cur:
                self.create_oval(x - r - px(3), y - r - px(3), x + r + px(3), y + r + px(3), outline=C["text"], width=2)

    def _click(self, e):
        i = int((e.x - px(1)) // px(20))
        if 0 <= i < len(POP_COLORS):
            self.cur = POP_COLORS[i][1] or ""
            self.draw(); self.on_pick(self.cur)


class Slider(tk.Canvas):
    """Schieberegler (gold) – zum Ziehen oder Klicken. on_move: live, on_done: beim Loslassen."""
    def __init__(self, parent, value, lo, hi, on_move=None, on_done=None, width=220, fmt=lambda v: "%d %%" % round(v * 100)):
        bg = parent["bg"]
        super().__init__(parent, width=px(width), height=px(26), bg=bg, highlightthickness=0, bd=0, cursor="hand2")
        self.v, self.lo, self.hi, self.on_move, self.on_done, self.fmt = float(value), lo, hi, on_move, on_done, fmt
        self.W = px(width) - px(56)
        self.bind("<ButtonPress-1>", self._set); self.bind("<B1-Motion>", self._set)
        self.bind("<ButtonRelease-1>", lambda e=None: self.on_done and self.on_done(self.v))
        self.draw()

    def _set(self, e):
        f = max(0.0, min(1.0, (e.x - px(8)) / max(1, self.W)))
        v = round(self.lo + f * (self.hi - self.lo), 2)
        if v != self.v:
            self.v = v; self.draw()
            if self.on_move:
                self.on_move(v)

    def draw(self):
        self.delete("all")
        y, x0 = px(13), px(8)
        f = (self.v - self.lo) / ((self.hi - self.lo) or 1)
        rrect(self, x0, y - px(3), x0 + self.W, y + px(3), px(3), fill="#1a2234", outline="")
        rrect(self, x0, y - px(3), x0 + self.W * f, y + px(3), px(3), fill=C["gold"], outline="")
        kx = x0 + self.W * f
        self.create_oval(kx - px(8), y - px(8), kx + px(8), y + px(8), fill=C["gold"], outline="#7a5a10", width=2)
        self.create_text(x0 + self.W + px(10), y, text=self.fmt(self.v), anchor="w", fill=C["text"], font=(FONT, 9, "bold"))


class Toggle(tk.Frame):
    """Schalter (Pill) mit Text."""

    def __init__(self, parent, text, var, cmd=None, bg=None):
        bg = bg or bg_of(parent)
        super().__init__(parent, bg=bg, cursor="hand2")
        self.var, self.cmd = var, cmd
        self.W, self.H = px(40), px(22)
        self.cv = tk.Canvas(self, width=self.W, height=self.H, bg=bg, highlightthickness=0)
        self.cv.pack(side="left")
        self.lb = tk.Label(self, text=text, bg=bg, fg=C["text"], font=(FONT, 10))
        self.lb.pack(side="left", padx=px(8))
        for w in (self, self.cv, self.lb):
            w.bind("<ButtonRelease-1>", self._click)
        self.draw()

    def _click(self, _e=None):
        self.var.set(not self.var.get()); self.draw()
        if self.cmd:
            self.cmd()

    def draw(self):
        on, W, H, cv = bool(self.var.get()), self.W, self.H, self.cv
        cv.delete("all")
        rrect(cv, 1, 1, W - 1, H - 1, H / 2, fill=C["gold"] if on else C["line2"], outline="")
        r = H / 2 - px(3)
        x = W - H / 2 if on else H / 2
        cv.create_oval(x - r, H / 2 - r, x + r, H / 2 + r, fill="#0b0e16" if on else C["muted"], outline="")


class EntryBox(tk.Canvas):
    """Rundes Eingabefeld; .bind() geht an das Feld selbst."""

    def __init__(self, parent, var, width=30, big=False, center=False):
        self.f = fnt(MONO if big else FONT, 20 if big else 10, "bold" if big else "normal")
        h = px(54 if big else 34)
        w = self.f.measure("0") * width + px(24)
        super().__init__(parent, width=w, height=h, bg=bg_of(parent), highlightthickness=0, bd=0)
        self.e = tk.Entry(self, textvariable=var, bg=C["input"], fg=C["gold"] if big else C["text"], insertbackground=C["gold"],
                          relief="flat", bd=0, font=self.f, justify="center" if center else "left", highlightthickness=0)
        self.win = self.create_window(px(12), h / 2, window=self.e, anchor="w")
        self.focus = False
        self.e.bind("<FocusIn>", lambda e=None: (setattr(self, "focus", True), self.draw()))
        self.e.bind("<FocusOut>", lambda e=None: (setattr(self, "focus", False), self.draw()), add="+")
        super().bind("<Configure>", lambda e=None: self.draw())
        # v1.8.5: alles, was mit Enter gespeichert wird, speichert auch beim Wegklicken / Seitenwechsel
        self.var, self.auto, self._ret, self._fo = var, True, [], False
        self._last = self._get()
        self.e.bind("<FocusOut>", lambda e=None: self.commit(), add="+")
        EntryBox.LIVE.add(self)
        self.e.bind("<Destroy>", lambda e=None: EntryBox.LIVE.discard(self), add="+")
        self.draw()

    LIVE = set()

    def _get(self):
        try:
            return self.var.get()
        except Exception:
            return None

    def bind(self, seq=None, fn=None, add=None):
        if seq == "<Return>" and fn:
            self._ret.append(fn)
            r = self.e.bind(seq, fn, add="+")
            self.e.bind(seq, lambda e=None: setattr(self, "_last", self._get()), add="+")
            return r
        if seq == "<FocusOut>":
            self._fo = True                                  # Feld speichert schon selbst beim Wegklicken
            r = self.e.bind(seq, fn, add="+")
            self.e.bind(seq, lambda e=None: setattr(self, "_last", self._get()), add="+")
            return r
        return self.e.bind(seq, fn, add="+")

    def commit(self, force=False):
        """Wert geaendert, aber nicht mit Enter bestaetigt -> jetzt speichern (wie Enter)."""
        if not self.auto or not self._ret or (self._fo and not force):
            return
        v = self._get()
        if v is None or v == self._last:
            return
        self._last = v
        for fn in list(self._ret):
            try:
                fn(None)
            except Exception as ex:
                log("entry commit: %s" % ex)

    @staticmethod
    def commit_all():
        for b in list(EntryBox.LIVE):
            try:
                if b.winfo_exists():
                    b.commit(True)
            except Exception:
                pass

    def draw(self):
        self.delete("bgr")
        w, h = max(self.winfo_width(), int(self["width"])), int(self["height"])
        rrect(self, 1, 1, w - 1, h - 1, px(10), fill=C["input"], outline=C["gold2"] if self.focus else C["line2"], tags="bgr")
        self.tag_lower("bgr")
        self.itemconfigure(self.win, width=w - px(24))


def autowrap(root):
    """v1.8.8: Labels mit fester Umbruchbreite passen sich der Breite ihres Rahmens an (sonst wird Text links/rechts abgeschnitten)."""
    todo = [root]
    while todo:
        w = todo.pop()
        try:
            kids = w.winfo_children()
        except tk.TclError:
            continue
        todo.extend(kids)
        if isinstance(w, tk.Label):
            try:
                wl = int(float(str(w.cget("wraplength")) or 0))
            except (ValueError, tk.TclError):
                continue
            if wl <= 0:
                continue
            p = w.master
            w._wl0 = wl

            def fit(e=None, w=w, p=p):
                try:
                    pw = p.winfo_width()
                    if pw > 40:
                        nw = max(80, min(w._wl0, pw - px(12)))
                        if int(float(str(w.cget("wraplength")))) != nw:
                            w.configure(wraplength=nw)
                except tk.TclError:
                    pass
            p.bind("<Configure>", fit, add="+")


def entry(parent, var, width=30, big=False, center=False):
    return EntryBox(parent, var, width, big, center)


class Card(tk.Canvas):
    """Runde Karte; Inhalt kommt in .body. Hoehe passt sich dem Inhalt an."""

    def __init__(self, parent, title=None, pad=16, fill=None, border=None, radius=16):
        self.fill, self.border, self.rad, self.pad = fill or C["card"], border or C["line"], px(radius), px(pad)
        super().__init__(parent, bg=bg_of(parent), highlightthickness=0, bd=0, height=px(40), width=px(200))
        self.inner = tk.Frame(self, bg=self.fill)
        self.title_lbl, self._title = None, title
        if title:
            self.title_lbl = tk.Label(self.inner, text=title.upper(), bg=self.fill, fg=C["gold"], font=(FONT, 8, "bold"))
            self.title_lbl.pack(anchor="w", pady=(0, px(6)))
        self.body = tk.Frame(self.inner, bg=self.fill)
        self.body.pack(fill="both", expand=True)
        self.win = self.create_window(self.pad, self.pad, window=self.inner, anchor="nw")
        self._job = None
        self.bind("<Configure>", lambda e=None: self._later())             # beim Fenster-Ziehen nur 1x pro Moment neu zeichnen (kein Ruckeln)
        self.inner.bind("<Configure>", lambda e=None: self.fit())

    def foldable(self, folds, key, save):
        """v1.8.4: Karte auf-/zuklappbar (Klick auf den Titel), Zustand in folds[key]."""
        if not self.title_lbl:
            return
        lbl = self.title_lbl

        def show():
            op = not folds.get(key, False)
            lbl.configure(text=("▾  " if op else "▸  ") + self._title.upper(), cursor="hand2")
            if op:
                self.body.pack(fill="both", expand=True)
            else:
                self.body.pack_forget()

        def tog(_e=None):
            folds[key] = not folds.get(key, False); save(); show()
        lbl.bind("<Button-1>", tog)
        show()

    def _later(self):
        if self._job:
            try:
                self.after_cancel(self._job)
            except tk.TclError:
                pass
        self._job = self.after(40, self._do)

    def _do(self):
        self._job = None
        self.redraw()

    def fit(self):
        h = self.inner.winfo_reqheight() + 2 * self.pad
        if abs(int(self["height"]) - h) > 1:
            self.configure(height=h)

    def set_border(self, col):
        self.border = col; self.redraw()

    def redraw(self):
        w, h = self.winfo_width(), self.winfo_height()
        if w < 4 or (w, h, self.border) == getattr(self, "_last", None):
            return
        self._last = (w, h, self.border)
        self.delete("bgr")
        rrect(self, 1, 1, w - 1, h - 1, self.rad, fill=self.fill, outline=self.border, tags="bgr")
        self.tag_lower("bgr")
        self.itemconfigure(self.win, width=max(10, w - 2 * self.pad))


def slow_log(what, t0, lim=0.1):
    """Bremsen-Log (v1.8.4): alles, was laenger als lim Sekunden dauert, kommt mit Dauer in app_log.txt."""
    dt = time.time() - t0
    if dt > lim:
        log("⏱ langsam: %s – %d ms" % (what, dt * 1000))


def card(parent, title=None):
    c = Card(parent, title)
    return c, c.body


def responsive(frame, items, cols_wide, bp, gap=8):
    """Karten nebeneinander, bei schmalem Fenster untereinander (bzw. weniger Spalten)."""
    state = {"c": None}

    def lay(_e=None):
        w = frame.winfo_width()
        if w < 20:
            return
        c = cols_wide if w >= px(bp) else max(1, cols_wide // 2 if cols_wide >= 4 else 1)
        if c == state["c"]:
            return
        state["c"] = c
        for i in range(max(cols_wide, 1)):
            frame.columnconfigure(i, weight=1 if i < c else 0, uniform="rsp" if i < c else "")
        for i, w_ in enumerate(items):
            r, k = divmod(i, c)
            w_.grid(row=r, column=k, sticky="nsew", padx=(0 if k == 0 else px(gap), 0), pady=(0 if r == 0 else px(gap), 0))
    frame.bind("<Configure>", lay, add="+")
    for i, w_ in enumerate(items):
        w_.grid(row=0, column=i, sticky="nsew", padx=(0 if i == 0 else px(gap), 0))
        frame.columnconfigure(i, weight=1, uniform="rsp")


class Scroll(tk.Frame):
    """Scrollbarer Bereich (Mausrad)."""

    def __init__(self, parent, bg):
        super().__init__(parent, bg=bg)
        self.cv = tk.Canvas(self, bg=bg, highlightthickness=0)
        self.inner = tk.Frame(self.cv, bg=bg)
        self.win = self.cv.create_window(0, 0, window=self.inner, anchor="nw")
        self.bar = tk.Canvas(self, width=px(6), bg=bg, highlightthickness=0)
        self.bar.pack(side="right", fill="y", padx=(px(4), 0))
        self.cv.pack(fill="both", expand=True)
        self.cv.configure(yscrollcommand=self._bar)
        self.inner.bind("<Configure>", lambda e=None: self.cv.configure(scrollregion=self.cv.bbox("all")))
        self._wj = None

        def wfit(e):
            if self._wj:
                self.cv.after_cancel(self._wj); self._wj = None
            if not getattr(self, "_fitted", False) and e.width > 1:     # erstes Mal sofort -> Seite ist beim Zeigen schon fertig umgebrochen
                self._fitted = True
                self.cv.itemconfigure(self.win, width=e.width)
                return
            self._wj = self.cv.after(30, lambda w=e.width: (setattr(self, "_wj", None), self.cv.itemconfigure(self.win, width=w)))
        self.cv.bind("<Configure>", wfit)
        Scroll._live.append(self)
        if not Scroll._bound:
            self.cv.bind_all("<MouseWheel>", Scroll._wheel_all, add="+")
            Scroll._bound = True

    _live, _bound = [], False

    @staticmethod
    def _wheel_all(e):
        alive = []
        for sc in Scroll._live:
            try:
                if sc.winfo_exists():
                    alive.append(sc)
            except tk.TclError:
                pass
        Scroll._live = alive
        for sc in alive[::-1]:
            sc._wheel(e)

    def _bar(self, a, b):
        """Schmaler goldener Scrollbalken (nur sichtbar, wenn es etwas zu scrollen gibt)."""
        a, b = float(a), float(b)
        if (a, b) == getattr(self, "_ab", None):
            return
        self._ab = (a, b)
        self.bar.delete("all")
        h = self.bar.winfo_height()
        if b - a < 0.999 and h > 10:
            rrect(self.bar, 0, a * h, px(6), b * h, px(3), fill=C["line2"], outline="")

    def _wheel(self, e):
        try:
            w = self.winfo_containing(e.x_root, e.y_root)
            if w is not None and str(w).startswith(str(self.cv)) and self.inner.winfo_height() > self.cv.winfo_height():
                self.cv.yview_scroll(int(-e.delta / 120), "units")
        except Exception:
            pass


def load_private_fonts():
    """Mitgelieferte Schriften (Cinzel = Website-Titel) nur fuer diese App laden – nichts wird installiert."""
    if not IS_WIN:
        return
    try:
        import ctypes
        for d in (RES, HERE, os.path.join(HERE, "fonts")):
            for f in glob.glob(os.path.join(d, "*.ttf")):
                ctypes.windll.gdi32.AddFontResourceExW(f, 0x10, 0)
    except Exception:
        pass


def enable_dpi():
    """Scharfe Schrift auf Bildschirmen mit Skalierung (125 %, 150 % …)."""
    if not IS_WIN:
        return
    try:
        import ctypes
        try:
            ctypes.windll.shcore.SetProcessDpiAwareness(1)
        except Exception:
            ctypes.windll.user32.SetProcessDPIAware()
    except Exception:
        pass


def draw_logo(cv, size):
    """W-Emblem wie das App-Icon."""
    s = size
    rrect(cv, 2, 2, s - 2, s - 2, s * 0.22, fill="#0b0e16", outline=C["gold2"], width=max(2, px(2)))
    cv.create_text(s / 2, s / 2 + 1, text="W", fill=C["gold"], font=(TITLE, int(s / SCALE * 0.42), "bold"))


class Flow(tk.Frame):
    """Reihe von Knoepfen/Pillen, die bei schmalem Fenster sauber in die naechste Zeile umbricht (nichts abgeschnitten)."""

    def __init__(self, parent, bg=None, gap=4, vgap=4):
        super().__init__(parent, bg=bg or bg_of(parent), height=1)
        self.items, self.gap, self.vgap, self._lay = [], px(gap), px(vgap), None
        self.bind("<Configure>", lambda e=None: self.reflow())

    def add(self, w, gap_before=0):
        self.items.append((w, gap_before))
        self.after_idle(self.reflow)
        return w

    def reflow(self):
        try:
            W = self.winfo_width()
        except tk.TclError:
            return
        if W <= 1:
            W = max(px(300), self.master.winfo_width() - px(40)) if self.master.winfo_width() > 1 else px(900)
        x = y = rh = 0
        pos = []
        for w, gb in self.items:
            rw, hh = w.winfo_reqwidth(), w.winfo_reqheight()
            if x and x + gb + rw > W:
                x, y, rh = 0, y + rh + self.vgap, 0
            elif x:
                x += gb
            pos.append((w, x, y))
            x += rw + self.gap
            rh = max(rh, hh)
        lay = (W, tuple((p[1], p[2]) for p in pos))
        if lay == self._lay:
            return
        self._lay = lay
        for w, xx, yy in pos:
            w.place(in_=self, x=xx, y=yy)
        self.configure(height=max(1, y + rh))


def tabs_flow(parent, items, cur, cb, bg=None):
    """Reiter als umbrechende Pillen (statt einer langen Leiste, die bei schmalem Fenster abgeschnitten wird)."""
    f = Flow(parent, bg)
    for k, lab in items:
        f.add(Chip(f, lab, k == cur, lambda k=k: cb(k)))
    return f


class Seg(tk.Canvas):
    """Moderne Umschalter-Gruppe (eine Pille, aktiver Teil hervorgehoben) – statt vieler einzelner Knoepfe."""

    def __init__(self, parent, options, value, cb, small=False):
        self.opts, self.value, self.cb = options, value, cb
        self.font = fnt(FONT, 9 if small else 10, "bold")
        self.pad = px(14 if small else 18)
        self.ws = [self.font.measure(lab) + 2 * self.pad for _k, lab in options]
        h = px(30 if small else 34)
        super().__init__(parent, width=sum(self.ws) + px(8), height=h, bg=bg_of(parent), highlightthickness=0, bd=0, cursor="hand2")
        self.hover = None
        self.bind("<Motion>", lambda e=None: self._hov(self._at(e.x)))
        self.bind("<Leave>", lambda e=None: self._hov(None))
        self.bind("<ButtonRelease-1>", self._click)
        self.draw()

    def _at(self, x):
        xx = px(4)
        for i, w in enumerate(self.ws):
            if xx <= x < xx + w:
                return i
            xx += w
        return None

    def _hov(self, i):
        if i != self.hover:
            self.hover = i; self.draw()

    def _click(self, e):
        i = self._at(e.x)
        if i is not None:
            self.value = self.opts[i][0]; self.draw(); self.cb(self.value)

    def set(self, v):
        self.value = v; self.draw()

    def draw(self):
        self.delete("all")
        W, H = int(self["width"]), int(self["height"])
        rrect(self, 1, 1, W - 1, H - 1, H / 2, fill="#0b0f19", outline=C["line2"])
        x = px(4)
        for i, ((k, lab), w) in enumerate(zip(self.opts, self.ws)):
            act = k == self.value
            if act:
                rrect(self, x, px(4), x + w, H - px(4), (H - px(8)) / 2, fill=C["gold"], outline="")
            elif i == self.hover:
                rrect(self, x, px(4), x + w, H - px(4), (H - px(8)) / 2, fill=C["card2"], outline="")
            self.create_text(x + w / 2, H / 2, text=lab, fill="#0b0e16" if act else (C["text"] if i == self.hover else C["muted"]), font=self.font)
            x += w


def kpi(parent, label, value, meta="", meta_col=None, value_col=None):
    """Kennzahl-Karte: kleine Ueberschrift, rechts ein Hinweis, darunter die grosse Zahl."""
    c = Card(parent, pad=14, radius=16)
    top = tk.Frame(c.body, bg=C["card"]); top.pack(fill="x")
    tk.Label(top, text=label, bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(side="left")
    m = tk.Label(top, text=meta, bg=C["card"], fg=meta_col or C["dim"], font=(FONT, 8)); m.pack(side="right")
    v = tk.Label(c.body, text=value, bg=C["card"], fg=value_col or C["text"], font=(FONT, 20, "bold")); v.pack(anchor="w", pady=(px(4), 0))
    c.val, c.meta = v, m
    return c


class MarchTable(tk.Canvas):
    """Maersche als Tabelle (eine Zeichenflaeche = fluessig), Spalten sortierbar per Klick."""
    COLS = [("pair", 0), ("n", 60), ("kp", 110), ("kills", 92), ("acc", 92), ("dead", 86), ("trade", 70)]

    COLS_PVP = [("pair", 0), ("n", 60), ("kp", 120), ("acc", 100), ("trade", 80)]
    COLS_PVE = [("pair", 0), ("n", 70), ("barbs", 110), ("chain", 90), ("lvl", 70)]

    COLS_PVE = [("pair", 0), ("n", 70), ("barbs", 110), ("forts", 80), ("chain", 90)]

    def __init__(self, parent, app, pve=False, only=None):
        super().__init__(parent, bg=C["bg"], highlightthickness=0, bd=0, height=px(120))
        self.app, self.rows, self.pve = app, [], pve
        self.COLS = self.COLS_PVE if pve else self.COLS_PVP
        if only:                                             # Kennzahl angeklickt: nur Marsch + dieser Wert
            self.COLS = [("pair", 0), (only, 130)]
        self.sort = only or ("barbs" if pve else "kp")
        self.bind("<Configure>", lambda e=None: self.draw())  # waechst mit, die Seite scrollt (kein eigenes Feld)

    def set(self, rows):
        self.rows = rows; self.draw()

    def draw(self):
        self.delete("all"); self._imgs = []
        W = self.winfo_width()
        if W < 100:
            return
        T, lang, app = self.app.t, self.app.cfg["lang"], self.app
        rh, hh = px(54), px(38)
        fixed = sum(px(w) for _k, w in self.COLS[1:])
        avail = W - px(34)
        sc = min(1.0, (avail - px(190)) / fixed) if fixed else 1.0     # schmales Fenster: Spalten etwas enger
        self._cw = {k: int(px(w) * sc) for k, w in self.COLS[1:]}
        pw = max(px(190), avail - sum(self._cw.values()))
        xs, x = [], px(16)
        for k, w in self.COLS:
            xs.append(x); x += pw if k == "pair" else self._cw[k]
        H = hh + max(1, len(self.rows)) * rh + px(8)
        rrect(self, 1, 1, W - px(8), H, px(16), fill=C["card"], outline=C["line"])
        self.create_rectangle(2, hh, W - px(9), hh + 1, fill=C["line"], outline="")
        heads = {"pair": T("mt_pair"), "n": T("mt_n") if not self.pve else T("mt_atk"), "kp": T("mt_kp"), "kills": T("mt_kills"), "acc": T("mt_acc"), "dead": T("mt_dead"),
                 "trade": T("mt_trade"), "barbs": T("mt_barbs"), "chain": T("mt_chain"), "lvl": T("mt_lvl"), "forts": T("ovw_forts")}
        try:
            if int(self["height"]) != int(H + px(12)):
                self.configure(height=int(H + px(12)))
        except tk.TclError:
            pass
        for (k, w), x0 in zip(self.COLS, xs):
            act = k == self.sort
            anchor, tx = ("w", x0) if k == "pair" else ("e", x0 + self._cw[k] - px(10))
            tid = self.create_text(tx, hh / 2, text=heads[k].upper() + (" ▾" if act else ""), anchor=anchor,
                                   fill=C["gold"] if act else C["dim"], font=(FONT, 8, "bold"), tags=("h_" + k,))
            if k != "pair":
                self.tag_bind("h_" + k, "<ButtonRelease-1>", lambda e, k=k: self.resort(k))
                self.tag_bind("h_" + k, "<Enter>", lambda e: self.configure(cursor="hand2"))
                self.tag_bind("h_" + k, "<Leave>", lambda e: self.configure(cursor=""))
        if not self.rows:
            self.create_text(W / 2, hh + rh / 2, text=T("march_empty"), fill=C["dim"], font=(FONT, 10))
            self.configure(scrollregion=(0, 0, W, H)); return
        bar_k = self.COLS[1][0] if len(self.COLS) == 2 else ("barbs" if self.pve else "kp")
        mx = max((r.get(bar_k, 0) or 0 for r in self.rows if bar_k != "trade"), default=1) or 1
        for i, r in enumerate(self.rows):
            y = hh + i * rh
            if i:
                self.create_line(px(14), y, W - px(22), y, fill="#18202f")
            cy = y + rh / 2
            hero_badge(self, app, xs[0], cy - px(16), r["k"][0], True)
            if r["k"][1]:
                hero_badge(self, app, xs[0] + px(20), cy - px(12), r["k"][1], True)
            self.create_text(xs[0] + px(62), cy - px(8), text=app.hero_name(r["k"][0]) + " /", anchor="w", fill=C["text"], font=(FONT, 10, "bold"))
            self.create_text(xs[0] + px(62), cy + px(9), text=app.hero_name(r["k"][1]) if r["k"][1] else "", anchor="w", fill=C["text"], font=(FONT, 10, "bold"))
            tr = trade_of(r)
            vals = {"n": (str(r["n"]), C["text"]), "kp": (fmt_num(r.get("kp", 0), lang), C["gold"]), "kills": (fmt_num(r.get("kills", 0), lang), C["text"]),
                    "acc": (fmt_num(r.get("acc", 0), lang), "#c084fc"), "dead": (fmt_num(r.get("dead", 0), lang), C["text"]),
                    "barbs": (fmt_num(r.get("barbs", 0), lang), C["gold"]), "chain": (("%.1f" % r.get("chain", 0)).replace(".", "," if lang == "de" else "."), C["text"]),
                    "lvl": (str(r.get("lvl") or "–"), C["text"]), "forts": (fmt_num(r.get("forts", 0), lang), "#fb923c"),
                    "trade": ("∞" if tr == float("inf") else ("%.2f" % tr).replace(".", "," if lang == "de" else ".") if tr is not None else "–",
                              C["good"] if (tr is not None and tr >= 1) else C["bad"] if tr is not None else C["dim"])}
            for (k, w), x0 in zip(self.COLS[1:], xs[1:]):
                v, col = vals[k]
                cw = self._cw[k]
                self.create_text(x0 + cw - px(10), cy - (px(6) if k == bar_k else 0), text=v, anchor="e", fill=col, font=(FONT, 10, "bold"))
                if k == bar_k and k != "trade":                  # kleiner Balken (Anteil am besten Marsch)
                    bw = cw - px(20)
                    rrect(self, x0 + px(10), cy + px(10), x0 + px(10) + bw, cy + px(14), px(2), fill="#1a2234", outline="")
                    rrect(self, x0 + px(10), cy + px(10), x0 + px(10) + max(px(3), bw * r.get(bar_k, 0) / mx), cy + px(14), px(2), fill=C["gold2"], outline="")
        self.configure(scrollregion=(0, 0, W, H + px(10)))

    def resort(self, k):
        self.sort = k
        key = {"trade": lambda r: (lambda t: -1 if t is None else (1e9 if t == float("inf") else t))(trade_of(r))}.get(k, lambda r: r.get(k, 0))
        self.rows.sort(key=key, reverse=True)
        self.draw()



class MarkerList(tk.Canvas):
    """Alle Marker auf EINER Zeichenflaeche – auch bei vielen Eintraegen fluessig."""
    ROW = 78

    def __init__(self, parent, app):
        super().__init__(parent, bg=C["bg"], highlightthickness=0, bd=0)
        self.app, self.items = app, []
        self.bind("<Configure>", lambda e=None: self.draw())
        self.bind("<MouseWheel>", lambda e=None: self.yview_scroll(int(-e.delta / 120) * 2, "units"))
        self.bind("<Button-4>", lambda e=None: self.yview_scroll(-2, "units"))
        self.bind("<Button-5>", lambda e=None: self.yview_scroll(2, "units"))
        self.configure(yscrollincrement=px(20))

    def set(self, items):
        self.items = items; self.draw()

    def _btn(self, x2, y, label, tag, col, cmd):
        f = (FONT, 9, "bold")
        w = measure(fnt(font=f), label) + px(22)
        x1 = x2 - w
        rrect(self, x1, y - px(14), x2, y + px(14), px(12), fill=C["card2"], outline=C["line2"], tags=(tag, tag + "b"))
        self.create_text((x1 + x2) / 2, y, text=label, fill=col, font=f, tags=(tag,))
        self.tag_bind(tag, "<ButtonRelease-1>", lambda e: cmd())
        self.tag_bind(tag, "<Enter>", lambda e: (self.itemconfigure(tag + "b", fill=C["line2"]), self.configure(cursor="hand2")))
        self.tag_bind(tag, "<Leave>", lambda e: (self.itemconfigure(tag + "b", fill=C["card2"]), self.configure(cursor="")))
        return x1

    def draw(self):
        self.delete("all")
        W = self.winfo_width()
        if W < 50:
            return
        T, R, gap = self.app.t, px(self.ROW), px(8)
        if not self.items:
            self.create_text(px(4), px(20), text=T("mk_none"), anchor="nw", fill=C["dim"], font=(FONT, 10), width=W - px(20))
            self.configure(scrollregion=(0, 0, W, px(80)))
            return
        now = time.time()
        for i, m in enumerate(self.items):
            y0 = i * (R + gap)
            ball, fresh = m.get("_ball"), now - m["t"] < 1800
            rrect(self, 1, y0 + 1, W - px(8), y0 + R, px(14), fill=C["card"], outline=C["bad"] if ball else C["line"])
            if ball:
                rrect(self, 1, y0 + 1, px(6), y0 + R, px(3), fill=C["bad"], outline="")
            cy = y0 + R / 2
            self.create_text(px(26), cy, text="🎯" if ball else "📍", font=(FONT, 16), fill=C["text"])
            x = px(52)
            t1 = self.create_text(x, y0 + px(12), text="X %d · Y %d" % (m["x"], m["y"]), anchor="nw", fill=C["gold"], font=(FONT, 11, "bold"))
            bx = self.bbox(t1)[2] + px(10)
            rn = (m.get("_rname") or "").upper()[:12]
            if rn:
                tw = measure(fnt(FONT, 8, "bold"), rn) + px(16)
                rrect(self, bx, y0 + px(13), bx + tw, y0 + px(31), px(9), fill=C["bad"] if ball else C["gold2"], outline="")
                self.create_text(bx + tw / 2, y0 + px(22), text=rn, fill="#0b0e16", font=(FONT, 8, "bold"))
                bx += tw + px(10)
            self.create_text(bx, y0 + px(14), text=self.app.ago(m["t"]), anchor="nw", fill=C["good"] if fresh else C["dim"],
                             font=(FONT, 9, "bold" if fresh else "normal"))
            txt = (m.get("text") or "").replace("\n", " ")
            bx2 = W - px(20)
            k = m.get("key", "")
            bx2 = self._btn(bx2, cy, "✕", "del%d" % i, C["muted"], lambda k=k: self.app.del_marker(k)) - px(6)
            bx2 = self._btn(bx2, cy, "📋 " + T("mk_copy"), "cp%d" % i, C["text"], lambda m=m: self.app.copy_xy(m))
            self.create_text(x, y0 + px(36), text=txt[:90] + ("…" if len(txt) > 90 else ""), anchor="nw", fill=C["text"], font=(FONT, 10),
                             width=bx2 - x - px(12))
            meta = " · ".join(v for v in (T("mk_by", n=m["by"]) if m.get("by") else "",
                                           datetime.fromtimestamp(m["t"]).strftime("%d.%m. %H:%M") if m.get("t") else "") if v)
            self.create_text(x, y0 + R - px(10), text=meta, anchor="sw", fill=C["dim"], font=(FONT, 8))
        self.configure(scrollregion=(0, 0, W, len(self.items) * (R + gap)))


# ---------------------------------------------------------------- Overlay-Fenster
ICONS = {"m_kp": "⚔", "m_kp_all": "Σ", "m_kp_last": "⚡", "m_kp_trade": "⚖", "m_loss_trade": "🩸", "m_power_trade": "💪",
         "m_dead": "💀", "m_severe": "✚", "m_wounded": "🩹", "m_enemy_out": "☠", "m_enemy_dead": "✝", "m_pvp": "🗡",
         "m_pve": "🐗", "m_kph": "⏱", "m_last_enemy": "👤", "m_enemy_marches": "🛡", "m_last_marches": "⚑",
         "m_barb": "🪓", "m_barb_hits": "🪓", "m_barb_lvl": "⭐", "m_forts": "🏯", "m_acclaim": "★", "m_acc_all": "✪", "m_ap_used": "🧪", "m_ap_waste": "🗑", "m_chain_avg": "🔗", "m_gems": "💎", "m_gems_all": "💎", "m_rss": "🌾",
         "m_boss": "👹", "m_boss_all": "👹", "m_gems_boss": "💎", "m_gems_sum": "💎", "m_speed": "⏩", "m_frenzy": "🔥", "m_forts_all": "🏯", "m_kahar": "👹", "m_barb_all": "🪓",
         "m_gems_loot_all": "💎", "m_gems_sum_all": "💎", "m_ap_gain": "➕", "m_ap_net": "🧪", "m_ap_mine": "🧪",
         "m_ap_diff_w": "±", "m_ap_diff_d": "±", "m_ap_diff_m": "±", "m_forts_main": "🏯", "m_forts_farms": "🏯", "m_forts_tot": "🏯"}
OV_STYLES = ["tiles", "list", "bar"]
_ICON_ON = True


def ico(k):
    """Symbol vor einem Wert – oder nichts, wenn Symbole im Overlay ausgeschaltet sind."""
    return ICONS.get(k, "") if _ICON_ON else ""


def age_col(sec):
    """Ball-Marker: gruen (neu) -> nach 1 Min. orange -> nach 2 Min. rot (liegt schon laenger)."""
    return C["good"] if sec < 60 else ("#fb923c" if sec < 120 else C["bad"])


TONE = {"bad": ("#3b1d24", "#f87171", "#7f1d1d"), "gold": ("#3a2f12", "#f5c542", "#b7830f"),
        "orange": ("#3b2412", "#fb923c", "#7c3a12"), "blue": ("#122338", "#60a5fa", "#1e3a5f"), "green": ("#12321f", "#4ade80", "#166534")}

class Overlay:
    PAD = 12

    def __init__(self, app):
        self.app = app
        self.win = None
        self.vals = {}
        self.flash_until = 0
        self.alerts = []            # aktive Alarme (Marker, Buff abgelaufen, Gebaeude …)
        self._drawn = None
        self.hwnd = None

    def build(self):
        ov = self.app.cfg["overlay"]
        w = self.win = tk.Toplevel(self.app.root)
        w.overrideredirect(True)
        w.attributes("-topmost", True)
        w.attributes("-alpha", 0.0)                             # erst fertig zeichnen, dann einblenden (kein Aufblitzen)
        bg = C["key"] if IS_WIN else C["side"]
        w.configure(bg=bg)
        if IS_WIN:
            try:
                w.attributes("-transparentcolor", C["key"])      # runde Ecken
            except tk.TclError:
                pass
        self.cv = tk.Canvas(w, bg=bg, highlightthickness=0, bd=0)
        self.cv.pack()
        x, y = self._on_screen(int(ov.get("x", 60)), int(ov.get("y", 60)))
        w.geometry("+%d+%d" % (x, y))
        self.cv.bind("<ButtonPress-1>", self._start)
        self.cv.bind("<B1-Motion>", self._move)
        self.cv.bind("<ButtonRelease-1>", self._stop)
        self.cv.bind("<Button-3>", self._menu)
        self.cv.bind("<Double-Button-1>", lambda e=None: self.copy_alert())
        self._drawn = None
        self.draw()
        if IS_WIN:
            w.update_idletasks(); self._win_style()
        w.after(40, lambda: self.win is w and w.attributes("-alpha", float(ov.get("alpha", 0.85))))

    # ---------- immer sichtbar bleiben ----------
    def _on_screen(self, x, y):
        """Position zurueck auf den Bildschirm holen (z. B. nach Wechsel von 2 auf 1 Monitor)."""
        r = self.app.root
        try:
            if IS_WIN:
                import ctypes
                u = ctypes.windll.user32
                vx, vy, vw, vh = u.GetSystemMetrics(76), u.GetSystemMetrics(77), u.GetSystemMetrics(78), u.GetSystemMetrics(79)
            else:
                vx, vy, vw, vh = 0, 0, r.winfo_screenwidth(), r.winfo_screenheight()
            x = min(max(x, vx), vx + vw - px(120)); y = min(max(y, vy), vy + vh - px(60))
        except Exception:
            pass
        return x, y

    def _win_style(self):
        """Werkzeugfenster: kein Taskleisten-Eintrag, klaut dem Spiel nicht den Fokus, bleibt ganz oben (+ Durchklick)."""
        self.hwnd = win_exstyle(self.win, self.app.cfg["overlay"].get("clickthrough", False))
        self.keep_top()

    def keep_top(self):
        if not self.win:
            return
        try:
            if IS_WIN and self.hwnd:
                import ctypes
                u = ctypes.windll.user32
                if not u.IsWindow(self.hwnd):                 # Fenster von Windows weggenommen -> neu bauen
                    old, self.win = self.win, None
                    try:
                        old.destroy()
                    except tk.TclError:
                        pass
                    self.show(True); return
                if not u.IsWindowVisible(self.hwnd):
                    u.ShowWindow(self.hwnd, 4)                 # SW_SHOWNOACTIVATE
                # HWND_TOPMOST, ohne Verschieben/Groesse/Fokus -> kein Flackern
                u.SetWindowPos(self.hwnd, -1, 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0010 | 0x0040)
            else:
                self.win.attributes("-topmost", True); self.win.lift()
            if not self.win.winfo_viewable():           # verschwunden (z. B. nach Minimieren) -> wieder zeigen
                self.win.deiconify()
        except tk.TclError:
            pass

    def rebuild_rows(self):
        self._drawn = None; self.draw()

    @staticmethod
    def _round(cv, x1, y1, x2, y2, r, **kw):
        return rrect(cv, x1, y1, x2, y2, r, **kw)

    # ---------- Alarme ----------
    def add_alert(self, a):
        a.setdefault("until", time.time() + 60 * int(self.app.cfg["alerts"].get("show_min", 10)))
        a.setdefault("id", "%s%.3f" % (a.get("icon", ""), time.time()))
        a.setdefault("born", time.time())
        self.alerts = [x for x in self.alerts if x["until"] > time.time()][-4:] + [a]
        self._drawn = None
        if not self.win and self.app.cfg["overlay"].get("show", True) and self.app.ov_on():
            self.show(True)
        self.draw()

    def active(self):
        now = time.time()
        self.alerts = [x for x in self.alerts if x["until"] > now]
        for x in self.alerts:                    # nur 1 Minute blinken, danach ruhig stehen (spart viel Neuzeichnen)
            if x.get("blink") and now - x.get("born", now) > 60:
                x["blink"] = False
        return self.alerts[-2:][::-1]            # neuester oben, max. 2

    def copy_alert(self):
        for a in self.active():
            if a.get("xy"):
                self.app.copy_xy({"x": a["xy"][0], "y": a["xy"][1]}); return

    def ball_list(self):
        """Marker fuers Overlay: nur Ball (Standard) oder alle – ohne die, die gerade als Alarm oben stehen."""
        ov = self.app.cfg["overlay"]
        n = int(ov.get("ball_n", 3))
        mode = ov.get("mk_mode", "ball")
        if mode == "off":
            return []
        rules = self.app.cfg["markers"].get("rules", [])
        skip = {a.get("key") for a in self.active()}
        with self.app.scanner.lock:
            ms = [m for m in self.app.scanner.markers.values() if m.get("key") not in skip]
        for m in ms:
            m["_rule"] = marker_rule(m, rules)
        ri = rune_idx(rules)
        runes = sorted([m for m in ms if ri >= 0 and m["_rule"] == ri], key=lambda m: -m["t"])
        if mode != "all":
            ms = [m for m in ms if m["_rule"] == 0] if n > 0 else []
        else:
            ms = [m for m in ms if not (ri >= 0 and m["_rule"] == ri)]
        ms.sort(key=lambda m: -m["t"])
        rn = int(ov.get("rune_n", 3)) if ov.get("runes", True) else 0
        return ms[:n] + runes[:rn]

    # ---------- Zeichnen ----------
    def draw(self):
        if not self.win:
            return
        ov, T = self.app.cfg["overlay"], self.app.t
        style = ov.get("style", "tiles")
        now = time.time()
        fs = int(ov.get("size", 11))
        F = {"lab": (FONT, fs), "val": (FONT, fs, "bold"), "big": (FONT, fs + 4, "bold"), "head": (FONT, max(7, fs - 3), "bold"),
             "small": (FONT, max(7, fs - 2)), "tiny": (FONT, max(7, fs - 3), "bold")}
        M = {k: fnt(font=v) for k, v in F.items()}
        rng = T(ov.get("range", "r_session"))
        if ov.get("range") == "r_since" and ov.get("since"):
            rng = "%s %s" % ("seit" if self.app.cfg["lang"] == "de" else "since", ov["since"])
        elif ov.get("range") == "r_session":
            rng = "%s %s" % (T("r_session"), datetime.fromtimestamp(self.app.session_start).strftime("%H:%M"))
        fg = self.app.focus_id()
        if fg:
            asn = (self.app.cfg.get("acc_since") or {}).get(str(fg))
            if asn:
                rng = "%s %s" % ("ab" if self.app.cfg["lang"] == "de" else "from", datetime.fromtimestamp(asn).strftime("%d.%m. %H:%M"))
            pn = self.app.pilot_name()
            if pn:                                                       # v1.8.7: dein Name bleibt, dahinter der gepilotete
                mn = self.app.acc_name(self.app.main_gid()) or self.app.cfg.get("user_name") or ""
                rng = "%s · 🎮 → %s · %s" % (mn, pn, rng)
            else:
                rng = "%s · %s" % (self.app.acc_name(fg), rng)
        if ov.get("mode_badge", True):
            rng = MODE_ICON.get(self.app.mode(), "⚔") + " " + rng
        keys = ov.get("metrics", [])
        tone = self.vals.get("_tone", {})
        global _ICON_ON
        _ICON_ON = ov.get("icons", True)
        flashing = now < self.flash_until
        al = self.active()
        balls = self.ball_list() if self.app.mod_on("markers") else []

        def vcol(k):
            own = mcol(self.app.cfg, k)
            if own:
                return own
            if tone.get(k) == "good":
                return C["good"]
            if tone.get(k) == "bad":
                return C["bad"]
            return C["gold"] if (k in ("m_kp", "m_kp_last") and (flashing or k == "m_kp")) else C["text"]

        cv = self.cv
        cv.delete("all")
        if style == "bar":
            self._draw_bar(cv, F, M, rng, keys, vcol, al, balls, now)
        else:
            self._draw_card(cv, F, M, rng, keys, vcol, al, balls, now, style)

    def _head(self, cv, F, M, x, y, w, rng, now):
        P = px(self.PAD)
        lg = px(18)
        rrect(cv, x, y, x + lg, y + lg, px(5), fill="#0b0e16", outline=C["gold2"])
        cv.create_text(x + lg / 2, y + lg / 2 + 1, text="W", fill=C["gold"], font=(TITLE, max(7, int(lg / SCALE * 0.5)), "bold"))
        cv.create_text(x + lg + px(8), y + lg / 2, text=rng.upper(), anchor="w", fill=C["gold"], font=F["head"])
        ok = self.app.scanner.status and "…" not in self.app.scanner.status
        dot = C["gold"] if now < self.flash_until else (C["good"] if ok else C["dim"])
        r = px(4)
        cv.create_oval(x + w - 2 * r, y + lg / 2 - r, x + w, y + lg / 2 + r, fill=dot, outline="")
        cv.create_text(x + w - 2 * r - px(8), y + lg / 2, text=self.app.t("live").upper(), anchor="e", fill=C["dim"], font=F["tiny"])
        if self.app.cfg["overlay"].get("show_clock", True):     # Datum + Uhrzeit vom PC unter dem Namen
            lt = time.localtime()
            wd = (["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"] if self.app.cfg["lang"] == "de" else ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])[lt.tm_wday]
            cv.create_text(x + lg + px(8), y + lg + px(2), text="%s %s · %s" % (wd, time.strftime("%d.%m.%Y", lt), time.strftime("%H:%M", lt)),
                           anchor="nw", fill=C["muted"], font=F["tiny"])
        return lg

    @staticmethod
    def _wrap(font, text, w, maxl=3):
        """Text in Zeilen umbrechen, damit eine Meldung NIE breiter als das Overlay wird (Overlay verschiebt sich nicht)."""
        out = []
        for para in str(text or "").split("\n"):
            cur = ""
            for word in para.split(" "):
                t = (cur + " " + word).strip()
                if font.measure(t) <= w or not cur:
                    cur = t
                else:
                    out.append(cur); cur = word
            if cur:
                out.append(cur)
        out = out[:maxl] or [""]
        while out[-1] and font.measure(out[-1]) > w:           # einzelnes ueberlanges Wort kuerzen
            out[-1] = out[-1][:-2] + "…"
        return out

    def _alert_lines(self, M, a, w):
        tl = self._wrap(M["val"], "%s  %s" % (a.get("icon", ""), a.get("title", "")), w - px(20), 2)
        sl = self._wrap(M["lab"], a.get("sub") or "", w - px(20), 3) if a.get("sub") else []
        return tl, sl

    def _alert_h(self, M, a, w):
        tl, sl = self._alert_lines(M, a, w)
        return len(tl) * (M["val"].metrics("linespace") + px(2)) + len(sl) * (M["lab"].metrics("linespace") + px(2)) + px(14)

    def _alert_box(self, cv, F, M, x, y, w, a, now):
        fill, col, out = TONE.get(a.get("tone", "gold"), TONE["gold"])
        tl, sl = self._alert_lines(M, a, w)
        h = self._alert_h(M, a, w)
        blink = a.get("blink") and int(now * 2) % 2 == 0
        rrect(cv, x, y, x + w, y + h, px(10), fill=col if blink else fill, outline=col)
        yy = y + px(7)
        for t in tl:
            cv.create_text(x + px(10), yy, text=t, anchor="nw", fill="#0b0e16" if blink else col, font=F["val"])
            yy += M["val"].metrics("linespace") + px(2)
        for t in sl:
            cv.create_text(x + px(10), yy, text=t, anchor="nw", fill="#0b0e16" if blink else C["text"], font=F["lab"])
            yy += M["lab"].metrics("linespace") + px(2)
        return h

    def _draw_card(self, cv, F, M, rng, keys, vcol, al, balls, now, style):
        lab_on = self.app.cfg["overlay"].get("metric_lab_col", False)
        lcol = lambda k: (mcol(self.app.cfg, k) or C["muted"]) if lab_on else C["muted"]
        T, P = self.app.t, px(self.PAD)
        lh = M["lab"].metrics("linespace") + px(int(self.app.cfg["overlay"].get("spacing", 7)))
        cols = 2 if len(keys) > 1 else 1
        # Breite bestimmen
        if style == "tiles":
            tw = max([max(M["tiny"].measure((ico(k) + "  " if _ICON_ON else "") + T(k).upper()), M["big"].measure(self.vals.get(k, "–"))) for k in keys] + [px(70)]) + px(22)
            inner = cols * tw + (cols - 1) * px(8)
        else:
            lw = max([M["lab"].measure((ico(k) + "  " if _ICON_ON else "") + T(k)) for k in keys] + [0])
            vw = max([M["val"].measure(self.vals.get(k, "–")) for k in keys] + [M["val"].measure("0.000")])
            inner = lw + px(24) + vw
        inner = max(px(120), inner + px(int(self.app.cfg["overlay"].get("width_add", 0) or 0)))   # Breite per Regler
        rules = self.app.cfg["markers"].get("rules", [])
        coords = self.app.cfg["overlay"].get("mk_coords", True)

        ri_ = rune_idx(rules)

        def mk_label(m):
            r = m.get("_rule", -1)
            nm = (rules[r].get("name") if 0 <= r < len(rules) else "Marker") or "Marker"
            if r == ri_ and r >= 0:
                nm = T("rn_rune")
            return "%s%s" % (nm, (" %d" % m["num"]) if m.get("num") else "")

        def mk_right(m):
            sec = int(time.time() - m["t"])
            age = ("<1 Min" if sec < 60 else "%d Min" % (sec // 60)) if sec < 3600 else self.app.ago(m["t"])
            return ("X %d · Y %d   " % (m["x"], m["y"]) if coords else "") + age
        bl = [(mk_label(m), mk_right(m), m) for m in balls]
        inner = max(inner, max([M["val"].measure(a) + M["small"].measure(b) + px(46) for a, b, _ in bl] + [0]),
                    M["head"].measure(rng.upper()) + px(90), px(180))
        W = inner + 2 * P                                   # Meldungen werden umgebrochen -> Breite bleibt gleich
        # Hoehe vorab berechnen (zeichnen in zwei Durchgaengen waere teurer)
        y = P
        clock = self.app.cfg["overlay"].get("show_clock", True)
        hh = px(18) + px(12) + ((M["tiny"].metrics("linespace") + px(2)) if clock else 0)
        tile_h = M["tiny"].metrics("linespace") + M["big"].metrics("linespace") + px(18)
        rows_h = (((len(keys) + cols - 1) // cols) * (tile_h + px(8))) if style == "tiles" else len(keys) * lh
        al_h = sum(self._alert_h(M, a, inner) + px(8) for a in al)
        b_h = (M["tiny"].metrics("linespace") + px(8) + len(bl) * lh + px(6)) if bl else 0
        goals = self.app.ov_goals()                          # Tages-, Wochen- und 30-Tage-Ziele
        g_h = (M["tiny"].metrics("linespace") * 2 + px(18)) * len(goals)
        exp_on = self.app.cfg["alerts"].get("exp_show", True) and self.app.mod_on("exp") and getattr(self.app, "_exp", None)
        exp_h = M["tiny"].metrics("linespace") + px(8)
        g_h += exp_h if exp_on else 0
        kbs = self.app.kbuff_active()
        g_h += exp_h * len(kbs)
        tms = self.app.timer_lines(full=True) if self.app.cfg["overlay"].get("show_timers", False) else []
        g_h += exp_h * len(tms)
        xls = self.app.ov_lines(now)                         # War Frenzy, Pilot-Bilanz
        g_h += exp_h * len(xls)
        H = P + hh + g_h + al_h + b_h + rows_h + P - (px(8) if style == "tiles" and keys else 0)
        cv.configure(width=W + 1, height=H + 1)
        rrect(cv, 0, 0, W, H, px(18), fill="#090c13", outline="#4a3a10")
        rrect(cv, 1, 1, W - 1, P + hh - px(2), px(17), fill="#101522", outline="")
        cv.create_rectangle(1, P + hh - px(16), W - 1, P + hh - px(2), fill="#101522", outline="")
        cv.create_line(P, P + hh - px(2), W - P, P + hh - px(2), fill=C["gold2"])
        self._head(cv, F, M, P, y, inner, rng, now)
        y = P + hh + px(6)
        one_h = M["tiny"].metrics("linespace") * 2 + px(18)
        for ti, tn, tt, fin, _fr, _p, left in tms:            # Timer ganz oben (gruen -> orange -> rot)
            col = self.app.tm_color(left, fin, now)
            cv.create_text(P, y + px(2), text="%s %s" % (ti, tn.upper()), anchor="nw", fill=col, font=F["tiny"])
            cv.create_text(W - P, y + px(2), text=tt, anchor="ne", fill=col, font=F["tiny"])
            y += exp_h
        if exp_on:                                           # 50 % Army Expansion: gruen aktiv / rot nicht aktiv
            act, n_, _t = self.app._exp
            col = C["good"] if act else C["bad"]
            cv.create_text(P, y + px(2), text="🪖 " + (self.app.t("exp_on") if act else self.app.t("exp_off")).upper(), anchor="nw", fill=col, font=F["tiny"])
            cv.create_text(W - P, y + px(2), text=fmt_num(n_, self.app.cfg["lang"]), anchor="ne", fill=col, font=F["tiny"])
            y += exp_h
        for kn, ku in kbs:                                   # Kingdom-Buff (z. B. Healing First) mit Restzeit
            cv.create_text(P, y + px(2), text="💚 " + self.app.t("kb_heal").upper(), anchor="nw", fill=C["good"], font=F["tiny"])
            cv.create_text(W - P, y + px(2), text=self.app.kb_left(ku), anchor="ne", fill=C["good"], font=F["tiny"])
            y += exp_h
        for lt, rt, col in xls:
            cv.create_text(P, y + px(2), text=lt, anchor="nw", fill=col, font=F["tiny"])
            cv.create_text(W - P, y + px(2), text=rt, anchor="ne", fill=col, font=F["tiny"])
            y += exp_h
        for gval, have, lab, bar in goals:
            if not gval:                                     # Tagesziel als Balken (KP gold, Acclaim lila)
                continue
            frac = max(0.0, min(1.0, have / gval))
            lang = self.app.cfg["lang"]
            cv.create_text(P, y, text=lab.upper(), anchor="nw", fill=C["muted"], font=F["tiny"])
            cv.create_text(P, y + M["tiny"].metrics("linespace") + px(2), text="%s / %s  ·  %d %%" % (fmt_num(have, lang), fmt_num(gval, lang), round(frac * 100)),
                           anchor="nw", fill=C["good"] if frac >= 1 else bar, font=F["tiny"])
            by = y + M["tiny"].metrics("linespace") * 2 + px(6)
            rrect(cv, P, by, W - P, by + px(7), px(3), fill="#1a2234", outline="")
            if frac > 0.01:
                rrect(cv, P, by, P + max(px(8), (W - 2 * P) * frac), by + px(7), px(3), fill=C["good"] if frac >= 1 else bar, outline="")
            y += one_h
        for a in al:
            y += self._alert_box(cv, F, M, P, y, inner, a, now) + px(8)
        if bl:
            mode_all = self.app.cfg["overlay"].get("mk_mode", "ball") == "all"
            has_rn = any(m.get("_rule") == rune_idx(self.app.cfg["markers"].get("rules", [])) for _a, _b, m in bl)
            has_bl = any(m.get("_rule") == 0 for _a, _b, m in bl)
            head = ("📍 " + T("tab_mk")) if mode_all else ("🎯 " + T("ov_balls") + "  ·  🔷 " + T("al_tab_runes")[2:] if has_rn and has_bl
                                                         else ("🔷 " + T("al_tab_runes")[2:] if has_rn else "🎯 " + T("ov_balls")))
            cv.create_text(P, y, text=head.upper(), anchor="nw",
                           fill=C["gold"] if mode_all else C["bad"], font=F["tiny"])
            y += M["tiny"].metrics("linespace") + px(8)
            ri = rune_idx(self.app.cfg["markers"].get("rules", []))
            for i, (lab, right, m) in enumerate(bl):
                col = RUNE_COL if (ri >= 0 and m.get("_rule") == ri) else age_col(now - m["t"])
                cy = y + lh / 2 - px(2)
                cv.create_oval(P + px(1), cy - px(4), P + px(9), cy + px(4), fill=col, outline="")
                cv.create_text(P + px(17), y, text=lab.upper(), anchor="nw", fill=col, font=F["val"])
                cv.create_text(W - P, y + px(2), text=right, anchor="ne", fill=C["muted"], font=F["small"])
                y += lh
            y += px(2)
            cv.create_line(P, y, W - P, y, fill=C["line"])
            y += px(4)
        if style == "tiles":
            tw = (inner - (cols - 1) * px(8)) / cols
            for i, k in enumerate(keys):
                c, r = i % cols, i // cols
                x0 = P + c * (tw + px(8)); y0 = y + r * (tile_h + px(8))
                rrect(cv, x0, y0, x0 + tw, y0 + tile_h, px(10), fill="#111725", outline="#1c2436")
                cv.create_text(x0 + px(10), y0 + px(8), text=(ico(k) + "  " if _ICON_ON else "") + T(k).upper(), anchor="nw", fill=lcol(k), font=F["tiny"])
                cv.create_text(x0 + px(10), y0 + tile_h - px(7), text=self.vals.get(k, "–"), anchor="sw", fill=vcol(k), font=F["big"])
        else:
            for i, k in enumerate(keys):
                if i:
                    cv.create_line(P, y - px(3), W - P, y - px(3), fill="#151b29")
                cv.create_text(P, y, text=(ico(k) + "  " if _ICON_ON else "") + T(k), anchor="nw", fill=lcol(k), font=F["lab"])
                cv.create_text(W - P, y, text=self.vals.get(k, "–"), anchor="ne", fill=vcol(k), font=F["val"])
                y += lh

    def _draw_bar(self, cv, F, M, rng, keys, vcol, al, balls, now):
        """Schmale Leiste: alle Werte nebeneinander."""
        P = px(10)
        parts = [(ico(k), self.vals.get(k, "–"), vcol(k)) for k in keys]
        for a in al[::-1]:
            parts.insert(0, (a.get("icon", ""), a.get("title", ""), TONE.get(a.get("tone", "gold"), TONE["gold"])[1]))
        rules = self.app.cfg["markers"].get("rules", [])
        for m in balls[:5]:
            r = m.get("_rule", -1)
            nm = (rules[r].get("name") if 0 <= r < len(rules) else "Marker") or "Marker"
            if r >= 0 and r == rune_idx(rules):
                nm = self.app.t("rn_rune")
            parts.append(("●", "%s%s" % (nm.upper(), (" %d" % m["num"]) if m.get("num") else ""),
                          RUNE_COL if r == rune_idx(rules) and r >= 0 else age_col(now - m["t"])))
        h = M["val"].metrics("linespace") + px(16)
        widths = [M["lab"].measure(i + " ") + M["val"].measure(v) for i, v, _ in parts]
        W = px(30) + sum(widths) + px(22) * max(0, len(parts)) + P
        cv.configure(width=W + 1, height=h + 1)
        blink = any(a.get("blink") for a in al) and int(now * 2) % 2 == 0
        rrect(cv, 0, 0, W, h, h / 2, fill="#3b1d24" if blink else "#090c13", outline=C["bad"] if any(a.get("blink") for a in al) else "#4a3a10")
        ok = self.app.scanner.status and "…" not in self.app.scanner.status
        r = px(4)
        cv.create_oval(P + px(4), h / 2 - r, P + px(4) + 2 * r, h / 2 + r, fill=C["good"] if ok else C["dim"], outline="")
        x = px(30)
        for i, ((icon_, val, col), w) in enumerate(zip(parts, widths)):
            t1 = cv.create_text(x, h / 2, text=icon_ + " ", anchor="w", fill=C["muted"], font=F["lab"])
            cv.create_text(cv.bbox(t1)[2], h / 2, text=val, anchor="w", fill=col, font=F["val"])
            x += w + px(11)
            if i < len(parts) - 1:
                cv.create_line(x, px(8), x, h - px(8), fill=C["line2"])
            x += px(11)

    def update(self, vals):
        if not self.win:
            return
        now = time.time()
        if self.vals and vals.get("_n", 0) > self.vals.get("_n", 0):
            self.flash_until = now + 4                        # neuer Kampf: kurz golden
        al = self.active()
        blink = any(a.get("blink") for a in al)
        bsig = (len(self.app.scanner.markers), int(now // 5) if self.app.cfg["overlay"].get("mk_mode", "ball") != "off" and self.app.scanner.markers else 0)
        # nur neu zeichnen, wenn sich etwas aendert (kein Dauer-Pulsieren mehr -> weniger Last)
        key = (id(vals), now < self.flash_until, tuple(a["id"] for a in al), int(now * 2) % 2 if blink else 0,
               int(now // 60) if (al or self.app.cfg["overlay"].get("show_clock", True)) else 0, bsig, self.app.focus_id(), self.app.cfg["overlay"].get("mk_mode"),
               tuple(self.app.ov_goals()), tuple(self.app.ov_lines(now)),
               getattr(self.app, "_exp", None) if self.app.cfg["alerts"].get("exp_show", True) else None,
               tuple((n, int((u - now) // 60)) for n, u in self.app.kbuff_active()),
               tuple(self.app.timer_lines()) + ((int(now * 2) % 2,) if any(x[3] for x in self.app.timer_lines()) else ()))
        if key != self._drawn:                               # nur neu zeichnen, wenn sich etwas sichtbar aendert
            self._drawn = key
            self.vals = vals
            self.draw()
        self.keep_top()                                      # jede Sekunde: ganz nach oben (ohne Flackern)

    def show(self, on):
        if on and not self.win:
            self.build()
        elif not on and self.win:
            self._save_pos(); self.win.destroy(); self.win = None

    def _start(self, e):
        self._dx, self._dy = e.x_root - self.win.winfo_x(), e.y_root - self.win.winfo_y()

    def _move(self, e):
        if self.app.is_locked("ov"):
            return
        self.win.geometry("+%d+%d" % (e.x_root - self._dx, e.y_root - self._dy))

    def _stop(self, e):
        self._save_pos()

    def _save_pos(self):
        if self.win:
            self.app.cfg["overlay"]["x"], self.app.cfg["overlay"]["y"] = self.win.winfo_x(), self.win.winfo_y()
            save_cfg(self.app.cfg)

    def _menu(self, e):
        T, ov = self.app.t, self.app.cfg["overlay"]
        mk = lambda p: tk.Menu(p, tearoff=0, bg=C["card"], fg=C["text"], activebackground=C["gold_dim"], activeforeground=C["gold"], bd=0)
        m = mk(self.win)
        mv = mk(m)
        self._vars = []
        for k in METRICS:
            var = tk.BooleanVar(value=k in ov["metrics"]); self._vars.append(var)
            mv.add_checkbutton(label=T(k), variable=var, command=lambda k=k: self.app.toggle_metric(k))
        m.add_cascade(label=T("menu_values"), menu=mv)
        mr = mk(m)
        rv = tk.StringVar(value=ov.get("range", "r_session")); self._vars.append(rv)
        for r in (["r_ark"] if self.app.mode() == "ark" else []) + RANGES:
            mr.add_radiobutton(label=T(r), value=r, variable=rv, command=lambda r=r: self.app.set_range(r))
        m.add_cascade(label=T("menu_range"), menu=mr)
        ms = mk(m)
        sv = tk.StringVar(value=ov.get("style", "tiles")); self._vars.append(sv)
        for st in OV_STYLES:
            ms.add_radiobutton(label=T("st_" + st), value=st, variable=sv, command=lambda st=st: self.app.set_style(st))
        m.add_cascade(label=T("ov_style"), menu=ms)
        m.add_command(label=T("ov_reset"), command=self.app.reset_session)
        mt = mk(m)
        self.app.timer_menu(mt)
        if self.app.timers_run():
            mt.add_separator(); mt.add_command(label="■ " + T("tm_stop_all"), command=lambda: self.app.timer_stop(None))
        m.add_cascade(label="⏱ " + T("tm_title"), menu=mt)
        al = self.active()
        xy = next((a["xy"] for a in al if a.get("xy")), None)
        if xy:
            m.add_command(label="📋 X %d Y %d" % xy, command=self.copy_alert)
        if al:
            m.add_command(label="✕ " + T("al_close"), command=lambda: (setattr(self, "alerts", []), setattr(self, "_drawn", None), self.draw()))
        lv = tk.BooleanVar(value=self.app.is_locked("ov")); self._vars.append(lv)
        m.add_checkbutton(label=T("ov_lock"), variable=lv, command=lambda: self.app.set_opt("lock_ov", lv.get()))
        self.app.sw_menu(m, mk)
        m.add_separator()
        m.add_command(label=T("menu_main"), command=self.app.show_main)
        m.add_command(label=T("menu_hide"), command=lambda: self.app.set_opt("show", False))
        m.tk_popup(e.x_root, e.y_root)


# ---------------------------------------------------------------- Kommandanten-Bilder (aus der Website, in die .exe gepackt)
class HeroIcons:
    def __init__(self, app):
        self.app, self.cache, self.map, self.files = app, {}, {}, {}
        for d in (os.path.join(RES, "heroicons"), os.path.join(HERE, "heroicons"), os.path.join(DATA, "heroicons")):
            if os.path.isdir(d):
                self.dir = d
                try:
                    self.map = {self.norm(k): v for k, v in json.load(open(os.path.join(d, "map.json"), encoding="utf-8")).items()}
                except Exception:
                    pass
                self.files = {os.path.splitext(f)[0]: os.path.join(d, f) for f in os.listdir(d) if f.endswith(".png")}
                break

    @staticmethod
    def norm(n):
        return re.sub(r"[^a-z0-9]", "", str(n or "").lower())

    def file_for(self, hid):
        name = self.app.hero_name(hid) if hid else ""
        if not name or name.startswith("#") or not self.files:
            return None
        n = self.norm(name)
        stem = self.map.get(n)
        if not stem:                                           # wie auf der Website: Praefix-Suche
            stem = next((f for f in sorted(self.files, key=len, reverse=True) if not f.startswith("x_") and len(f) >= 3 and n.startswith(f)), None)
        return self.files.get(str(stem or "").lower())

    def get(self, hid, small=False, size=None):
        """PhotoImage in size px (Quelle 64 px) oder None."""
        size = int(size or (32 if small else 64))
        k = (hid, size)
        if k not in self.cache:
            f = self.file_for(hid)
            img = None
            if f:
                try:
                    img = tk.PhotoImage(file=f)
                    if size != 64:
                        from fractions import Fraction
                        fr = Fraction(size, 64).limit_denominator(8)
                        if fr.numerator > 1:
                            img = img.zoom(fr.numerator)
                        if fr.denominator > 1:
                            img = img.subsample(fr.denominator)
                except tk.TclError:
                    img = None
            self.cache[k] = img
        return self.cache[k]


def hero_badge(cv, app, x, y, hid, small=True, size=None):
    """Kommandanten-Bild (rund) oder – falls keins da ist – Kreis mit Anfangsbuchstaben."""
    size = size or (32 if small else 48)
    img = app.icons.get(hid, size=px(size))
    d = px(size)
    if img:
        cv.create_image(x, y, image=img, anchor="nw")
        cv._imgs = getattr(cv, "_imgs", []) + [img]
        return
    nm = app.hero_name(hid) if hid else "?"
    cv.create_oval(x + 1, y + 1, x + d - 1, y + d - 1, fill="#1a2234", outline=C["gold2"], width=2)
    cv.create_text(x + d / 2, y + d / 2, text=(nm[:1] if not nm.startswith("#") else "?").upper(), fill=C["gold"], font=(FONT, max(10, size // 3), "bold"))


def hero_pair(cv, app, x, y, h, size, one=False):
    """Haupt- (vorne) und Zweit-Kommandant (leicht versetzt dahinter). Gibt die Breite zurueck."""
    d = px(size)
    if h and len(h) > 1 and h[1] and not one:
        hero_badge(cv, app, x + int(d * 0.75), y, h[1], size=size)
        hero_badge(cv, app, x, y, h[0], size=size)
        return d + int(d * 0.75)
    hero_badge(cv, app, x, y, h[0] if h else 0, size=size)
    return d


# ---------------------------------------------------------------- Schwebende Fenster (Feed, Marsch-Leiste, Pop-up)
_ROK_EXE = ("mass.exe", "rok.exe", "riseofkingdoms.exe", "rise of kingdoms.exe")


def rok_running(folders):
    """Laeuft Rise of Kingdoms (PC-Client)? Prueft nur Programmnamen/-pfade der laufenden Prozesse."""
    if not IS_WIN:
        return True
    try:
        import ctypes
        from ctypes import wintypes
        k32, ps = ctypes.windll.kernel32, ctypes.windll.psapi
        arr = (wintypes.DWORD * 4096)(); got = wintypes.DWORD()
        if not ps.EnumProcesses(arr, ctypes.sizeof(arr), ctypes.byref(got)):
            return True
        roots = []
        for g in folders or []:
            g = os.path.normcase(os.path.abspath(g))
            roots.append(g)                                             # nur das Spiel selbst, nicht der Launcher (laeuft oft weiter)
        buf = ctypes.create_unicode_buffer(1024)
        for pid in arr[:got.value // ctypes.sizeof(wintypes.DWORD)]:
            h = k32.OpenProcess(0x1000, False, pid)                    # PROCESS_QUERY_LIMITED_INFORMATION
            if not h:
                continue
            try:
                n = wintypes.DWORD(1024)
                if k32.QueryFullProcessImageNameW(h, 0, buf, ctypes.byref(n)):
                    p = os.path.normcase(buf.value)
                    if os.path.basename(p) in _ROK_EXE or any(r and p.startswith(r + os.sep) for r in roots):
                        return True
            finally:
                k32.CloseHandle(h)
        return False
    except Exception as e:
        log("rok_running: %s" % e)
        return True


class EdgeFlash:
    """Roter, blinkender Rahmen um den ganzen Bildschirm (z. B. wenn ein Timer ablaeuft). Man klickt durch ihn hindurch ins Spiel."""
    KEY = "#010203"

    def __init__(self, app):
        self.app, self.win, self.until, self._job = app, None, 0, None

    def flash(self, secs=5, thick=10, color="#ef4444"):
        try:
            self.until = time.time() + max(1, secs)
            if self.win is None:
                w = tk.Toplevel(self.app.root); w.overrideredirect(True)
                sw, sh = w.winfo_screenwidth(), w.winfo_screenheight()
                w.geometry("%dx%d+0+0" % (sw, sh)); w.configure(bg=self.KEY)
                try:
                    w.attributes("-topmost", True)
                    if IS_WIN:
                        w.attributes("-transparentcolor", self.KEY)
                    else:
                        w.attributes("-alpha", 0.5)
                except tk.TclError:
                    pass
                cv = tk.Canvas(w, width=sw, height=sh, bg=self.KEY, highlightthickness=0); cv.pack(fill="both", expand=True)
                t = max(2, int(thick))
                for x0, y0, x1, y1 in ((0, 0, sw, t), (0, sh - t, sw, sh), (0, 0, t, sh), (sw - t, 0, sw, sh)):
                    cv.create_rectangle(x0, y0, x1, y1, fill=color, outline="")
                w.update_idletasks(); win_exstyle(w, True)       # Durchklick
                self.win, self._on = w, True
            if not self._job:
                self._tick()
        except Exception as e:
            log("edgeflash: %s" % e)

    def _tick(self):
        self._job = None
        if not self.win:
            return
        if time.time() >= self.until:
            try:
                self.win.destroy()
            except tk.TclError:
                pass
            self.win = None
            return
        try:
            if self._on:
                self.win.withdraw()
            else:
                self.win.deiconify(); self.win.lift()
        except tk.TclError:
            pass
        self._on = not self._on
        self._job = self.app.root.after(350, self._tick)


def win_exstyle(win, click_through=False):
    """Werkzeugfenster ohne Taskleiste/Fokus, ganz oben; optional Durchklick (Maus geht ins Spiel)."""
    if not IS_WIN or not win:
        return None
    try:
        import ctypes
        u = ctypes.windll.user32
        hwnd = u.GetParent(win.winfo_id()) or win.winfo_id()
        st = u.GetWindowLongW(hwnd, -20)
        st = (st | 0x80 | 0x08000000 | 0x8 | 0x80000) & ~0x40000          # TOOLWINDOW | NOACTIVATE | TOPMOST | LAYERED
        st = (st | 0x20) if click_through else (st & ~0x20)               # TRANSPARENT = Durchklick
        u.SetWindowLongW(hwnd, -20, st)
        try:                                                              # kein "Besitzer" mehr: App minimieren nimmt das Overlay NICHT mit
            (getattr(u, "SetWindowLongPtrW", None) or u.SetWindowLongW)(hwnd, -8, 0)
        except Exception:
            pass
        u.SetWindowPos(hwnd, -1, 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0010 | 0x0040)
        return hwnd
    except Exception as e:
        log("exstyle: %s" % e)
        return None


class Float:
    """Basis fuer kleine Overlay-Fenster: verschiebbar, immer oben, runde Ecken, Position wird gemerkt."""
    def __init__(self, app, key):
        self.app, self.key, self.win, self.cv, self.hwnd, self._drawn = app, key, None, None, None, None

    def pos(self):
        p = self.app.cfg["overlay"].get("pos_" + self.key) or [px(40), px(300)]
        return int(p[0]), int(p[1])

    def build(self):
        w = self.win = tk.Toplevel(self.app.root)
        w.overrideredirect(True)
        w.attributes("-topmost", True)
        ov = self.app.cfg["overlay"]
        w.attributes("-alpha", 0.0)
        ak = "alpha_" + getattr(self, "akey", self.key)
        w.after(60, lambda: self.win is w and w.attributes("-alpha", float(ov.get(ak, ov.get("alpha", 0.9)))))
        bg = C["key"] if IS_WIN else C["side"]
        w.configure(bg=bg)
        if IS_WIN:
            try:
                w.attributes("-transparentcolor", C["key"])
            except tk.TclError:
                pass
        self.cv = tk.Canvas(w, bg=bg, highlightthickness=0, bd=0)
        self.cv.pack()
        x, y = self.app.overlay._on_screen(*self.pos())
        w.geometry("+%d+%d" % (x, y))
        self.cv.bind("<ButtonPress-1>", self._start)
        self.cv.bind("<B1-Motion>", self._move)
        self.cv.bind("<ButtonRelease-1>", self._stop)
        self.cv.bind("<Button-3>", self.menu)
        self._drawn = None
        if IS_WIN:
            w.after(200, self.style)

    def style(self):
        self.hwnd = win_exstyle(self.win, self.app.cfg["overlay"].get("clickthrough", False))

    def show(self, on):
        if on and not self.win:
            self.build(); self.draw()
        elif not on and self.win:
            self.win.destroy(); self.win = None

    def keep_top(self):
        if not self.win:
            return
        try:
            if IS_WIN and self.hwnd:
                import ctypes
                u = ctypes.windll.user32
                if not u.IsWindow(self.hwnd):
                    old, self.win = self.win, None
                    try:
                        old.destroy()
                    except tk.TclError:
                        pass
                    self.show(True); return
                if not u.IsWindowVisible(self.hwnd):
                    u.ShowWindow(self.hwnd, 4)
                u.SetWindowPos(self.hwnd, -1, 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0010 | 0x0040)
            else:
                self.win.lift()
        except tk.TclError:
            pass

    def _start(self, e):
        self._dx, self._dy = e.x_root - self.win.winfo_x(), e.y_root - self.win.winfo_y()

    def _move(self, e):
        if not self.app.is_locked(getattr(self, "akey", self.key)):
            self.win.geometry("+%d+%d" % (e.x_root - self._dx, e.y_root - self._dy))

    def _stop(self, e):
        self.app.cfg["overlay"]["pos_" + self.key] = [self.win.winfo_x(), self.win.winfo_y()]
        save_cfg(self.app.cfg)

    def menu(self, e):
        T = self.app.t
        m = tk.Menu(self.win, tearoff=0, bg=C["card"], fg=C["text"], activebackground=C["gold_dim"], activeforeground=C["gold"])
        m.add_command(label="✕ " + T("menu_hide"), command=lambda: self.app.set_module(self.key, False))
        m.add_command(label=T("menu_main"), command=self.app.show_main)
        m.tk_popup(e.x_root, e.y_root)

    def frame(self, W, H, r=16):
        cv = self.cv
        cv.delete("all"); cv._imgs = []
        cv.configure(width=W + 1, height=H + 1)
        rrect(cv, 0, 0, W, H, px(r), fill="#090c13", outline="#4a3a10")


class FeedWin(Float):
    """Kampf-Feed: die letzten Kaempfe als kleine Karten (wie in deinem Bild 1)."""
    def draw(self, force=False):
        if not self.win:
            return
        app, T = self.app, self.app.t
        cards = getattr(app, "_feed", [])
        ov = app.cfg["overlay"]
        isz, one = int(ov.get("feed_icon_px", ov.get("icon_px", 32))), ov.get("hero_one", False)
        more = ov.get("feed_more", True)
        key = (tuple((c["id"], c["kp"], c.get("marches", 1), int(time.time() - c["t"]) // 60, c.get("tkp"), c.get("tacc"), c.get("acc"), c.get("chain")) for c in cards),
               app.cfg["lang"], isz, one, TRADE_FMT["v"], more, str(app.cfg["overlay"].get("metric_cols")), str(ov.get("feed_fields")), ov.get("feed_gap"))
        if key == self._drawn and not force:
            return
        self._drawn = key
        P, ch, gap = px(8), px(max(70 if more else 52, isz + 14)), px(int(ov.get("feed_gap", 6)))
        pic_w = isz + (0 if one else int(isz * 0.75))
        W = px((246 if more else 190) + pic_w)
        H = P * 2 + max(1, len(cards)) * (ch + gap) - gap
        self.frame(W, H, 14)
        cv = self.cv
        if not cards:
            cv.create_text(W / 2, H / 2, text=T("feed_empty"), fill=C["dim"], font=(FONT, 9))
            return
        y = P
        for c in cards:
            col = C["bad"] if c.get("dead_march") else C["good"]          # gruen – rot nur, wenn der Marsch keine Truppen mehr hat
            rrect(cv, P, y, W - P, y + ch, px(10), fill="#111725", outline="#1c2436")
            rrect(cv, P, y, P + px(4), y + ch, px(2), fill=col, outline="")
            hero_pair(cv, app, P + px(10), y + (ch - px(isz)) / 2, c["h"], isz, one)
            x = P + px(pic_w + 18)
            res = T("defeat") if c.get("dead_march") else T("victory")
            if c.get("marches", 1) > 1:
                res += "  ×%d" % c["marches"]                # mehrere Maersche gegen denselben Gegner = eine Schlacht
            cv.create_text(x, y + px(5), text=res, anchor="nw", fill=col, font=(FONT, 10, "bold"))
            cv.create_text(W - P - px(8), y + px(6), text=app.ago(c["t"]), anchor="ne", fill=C["dim"], font=(FONT, 8))
            if not c["pvp"]:                                 # NPC: Name (Barbar / Kahar / Fort) + Level, bei Barbaren die Kette des letzten Angriffs
                lv_ = c.get("clvl") or c["lvl"] or 0
                sub = "%s %s%s" % (NPC_ICON.get(c.get("bt"), "🏯"), T("npc_" + str(c.get("bt"))) if T("npc_" + str(c.get("bt"))) != "npc_" + str(c.get("bt")) else c["enemy"],
                                   (" Lv %d" % lv_) if lv_ else "")
                if c.get("chain"):
                    sub += "  ·  🔗 %d" % c["chain"]
            else:
                sub = "%s %s" % (T("kill_count"), "+" + fmt_num(c["kp"], app.cfg["lang"])) if c["pvp"] else \
                      "%s%s" % (c["enemy"] or "NPC", (" Lv %d" % c["lvl"]) if c["lvl"] else "")
            cv.create_text(x, y + px(22), text=sub, anchor="nw", fill=C["text"], font=(FONT, 9, "bold"))
            if c["pvp"] and not more:
                have, need = c.get("parts", (1, 0))
                miss = ("  · %d/%d" % (have, need)) if need and have < need else ""
                cv.create_text(x, y + px(37), text="%s %s · %s%s" % (T("trade"), fmt_trade(c["trade"]), c["enemy"][:14], miss), anchor="nw",
                               fill=C["muted"], font=(FONT, 8))
            elif c["pvp"]:
                lang, R = app.cfg["lang"], W - P - px(8)
                tcol = lambda tr: C["muted"] if tr is None else (C["good"] if tr >= 1 else C["bad"])
                have, need = c.get("parts", (1, 0))
                miss = ("  · %d/%d" % (have, need)) if need and have < need else ""
                # Zeile 3: Trade dieses Berichts  |  Zeile 4: Acclaim + Gegner   –  rechts jeweils Σ = ganzer Marsch im Zeitraum
                ff = set(ov.get("feed_fields") or ["trade", "sum_kp", "sum_trade"])
                l3 = "%s %s" % (T("trade"), fmt_trade(c["trade"])) if "trade" in ff else ""
                cv.create_text(x, y + px(37), text=l3 or (c["enemy"] or "")[:16], anchor="nw", fill=tcol(c["trade"]) if l3 else C["muted"], font=(FONT, 8, "bold" if l3 else "normal"))
                l4 = ("★ +%s · " % fmt_num(c.get("acc", 0), lang) if "acc" in ff else "") + ((c["enemy"] or "")[:11] if l3 else "")
                cv.create_text(x, y + px(52), text=l4, anchor="nw", fill=mcol(app.cfg, "m_acclaim", C["muted"]) if "acc" in ff else C["muted"], font=(FONT, 8))
                if miss:
                    cv.create_text(W - P - px(70), y + px(6), text=miss.strip(" ·"), anchor="ne", fill=C["dim"], font=(FONT, 8))
                if c.get("tkp") is not None:
                    if "sum_kp" in ff:
                        cv.create_text(R, y + px(23), text="Σ " + fmt_num(c["tkp"], lang), anchor="ne", fill=mcol(app.cfg, "m_kp", C["gold"]), font=(FONT, 9, "bold"))
                    if "sum_trade" in ff:
                        cv.create_text(R, y + px(37), text="Σ " + fmt_trade(c.get("ttr")), anchor="ne", fill=tcol(c.get("ttr")), font=(FONT, 8, "bold"))
                    if "sum_acc" in ff:
                        cv.create_text(R, y + px(52), text="Σ ★ " + fmt_num(c.get("tacc", 0), lang), anchor="ne", fill=mcol(app.cfg, "m_acclaim", "#c4a7f0"), font=(FONT, 8, "bold"))
            y += ch + gap


class GearIcons:
    """v1.8.5: Gear-Bilder von der Website (webp) -> PNG im Cache (DATA/gear_icons), im Hintergrund geladen."""
    RAR = {"legendary": "#e8b13a", "epic": "#a855f7", "elite": "#3b82f6", "advanced": "#22c55e", "normal": "#6b7280"}

    def __init__(self, app):
        self.app, self.img, self.busy, self.bad = app, {}, set(), set()
        self.dir = os.path.join(DATA, "gear_icons")

    def path(self, ic, size):
        stem = re.sub(r"[^a-z0-9_]+", "_", os.path.splitext(os.path.basename(str(ic)))[0].lower())[:60]
        return os.path.join(self.dir, "%s_%d.png" % (stem, size))

    def get(self, ic, size):
        """PhotoImage oder None (dann wird gerade geladen bzw. nicht verfuegbar)."""
        if not ic or str(ic).startswith("data:"):
            return None
        k = (ic, size)
        if k in self.img:
            return self.img[k]
        f = self.path(ic, size)
        if os.path.exists(f):
            try:
                self.img[k] = tk.PhotoImage(file=f)
                return self.img[k]
            except tk.TclError:
                self.img[k] = None
                return None
        if k not in self.busy and ic not in self.bad:
            self.busy.add(k)
            threading.Thread(target=self._load, args=(ic, size, f), daemon=True).start()
        return None

    def _load(self, ic, size, f):
        try:
            from PIL import Image
            import io
            src = os.path.join(self.dir, "src_" + os.path.basename(f).rsplit("_", 1)[0] + ".bin")
            if os.path.exists(src):
                raw = open(src, "rb").read()
            else:
                url = str(ic) if str(ic).startswith("http") else self.app.cfg.get("api_base", "https://wiz-fanclub.vercel.app").rstrip("/") + \
                    urllib.parse.quote("/" + str(ic).lstrip("/"))
                req = urllib.request.Request(url, headers={"User-Agent": "WizFanClubApp/" + APP_VERSION})
                with urllib.request.urlopen(req, timeout=20) as r:
                    raw = r.read(2_000_000)
                os.makedirs(self.dir, exist_ok=True)
                open(src, "wb").write(raw)
            im = Image.open(io.BytesIO(raw)).convert("RGBA")
            im.thumbnail((size, size), Image.LANCZOS)
            bg = Image.new("RGBA", (size, size), (17, 23, 37, 255))     # auf Kartenfarbe legen (keine halbtransparenten Kanten)
            bg.alpha_composite(im, ((size - im.width) // 2, (size - im.height) // 2))
            os.makedirs(self.dir, exist_ok=True)
            bg.convert("RGB").save(f, "PNG")
        except Exception as ex:
            self.bad.add(ic)
            log("gear icon %s: %s" % (ic, ex))
        finally:
            self.busy.discard((ic, size))
            try:
                self.app.root.after(0, lambda: self.app.gearwin.draw(True))
            except Exception:
                pass


class GearWin(Float):
    """v1.8.5: Gear-Overlay – je Charakter eine Raute wie im Spiel (Helm oben, Schuhe unten), Stufe I–V, rot = gecrittet, darunter Blaupausen."""
    POS = {"helm": (0, 0), "chest": (0, 2), "weapon": (-1, 3), "gloves": (1, 3), "legs": (0, 4), "acc1": (-1, 5), "acc2": (1, 5), "boots": (0, 6)}
    SHORT = {"de": {"helm": "Helm", "chest": "Brust", "weapon": "Waffe", "gloves": "Hand", "legs": "Bein", "acc1": "Acc1", "acc2": "Acc2", "boots": "Schuh"},
             "en": {"helm": "Helm", "chest": "Chest", "weapon": "Weapon", "gloves": "Gloves", "legs": "Legs", "acc1": "Acc1", "acc2": "Acc2", "boots": "Boots"}}

    def sets(self):
        return self.app.gear_win_sets()

    def draw(self, force=False):
        if not self.win:
            return
        app, ov = self.app, self.app.cfg["overlay"]
        sets = self.sets()
        s_ = int(ov.get("gear_px", 40))
        compact = ov.get("gear_compact", False)
        if compact:
            s_ = max(22, int(s_ * 0.62))
        show_bp = ov.get("gear_bp", True) and not compact
        key = (json.dumps(sets, sort_keys=True, default=str)[:20000], s_, compact, show_bp, app.cfg["lang"], len(app.gearicons.img))
        if key == self._drawn and not force:
            return
        self._drawn = key
        S = px(s_)
        hx, uy = S * 1.08, S * 0.56                          # waagrechter Abstand, halbe Rauten-Stufe
        colw = int(hx * 2 + S + px(14))
        P = px(10)
        head_h = px(30 if not compact else 18)
        dia_h = int(uy * 6 + S)
        sh = self.SHORT.get(app.cfg["lang"], self.SHORT["en"])
        bp_lines = []
        for st in sets:
            parts = ["%s %s" % (sh.get(x.get("s"), x.get("s")), fmt_dec(x.get("bp"), app.cfg["lang"]).rstrip("0").rstrip(",.") or "0")
                     for x in st.get("slots") or [] if x.get("n") and x.get("bp")]
            lines, cur = [], ""
            for p_ in parts:
                t_ = (cur + " · " + p_) if cur else p_
                if len(t_) > max(14, colw // px(6)):
                    lines.append(cur); cur = p_
                else:
                    cur = t_
            if cur:
                lines.append(cur)
            bp_lines.append(lines if show_bp else [])
        nbl = max([len(x) for x in bp_lines] + [0])
        bp_h = (px(14) + nbl * px(13)) if nbl else 0
        n = max(1, len(sets))
        W = P * 2 + n * colw
        H = P * 2 + head_h + dia_h + bp_h
        self.frame(W, H, 14)
        cv = self.cv
        if not sets:
            self.frame(px(240), px(60), 14)
            cv.create_text(px(120), px(30), text=app.t("gear_win_none"), fill=C["dim"], font=(FONT, 9), width=px(220), justify="center")
            return
        for i, st in enumerate(sets):
            x0 = P + i * colw
            cx = x0 + colw / 2
            if i:
                cv.create_line(x0, P + px(4), x0, H - P - px(4), fill="#1c2436")
            name = (st.get("name") or "Set")[:16]
            pct = st.get("pct")
            cv.create_text(cx, P + px(2), text=("⭐ " if st.get("main") else "") + name, anchor="n", fill=C["gold"], font=(FONT, 9 if not compact else 8, "bold"))
            if not compact:
                n_it = len([x for x in st.get("slots") or [] if x.get("n")])
                cv.create_text(cx, P + px(16), text="🔴 %d/%d%s" % (st.get("crit", 0), n_it, ("  ·  %d %%" % round(pct)) if pct is not None else ""),
                               anchor="n", fill=C["muted"], font=(FONT, 8))
            top = P + head_h
            by_s = {x.get("s"): x for x in st.get("slots") or []}
            for sk, (gx, gy) in self.POS.items():
                x = by_s.get(sk) or {}
                lx, ly = cx + gx * hx - S / 2, top + gy * uy
                col = GearIcons.RAR.get(str(x.get("rar") or "").lower(), "#374151") if x.get("n") else "#1f2937"
                rrect(cv, lx, ly, lx + S, ly + S, px(6), fill="#111725", outline=col, width=2)
                if not x.get("n"):
                    cv.create_text(lx + S / 2, ly + S / 2, text=sh.get(sk, sk)[:4], fill="#374151", font=(FONT, 7))
                    continue
                im = app.gearicons.get(x.get("ic"), max(16, S - px(6)))
                if im:
                    cv.create_image(lx + S / 2, ly + S / 2, image=im); cv._imgs.append(im)
                else:
                    cv.create_text(lx + S / 2, ly + S / 2 - px(3), text=(x.get("n") or "?")[:6], fill=C["muted"], font=(FONT, 7), width=S - px(4), justify="center")
                tr = app.ROMAN.get(int(x.get("t") or 0), "")
                if tr and tr != "–":
                    fz = 7 if S < px(34) else 8
                    tw = px(6 + 5 * len(tr))
                    rrect(cv, lx + S / 2 - tw / 2, ly + S - px(12), lx + S / 2 + tw / 2, ly + S - px(1), px(3), fill="#0b0e16", outline="")
                    cv.create_text(lx + S / 2, ly + S - px(6), text=tr, fill="#fde68a", font=(FONT, fz, "bold"))
                r_ = int(x.get("r") or 0)
                if r_ >= 100:
                    cv.create_oval(lx + S - px(11), ly + px(2), lx + S - px(2), ly + px(11), fill="#ef4444", outline="#7f1d1d")
                elif r_ > 0:
                    rrect(cv, lx + S - px(25), ly + px(1), lx + S - px(1), ly + px(12), px(3), fill="#0b0e16", outline="")
                    cv.create_text(lx + S - px(13), ly + px(6), text="%d%%" % r_, fill="#fca5a5", font=(FONT, 7, "bold"))
            if bp_lines[i]:
                yb = top + dia_h + px(6)
                cv.create_text(cx, yb, text="📜 BP", anchor="n", fill=C["muted"], font=(FONT, 7, "bold"))
                for j, ln in enumerate(bp_lines[i]):
                    cv.create_text(cx, yb + px(12) + j * px(13), text=ln, anchor="n", fill=C["text"], font=(FONT, 8))

    def menu(self, e):
        T, app = self.app.t, self.app
        m = tk.Menu(self.win, tearoff=0, bg=C["card"], fg=C["text"], activebackground=C["gold_dim"], activeforeground=C["gold"])
        grps = (app.sync_data().get("groups") or [])
        cur = app.cfg["overlay"].get("gear_grp", "")
        for g in grps:
            m.add_radiobutton(label="🧩 " + str(g.get("name") or "Set"), value=g.get("id"), variable=tk.StringVar(value=cur),
                              command=lambda g=g: app.gear_pick_grp(g.get("id")))
        if grps:
            m.add_separator()
        m.add_command(label="↻ " + T("sync_now"), command=lambda: app.sync_fetch(True))
        m.add_command(label="✕ " + T("menu_hide"), command=lambda: app.sw_set("gear", False))
        m.add_command(label=T("menu_main"), command=app.show_main)
        m.tk_popup(e.x_root, e.y_root)


class NotesWin(Float):
    """v1.8.5: eigenes Notizen-Fenster fuer alle Notizen mit Anzeige „Eigenes Fenster“."""
    def draw(self, force=False):
        if not self.win:
            return
        app, ov = self.app, self.app.cfg["overlay"]
        notes = [n for n in app.notes() if app.note_show(n) == "win"]
        fs = int(ov.get("notes_size", 9))
        Wd = px(int(ov.get("notes_width", 240)))
        key = (json.dumps(notes, sort_keys=True), fs, Wd, app.cfg["lang"])
        if key == self._drawn and not force:
            return
        self._drawn = key
        P, lh = px(10), px(fs + 8)
        rows = []
        for n in notes:
            its = n.get("items") or []
            open_ = [i for i in its if not i.get("done")]
            rows.append(("h", "📝 " + (n.get("title") or "").upper(), "%d/%d" % (len(its) - len(open_), len(its))))
            mx = int(ov.get("notes_max", 8))
            for it in open_[:mx]:
                rows.append(("i", "%d. %s" % (its.index(it) + 1, it.get("t", "")), ""))
            if len(open_) > mx:
                rows.append(("i", "… +%d" % (len(open_) - mx), ""))
            if not open_:
                rows.append(("i", "✔ " + app.t("note_all_done"), ""))
            rows.append(("gap", "", ""))
        if rows:
            rows.pop()
        H = P * 2 + sum(px(6) if r[0] == "gap" else lh for r in rows) if rows else px(50)
        self.frame(Wd, H, 14)
        cv = self.cv
        if not rows:
            cv.create_text(Wd / 2, H / 2, text=app.t("notes_win_none"), fill=C["dim"], font=(FONT, 9))
            return
        y = P
        for kind, a, b in rows:
            if kind == "gap":
                y += px(6); continue
            if kind == "h":
                cv.create_text(P, y, text=a[:30], anchor="nw", fill="#fde68a", font=(FONT, fs, "bold"))
                cv.create_text(Wd - P, y, text=b, anchor="ne", fill=C["dim"], font=(FONT, fs - 1, "bold"))
            else:
                ch = max(6, int((Wd - P * 3) / px(fs * 0.62)))
                cv.create_text(P + px(6), y, text=a[:ch], anchor="nw", fill=C["text"], font=(FONT, fs))
            y += lh

    def menu(self, e):
        T, app = self.app.t, self.app
        m = tk.Menu(self.win, tearoff=0, bg=C["card"], fg=C["text"], activebackground=C["gold_dim"], activeforeground=C["gold"])
        m.add_command(label="📝 " + T("tab_notes"), command=lambda: (app.show_main(), app.go("notes")))
        m.add_command(label="✕ " + T("menu_hide"), command=lambda: app.sw_set("notesw", False))
        m.add_command(label=T("menu_main"), command=app.show_main)
        m.tk_popup(e.x_root, e.y_root)


class AooLiveWin(Float):
    """v1.9.0: Match-Overlay fuer ein AoO-Replay (Punkte, Gebaeude, Maersche, Kills, Teleports, Ticker)."""
    COL = ("#60a5fa", "#f87171")

    def draw(self, force=False):
        if not self.win:
            return
        app = self.app
        L = app.aool
        if not L or not L.get("R"):
            return
        R, lang, T_ = L["R"], app.cfg["lang"], app.t
        t = app.aool_t()
        S = aoo_live_at(R, t)
        key = (L["id"], t // 10, lang, app.aool_mode(), app.cfg["overlay"].get("aool_size", 10))
        if key == self._drawn and not force:
            return
        self._drawn = key
        fs = int(app.cfg["overlay"].get("aool_size", 10))
        W, P, lh = px(16 * fs + 150), px(10), px(fs + 9)
        al = R["al"]
        evs = [e for e in S["ev"] if e[1] != "tp"][-5:]
        H = P * 2 + px(fs + 10) + px(fs * 2 + 22) + px(8) + lh * 6 + px(6) + (lh * len(evs) + px(6) if evs else 0) + lh
        self.frame(W, H, 14)
        cv = self.cv
        y = P
        tag = lambda i: "[%s]" % (al[i]["tag"] if i < len(al) else "?")
        cv.create_text(P, y, text="🏛 %s vs %s" % (tag(0), tag(1)), anchor="nw", fill=C["muted"], font=(FONT, fs - 1, "bold"))
        rem = max(0, 3600 - (t - AOO_CLOCK_OFF) / 10.0)
        clock = "%02d:%02d" % (int(rem) // 60, int(rem) % 60)
        ph = {0: T_("al_ph0"), 1: T_("al_ph1"), 2: T_("al_ph2")}.get(S["phase"], "")
        cv.create_text(W - P, y, text="%s  %s" % (ph, clock), anchor="ne", fill=C["gold"], font=(FONT, fs, "bold"))
        y += px(fs + 10)
        for i in (0, 1):
            x, anc = (P, "nw") if i == 0 else (W - P, "ne")
            cv.create_text(x, y, text=fmt_num_full(S["score"][i], lang), anchor=anc, fill=self.COL[i], font=(FONT, fs + 8, "bold"))
            cv.create_text(x, y + px(fs + 19), text="+%d/min" % S["pm"][i], anchor=anc, fill=C["dim"], font=(FONT, fs - 2, "bold"))
        tot = max(1, S["score"][0] + S["score"][1])
        bx0, bx1, by = W * 0.36, W * 0.64, y + px(fs // 2 + 4)
        rrect(cv, bx0, by, bx1, by + px(6), px(3), fill=self.COL[1], outline="")
        rrect(cv, bx0, by, bx0 + (bx1 - bx0) * S["score"][0] / tot, by + px(6), px(3), fill=self.COL[0], outline="")
        y += px(fs * 2 + 22) + px(8)
        rem_min = max(0.0, rem / 60.0) if app.aool_mode() != "end" else 0
        rows = [(T_("al_bld"), S["bld"][0], S["bld"][1], str), (T_("al_march"), S["alive"][0], S["alive"][1], str),
                (T_("al_lost"), S["beaten"][0], S["beaten"][1], str), (T_("al_kills"), S["kills"][0], S["kills"][1], lambda v: fmt_num(v, lang)),
                (T_("al_tp"), S["tp"][0], S["tp"][1], lambda v: "%d/21" % v),
                (T_("al_proj"), S["score"][0] + S["pm"][0] * rem_min, S["score"][1] + S["pm"][1] * rem_min, lambda v: fmt_num(v, lang))]
        for lab, a, b, f in rows:
            cv.create_text(W / 2, y, text=lab, anchor="n", fill=C["muted"], font=(FONT, fs - 2))
            cv.create_text(P, y, text=f(a), anchor="nw", fill=self.COL[0], font=(FONT, fs - 1, "bold"))
            cv.create_text(W - P, y, text=f(b), anchor="ne", fill=self.COL[1], font=(FONT, fs - 1, "bold"))
            y += lh
        y += px(6)
        if evs:
            cv.create_line(P, y - px(3), W - P, y - px(3), fill="#2a2f3a")
            ch = max(10, int((W - P * 2) / px(fs * 0.58)))
            for e in reversed(evs):
                r_ = max(0, 3600 - (e[0] - AOO_CLOCK_OFF) / 10.0)
                txt, col = app.aool_evtext(e, R)
                cv.create_text(P, y, text=("%02d:%02d " % (int(r_) // 60, int(r_) % 60) + txt)[:ch], anchor="nw", fill=col, font=(FONT, fs - 2))
                y += lh
            y += px(6)
        md = app.aool_mode()
        foot = {"end": "🏁 " + T_("al_m_end"), "sync": "⏱ %s× · %s" % (L.get("speed", 1), T_("al_m_sync")),
                "ocr": "👁 %s× · %s" % (L.get("speed", 1), T_("al_m_ocr")), "pause": "⏸ " + T_("al_m_pause")}.get(md, "")
        cv.create_text(W / 2, H - P, text=foot, anchor="s", fill=C["dim"], font=(FONT, fs - 3))

    def menu(self, e):
        T, app = self.app.t, self.app
        m = tk.Menu(self.win, tearoff=0, bg=C["card"], fg=C["text"], activebackground=C["gold_dim"], activeforeground=C["gold"])
        m.add_command(label="🏛 " + T("tab_aoo"), command=lambda: (app.show_main(), app.go("aoo")))
        for sp in (1, 2, 4, 8):
            m.add_command(label="⏩ %d×" % sp, command=lambda sp=sp: app.aool_speed(sp))
        m.add_command(label="⏯ " + T("al_pause"), command=app.aool_toggle_pause)
        m.add_command(label="🏁 " + T("al_end"), command=app.aool_end)
        m.add_command(label="✕ " + T("al_close"), command=app.aool_close)
        m.tk_popup(e.x_root, e.y_root)


class AooFeedWin(Float):
    """v1.9.1: Live-Feed zum Replay – was machen die Maersche gerade, wohin sind sie unterwegs, wo wird gekaempft, was ist zuletzt passiert."""

    def pos(self):
        p = self.app.cfg["overlay"].get("pos_" + self.key)
        if p:
            return int(p[0]), int(p[1])
        x, y = self.app.aoolwin.pos()                        # beim ersten Mal rechts neben dem Match-Overlay
        w = self.app.aoolwin.win
        return x + (w.winfo_width() if w and w.winfo_width() > 50 else px(320)) + px(10), y

    def draw(self, force=False):
        if not self.win:
            return
        app = self.app
        L = app.aool
        if not L or not L.get("R"):
            return
        R, lang, T_, ov = L["R"], app.cfg["lang"], app.t, app.cfg["overlay"]
        t = app.aool_t()
        fs, nev = int(ov.get("aoof_size", 10)), int(ov.get("aoof_n", 8))
        key = (L["id"], t // 10, lang, app.aool_mode(), fs, nev, ov.get("aoof_tp", True))
        if key == self._drawn and not force:
            return
        self._drawn = key
        F = aoo_feed_at(R, t, nev, ov.get("aoof_tp", True))
        al, st = R["al"], F["st"]
        W, P, lh = px(20 * fs + 150), px(10), px(fs + 9)
        dest, fz = F["dest"][:6], F["fz"][:4]
        end = app.aool_mode() == "end"
        H = P * 2 + px(fs + 12) + lh * 6 + px(6)
        H += (lh * (1 + max(1, len(dest))) + px(8)) + (lh * (1 + max(1, len(fz))) + px(8)) + lh + lh * max(1, len(F["ev"])) + px(4)
        self.frame(W, H, 14)
        cv, y = self.cv, P
        COL = AooLiveWin.COL
        tag = lambda i: "[%s]" % (al[i]["tag"] if 0 <= i < len(al) else "?")
        rem = max(0, 3600 - (t - AOO_CLOCK_OFF) / 10.0)
        cv.create_text(P, y, text="📡 " + T_("af_title"), anchor="nw", fill=C["text"], font=(FONT, fs, "bold"))
        cv.create_text(W - P, y, text=("🏁 " if end else "") + "%02d:%02d" % (int(rem) // 60, int(rem) % 60), anchor="ne", fill=C["gold"], font=(FONT, fs, "bold"))
        y += px(fs + 12)
        for k, ic in (("go", "🏃"), ("fight", "⚔"), ("stand", "🛡"), ("back", "↩"), ("gat", "⛏"), ("tr", "👥")):
            f = (lambda v: fmt_num(v, lang)) if k == "tr" else str
            cv.create_text(P, y, text=f(st[k][0]), anchor="nw", fill=COL[0], font=(FONT, fs, "bold"))
            cv.create_text(W - P, y, text=f(st[k][1]), anchor="ne", fill=COL[1], font=(FONT, fs, "bold"))
            cv.create_text(W / 2, y, text="%s  %s" % (ic, T_("af_" + k)), anchor="n", fill=C["muted"], font=(FONT, fs - 1))
            y += lh
        y += px(6)

        def head(txt):
            nonlocal y
            cv.create_line(P, y - px(3), W - P, y - px(3), fill="#2a2f3a")
            cv.create_text(P, y, text=txt, anchor="nw", fill=C["dim"], font=(FONT, fs - 2, "bold")); y += lh

        def row(z, a, b):
            nonlocal y
            nm, sd = app.aool_zone(R, z)
            it = cv.create_text(P, y, text=nm, anchor="nw", fill=C["text"], font=(FONT, fs - 1))
            if sd in (0, 1):
                cv.create_text(cv.bbox(it)[2] + px(5), y + px(1), text=T_("af_side", a=al[sd]["tag"] if sd < len(al) else "?"), anchor="nw", fill=COL[sd], font=(FONT, fs - 3))
            x1 = W - P - px(2.6 * fs)
            cv.create_text(x1 - px(6), y, text=str(a), anchor="ne", fill=COL[0], font=(FONT, fs, "bold"))
            cv.create_text(x1, y, text=":", anchor="n", fill=C["dim"], font=(FONT, fs, "bold"))
            cv.create_text(W - P, y, text=str(b), anchor="ne", fill=COL[1], font=(FONT, fs, "bold"))
            y += lh
        head("🎯 " + T_("af_dest"))
        for z, a, b in dest:
            row(z, a, b)
        if not dest:
            cv.create_text(P, y, text="–", anchor="nw", fill=C["dim"], font=(FONT, fs - 1)); y += lh
        y += px(8)
        head("💥 " + T_("af_fz"))
        for a, b, z in fz:
            row(z, a, b)
        if not fz:
            cv.create_text(P, y, text=T_("af_nofight"), anchor="nw", fill=C["dim"], font=(FONT, fs - 1)); y += lh
        y += px(8)
        head("🕑 " + T_("af_ev"))
        ch = max(12, int((W - P * 2) / px(fs * 0.58)))
        for e in reversed(F["ev"]):
            r_ = max(0, 3600 - (e[0] - AOO_CLOCK_OFF) / 10.0)
            txt, col = app.aool_evtext(e, R)
            cv.create_text(P, y, text=("%02d:%02d " % (int(r_) // 60, int(r_) % 60) + txt)[:ch], anchor="nw", fill=col, font=(FONT, fs - 2))
            y += lh
        if not F["ev"]:
            cv.create_text(P, y, text="–", anchor="nw", fill=C["dim"], font=(FONT, fs - 1))

    def menu(self, e):
        T, app = self.app.t, self.app
        m = tk.Menu(self.win, tearoff=0, bg=C["card"], fg=C["text"], activebackground=C["gold_dim"], activeforeground=C["gold"])
        m.add_command(label="🏛 " + T("tab_aoo"), command=lambda: (app.show_main(), app.go("aoo")))
        m.add_command(label="⏯ " + T("al_pause"), command=app.aool_toggle_pause)
        m.add_command(label="✕ " + T("af_hide"), command=lambda: app.aool_opt("aoof_win", False))
        m.tk_popup(e.x_root, e.y_root)


class TimerWin(Float):
    """Eigenes Timer-Overlay: laufende Timer als Zahl, Balken oder beides. Ziehen = verschieben, Rechtsklick = Timer starten/stoppen.
    only = None: alle Timer in einem Fenster · only = Timer-Nr.: nur dieser Timer (jeder Timer einzeln verschiebbar)."""
    only = None
    akey = "tm"

    def pos(self):
        p = self.app.cfg["overlay"].get("pos_" + self.key)
        if p:
            return int(p[0]), int(p[1])
        bx, by = self.app.tmwin.pos() if self is not self.app.tmwin else (px(40), px(300))
        if self.only is None:
            return bx, by
        keys = [r["p"] for r in self.app.timers_run()]
        i = keys.index(self.only) if self.only in keys else 0
        return bx, by + i * px(40)                          # neue Einzel-Fenster untereinander

    def draw(self, force=False):
        if not self.win:
            return
        app, T, ov = self.app, self.app.t, self.app.cfg["overlay"]
        now = time.time()
        lines = app.timer_lines(full=True)
        if self.only is not None:
            lines = [l for l in lines if l[5] == self.only]
        st, fs, W = ov.get("tm_style", "both"), int(ov.get("tm_size", 10)), px(int(ov.get("tm_width", 220)))
        key = (tuple((l[0], l[1], l[2], l[3], round(l[4], 3), app.tm_color(l[6], l[3], now)) for l in lines), st, fs, W,
               int(now * 2) % 2 if any(l[3] for l in lines) else 0, app.compact)
        if key == self._drawn and not force:
            return
        self._drawn = key
        f = fnt(FONT, fs, "bold")
        lh = f.metrics("linespace")
        rowh = lh + (px(8) if st in ("bar", "both") else 0) + px(6)
        P = px(8)
        need = max([f.measure("%s %s" % (l[0], l[1])) + f.measure(l[2]) + px(18) + 2 * P for l in lines] or [0])
        W = max(W, need)                                     # lange Namen (z. B. Flagge mit Koordinaten) -> Fenster breiter
        H = P * 2 + max(1, len(lines)) * rowh
        self.frame(W, H, 12)
        cv = self.cv
        if not lines:
            cv.create_text(W / 2, H / 2, text="⏱ " + T("tm_none"), fill=C["dim"], font=(FONT, fs))
            return
        y = P
        for ico, name, txt, fin, frac, _p, left in lines:
            col = app.tm_color(left, fin, now)
            cv.create_text(P + px(2), y, text="%s %s" % (ico, name), anchor="nw", fill=col, font=f)
            if st in ("num", "both") or fin:
                cv.create_text(W - P - px(2), y, text=txt, anchor="ne", fill=col, font=f)
            if st in ("bar", "both"):
                by = y + lh + px(2)
                rrect(cv, P, by, W - P, by + px(6), px(3), fill="#1c2436", outline="")
                if frac > 0:
                    rrect(cv, P, by, P + max(px(6), (W - 2 * P) * frac), by + px(6), px(3), fill=col, outline="")
            y += rowh

    def menu(self, e):
        T = self.app.t
        m = tk.Menu(self.win, tearoff=0, bg=C["card"], fg=C["text"], activebackground=C["gold_dim"], activeforeground=C["gold"])
        self.app.timer_menu(m)
        if self.only is not None:
            m.add_command(label="■ " + T("tm_stop_one"), command=lambda: self.app.timer_stop(self.only))
        if self.app.timers_run():
            m.add_separator(); m.add_command(label="■ " + T("tm_stop_all"), command=lambda: self.app.timer_stop(None))
        m.add_separator()
        m.add_command(label="✕ " + T("menu_hide"), command=lambda: (self.app.set_opt("tm_win", False), self.app.apply_windows()))
        m.tk_popup(e.x_root, e.y_root)


class MarchWin(Float):
    """Marsch-Leiste: Werte neben der Marsch-Liste im Spiel (wie in deinem Bild 2) – Werte frei waehlbar."""
    VALS = {"kp_all": ("Σ", "gold"), "kp": ("⚔", "gold"), "acc_all": ("✪", "text"), "acc": ("★", "text"), "kills": ("☠", "text"), "trade": ("⚖", None),
            "dead": ("💀", "text"), "n": ("#", "muted")}
    PVE_VALS = ["lvl", "avg", "last", "today", "gems", "ap", "run", "waste"]     # Offseason: frei waehlbar (Overlay → Märsche)

    def draw(self, force=False):
        if not self.win:
            return
        app, T, ov = self.app, self.app.t, self.app.cfg["overlay"]
        rows = getattr(app, "_marches", [])
        vals = [v for v in (ov.get("march_vals") or ["kp", "trade"]) if v in self.VALS][:4]
        pvals = [v for v in (ov.get("march_pve_vals") or ["lvl", "avg", "today", "waste"]) if v in self.PVE_VALS][:5]
        gapy = px(int(ov.get("march_gap", 96)))
        isz, one = int(ov.get("march_icon_px", ov.get("icon_px", 32))), ov.get("hero_one", False)
        key = (TRADE_FMT.get("kind"), tuple((r["k"], r["kp"], r["own"], r["en"], r.get("acc"), r.get("kills"), r.get("dead"), r.get("n"), r.get("pve"), r.get("lvl"),
                      r.get("chain"), r.get("today"), round(r.get("apw", 0)), round(r.get("avg", 0), 1), round(r.get("ap", 0)), r.get("t0")) for r in rows),
               gapy, tuple(vals), tuple(pvals), app.cfg["lang"],
               ov.get("march_icons", True), ov.get("icons", True), round(getattr(app, "_chain_avg", 0), 1), isz, one, TRADE_FMT["v"])
        if key == self._drawn and not force:
            return
        self._drawn = key
        lh = px(17)
        lang = app.cfg["lang"]
        rh = max(px(isz + 12), px(10) + lh * max(len(vals), len(pvals) if any(r.get("pve") for r in rows) else 1))
        pic_w = (isz + (0 if one else int(isz * 0.75))) if ov.get("march_icons", True) else 0
        # Breite nach dem laengsten Text -> nichts wird abgeschnitten
        fb = fnt(FONT, 10, "bold")
        texts = [self.pve_line(r, v, lang)[1] for r in rows if r.get("pve") and r.get("k") for v in pvals]
        texts += ["%s %s" % (self.VALS[v][0], fmt_num(r.get(v, 0) or 0, lang)) for r in rows if r.get("k") and not r.get("pve") for v in vals if v not in ("trade", "n")]
        texts += ["⚖ " + fmt_trade(None), "🔗 %s 0,0" % T("chain_avg")]
        tw = max([fb.measure(t_) for t_ in texts] + [px(90)])
        W = px(pic_w + 12) + tw + px(30)
        any_pve = any(r.get("pve") and r.get("k") for r in rows)
        top = px(26) if any_pve else 0                         # Kopf: Durchschnitts-Kette (nur wenn ein Marsch Barbaren macht)
        H = top + ((len(rows) - 1) * max(gapy, rh + px(4)) + rh if rows else rh)
        cv = self.cv
        cv.delete("all"); cv._imgs = []
        cv.configure(width=W + 1, height=H + 1)
        if not any(r["k"] for r in rows):
            rows = []
        if not rows:
            rrect(cv, 0, 0, W, rh, px(12), fill="#090c13", outline="#4a3a10")
            cv.create_text(W / 2, rh / 2, text=T("march_empty"), fill=C["dim"], font=(FONT, 8))
            return
        if any_pve:
            rrect(cv, 0, 0, W, top - px(4), px(9), fill="#0d1320", outline="#1e3a52")
            cv.create_text(W / 2, (top - px(4)) / 2, text="🔗 %s %s" % (T("chain_avg"), ("%.1f" % app._chain_avg).replace(".", ",") if lang == "de" else "%.1f" % app._chain_avg),
                           fill="#7dd3fc", font=(FONT, 9, "bold"))
        for i, r in enumerate(rows):
            y = top + i * max(gapy, rh + px(4))
            if not r["k"]:                                 # leerer Platz: nur dezenter Rahmen
                rrect(cv, 0, y, W, y + rh, px(12), fill="#090c13", outline="#1c2436")
                cv.create_text(W / 2, y + rh / 2, text="–", fill=C["dim"], font=(FONT, 10, "bold"))
                cv.create_text(W - px(8), y + px(7), text=str(r["slot"]), anchor="ne", fill=C["dim"], font=(FONT, 8, "bold"))
                continue
            rrect(cv, 0, y, W, y + rh, px(12), fill="#090c13", outline="#4a3a10")
            tx0 = px(pic_w + 12)
            if ov.get("march_icons", True):                # beide Kommandanten: Haupt vorne, Zweit leicht dahinter
                hero_pair(cv, app, px(5), y + (rh - px(isz)) / 2, r["k"], isz, one)
            else:
                tx0 = px(12)
            tr = trade_of(r)
            if r.get("pve"):                                   # Barbaren-Marsch: Werte frei waehlbar (Overlay → Märsche)
                yy = y + (rh - lh * len(pvals)) / 2
                for j, v in enumerate(pvals):
                    ico, txt, col = self.pve_line(r, v, lang)
                    cv.create_text(tx0, yy, text=txt if ov.get("icons", True) else txt.split(" ", 1)[-1], anchor="nw", fill=col,
                                   font=(FONT, 10 if j == 0 else 9, "bold"))
                    yy += lh
                cv.create_text(W - px(8), y + px(7), text=str(r["slot"]), anchor="ne", fill=C["dim"], font=(FONT, 8, "bold"))
                continue
            yy = y + (rh - lh * len(vals)) / 2
            for v in vals:
                ico, colk = self.VALS[v]
                if v == "trade":
                    txt, col = fmt_trade(tr), (C["good"] if (tr is not None and tr >= 1) else (C["bad"] if tr is not None else C["dim"]))
                elif v == "n":
                    txt, col = "%d %s" % (r.get("n", 0), T("mt_n")), C["muted"]
                else:
                    txt, col = fmt_num(r.get(v, 0), lang), mcol(app.cfg, {"kp": "m_kp", "kp_all": "m_kp_all", "acc": "m_acclaim", "acc_all": "m_acc_all", "dead": "m_dead"}.get(v, ""), C[colk])
                cv.create_text(tx0, yy, text=("%s %s" % (ico, txt)) if ov.get("icons", True) else txt, anchor="nw", fill=col,
                               font=(FONT, 10 if v == vals[0] else 9, "bold"))
                yy += lh
            cv.create_text(W - px(8), y + px(7), text=str(r["slot"]), anchor="ne", fill=C["dim"], font=(FONT, 8, "bold"))

    def pve_line(self, r, v, lang):
        T = self.app.t
        if v == "lvl":
            return "⭐", "⭐ " + ("Lv %d" % r["lvl"] if r.get("lvl") else "Lv –"), "#7dd3fc"
        if v == "avg":
            return "🔗", "🔗 Ø %s" % fmt_dec(r.get("avg", 0), lang), "#7dd3fc"
        if v == "last":
            return "🔗", "🔗 %s %d" % (T("pv_last_s"), r.get("chain", 0)), C["text"]
        if v == "today":
            return "🪓", "🪓 %s %s" % (fmt_num(r.get("today", 0), lang), T("today_s")), C["muted"]
        if v == "ap":
            return "🧪", "🧪 %s AP" % fmt_num(round(r.get("ap", 0)), lang), "#a5f3fc"
        if v == "gems":
            g = r.get("gems")
            return "💎", "💎 %s %s" % (fmt_num(round(g), lang) if g is not None else "–", T("today_s")), "#c4b5fd"
        if v == "run":
            t0 = r.get("t0")
            return "🧪", "🧪 %s AP · %s" % (fmt_num(round(r.get("run_ap", 0)), lang), time.strftime("%H:%M", time.localtime(t0)) if t0 else "–"), C["muted"]
        if v == "waste":
            w = round(r.get("apw", 0))
            return "🗑", "🗑 %s AP %s" % (fmt_num(w, lang), T("waste_s")), C["bad"] if w >= 1 else C["dim"]
        return "", "", C["text"]

    def menu(self, e):
        """Rechtsklick auf eine Zeile: festlegen, welcher Marsch dort steht."""
        app, T = self.app, self.app.t
        gapy = px(int(app.cfg["overlay"].get("march_gap", 96)))
        top = px(26) if any(r.get("pve") and r.get("k") for r in getattr(app, "_marches", [])) else 0
        idx = max(0, int((e.y - top) // max(gapy, px(44))))
        m = app.slot_menu(self.win, idx)
        m.add_separator()
        rows = getattr(app, "_marches", [])
        if idx < len(rows) and rows[idx].get("k"):
            m.add_command(label="🔍 " + T("md_title"), command=lambda k=rows[idx]["k"]: app.march_details(k))
        m.add_command(label="✕ " + T("menu_hide"), command=lambda: app.set_module("march", False))
        m.tk_popup(e.x_root, e.y_root)


class Toast:
    """Kurze Meldung nach jedem Kampf: gleitet rein, bleibt 3 s, blendet aus."""
    def __init__(self, app):
        self.app, self.win = app, None

    def show(self, c):
        T = self.app.t
        col = C["bad"] if c.get("dead_march") else self.app.popup_col("battle", C["good"])
        line1 = ("⚔ " + (T("defeat") if c.get("dead_march") else T("victory"))) if c["pvp"] else ("🪓 " + (c["enemy"] or "NPC") + ((" Lv %d" % c["lvl"]) if c["lvl"] else ""))
        line2 = ("+%s KP  ·  %s %s" % (fmt_num(c["kp"], self.app.cfg["lang"]), T("trade"), fmt_trade(c["trade"]))) if c["pvp"] else \
                (T("victory") if c["win"] else T("defeat"))
        if c.get("marches", 1) > 1:
            line2 += "  ·  %d %s" % (c["marches"], T("feed_marches"))
        self.app.alert_sound("dead_march" if c.get("dead_march") else "battle")
        self.pop(line1, line2, col, hero=c["h"][0], kind="battle")

    def _next(self):
        q = getattr(self, "queue", [])
        if q and not (self.win and time.time() - getattr(self, "_shown", 0) < getattr(self, "_cur_dur", self.dur()) + 0.6):
            self.pop(*q.pop(0))

    def dur(self, kind=None):
        al = self.app.cfg["alerts"]
        d = (al.get("pop_durs") or {}).get(kind) if kind else None      # je Pop-up-Art eigene Anzeigedauer
        return max(1.0, float(d or al.get("pop_dur", 5) or 5))

    def pos_of(self, kind):
        ov = self.app.cfg["overlay"]
        return (ov.get("pos_toasts") or {}).get(kind) if kind else None

    def place_mode(self, kind=None):
        """Pop-up-Position einstellen: Beispiel-Pop-up erscheint, mit der Maus ziehen, mit „Fertig“ speichern (je Pop-up-Art)."""
        app, T = self.app, self.app.t
        if getattr(self, "_pw", None):
            try:
                self._pw.destroy()
            except tk.TclError:
                pass
        w = self._pw = tk.Toplevel(app.root)
        w.overrideredirect(True); w.attributes("-topmost", True); w.configure(bg="#0b0f19")
        f = tk.Frame(w, bg="#0b0f19", highlightthickness=2, highlightbackground=C["gold"], padx=px(14), pady=px(8)); f.pack()
        tk.Label(f, text="✥ " + T("toast_drag"), bg="#0b0f19", fg=C["gold"], font=(FONT, 13, "bold")).pack(anchor="w")
        tk.Label(f, text=T("toast_drag2"), bg="#0b0f19", fg=C["text"], font=(FONT, 10)).pack(anchor="w")
        Btn(f, "✔ " + T("done"), lambda: done(), small=True).pack(anchor="e", pady=(px(6), 0))
        sw = app.root.winfo_screenwidth()
        pos = self.pos_of(kind) or app.cfg["overlay"].get("pos_toast") or [int((sw - px(320)) / 2), px(70)]
        w.geometry("+%d+%d" % (int(pos[0]), int(pos[1])))
        st = {}

        def start(e):
            st["d"] = (e.x_root - w.winfo_x(), e.y_root - w.winfo_y())

        def move(e):
            if "d" in st:
                w.geometry("+%d+%d" % (e.x_root - st["d"][0], e.y_root - st["d"][1]))

        def save(_e=None):
            w.update_idletasks()
            p_ = [w.winfo_rootx(), w.winfo_rooty()]
            if kind:
                app.cfg["overlay"].setdefault("pos_toasts", {})[kind] = p_
            else:
                app.cfg["overlay"]["pos_toast"] = p_
            save_cfg(app.cfg)                                  # sofort gespeichert

        def done():
            save()
            w.destroy(); self._pw = None
            app.test_popups(only=kind or "battle")
        for wid in (w, f) + tuple(f.winfo_children()[:2]):
            wid.bind("<ButtonPress-1>", start); wid.bind("<B1-Motion>", move); wid.bind("<ButtonRelease-1>", save)

    def show_msg(self, icon, title, sub, col, kind=None):
        """Gleiches Pop-up wie nach einem Kampf, fuer Nachrichten (z. B. Lost Kingdom S+)."""
        self.pop(title, sub, col, icon=icon, kind=kind)

    def pop(self, line1, line2, col, hero=None, icon=None, kind=None):
        app, T = self.app, self.app.t
        if not app.ov_on():
            return
        if self.win and time.time() - getattr(self, "_shown", 0) < getattr(self, "_cur_dur", self.dur()) + 0.6:      # laeuft noch eins -> danach zeigen
            q = self.__dict__.setdefault("queue", [])
            if len(q) < 4:
                q.append((line1, line2, col, hero, icon, kind))
            app.root.after(int((getattr(self, "_cur_dur", self.dur()) + 0.7 - (time.time() - self._shown)) * 1000), self._next)
            return
        self._shown = time.time()
        self._cur_dur = self.dur(kind)
        if self.win:
            try:
                self.win.destroy()
            except tk.TclError:
                pass
        w = self.win = tk.Toplevel(app.root)
        w.overrideredirect(True); w.attributes("-topmost", True); w.attributes("-alpha", 0.0)
        bg = C["key"] if IS_WIN else C["side"]
        w.configure(bg=bg)
        if IS_WIN:
            try:
                w.attributes("-transparentcolor", C["key"])
            except tk.TclError:
                pass
        cv = tk.Canvas(w, bg=bg, highlightthickness=0); cv.pack()
        f1, f2 = fnt(FONT, 13, "bold"), fnt(FONT, 10, "bold")
        W = max(f1.measure(line1), f2.measure(line2)) + px(90)
        H = px(62)
        cv.configure(width=W + 1, height=H + 1)
        rrect(cv, 0, 0, W, H, px(18), fill="#0b0f19", outline=col, width=2)
        if hero:
            hero_badge(cv, app, px(12), (H - px(32)) / 2, hero, size=32)
        else:
            cv.create_oval(px(12), (H - px(34)) / 2, px(46), (H + px(34)) / 2, fill="#141a28", outline=col, width=2)
            cv.create_text(px(29), H / 2, text=icon or "!", fill=col, font=(FONT, 14, "bold"))
        cv.create_text(px(56), px(10), text=line1, anchor="nw", fill=col, font=f1)
        cv.create_text(px(56), px(34), text=line2, anchor="nw", fill=C["text"], font=f2)
        sw = app.root.winfo_screenwidth()
        x, y1 = int((sw - W) / 2), px(70)
        pos = self.pos_of(kind) or app.cfg["overlay"].get("pos_toast")
        if pos:
            x, y1 = int(pos[0]), int(pos[1])
        w.geometry("+%d+%d" % (x, y1 - px(20)))
        if IS_WIN:
            w.after(50, lambda: win_exstyle(w, True))          # Pop-up ist immer durchklickbar
        a = float(app.cfg["overlay"].get("alpha_toast", app.cfg["overlay"].get("alpha", 0.9)))
        steps = 8

        def anim(i=0):
            try:
                if i <= steps:                                   # rein gleiten + einblenden
                    w.attributes("-alpha", a * i / steps); w.geometry("+%d+%d" % (x, y1 - px(20) + px(20) * i // steps))
                    w.after(25, lambda: anim(i + 1))
                elif i == steps + 1:
                    w.after(int(self._cur_dur * 1000), lambda: anim(i + 1))   # so lange bleibt das Pop-up (je Art einstellbar, Standard 5 s)
                elif i <= steps * 2 + 2:                         # ausblenden
                    w.attributes("-alpha", a * (steps * 2 + 2 - i) / steps)
                    w.after(35, lambda: anim(i + 1))
                else:
                    w.destroy()
                    if self.win is w:
                        self.win = None
            except tk.TclError:
                pass
        anim()


class Banner:
    """Warnung am oberen Bildschirmrand (z. B. Lazarett 85 %): breiter Balken, blinkt, verschwindet nach ein paar Sekunden."""
    def __init__(self, app):
        self.app, self.win = app, None

    def show(self, text, col="#f97316", secs=12):
        app = self.app
        self.hide()
        if not app.ov_on():
            return
        w = self.win = tk.Toplevel(app.root)
        w.overrideredirect(True); w.attributes("-topmost", True)
        sw = app.root.winfo_screenwidth()
        W, H = min(px(900), sw - px(40)), px(46)
        w.geometry("%dx%d+%d+%d" % (W, H, (sw - W) // 2, px(6)))
        cv = tk.Canvas(w, width=W, height=H, bg="#120a04", highlightthickness=0); cv.pack()
        cv.create_rectangle(1, 1, W - 2, H - 2, outline=col, width=3)
        tid = cv.create_text(W / 2, H / 2, text=text, fill=col, font=(FONT, 15, "bold"))
        if IS_WIN:
            w.after(50, lambda: win_exstyle(w, True))
        end = time.time() + secs

        def blink(i=0):
            try:
                if time.time() > end or self.win is not w:
                    if self.win is w:
                        self.hide()
                    return
                cv.itemconfigure(tid, fill=col if i % 2 == 0 else "#ffffff")
                w.attributes("-alpha", 0.95 if i % 2 == 0 else 0.75)
                w.after(450, lambda: blink(i + 1))
            except tk.TclError:
                pass
        blink()

    def hide(self):
        if self.win:
            try:
                self.win.destroy()
            except tk.TclError:
                pass
            self.win = None


class LeadBanner:
    """📢 Leadership-Nachricht oben am Bildschirm: Titel, Text, Countdown – verschwindet nach Ablauf (Klick = schliessen)."""
    def __init__(self, app):
        self.app, self.win = app, None

    def show(self, title, sub="", end_ts=None):
        app = self.app
        self.hide()
        if not app.ov_on():
            return
        w = self.win = tk.Toplevel(app.root)
        w.overrideredirect(True); w.attributes("-topmost", True)
        sw = app.root.winfo_screenwidth()
        W, H = min(px(760), sw - px(40)), px(74 if sub else 56)
        w.geometry("%dx%d+%d+%d" % (W, H, (sw - W) // 2, px(58)))
        col = "#f97316"
        cv = tk.Canvas(w, width=W, height=H, bg="#120a04", highlightthickness=0, cursor="hand2"); cv.pack()
        cv.create_rectangle(1, 1, W - 2, H - 2, outline=col, width=3)
        cv.create_text(px(18), px(20), text="📢 " + title, fill=col, font=(FONT, 14, "bold"), anchor="w", width=W - px(150))
        if sub:
            cv.create_text(px(18), px(48), text=sub, fill="#e5e7eb", font=(FONT, 10), anchor="w", width=W - px(150))
        cd = cv.create_text(W - px(44), H / 2, text="", fill="#ffffff", font=(FONT, 20, "bold"), anchor="e")
        xb = cv.create_text(W - px(16), px(14), text="✕", fill="#fca5a5", font=(FONT, 13, "bold"))   # v1.8.4: selbst wegklicken
        cv.bind("<Button-1>", lambda e=None: self.hide())
        end = end_ts or (time.time() + 60)
        vis_end = time.time() + max(3, int(app.cfg.get("lead_secs", 10) or 10))   # nur kurz einblenden, Countdown laeuft im Timer weiter

        def tick(i=0):
            try:
                if self.win is not w:
                    return
                left = end - time.time()
                if left <= 0 or time.time() >= vis_end:
                    self.hide()
                    if end_ts and left <= 0 and not getattr(app, "_lead_in_timer", False):
                        app.edge_alarm("lead"); app.alert_sound("lead")
                    return
                if end_ts:
                    cv.itemconfigure(cd, text=fmt_dur(left), fill="#ef4444" if left <= 10 else ("#fb923c" if left <= 60 else "#ffffff"))
                w.attributes("-alpha", 0.96 if (i % 2 == 0 or left > 10) else 0.8)
                w.after(500, lambda: tick(i + 1))
            except tk.TclError:
                pass
        tick()

    def hide(self):
        if self.win:
            try:
                self.win.destroy()
            except tk.TclError:
                pass
            self.win = None


class ScreenBorder:
    """Farbiger, blinkender Rahmen um den ganzen Bildschirm (z. B. lila, wenn Truppen im Lazarett gestorben sind). Durchklickbar."""
    def __init__(self, app):
        self.app, self.wins = app, []

    def show(self, col="#a855f7", secs=60, th=None):
        app = self.app
        self.hide()
        if not app.ov_on():
            return
        sw, sh = app.root.winfo_screenwidth(), app.root.winfo_screenheight()
        th = th or px(10)
        for g in ((sw, th, 0, 0), (sw, th, 0, sh - th), (th, sh, 0, 0), (th, sh, sw - th, 0)):
            w = tk.Toplevel(app.root)
            w.overrideredirect(True); w.attributes("-topmost", True); w.configure(bg=col)
            w.geometry("%dx%d+%d+%d" % g)
            if IS_WIN:
                w.after(50, lambda w=w: win_exstyle(w, True))
            self.wins.append(w)
        end = time.time() + secs

        def blink(i=0):
            if not self.wins:
                return
            if time.time() > end:
                self.hide(); return
            for w in self.wins:
                try:
                    w.attributes("-alpha", 0.9 if i % 2 == 0 else 0.35)
                except tk.TclError:
                    pass
            app.root.after(500, lambda: blink(i + 1))
        blink()

    def hide(self):
        for w in self.wins:
            try:
                w.destroy()
            except tk.TclError:
                pass
        self.wins = []


# ---------------------------------------------------------------- Tastenkuerzel (funktionieren auch im Spiel)
TM_MAX = 15                       # v1.8: bis zu 15 normale Timer und 15 Gems-Timer (eigene hinzufuegen)
HOTKEYS = [("O", "hk_overlay"), ("R", "hk_reset"), ("D", "hk_click"), ("K", "hk_compact"), ("M", "hk_sound"), ("G", "hk_gear"), ("N", "hk_notes"), ("S", "hk_scan")] + \
          [(str(i + 1) if i < 7 else "", "hk_t%d" % i) for i in range(TM_MAX)] + \
          [("F", "hk_flag"), ("B", "hk_fort")] + [("", "hk_g%d" % i) for i in range(TM_MAX)]          # Gems-Timer: ohne Standard-Taste
TIMER_DEFAULT = [{"n": "Farm", "i": "🌾", "m": 90}, {"n": "RSS", "i": "🌾", "m": 120}, {"n": "Timer", "i": "⏱", "m": 10},
                 {"n": "Buff", "i": "⚔", "m": 120}, {"n": "Rally", "i": "🚩", "m": 5}, {"n": "Heilen", "i": "🏥", "m": 30}, {"n": "Timer 7", "i": "⏱", "m": 15}]
GEM_NODES = [10, 20, 30, 40]
GEM_DEFAULT = [{"n": "Gems %d" % (i + 1), "i": "💎", "lv": {"1": 3600, "2": 4500, "3": 5400, "4": 6300}, "last": "3"} for i in range(7)]   # 7 Gems-Maersche, Zeit je Minen-Level


def parse_dur(txt, dflt=None):
    """Zeit-Eingabe -> Sekunden. '85' = 85 Min. · '85:30' / '85,30' / '85.30' = 85 Min. 30 Sek. · '1:25:30' = 1 Std. 25 Min. 30 Sek."""
    parts = [p for p in re.split(r"[:.,]", str(txt or "").strip()) if p.strip() != ""]
    try:
        n = [int(p.strip()) for p in parts]
    except ValueError:
        return dflt
    if not n or any(x < 0 for x in n):
        return dflt
    if len(n) == 1:
        sec = n[0] * 60
    elif len(n) == 2:
        sec = n[0] * 60 + n[1]
    else:
        sec = n[-3] * 3600 + n[-2] * 60 + n[-1]
    return max(1, min(48 * 3600, sec)) if sec else dflt


def fmt_dur(sec):
    """Sekunden -> '85:30' (unter 1 Std. als Min:Sek) bzw. '1:25:30'."""
    sec = max(0, int(sec or 0))
    return ("%d:%02d:%02d" % (sec // 3600, (sec % 3600) // 60, sec % 60)) if sec >= 3600 else ("%d:%02d" % (sec // 60, sec % 60))


_VK = {"F%d" % i: 0x6F + i for i in range(1, 13)}
_VK.update({"SPACE": 0x20, "TAB": 0x09, "INSERT": 0x2D, "DELETE": 0x2E, "HOME": 0x24, "END": 0x23, "PAGEUP": 0x21, "PAGEDOWN": 0x22,
            "NUMMUL": 0x6A, "NUMPLUS": 0x6B, "NUMMINUS": 0x6D, "NUMDEC": 0x6E, "NUMDIV": 0x6F,
            "NUM0": 0x60, "NUM1": 0x61, "NUM2": 0x62, "NUM3": 0x63, "NUM4": 0x64, "NUM5": 0x65, "NUM6": 0x66, "NUM7": 0x67, "NUM8": 0x68, "NUM9": 0x69})


_VK_NUMOP = {0x6A: "NUMMUL", 0x6B: "NUMPLUS", 0x6D: "NUMMINUS", 0x6E: "NUMDEC", 0x6F: "NUMDIV"}


def parse_hotkey(txt):
    """'Strg+Alt+O' / 'Ctrl+Shift+F5' -> (Modifier, Tastencode) oder None"""
    mods, vk = 0, None
    for p in [x.strip().upper() for x in str(txt).replace("-", "+").split("+") if x.strip()]:
        if p in ("STRG", "CTRL", "CONTROL"):
            mods |= 0x0002
        elif p == "ALT":
            mods |= 0x0001
        elif p in ("SHIFT", "UMSCHALT"):
            mods |= 0x0004
        elif p in ("WIN", "SUPER"):
            mods |= 0x0008
        elif len(p) == 1 and (p.isalnum()):
            vk = ord(p)
        elif p in _VK:
            vk = _VK[p]
        else:
            return None
    return (mods, vk) if vk else None


def hotkey_combos(app, act):
    """Alle Tasten einer Aktion (bis zu 3) – frueher ein Text, jetzt Liste."""
    hk = (app.cfg.get("hotkeys") or {}).get(act)
    key = next(k for k, a in HOTKEYS if a == act)
    if hk is None:
        return ["Strg+Alt+" + key] if key else []
    if isinstance(hk, str):
        return [hk] if hk else []
    return [x for x in hk if x][:3]


def hotkey_list(app):
    """Flach: [(kombi, aktion)] – jede Kombination wird einzeln angemeldet."""
    return [(c, act) for _k, act in HOTKEYS for c in hotkey_combos(app, act)]


def hotkey_thread(app):
    if not IS_WIN:
        return
    try:
        import ctypes
        from ctypes import wintypes
        u, k32 = ctypes.windll.user32, ctypes.windll.kernel32
        app._hk_tid = k32.GetCurrentThreadId()
        lst = hotkey_list(app)
        ok = []
        for i, (combo, act) in enumerate(lst, start=1):
            p = parse_hotkey(combo)
            if p and u.RegisterHotKey(None, i, p[0] | 0x4000, p[1]):       # ohne Wiederholung
                ok.append(act)
        app._hotkeys_ok = ok
        msg = wintypes.MSG()
        while u.GetMessageW(ctypes.byref(msg), None, 0, 0) > 0:
            if msg.message == 0x0312 and 1 <= msg.wParam <= len(lst):        # WM_HOTKEY
                act = lst[msg.wParam - 1][1]
                app.root.after(0, lambda a=act: app.hotkey(a))
        for i in range(1, len(lst) + 1):
            u.UnregisterHotKey(None, i)
    except Exception as e:
        log("hotkeys: %s" % e)


def restart_hotkeys(app):
    """Neue Tasten aktiv machen: alten Thread beenden (WM_QUIT), neuen starten."""
    if IS_WIN and getattr(app, "_hk_tid", None):
        try:
            import ctypes
            ctypes.windll.user32.PostThreadMessageW(app._hk_tid, 0x0012, 0, 0)
        except Exception:
            pass
        time.sleep(0.1)
    threading.Thread(target=hotkey_thread, args=(app,), daemon=True).start()



# ---------------------------------------------------------------- Hauptfenster
PAGES = [("home", "🏠", "tab_start", "sub_start"), ("marches", "⚔", "tab_marches", "sub_marches"), ("ov", "🪟", "tab_ov", "sub_ov"), ("aoo", "🏛", "tab_aoo", "sub_aoo"), ("scan", "📸", "tab_scan", "sub_scan"),
         ("pve", "👹", "tab_pve", "sub_pve"), ("mk", "🔔", "tab_al", "sub_al"), ("tm", "⏱", "tab_tm", "sub_tm"), ("notes", "📝", "tab_notes", "sub_notes"),
         ("cal", "📅", "tab_cal", "sub_cal"), ("gear", "🛡", "tab_gear", "sub_gear"), ("lead", "📢", "tab_lead", "sub_lead"),
         ("set", "⚙", "tab_set_gen", "sub_set"), ("hk", "⌨", "tab_hk", "sub_hk"), ("snd", "🔊", "tab_snd", "sub_snd"),
         ("acc", "👤", "tab_acc", "sub_acc"), ("conn", "🔗", "tab_conn", "sub_conn")]
SET_GROUP = ("set", "hk", "snd", "acc")      # v1.8.4: aufklappbare Gruppe „Settings“ in der linken Leiste
PLAN_GROUP = ("tm", "notes", "cal", "gear")  # v1.8.5: aufklappbare Gruppe „Planer“
NAV_GROUPS = [("_plangrp", "📋", "grp_plan", PLAN_GROUP, "mk"), ("_setgrp", "⚙", "tab_set", SET_GROUP, "lead")]   # (Kopf, Icon, Text, Seiten, steht nach)
IN_GROUP = {k: g[0] for g in NAV_GROUPS for k in g[3]}
NAV_HIDDEN = {"conn"}             # Verbinden erreicht man ueber die Startseite


# ---------- v1.8.6: Ark-of-Osiris-Replays (save\abrecords) ----------
# Das Spiel legt beim Anschauen eines AoO-Replays je Match einen Ordner an (Name = Match-ID).
# Teil 0 = Kopf (Allianzen, Start, Ende), jeder weitere Teil = 30 Sekunden (Datei <x>_<id>_<teil>_d, zlib).
# Die App liest nur Kopf + Punkte (schnell, lokal). Hochladen macht die Website mit ihrem eigenen Leser:
# die App gibt die Dateien ueber eine kleine Bruecke nur an 127.0.0.1 an den Browser weiter.
AOO_PART_S = 30
AOO_FILE_RE = re.compile(r"^\d+_(\d+)_(\d+)_d$")
AOO_SCORE_PFX = b"\x08\xe6\x36"                     # Nachricht 7014 (Punktestand je Allianz)


def _aoo_vi(b, o):
    r = s = 0
    while True:
        if o >= len(b):
            raise ValueError("vi")
        x = b[o]; o += 1
        r |= (x & 0x7F) << s; s += 7
        if x < 128:
            return r, o


def _aoo_pb(b):
    o, out, n = 0, [], len(b)
    while o < n:
        k, o = _aoo_vi(b, o)
        fn, wt = k >> 3, k & 7
        if wt == 0:
            v, o = _aoo_vi(b, o)
        elif wt == 1:
            v = b[o:o + 8]; o += 8
        elif wt == 5:
            v = b[o:o + 4]; o += 4
        elif wt == 2:
            ln, o = _aoo_vi(b, o); v = b[o:o + ln]; o += ln
        else:
            raise ValueError("wt")
        if o > n or fn == 0:
            raise ValueError("pb")
        out.append((fn, wt, v))
    return out


def _aoo_frames(d):
    o, n = 0, len(d)
    while o + 10 <= n:
        ln = struct.unpack_from(">H", d, o)[0]
        if ln < 8:
            break
        ts = struct.unpack_from(">Q", d, o + 2)[0]
        yield ts, d[o + 10:o + 2 + ln]
        o += ln + 2


def _aoo_inflate(raw):
    try:
        return zlib.decompress(raw)
    except Exception:
        return raw


def _aoo_fields(b):
    """Protobuf -> {feld: [werte]} (eine Ebene)."""
    out = {}
    for fn, wt, v in _aoo_pb(b):
        out.setdefault(fn, []).append(v)
    return out


def _aoo_str(v):
    try:
        return bytes(v).decode("utf-8")
    except Exception:
        return ""


def _aoo_find_info(b, depth=0):
    """Match-Info suchen: Nachricht mit Feld 5/6 (Start/Ende in ms) und mehreren Allianzen (Feld 1: 2=ID, 3=Tag, 4=Name, 7=Kingdom)."""
    if depth > 6:
        return None
    try:
        f = _aoo_fields(b)
    except Exception:
        return None
    al = []
    for a in f.get(1, []):
        if isinstance(a, (bytes, bytearray)):
            try:
                g = _aoo_fields(a)
            except Exception:
                continue
            if isinstance(g.get(2, [None])[0], int) and isinstance(g.get(3, [None])[0], (bytes, bytearray)) and isinstance(g.get(4, [None])[0], (bytes, bytearray)):
                al.append({"id": g[2][0], "tag": _aoo_str(g[3][0]), "name": _aoo_str(g[4][0]), "kd": g.get(7, [0])[0]})
    t0, t1 = f.get(5, [0])[0], f.get(6, [0])[0]
    if len(al) >= 2 and isinstance(t0, int) and t0 > 1e12:
        return {"t0": int(t0), "t1": int(t1 or 0) if isinstance(t1, int) else 0, "mid": f.get(14, [0])[0], "al": al}
    for vs in f.values():
        for v in vs:
            if isinstance(v, (bytes, bytearray)) and len(v) > 20:
                r = _aoo_find_info(v, depth + 1)
                if r:
                    return r
    return None


AOO_HEAD_PFX = (b"\x08\xab\x18", b"\x08\xbe\x18")       # Match-Info: 3115 (aktuell) und 3134 (alte Replays)


def aoo_read_head(path):
    """Teil 0: Match-ID, Start, Ende, beide Allianzen (Tag, Name, Kingdom)."""
    d = _aoo_inflate(open(path, "rb").read())
    for ts, b in _aoo_frames(d):
        if not b.startswith(AOO_HEAD_PFX):
            continue
        try:
            r = _aoo_find_info(b)
            if r:
                if not r["t0"]:
                    r["t0"] = ts
                return r
        except Exception as ex:
            log("aoo head %s: %s" % (os.path.basename(path), ex))
    return None


def aoo_read_part(path):
    """Ein 30-s-Teil: Zeitspanne + letzte Punktestaende je Allianz (Felder 5/6/7 = Ark, Besatzung, Versorgung)."""
    d = _aoo_inflate(open(path, "rb").read())
    sc, t0, t1 = {}, None, None
    for ts, b in _aoo_frames(d):
        if t0 is None:
            t0 = ts
        t1 = ts
        if not b.startswith(AOO_SCORE_PFX):
            continue
        try:
            p = _aoo_pb(b)
            if len(p) < 2 or p[1][1] != 2:
                continue
            e = {fn: v for fn, _w, v in _aoo_pb(p[1][2])}
            c = sc.setdefault(str(e.get(1)), {})
            for k in (5, 6, 7):
                if isinstance(e.get(k), int):
                    c[str(k)] = e[k]
        except Exception:
            pass
    return {"a": t0, "b": t1, "sc": sc}


# ---------- v1.9.0: AoO-Match-Overlay – Replay entschluesseln (Python-Version von aoo/aoo-live.js build, nur was das Overlay braucht) ----------
AOO_BLD = {26: ("Outpost of Iset", 30), 27: ("Outpost of Seth", 30), 28: ("Obelisk", 20), 109: ("Obelisk", 20),
           22: ("Shrine of War", 80), 49: ("Shrine of War", 80), 23: ("Shrine of Life", 80), 50: ("Shrine of Life", 80),
           24: ("Sky Altar", 150), 25: ("Desert Altar", 150), 48: ("Arche", 0), 128: ("Altar of Anubis", 0)}
AOO_CLOCK_OFF = 15                                 # Zehntelsekunden: Spiel-Uhr zeigt ~1,5 s spaeter als der erste Zeitstempel
AOO_SKILL = {86: ("Energisch", "Energetic"), 55: ("Staub aufwirbeln", "Raise Dust"), 49: ("Wüstensturm", "Desert Storm"),
             109: ("Nomarch", "Nomarch"), 53: ("Verborgener Wachposten", "Hidden Sentry")}


def _lv_pb(b):
    """Protobuf ohne Schema -> [(feld, typ, wert)] oder None."""
    out, i, n = [], 0, len(b)
    try:
        while i < n:
            k = s = 0
            while True:
                c = b[i]; i += 1; k |= (c & 0x7F) << s; s += 7
                if not c & 0x80:
                    break
            f, wt = k >> 3, k & 7
            if f == 0:
                return None
            if wt == 0:
                v = s = 0
                while True:
                    c = b[i]; i += 1; v |= (c & 0x7F) << s; s += 7
                    if not c & 0x80:
                        break
                out.append((f, 0, v))
            elif wt == 2:
                l = s = 0
                while True:
                    c = b[i]; i += 1; l |= (c & 0x7F) << s; s += 7
                    if not c & 0x80:
                        break
                if i + l > n:
                    return None
                out.append((f, 2, b[i:i + l])); i += l
            elif wt == 5:
                if i + 4 > n:
                    return None
                out.append((f, 5, struct.unpack("<f", b[i:i + 4])[0])); i += 4
            elif wt == 1:
                if i + 8 > n:
                    return None
                out.append((f, 1, struct.unpack("<d", b[i:i + 8])[0])); i += 8
            else:
                return None
    except IndexError:
        return None
    return out


def _lv_one(E, f):
    if E:
        for e in E:
            if e[0] == f:
                return e[2]
    return None


def _lv_all(E, f):
    return [e[2] for e in E if e[0] == f] if E else []


def _lv_sub(E, f):
    v = _lv_one(E, f)
    return _lv_pb(v) if isinstance(v, (bytes, bytearray)) else None


def _lv_str(v):
    return v.decode("utf-8", "replace") if isinstance(v, (bytes, bytearray)) else ("" if v is None else str(v))


def _lv_xy(E):
    x, y = _lv_one(E, 1), _lv_one(E, 2)
    return (x, y) if isinstance(x, (int, float)) and isinstance(y, (int, float)) else None


def _lv_frames(d):
    i, n = 0, len(d)
    while i + 10 <= n:
        ln, h = (d[i] << 8) | d[i + 1], 2
        if ln == 0xFFFF:
            ln, h = struct.unpack(">I", d[i + 2:i + 6])[0], 6
        end = i + h + ln
        if end > n:
            return
        yield struct.unpack(">Q", d[i + h:i + h + 8])[0], d[i + h + 8:end]
        i = end


AOO_LIVE_V = 3                                     # Format der gespeicherten Replays (DATA/aoo_live) – hoeher = neu lesen


def aoo_live_build(paths):
    """Replay eines Matches (alle *_d-Dateien) -> kompakte Daten fuers Match-Overlay. Zeiten in Zehntelsekunden ab Dateistart."""
    def part(p):
        m = re.search(r"_(\d+)_d$", os.path.basename(p))
        return int(m.group(1)) if m else 9999
    paths = sorted([p for p in paths if re.search(r"_\d+_d$", p)], key=part)
    t0, tlast, mstart, mend = None, 0, 0, 0
    AL, alorder, PL = {}, [], {}
    M, B, bo, CT, tp, CT0 = {}, {}, [], {}, [], {}
    SF, SC, sc, KL, kl, scs = {}, {}, [], {}, [], []
    ev, fin = [], None
    FB, FZ, OAL = {}, {}, {}                             # v1.9.1: Kampf-Takte je Marsch, Kampf-Orte je 10 s, Objekt -> Allianz
    RS, RG = {}, []                                      # Ressourcen: wer sammelt gerade
    fseen, fwin, nfr = set(), -1, 0

    def ensure_al(aid, tag="", name="", kd=0):
        if not aid:
            return
        a = AL.get(aid)
        if a is None:
            AL[aid] = a = {"id": aid, "tag": "", "name": "", "kd": 0}; alorder.append(aid)
        if tag:
            a["tag"] = tag
        if name:
            a["name"] = name
        if kd:
            a["kd"] = kd

    def ensure_pl(pid, name="", al=0):
        if not pid:
            return
        p = PL.setdefault(pid, {"name": "", "al": 0})
        if name:
            p["name"] = name
        if al:
            p["al"] = al

    def zone_of(x, y):
        """Naechstes Gebaeude (max. 70 Felder) -> Index, sonst -1 (freies Feld)."""
        bz, bd_ = -1, 70.0
        for b in B.values():
            dd = math.hypot(b["x"] - x, b["y"] - y)
            if dd < bd_:
                bd_, bz = dd, b["i"]
        return bz

    def add_order(m, ts, P):
        """Marschbefehl: Start, geplante Ankunft (Weg / Tempo), Ziel."""
        p0, spd, st = _lv_xy(_lv_sub(P, 2)), _lv_one(P, 4), _lv_one(P, 5)
        if not p0 or not isinstance(spd, (int, float)) or not spd > 0:
            return
        t = max(0, int(round((max(ts, st if isinstance(st, int) and st > 1e11 else ts) - t0) / 100.0)))
        cx, cy, dist = p0[0], p0[1], 0.0
        for w in _lv_all(P, 3):
            q = _lv_xy(_lv_pb(w)) if isinstance(w, (bytes, bytearray)) else None
            if q:
                dist += math.hypot(q[0] - cx, q[1] - cy); cx, cy = q
        if not m["o"]:
            m["p0"] = p0
        m["o"].append((t, t + int(dist / spd * 10), cx, cy) if dist >= 0.3 else (t, t, cx, cy))

    for p_ in paths:
        try:
            raw_f = open(p_, "rb").read()
            d = zlib.decompress(raw_f) if raw_f[:1] == b"\x78" else raw_f
        except Exception:
            continue
        time.sleep(0.005)                                # Fenster und Overlay nicht ausbremsen
        for ts, body in _lv_frames(d):
            nfr += 1
            if nfr % 4000 == 0:
                time.sleep(0.002)
            if t0 is None:
                t0 = ts
            if ts > tlast:
                tlast = ts
            if body[:3] == b"\x08\xca\x08":               # 1098 Kampf-Takt (sehr haeufig) -> nur Angreifer, Ziel, Ort lesen
                j = body.find(b"\x1a\x0a\x0d", 5, 28)
                if j < 0:
                    continue
                win = int((ts - t0) // 5000)                 # 5-s-Takte
                if win != fwin:
                    fwin = win; fseen.clear()
                key = body[5:j]
                if key in fseen or body[j + 7] != 0x15:
                    continue
                fseen.add(key)
                q = _lv_pb(body[j - (len(key) - (0 if key[:1] == b"\x08" else 1)):j])
                a, b2 = _lv_one(q, 1), _lv_one(q, 2)
                if not a or not b2 or a == b2:               # Ziel = man selbst -> Skill/Heilung, kein Kampf
                    continue
                x_, y_ = struct.unpack("<f", body[j + 3:j + 7])[0], struct.unpack("<f", body[j + 8:j + 12])[0]
                z = FZ.setdefault(win // 2, {}).setdefault(zone_of(x_, y_), ({}, {}))
                for o_ in (a, b2):
                    if o_ in M:
                        f_ = M[o_]["fb"]
                        if not f_ or f_[-1] != win:
                            f_.append(win)
                    al_ = OAL.get(o_)
                    if al_ is not None:
                        k_ = alorder.index(al_) if al_ in alorder else -1
                        if k_ in (0, 1):
                            z[k_][o_] = 1
                continue
            top = _lv_pb(body)
            if not top:
                continue
            mid, raw = _lv_one(top, 1), _lv_one(top, 2)
            if not isinstance(raw, (bytes, bytearray)):
                continue
            if mid not in (1023, 1022, 1026, 1024, 1036, 7013, 7014, 3115, 3134, 8016, 7022, 7533, 3119, 1083, 1082, 1027):
                continue
            E = _lv_pb(raw)
            if not E:
                continue
            T = max(0, int(round((ts - t0) / 100.0)))
            if mid == 1023:                                   # Marsch erscheint
                for v in _lv_all(E, 1):
                    e = _lv_pb(v); h = _lv_sub(e, 1)
                    if not h:
                        continue
                    oid = _lv_one(h, 1)
                    if not oid:
                        continue
                    m = M.setdefault(oid, {"pid": 0, "al": 0, "s": None, "e": None, "d": 0, "o": [], "tr": [], "fb": [], "h": 0, "p0": None, "ep": None})
                    al, pid = _lv_one(h, 6), _lv_one(e, 2)
                    if al:
                        m["al"] = al; OAL[oid] = al
                    inf = _lv_sub(e, 8)
                    if inf:
                        hs = sorted([x for x in (_lv_pb(q) for q in _lv_all(inf, 4)) if x], key=lambda x: _lv_one(x, 2) or 0)
                        if hs:
                            m["h"] = _lv_one(hs[0], 1) or 0
                        if not m["tr"]:
                            m["tr"].append((T, sum((_lv_one(q, 2) or 0) for q in (_lv_pb(x) for x in _lv_all(inf, 14)) if q)))
                    pw = _lv_sub(e, 4)
                    if pw:
                        add_order(m, ts, pw)
                    if m["p0"] is None:
                        m["p0"] = _lv_xy(_lv_sub(h, 3))
                    if pid:
                        m["pid"] = pid; ensure_pl(pid, _lv_str(_lv_one(e, 3)), al)
                    if m["s"] is None:
                        m["s"] = T
            elif mid == 1083:                                 # Weg-Aenderung
                for v in _lv_all(E, 1):
                    e = _lv_pb(v); m = M.get(_lv_one(e, 1))
                    pw = _lv_sub(e, 2) if m is not None else None
                    if pw:
                        add_order(m, ts, pw)
            elif mid == 1082:                                 # Truppenstand
                m = M.get(_lv_one(E, 1))
                if m is not None:
                    q = _lv_sub(_lv_sub(E, 7), 2)
                    cur_ = _lv_one(q, 2)
                    if isinstance(cur_, int):
                        L_ = m["tr"]
                        if L_ and T - L_[-1][0] < 10 and len(L_) > 1:
                            L_[-1] = (L_[-1][0], cur_)           # hoechstens 1 Wert je Sekunde behalten
                        elif not L_ or L_[-1][1] != cur_:
                            L_.append((T, cur_))
            elif mid == 1027:                                 # Ressourcen: 8 = Sammel-Marsch, 9 = Sammler
                for v in _lv_all(E, 1):
                    e = _lv_pb(v); h = _lv_sub(e, 1)
                    oid = _lv_one(h, 1)
                    if not oid:
                        continue
                    who = (_lv_one(e, 9) or 0) if _lv_one(e, 8) else 0
                    r_ = RS.get(oid)
                    if r_ and r_[1] != who:
                        RG.append((r_[0], T, r_[1])); r_ = None
                        RS.pop(oid)
                    if who and not r_:
                        RS[oid] = (T, who)
            elif mid == 1022:                                 # Marsch weg (8 = besiegt)
                oid = _lv_one(E, 1)
                if oid in RS:
                    RG.append((RS[oid][0], T, RS.pop(oid)[1]))
                m = M.get(oid)
                if m is not None:
                    m["e"] = T; m["d"] = 1 if _lv_one(E, 8) else 0
                    m["ep"] = _lv_xy(_lv_sub(E, 6))
            elif mid == 1026:                                 # Gebaeude + Besitzer
                for v in _lv_all(E, 1):
                    e = _lv_pb(v); h = _lv_sub(e, 1)
                    if not h:
                        continue
                    oid, p, own = _lv_one(h, 1), _lv_xy(_lv_sub(h, 3)), _lv_one(h, 6) or 0
                    b = B.get(oid)
                    if b is None:
                        if not p:
                            continue
                        b = B[oid] = {"cfg": _lv_one(e, 2) or 0, "x": p[0], "y": p[1], "own": -2, "i": len(B)}
                    if own != b["own"]:
                        if own:
                            ensure_al(own)
                        b["own"] = own; bo.append((T, b["i"], own))
            elif mid in (1024, 1036):                         # Staedte -> Teleports
                for v in _lv_all(E, 1):
                    e = _lv_pb(v); h = _lv_sub(e, 1)
                    if not h or _lv_one(h, 2) != 3:
                        continue
                    pid, p = _lv_one(e, 2), _lv_xy(_lv_sub(h, 3))
                    if not pid or not p:
                        continue
                    al = _lv_one(h, 6); ensure_pl(pid, _lv_str(_lv_one(e, 3)), al)
                    if al:
                        ensure_al(al)
                    c = CT.get(pid)
                    CT0.setdefault(pid, p)
                    if c is None:
                        CT[pid] = p
                    elif math.hypot(c[0] - p[0], c[1] - p[1]) > 3:
                        tp.append((T, pid)); ev.append((T, "tp", pid)); CT[pid] = p
            elif mid == 7013:                                 # Spielerliste
                for v in _lv_all(E, 1):
                    e = _lv_pb(v)
                    if e:
                        al = _lv_one(e, 3); ensure_pl(_lv_one(e, 1), _lv_str(_lv_one(e, 2)), al)
                        if al:
                            ensure_al(al)
            elif mid == 7014:                                 # Punkte (nur geaenderte Felder kommen)
                al = _lv_one(E, 1)
                if not al:
                    continue
                F = SF.setdefault(al, [0, 0, 0]); ch = False
                for i_, f_ in enumerate((5, 6, 7)):
                    v = _lv_one(E, f_)
                    if isinstance(v, int) and v != F[i_]:
                        F[i_] = v; ch = True
                kv = _lv_one(E, 8)
                if isinstance(kv, int) and KL.get(al) != kv:
                    KL[al] = kv; kl.append((T, al, kv))
                if ch:
                    scs.append((T, al, F[0], F[1], F[2]))
                    s_ = sum(F)
                    if SC.get(al) != s_:
                        SC[al] = s_; ensure_al(al); sc.append((T, al, s_))
            elif mid in (3115, 3134):                         # Match-Info
                if mstart:
                    continue
                x = _lv_sub(E, 2) or E
                i5 = _lv_sub(x, 5) or _lv_sub(E, 5) or x
                for a in _lv_all(i5, 1):
                    q = _lv_pb(a) if isinstance(a, (bytes, bytearray)) else None
                    if q and _lv_one(q, 2):
                        ensure_al(_lv_one(q, 2), _lv_str(_lv_one(q, 3)), _lv_str(_lv_one(q, 4)), _lv_one(q, 7) or 0)
                mstart = _lv_one(i5, 5) or 0; mend = _lv_one(i5, 6) or 0
            elif mid == 8016:                                 # Spiel-Meldungen
                key = _lv_str(_lv_one(E, 1)); par = [_lv_str(x) for x in _lv_all(E, 4)]
                P = {par[i]: par[i + 1] for i in range(0, len(par) - 1, 2)}
                try:
                    al = int(P.get("as_id") or 0)
                except ValueError:
                    al = 0
                mm = re.match(r"^stronghold\.(firstblood|occupy|changealliance)$", key)
                if mm:
                    try:
                        x_, y_ = float(P.get("pos_x") or 0), float(P.get("pos_y") or 0)
                    except ValueError:
                        x_ = y_ = 0
                    bi, bd = -1, 1e9
                    for b in B.values():
                        dd = math.hypot(b["x"] - x_, b["y"] - y_)
                        if dd < bd:
                            bd, bi = dd, b["i"]
                    ev.append((T, {"firstblood": "fb", "occupy": "occ"}.get(mm.group(1), "chg"), al, bi))
                elif key == "alliance_battle.pick_rune":
                    ev.append((T, "ark1", al, P.get("player_name") or ""))
                elif key == "alliance_battle.rune_complete_ok":
                    ev.append((T, "ark2", al, P.get("player_name") or ""))
                elif key == "asbattleboss.notify":
                    ev.append((T, "boss", 0))
                elif "flag_refresh_prepare" in key:
                    ev.append((T, "flag0"))
                elif re.search(r"flag_refresh\d", key):
                    ev.append((T, "flag1"))
                elif "battle1_start" in key:
                    ev.append((T, "ph", 1))
                elif "battle2_start" in key:
                    ev.append((T, "ph", 2))
            elif mid == 7022:                                 # Map-Skills + Boss besiegt
                al, s2, s3 = _lv_one(E, 1), _lv_sub(E, 2), _lv_sub(E, 3)
                if s2:
                    ev.append((T, "sk", al, _lv_one(s2, 1) or 0, _lv_one(s2, 3) or 0))
                if s3:
                    ev.append((T, "bossk", al, _lv_one(s3, 2) or 0, _lv_one(s3, 5) or 0))
            elif mid == 7533:                                 # Verborgener Wachposten
                ev.append((T, "sk", _lv_one(E, 8) or 0, _lv_one(E, 1) or 0, _lv_one(E, 5) or 0))
            elif mid == 3119:                                 # Endstand
                fin = {"al": [], "pl": [], "mvp": 0}
                for v in _lv_all(E, 2):
                    q = _lv_pb(v)
                    if not q:
                        continue
                    if _lv_one(q, 3):
                        fin["mvp"] = _lv_one(q, 3)
                    for av in _lv_all(q, 1) + _lv_all(q, 2):
                        a = _lv_pb(av) if isinstance(av, (bytes, bytearray)) else None
                        if not a:
                            continue
                        g = lambda f: _lv_one(a, f) or 0
                        fin["al"].append({"id": g(1), "tp": g(3), "ark": g(5), "occ": g(6), "prov": g(7), "tot": g(9), "kills": g(11), "sev": g(12), "heal": g(13)})
                        for pv in _lv_all(a, 8):
                            p = _lv_pb(pv)
                            if p:
                                fin["pl"].append({"pid": _lv_one(p, 9) or 0, "al": g(1), "pts": _lv_one(p, 10) or 0, "kills": _lv_one(p, 11) or 0})
    if t0 is None:
        return None
    al = [AL[i] for i in alorder if AL[i]["tag"]][:2]
    ai = lambda aid: next((k for k, a in enumerate(al) if a["id"] == aid), -1)
    pl = {pid: (p["name"] or str(pid), ai(p["al"])) for pid, p in PL.items() if 0 < pid < 10 ** 13 and ai(p["al"]) >= 0}
    dur = max(0, int(round((tlast - t0) / 100.0)))
    # Gebaeude: Name + Seite (naechste Startbasis), damit die doppelten Altaere/Schreine unterscheidbar sind
    base = []
    for i_ in (0, 1):
        ps_ = [p for pid, p in CT0.items() if pid in pl and pl[pid][1] == i_]
        base.append((sum(p[0] for p in ps_) / len(ps_), sum(p[1] for p in ps_) / len(ps_)) if ps_ else None)
    bside = []
    for b in sorted(B.values(), key=lambda b: b["i"]):
        if None in base or b["cfg"] == 48:
            bside.append(-1)
        else:
            ds = [math.hypot(b["x"] - q[0], b["y"] - q[1]) for q in base]
            bside.append(0 if ds[0] < ds[1] else 1)
    marches, byp = [], {}
    for m in M.values():
        if m["pid"] in pl:
            byp.setdefault(m["pid"], []).append(m)
    for ms_ in byp.values():                              # Rueckzug: nach einer Niederlage startet am selben Ort ein leerer Marsch nach Hause
        for m in ms_:
            ep = m["ep"] or (m["o"][-1][2:4] if m["o"] else None)
            if not m["d"] or not ep or m["e"] is None:
                continue
            nx = next((q for q in ms_ if q is not m and q["s"] is not None and m["e"] - 5 <= q["s"] <= m["e"] + 50 and q["h"] == m["h"]
                       and q["p0"] and math.hypot(q["p0"][0] - ep[0], q["p0"][1] - ep[1]) < 15), None)
            if nx:
                nx["rb"] = 1
    for m in M.values():
        if m["pid"] not in pl:
            continue
        a_ = ai(m["al"]) if ai(m["al"]) >= 0 else pl[m["pid"]][1]
        home = CT0.get(m["pid"])
        od = []
        for t_, ta, x_, y_ in m["o"]:
            z_ = zone_of(x_, y_)
            if z_ < 0 and home and math.hypot(home[0] - x_, home[1] - y_) < 90:
                z_ = -2                                       # zurueck zur Startbasis
            od.append((t_, ta, z_))
        marches.append((m["s"] or 0, dur if m["e"] is None else m["e"], m["d"], a_, od, m["tr"], m["fb"], m.get("rb", 0)))
    for oid, (t_, who) in RS.items():
        RG.append((t_, dur, who))
    gat = [(t_, te_, pl[w_][1]) for t_, te_, w_ in RG if w_ in pl]
    fz = {k_: sorted(((len(v_[0]), len(v_[1]), z_) for z_, v_ in zs.items() if v_[0] and v_[1]), key=lambda q: -(q[0] + q[1])) for k_, zs in FZ.items()}
    big = {}
    for k_ in sorted(fz):                                 # grosse Kaempfe fuer den Ticker (hoechstens 1x je Minute und Ort)
        for n0, n1, z_ in fz[k_]:
            if n0 + n1 >= 8 and k_ * 100 - big.get(z_, -999) >= 600:
                big[z_] = k_ * 100; ev.append((k_ * 100, "fight", z_, n0, n1))
    cur, sco = [0, 0], []
    for t, aid, s_ in sc:
        i = ai(aid)
        if i >= 0:
            cur[i] = s_; sco.append((t, cur[0], cur[1]))
    ck, klo = [0, 0], []
    for t, aid, v in kl:
        i = ai(aid)
        if i >= 0:
            ck[i] = v; klo.append((t, ck[0], ck[1]))
    bd = [(b["cfg"], b["x"], b["y"]) for b in sorted(B.values(), key=lambda b: b["i"])]
    boo = [(t, i, ai(o) if o else -1) for t, i, o in bo]
    tpo = [(t, pl[pid][1]) for t, pid in tp if pid in pl]
    evo = []
    for e in ev:
        k = e[1]
        if k == "tp":
            if e[2] in pl:
                evo.append((e[0], "tp", pl[e[2]][1], pl[e[2]][0]))
        elif k in ("fb", "occ", "chg"):
            evo.append((e[0], k, ai(e[2]), e[3]))
        elif k in ("ark1", "ark2"):
            evo.append((e[0], k, ai(e[2]), e[3]))
        elif k == "sk":
            evo.append((e[0], "sk", ai(e[2]), e[3], pl.get(e[4], ("", -1))[0]))
        elif k == "bossk":
            evo.append((e[0], "bossk", ai(e[2]), e[3], pl.get(e[4], ("", -1))[0]))
        else:
            evo.append(e)
    evo.sort(key=lambda x: x[0])
    if fin:
        fin["al"] = [dict(a, i=ai(a["id"])) for a in fin["al"] if ai(a["id"]) >= 0]
        fin["mvp_name"] = pl.get(fin.get("mvp"), ("", -1))[0]
        fin["pl"] = [p for p in fin["pl"] if p["pid"] in pl]
    scs_o = [(t, ai(aid), a, b, c) for t, aid, a, b, c in scs if ai(aid) >= 0]
    return {"v": AOO_LIVE_V, "gat": gat, "fz": {str(k_): v_[:6] for k_, v_ in fz.items() if v_}, "bs": bside, "t0": t0, "start": mstart or t0, "end": mend or (t0 + 3600000), "dur": dur, "al": al,
            "bd": bd, "bo": boo, "m": marches, "sc": sco, "scs": scs_o, "kl": klo, "tp": tpo, "ev": evo, "fin": fin, "np": len(pl)}


def aoo_live_load(mdir, mid, live=False):
    """Match entschluesseln – fertige Matches kommen beim naechsten Mal sofort aus DATA/aoo_live (nur Zahlen, klein gepackt)."""
    import gzip
    fs = sorted(e.name for e in os.scandir(mdir) if e.name.endswith("_d"))
    sig = [AOO_LIVE_V, len(fs), sum(os.path.getsize(os.path.join(mdir, f)) for f in fs)]
    root = os.path.join(DATA, "aoo_live"); fn = os.path.join(root, "%s.json.gz" % re.sub(r"\W", "", str(mid)))
    try:
        with gzip.open(fn, "rt", encoding="utf-8") as f:
            d = json.load(f)
        if d.get("sig") == sig:
            return d["R"]
    except Exception:
        pass
    R = aoo_live_build([os.path.join(mdir, f) for f in os.listdir(mdir)])
    if R and not live:
        try:
            os.makedirs(root, exist_ok=True)
            with gzip.open(fn + ".tmp", "wt", encoding="utf-8", compresslevel=4) as f:
                json.dump({"sig": sig, "R": R}, f, separators=(",", ":"))
            os.replace(fn + ".tmp", fn)
            old = sorted((os.path.join(root, f) for f in os.listdir(root) if f.endswith(".gz")), key=os.path.getmtime)
            for f in old[:-15]:                              # hoechstens 15 Matches merken
                os.remove(f)
        except OSError as ex:
            log("aool speicher: %s" % ex)
    return R


def _lv_last(arr, t):
    """Index des letzten Eintrags mit Zeit <= t (Liste nach Zeit sortiert)."""
    lo, hi, r = 0, len(arr) - 1, -1
    while lo <= hi:
        md = (lo + hi) >> 1
        if arr[md][0] <= t:
            r, lo = md, md + 1
        else:
            hi = md - 1
    return r


def aoo_live_at(R, t):
    """Stand des Matches zur Zeit t (Zehntelsekunden ab Dateistart)."""
    out = {"t": t}
    k = _lv_last(R["sc"], t)
    out["score"] = list(R["sc"][k][1:]) if k >= 0 else [0, 0]
    k = _lv_last(R["kl"], t)
    out["kills"] = list(R["kl"][k][1:]) if k >= 0 else [0, 0]
    own = {}
    for tt, i, o in R["bo"]:
        if tt > t:
            break
        own[i] = o
    nb, pm = [0, 0], [0, 0]
    for i, o in own.items():
        if o in (0, 1):
            cfg = R["bd"][i][0]
            if cfg not in (48, 128):
                nb[o] += 1
            pm[o] += AOO_BLD.get(cfg, ("", 0))[1]
    out["bld"], out["pm"] = nb, pm
    alive, dead = [0, 0], [0, 0]
    for s, e, d, a, *_x in R["m"]:
        if a not in (0, 1) or s > t:
            continue
        if e > t:
            alive[a] += 1
        elif d:
            dead[a] += 1
    out["alive"], out["beaten"] = alive, dead            # beaten[a] = verlorene Maersche von Team a
    tpn = [0, 0]
    for tt, a in R["tp"]:
        if tt > t:
            break
        if a in (0, 1):
            tpn[a] += 1
    out["tp"] = tpn
    ph = 0
    for e in R["ev"]:
        if e[0] > t:
            break
        if e[1] == "ph":
            ph = e[2]
    out["phase"] = ph
    k = _lv_last(R["ev"], t)
    out["ev"] = [e for e in R["ev"][max(0, k - 40):k + 1] if e[1] not in ("ph", "tp")][-5:] if k >= 0 else []
    return out


def aoo_feed_at(R, t, n_ev=8, tp=True):
    """v1.9.1 Live-Feed zur Zeit t: was machen die Maersche gerade, wohin sind sie unterwegs, wo wird gekaempft, letzte Ereignisse."""
    st = {k: [0, 0] for k in ("go", "fight", "stand", "back", "gat", "tr")}
    dest = {}
    w = t // 50
    for m in R["m"]:
        s, e, _d, a, od, tr, fb, rb = m
        if s > t or e <= t or a not in (0, 1):
            continue
        k = _lv_last(tr, t)
        st["tr"][a] += tr[k][1] if k >= 0 else (tr[0][1] if tr else 0)
        i = _lv_last(od, t)
        o = od[i] if i >= 0 else None
        moving = bool(o and t < o[1])
        if rb:
            st["back"][a] += 1
        elif fb and any(x in (w, w - 1) for x in fb[max(0, _bis(fb, w) - 2):_bis(fb, w) + 1]):
            st["fight"][a] += 1
        elif moving:
            st["go"][a] += 1
            dest.setdefault(o[2], [0, 0])[a] += 1
        else:
            st["stand"][a] += 1
    for g0, g1, a in R["gat"]:
        if g0 <= t < g1 and a in (0, 1):
            st["gat"][a] += 1
    k = _lv_last(R["ev"], t)
    evs = [e for e in R["ev"][max(0, k - 120):k + 1] if tp or e[1] != "tp"][-n_ev:] if k >= 0 else []
    fz = R["fz"].get(str(t // 100)) or R["fz"].get(str(t // 100 - 1)) or []
    return {"st": st, "dest": sorted(((z, v[0], v[1]) for z, v in dest.items()), key=lambda q: -(q[1] + q[2])), "fz": fz, "ev": evs}


def _bis(a, v):
    """Zahl der Eintraege <= v in einer sortierten Liste."""
    lo, hi = 0, len(a)
    while lo < hi:
        md = (lo + hi) >> 1
        if a[md] <= v:
            lo = md + 1
        else:
            hi = md
    return lo


class AooRec:
    """Findet AoO-Replays in <Spiel>\\save\\abrecords, liest sie nebenbei und merkt sich das Ergebnis (aoo_cache.json)."""

    def __init__(self, app):
        self.app, self.lock = app, threading.Lock()
        self.file = os.path.join(DATA, "aoo_cache.json")
        try:
            self.cache = json.load(open(self.file, encoding="utf-8"))
        except Exception:
            self.cache = {}
        if self.cache.get("_v") != 2:                  # v1.8.8: neuer Kopf-Leser (Nachricht 3115) -> alles einmal neu lesen
            self.cache = {"_v": 2, "_seen": self.cache.get("_seen") or []}
        self.matches, self.ver, self.busy, self.err = [], 0, False, ""
        self.have, self.have_t, self._dirty = {}, 0, False
        self._seen_ids = set(self.cache.get("_seen") or [])

    def dirs(self):
        out = []
        for g in self.app.cfg.get("game_folders") or []:
            p = os.path.join(g, "save", "abrecords")
            if os.path.isdir(p) and p not in out:
                out.append(p)
        for p in self.app.cfg.get("aoo_dirs") or []:
            if os.path.isdir(p) and p not in out:
                out.append(p)
        return out

    def _cached(self, path, st, fn):
        key = "%s|%d|%d" % (path, st.st_size, int(st.st_mtime))
        c = self.cache.get(key)
        if c is None:
            c = fn(path)
            self.cache[key] = c if c is not None else {}
            self._dirty = True
        return c

    def scan(self):
        """Alle Match-Ordner lesen (nur neue/geaenderte Dateien werden entschluesselt)."""
        res, now = [], time.time()
        for root in self.dirs():
            try:
                subs = [e for e in os.scandir(root) if e.is_dir() and e.name.isdigit()]
            except OSError:
                continue
            for sd in subs:
                parts, smt = {}, 0
                try:
                    for f in os.scandir(sd.path):
                        m = AOO_FILE_RE.match(f.name)
                        if m and f.is_file():
                            parts[int(m.group(2))] = (f.path, f.stat())
                        elif f.name.endswith("_s"):           # v1.9.0: Schnappschuesse schreibt das Spiel auch beim erneuten Anschauen
                            try:
                                smt = max(smt, f.stat().st_mtime)
                            except OSError:
                                pass
                except OSError:
                    continue
                if not parts:
                    continue
                info = {"id": sd.name, "dir": sd.path, "parts": sorted(parts), "bytes": sum(s.st_size for _p, s in parts.values()),
                        "mt": max(s.st_mtime for _p, s in parts.values()), "al": [], "t0": 0, "t1": 0}
                if 0 in parts:
                    h = self._cached(parts[0][0], parts[0][1], aoo_read_head) or {}
                    info.update({k: h.get(k) for k in ("al", "t0", "t1") if h.get(k)})
                if not info["al"]:                       # v1.8.8: Kopf fehlt/unlesbar -> Match-Info in den ersten Teilen suchen
                    for n in sorted(parts)[:4]:
                        if n == 0:
                            continue
                        h = self._cached(parts[n][0] + "#h", parts[n][1], lambda p: aoo_read_head(p.split("#")[0])) or {}
                        if h.get("al"):
                            info.update({k: h.get(k) for k in ("al", "t0", "t1") if h.get(k)})
                            break
                info["hs"] = "ok" if info["al"] else ("bad" if 0 in parts else "wait")
                sc = {}
                for n in sorted(parts):
                    if n == 0:
                        continue
                    pr = self._cached(parts[n][0], parts[n][1], aoo_read_part) or {}
                    for a, c in (pr.get("sc") or {}).items():
                        sc.setdefault(a, {}).update(c)
                    if not info["t0"] and pr.get("a"):
                        info["t0"] = pr["a"] - (n - 1) * AOO_PART_S * 1000
                info["score"] = {a: sum(c.values()) for a, c in sc.items()}
                exp = int(round((info["t1"] - info["t0"]) / (AOO_PART_S * 1000.0))) if info["t1"] and info["t0"] else 120
                exp = max(1, exp or 120)
                have = set(n for n in parts if n > 0)
                miss, run = [], None
                for n in range(1, exp + 1):
                    if n in have:
                        run = None
                    elif run is None:
                        run = [n, n]; miss.append(run)
                    else:
                        run[1] = n
                info["exp"], info["miss"] = exp, [((a - 1) * AOO_PART_S, b * AOO_PART_S) for a, b in miss]
                info["mins"] = len([n for n in have if n <= exp]) * AOO_PART_S / 60.0
                info["done"] = not miss and 0 in parts
                info["live"] = now - info["mt"] < 90
                info["smt"] = max(smt, info["mt"]); info["watch"] = now - info["smt"] < 90
                hist = self.__dict__.setdefault("_hist", {}).setdefault(sd.name, [])
                np_ = len([n for n in have if n <= exp])
                if not hist or hist[-1][1] != np_:
                    hist.append((now, np_)); del hist[:-40]
                info["eta"] = None
                if info["live"] and not info["done"] and len(hist) >= 2:
                    t_a, n_a = next(((t, n) for t, n in hist if now - t <= 60), hist[0])
                    if hist[-1][1] > n_a and hist[-1][0] > t_a:
                        rate = (hist[-1][1] - n_a) / max(1.0, now - t_a)
                        info["eta"] = (exp - np_) / rate if rate > 0 else None
                res.append(info)
        res.sort(key=lambda x: -(x.get("t0") or x["mt"] * 1000))
        sig = json.dumps([(m["id"], m["parts"], m["score"], m["live"]) for m in res], sort_keys=True)
        new = [m for m in res if m["id"] not in self._seen_ids]
        with self.lock:
            changed = sig != getattr(self, "_sig", None)
            self.matches, self._sig = res, sig
            if changed:
                self.ver += 1
        if self._dirty:
            try:
                live_paths = {os.path.join(m["dir"]) for m in res}
                self.cache = {k: v for k, v in self.cache.items() if k in ("_seen", "_v") or os.path.dirname(k.split("|")[0]) in live_paths}
                self.cache["_seen"] = sorted(self._seen_ids | {m["id"] for m in res})
                tmp = self.file + ".tmp"
                json.dump(self.cache, open(tmp, "w", encoding="utf-8"))
                os.replace(tmp, self.file)
            except Exception as ex:
                log("aoo cache: %s" % ex)
            self._dirty = False
        if new and self._seen_ids is not None and getattr(self, "_first_done", False):
            for m in new:
                self.app.root.after(0, lambda m=m: self.app.aoo_new_found(m))
        self._seen_ids |= {m["id"] for m in res}
        self._first_done = True
        return changed

    def loop(self):
        while True:
            try:
                if self.app.cfg.get("aoo_on", True):
                    self.busy = True
                    self.scan()
                    self.err = ""
                    if time.time() - self.have_t > (60 if self.app.page == "aoo" else 600) and self.matches and self.app.cfg.get("token"):
                        self.fetch_have()
            except Exception as ex:
                self.err = str(ex)
                log("aoo scan: %s" % ex)
            finally:
                self.busy = False
            live = any(m.get("live") for m in self.matches)
            time.sleep(1.5 if live else (6 if self.app.page == "aoo" else 20))   # Replay laedt in 2–3 Min. komplett -> beim Anschauen schnell nachsehen

    def fetch_have(self):
        self.have_t = time.time()
        ids = [m["id"] for m in self.matches][:200]
        try:
            r = self.app.api("aoo_have", {"ids": ids})
            with self.lock:
                self.have = r.get("have") or {}
                self.ver += 1
        except Exception as ex:
            log("aoo have: %s" % ex)


AOO_BRIDGE_PORTS = [47911, 47912, 47913, 47914, 47915]


class AooBridge:
    """Mini-Server nur auf 127.0.0.1: gibt der Website (im Browser) die Replay-Dateien eines Matches – mit Einmal-Schluessel."""

    def __init__(self, app):
        self.app, self.srv, self.port, self.key = app, None, 0, ""

    def start(self):
        if self.srv:
            return True
        import http.server
        import secrets
        self.key = secrets.token_urlsafe(18)
        app, bridge = self.app, self

        class H(http.server.BaseHTTPRequestHandler):
            def log_message(self, *a):
                pass

            def _cors(self):
                o = self.headers.get("Origin") or ""
                self.send_header("Access-Control-Allow-Origin", o if o else "*")
                self.send_header("Access-Control-Allow-Private-Network", "true")
                self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
                self.send_header("Access-Control-Allow-Headers", "*")
                self.send_header("Vary", "Origin")

            def do_OPTIONS(self):
                self.send_response(204); self._cors(); self.end_headers()

            def _err(self, code, msg):
                b = json.dumps({"error": msg}).encode("utf-8")
                self.send_response(code); self._cors()
                self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b)))
                self.end_headers(); self.wfile.write(b)

            def do_GET(self):
                try:
                    u = urllib.parse.urlparse(self.path)
                    q = {k: v[0] for k, v in urllib.parse.parse_qs(u.query).items()}
                    o = (self.headers.get("Origin") or "").rstrip("/")
                    site = urllib.parse.urlparse(app.cfg.get("api_base", "https://wiz-fanclub.vercel.app"))
                    trusted = bool(o) and o == "%s://%s" % (site.scheme, site.netloc)     # v1.8.9: nur die eigene Website (Browser setzt Origin selbst)
                    if q.get("k") != bridge.key and not trusted:
                        return self._err(403, "key")
                    by = {m["id"]: m for m in app.aoorec.matches}
                    if u.path == "/matches":                     # Liste fuer „🖥 Aus der App holen“ auf der Website
                        have = app.aoorec.have or {}
                        out = [{"id": m["id"], "t0": m.get("t0") or int((m.get("mt") or 0) * 1000), "vs": app.aoo_vs(m), "done": bool(m.get("done")),
                                "mins": m.get("mins"), "tot": m["exp"] * AOO_PART_S // 60, "have": m["id"] in have, "live": bool(m.get("live"))}
                               for m in app.aoorec.matches]
                        b = json.dumps(out).encode("utf-8")
                        self.send_response(200); self._cors()
                        self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b)))
                        self.end_headers(); self.wfile.write(b)
                        return
                    if u.path == "/list":
                        out = []
                        for mid in (q.get("m") or "").split(","):
                            m = by.get(mid)
                            if not m:
                                continue
                            for f in sorted(os.listdir(m["dir"])):
                                if AOO_FILE_RE.match(f):
                                    out.append(mid + "/" + f)
                        b = json.dumps(out).encode("utf-8")
                        self.send_response(200); self._cors()
                        self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b)))
                        self.end_headers(); self.wfile.write(b)
                        return
                    if u.path == "/f":
                        mid, _s, fn = (q.get("p") or "").partition("/")
                        m = by.get(mid)
                        if not m or not AOO_FILE_RE.match(fn) or "/" in fn or "\\" in fn:
                            return self._err(404, "file")
                        p = os.path.join(m["dir"], fn)
                        data = open(p, "rb").read()
                        self.send_response(200); self._cors()
                        self.send_header("Content-Type", "application/octet-stream"); self.send_header("Content-Length", str(len(data)))
                        self.end_headers(); self.wfile.write(data)
                        return
                    if u.path == "/ping":
                        return self._err(200, "ok")
                    self._err(404, "path")
                except Exception as ex:
                    try:
                        self._err(500, str(ex))
                    except Exception:
                        pass

        try:
            self.srv = None
            for p_ in AOO_BRIDGE_PORTS + [0]:                # feste Ports, damit die Website die App findet (0 = irgendein freier)
                try:
                    self.srv = http.server.ThreadingHTTPServer(("127.0.0.1", p_), H)
                    break
                except OSError:
                    continue
            self.srv.daemon_threads = True
            self.port = self.srv.server_address[1]
            threading.Thread(target=self.srv.serve_forever, daemon=True).start()
            return True
        except Exception as ex:
            log("aoo bridge: %s" % ex)
            self.srv = None
            return False

    def url(self, ids):
        base = self.app.cfg.get("api_base", "https://wiz-fanclub.vercel.app").rstrip("/")
        return "%s/?view=aoo&aoo_app=%d&k=%s&m=%s" % (base, self.port, self.key, ",".join(ids))




# ---------- v1.8.7: Scannen (Bild NUR vom RoK-Fenster -> Werte lesen -> Website) ----------
# Raster-Ansichten (Gegenstaende, Truhen, Blaupausen …): Felder am goldenen Rahmen finden, Zahl unten rechts mit eigener
# Ziffern-Erkennung lesen (Schrift im Spiel ist immer gleich), Symbol mit dem angelernten Katalog vergleichen.
# Text-Ansichten (Gems, AP, Ressourcen, VIP): angelernte Bereiche mit der Windows-Texterkennung lesen (ueber PowerShell).
# Bilder werden nie gespeichert – nur im Speicher; fuer die Texterkennung kurz eine Temp-Datei, die sofort geloescht wird.
SCAN_DIGITS = json.loads('{"3":[[53,157,235,255,246,201,104,12,116,231,193,168,193,252,236,79,25,78,30,9,47,219,254,159,0,0,0,0,36,207,250,141,0,0,16,55,158,243,208,51,0,3,105,232,248,231,77,6,0,0,54,161,208,243,175,51,0,0,2,8,36,196,252,174,0,0,0,0,4,151,252,234,108,136,50,19,83,229,254,196,204,252,226,216,234,255,220,76,49,126,195,246,220,146,64,0],0.661],"5":[[19,189,255,255,255,255,255,124,52,214,254,233,224,224,224,94,69,230,247,91,26,26,26,10,84,242,231,73,23,10,0,0,96,254,251,222,214,148,71,16,56,204,224,218,228,247,235,90,4,29,29,23,36,186,255,219,0,0,0,0,1,115,246,253,0,0,0,0,1,117,246,250,91,147,40,26,75,222,254,200,189,251,227,224,236,253,217,68,37,116,240,255,255,184,62,0],0.67],"1":[[19,67,127,217,254,175,0,0,97,218,246,255,254,189,0,0,40,82,147,248,254,189,0,0,0,0,36,235,254,189,0,0,0,0,37,239,254,189,0,0,0,0,39,246,254,189,0,0,0,0,39,246,254,189,0,0,0,0,39,246,254,189,0,0,0,0,39,246,254,189,0,0,15,18,65,247,255,205,29,17,168,181,213,254,255,248,204,174,240,255,255,255,255,255,255,255],0.619],"7":[[255,255,255,255,255,255,255,255,249,249,249,249,250,254,254,206,43,43,43,43,88,228,210,60,0,0,0,13,153,242,102,0,0,0,0,47,231,208,24,0,0,0,0,161,253,94,2,0,0,0,30,200,228,58,0,0,0,0,79,249,202,32,0,0,0,0,85,255,170,0,0,0,0,14,154,255,170,0,0,0,0,28,226,255,170,0,0,0,0,28,227,255,170,0,0,0],0.706],"8":[[12,98,195,210,233,199,117,12,65,210,230,147,127,207,237,83,141,253,188,21,5,108,242,168,110,252,183,18,1,107,240,151,38,199,248,172,74,169,198,54,0,77,236,254,244,242,135,8,26,139,206,186,209,254,219,87,164,233,93,7,41,150,244,233,243,229,39,0,0,33,228,255,215,245,124,20,19,100,240,249,78,229,244,190,174,220,235,155,0,66,151,255,255,179,83,13],0.655],"6":[[0,26,128,188,246,204,161,59,14,156,250,228,154,182,219,102,92,248,214,90,14,52,70,19,193,252,140,0,0,0,0,0,251,241,88,41,54,54,45,8,255,246,171,203,223,233,208,83,255,254,211,83,60,176,252,184,226,246,111,2,0,88,242,252,182,244,99,0,0,85,241,242,114,241,192,39,27,154,250,190,24,174,244,222,220,245,231,80,0,42,124,235,255,202,76,0],0.663],"0":[[0,39,139,188,206,131,48,0,27,176,244,192,198,240,185,25,88,245,190,37,53,192,244,103,190,255,135,2,2,106,250,156,240,247,110,0,0,93,248,217,255,236,71,0,0,93,248,250,255,236,71,0,0,93,248,250,236,247,110,0,0,93,248,196,169,255,129,0,2,106,250,173,98,250,194,44,38,196,236,89,17,177,252,223,219,248,175,22,0,47,157,248,248,178,36,0],0.681],"4":[[0,0,8,153,255,255,196,3,0,0,51,222,254,255,196,3,0,11,162,232,189,250,196,3,0,78,242,143,95,246,196,3,10,166,228,59,92,246,196,3,83,234,160,13,92,246,196,3,211,248,134,68,132,247,212,34,255,255,250,246,248,254,253,210,191,191,191,191,218,254,240,192,13,13,13,13,103,246,199,16,0,0,0,0,92,246,196,3,0,0,0,0,92,246,175,1],0.747],"2":[[24,100,197,242,222,128,38,0,158,244,230,222,240,252,184,34,86,144,52,25,105,236,243,80,0,0,0,0,14,191,255,115,0,0,0,0,20,196,251,93,0,0,0,0,84,240,226,58,0,0,0,28,184,252,146,5,0,0,16,152,250,200,43,0,0,18,143,247,206,54,2,0,24,152,249,247,115,23,23,20,162,249,255,253,232,221,221,206,246,255,255,255,255,255,255,255],0.669],"9":[[0,76,202,255,235,124,42,0,80,231,245,220,222,244,174,24,190,250,154,27,39,192,241,114,242,241,85,0,0,99,244,182,252,242,88,0,2,111,246,226,184,252,176,60,83,211,254,255,83,208,233,223,203,171,246,255,8,45,54,54,41,88,241,251,0,0,0,0,0,140,252,193,19,70,52,14,90,214,248,92,102,219,182,154,228,250,156,14,59,161,204,246,188,128,26,0],0.663]}')
SCAN_CS = 120                                   # Felder werden auf 120 px normiert
SCAN_REG = (28, 72, 117, 118)                   # Bereich der Zahl unten rechts (in der 120er-Zelle)


def _sc_flat(im):
    try:
        return list(im.get_flattened_data())
    except AttributeError:
        return list(im.getdata())


def _sc_gold(im):
    from PIL import ImageChops
    r, g, b = im.split()
    return ImageChops.multiply(ImageChops.multiply(r.point(lambda v: 255 if v > 195 else 0), g.point(lambda v: 255 if v > 135 else 0)),
                               b.point(lambda v: 255 if v < 115 else 0))


def _sc_prof(m, horiz):
    from PIL import Image
    W, H = m.size
    return _sc_flat(m.resize((W, 1) if horiz else (1, H), Image.BOX))


def _sc_runs(p, thr):
    out, s = [], None
    for i, v in enumerate(list(p) + [0]):
        if v >= thr and s is None:
            s = i
        elif v < thr and s is not None:
            out.append(((s + i - 1) / 2.0, max(p[s:i]))); s = None
    return out


def _sc_cell_size(lists):
    """Zellgroesse = groesster haeufiger Abstand zwischen benachbarten Rahmenkanten (Zellen sind groesser als die Luecken)."""
    gaps = [b - a for xs in lists for a, b in zip(xs, xs[1:]) if b - a >= 20]
    cl = []
    for g in sorted(gaps):
        if cl and g - cl[-1][-1] <= max(3, 0.04 * g):
            cl[-1].append(g)
        else:
            cl.append([g])
    good = [c for c in cl if len(c) >= 2] or cl
    if not good:
        return 0
    c = max(good, key=lambda c: sum(c) / len(c))
    return sum(c) / len(c)


def _sc_pairs(peaks, S):
    xs = [p for p, _ in peaks]
    out, i = [], 0
    while i < len(xs) - 1:
        j = next((j for j in range(i + 1, len(xs)) if abs(xs[j] - xs[i] - S) <= 0.06 * S), None)
        if j is not None and (not out or xs[i] >= out[-1][1]):
            out.append((xs[i], xs[j])); i = j + 1
        else:
            i += 1
    return out


def scan_find_cells(im):
    """Alle ganzen Felder mit goldenem Rahmen: [{r, c, box}], Zellgroesse."""
    m = _sc_gold(im)
    col, row = _sc_prof(m, True), _sc_prof(m, False)
    if not col or not row or max(col) < 30 or max(row) < 30:
        return [], 0, m
    pc, pr = _sc_runs(col, max(40, max(col) * 0.45)), _sc_runs(row, max(40, max(row) * 0.45))
    S = _sc_cell_size([[p for p, _ in pc], [p for p, _ in pr]])
    if S < 40:
        return [], 0, m
    cx, ry = _sc_pairs(pc, S), _sc_pairs(pr, S)
    cells = [{"r": ri, "c": ci, "box": (int(x0), int(y0), int(x1), int(y1))} for ri, (y0, y1) in enumerate(ry) for ci, (x0, x1) in enumerate(cx)]
    return cells, S, m


def scan_cell_covered(m, box, S):
    """Feld oben verdeckt (z. B. Meldung „You automatically helped …“)? -> goldene Oberkante fehlt."""
    from PIL import Image
    x0, y0, x1, y1 = box
    t = max(2, int(S * 0.03))
    return m.crop((x0 + t, y0, x1 - t, y0 + t)).resize((1, 1), Image.BOX).getpixel((0, 0)) / 255.0 < 0.5


def scan_norm_cell(im, box):
    from PIL import Image
    return im.crop(box).resize((SCAN_CS, SCAN_CS), Image.BILINEAR)


def _sc_white(img, t):
    from PIL import ImageChops
    r, g, b = img.split()
    return ImageChops.multiply(ImageChops.multiply(r.point(lambda v: 255 if v > t else 0), g.point(lambda v: 255 if v > t else 0)),
                               b.point(lambda v: 255 if v > t else 0))


def _sc_components(mask):
    W, H = mask.size
    px, seen, out = mask.load(), set(), []
    for y in range(H):
        for x in range(W):
            if px[x, y] and (x, y) not in seen:
                st = [(x, y)]; seen.add((x, y)); pts = []
                while st:
                    a, b = st.pop(); pts.append((a, b))
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        q = (a + dx, b + dy)
                        if 0 <= q[0] < W and 0 <= q[1] < H and q not in seen and px[q]:
                            seen.add(q); st.append(q)
                xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
                out.append({"n": len(pts), "x0": min(xs), "x1": max(xs), "y0": min(ys), "y1": max(ys), "pts": pts})
    return out


def _sc_glyphs(cell, wt):
    from PIL import Image
    reg = cell.crop(SCAN_REG)
    comps = [c for c in _sc_components(_sc_white(reg, wt)) if c["n"] >= 6]
    if not comps:
        return []
    px = reg.load(); RW, RH = reg.size

    def ring(c):                                    # Zahlen im Spiel haben einen schwarzen Rand
        S_ = set(c["pts"]); n = k = 0
        for (a, b) in c["pts"]:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (2, 0), (-2, 0), (0, 2), (0, -2)):
                q = (a + dx, b + dy)
                if q in S_ or not (0 <= q[0] < RW and 0 <= q[1] < RH):
                    continue
                n += 1; k += 1 if max(px[q]) < 150 else 0
        return k / max(1, n)
    big = [c for c in comps if 13 <= (c["y1"] - c["y0"] + 1) <= 24 and ring(c) >= 0.45]
    if not big:
        return []
    H = max(c["y1"] - c["y0"] + 1 for c in big)
    digs = [c for c in big if (c["y1"] - c["y0"] + 1) >= 0.75 * H]
    base = max(c["y1"] for c in digs)
    digs = sorted([c for c in digs if abs(c["y1"] - base) <= 2], key=lambda c: c["x0"])
    grp = [digs[-1]] if digs else []
    for c in reversed(digs[:-1]):                   # zusammenhaengende Gruppe ganz rechts (Zahl ist rechtsbuendig)
        if grp[0]["x0"] - c["x1"] <= 1.0 * H:
            grp.insert(0, c)
        else:
            break
    out = []
    for c in grp:
        gw, gh = c["x1"] - c["x0"] + 1, c["y1"] - c["y0"] + 1
        g = Image.new("L", (gw, gh), 0); p = g.load()
        for (a, b) in c["pts"]:
            p[a - c["x0"], b - c["y0"]] = 255
        out.append((_sc_flat(g.resize((8, 12), Image.BILINEAR)), gw / gh))
    return out


def scan_read_count(cell, maxd=48):
    """Zahl unten rechts im Feld -> (zahl oder None, sicherheit 0..1)."""
    best = None
    for wt in (205, 185, 165, 150):
        gs = _sc_glyphs(cell, wt)
        if not gs:
            continue
        txt, md = "", 0
        for v, ar in gs:
            d, lab = min((sum(abs(a - b) for a, b in zip(v, tv)) / len(v) + abs(ar - tar) * 60, k) for k, (tv, tar) in SCAN_DIGITS.items())
            txt += lab; md = max(md, d)
        if md > maxd:
            continue
        key = (len(txt), -md)
        if best is None or key > best[0]:
            best = (key, txt, md)
    if not best:
        return None, 0.0
    return int(best[1]), max(0.0, 1 - best[2] / maxd)


SCAN_SIG = 20
_SC_WM = [0.0 if ((y + 0.5) / SCAN_SIG > 0.70 and (x + 0.5) / SCAN_SIG > 0.30) else 1.0 for y in range(SCAN_SIG) for x in range(SCAN_SIG)]


def scan_sig(cell):
    """Fingerabdruck eines Feldes: 20x20 Farbbild ohne Rahmen (Zahl ausgeblendet) + Ecke oben rechts genauer (Typ-Symbol)."""
    from PIL import Image
    a = [round(c) for p in _sc_flat(cell.crop((10, 10, 110, 110)).resize((SCAN_SIG, SCAN_SIG), Image.BOX)) for c in p]
    b = [round(c) for p in _sc_flat(cell.crop((58, 6, 114, 62)).resize((14, 14), Image.BOX)) for c in p]
    return a + b


def scan_dist(a, b):
    na = SCAN_SIG * SCAN_SIG * 3
    if len(a) != len(b):
        return 999.0
    s = n = 0.0
    for i, w in enumerate(_SC_WM):
        if w:
            j = i * 3
            s += abs(a[j] - b[j]) + abs(a[j + 1] - b[j + 1]) + abs(a[j + 2] - b[j + 2]); n += 3
    c = sum(abs(x - y) for x, y in zip(a[na:], b[na:])) / max(1, len(a) - na)
    return (s / n + 2 * c) / 3


def scan_thumb_b64(cell, size=48):
    """Kleines PNG (base64) fuer die Anlern-Liste in der App."""
    import base64
    from PIL import Image
    buf = _io.BytesIO()
    cell.resize((size, size), Image.BILINEAR).save(buf, "PNG")
    return base64.b64encode(buf.getvalue()).decode("ascii")


def scan_parse_num(txt):
    """'12,3M' / '850K' / '1,234,567' / '1.234.567' / '3.5B' -> Zahl (oder None)."""
    t = str(txt or "").strip().upper().replace(" ", "").replace("O", "0").replace("\u00a0", "")
    m = re.search(r"(\d[\d.,]*)\s*([KMB]?)", t)
    if not m:
        return None
    num, suf = m.group(1).rstrip(".,"), m.group(2)
    if suf:
        num = num.replace(",", ".")
        if num.count(".") > 1:
            num = num.replace(".", "", num.count(".") - 1)
        try:
            v = float(num)
        except ValueError:
            return None
        return int(round(v * {"K": 1e3, "M": 1e6, "B": 1e9}[suf]))
    digits = re.sub(r"[.,]", "", num)
    if re.match(r"^\d{1,3}([.,]\d{3})+$", num) or "," not in num and "." not in num:
        return int(digits) if digits else None
    try:                                             # z. B. '12,5' ohne Kuerzel
        return int(round(float(num.replace(",", "."))))
    except ValueError:
        return None


def scan_parse_pair(txt):
    """'12.345 / 50.000' -> (12345, 50000)."""
    parts = re.split(r"[/|]", str(txt or ""))
    if len(parts) >= 2:
        return scan_parse_num(parts[0]), scan_parse_num(parts[1])
    return scan_parse_num(txt), None


# ----- RoK-Fenster finden und NUR dieses Fenster aufnehmen (Windows) -----
SCAN_WIN_TITLES = ("rise of kingdoms", "mumu", "mumu player", "mumuplayer", "mumu模拟器", "万国觉醒")


SCAN_EXTRA_TITLE = {"t": ""}      # eigener Fenstername (z. B. MuMu-Instanz „Farm 3“) aus den Einstellungen


def scan_find_window():
    """(hwnd, titel, (links, oben, rechts, unten) der Fensterflaeche) oder None. Minimierte Fenster zaehlen nicht."""
    if sys.platform != "win32":
        return None
    import ctypes
    from ctypes import wintypes
    u = ctypes.windll.user32
    found = []

    @ctypes.WINFUNCTYPE(ctypes.c_bool, wintypes.HWND, wintypes.LPARAM)
    def cb(h, _l):
        if not u.IsWindowVisible(h) or u.IsIconic(h):
            return True
        n = u.GetWindowTextLengthW(h)
        if n <= 0:
            return True
        buf = ctypes.create_unicode_buffer(n + 1); u.GetWindowTextW(h, buf, n + 1)
        t = buf.value.strip().lower()
        ex = SCAN_EXTRA_TITLE["t"].strip().lower()
        if (any(t == x or t.startswith(x) for x in SCAN_WIN_TITLES) or (ex and ex in t)) and "wiz fan club" not in t:
            r = wintypes.RECT(); u.GetClientRect(h, ctypes.byref(r))
            pt = wintypes.POINT(0, 0); u.ClientToScreen(h, ctypes.byref(pt))
            w, hh = r.right - r.left, r.bottom - r.top
            if w > 200 and hh > 150:
                found.append((h, buf.value, (pt.x, pt.y, pt.x + w, pt.y + hh)))
        return True
    u.EnumWindows(cb, 0)
    if not found:
        return None
    fg = u.GetForegroundWindow()
    found.sort(key=lambda f: (f[0] != fg, "rise of kingdoms" not in f[1].lower(), -(f[2][2] - f[2][0]) * (f[2][3] - f[2][1])))
    return found[0]


def _sc_printwindow(hwnd, w, h):
    """Bild des Fensters direkt vom Fenster (auch wenn es auf einem anderen Bildschirm ist). None, wenn es nicht klappt."""
    import ctypes
    from ctypes import wintypes
    from PIL import Image
    u, g = ctypes.windll.user32, ctypes.windll.gdi32
    vp, H_ = ctypes.c_void_p, wintypes.HWND                    # Handles als Zeiger (64-Bit sicher)
    u.GetDC.restype, u.GetDC.argtypes = vp, [H_]
    u.ReleaseDC.argtypes = [H_, vp]
    u.PrintWindow.argtypes = [H_, vp, ctypes.c_uint]
    g.CreateCompatibleDC.restype, g.CreateCompatibleDC.argtypes = vp, [vp]
    g.CreateCompatibleBitmap.restype, g.CreateCompatibleBitmap.argtypes = vp, [vp, ctypes.c_int, ctypes.c_int]
    g.SelectObject.restype, g.SelectObject.argtypes = vp, [vp, vp]
    g.DeleteObject.argtypes = [vp]
    g.DeleteDC.argtypes = [vp]
    g.GetDIBits.argtypes = [vp, vp, ctypes.c_uint, ctypes.c_uint, vp, vp, ctypes.c_uint]
    hdc = u.GetDC(hwnd)
    mdc = g.CreateCompatibleDC(hdc)
    bmp = g.CreateCompatibleBitmap(hdc, w, h)
    old = g.SelectObject(mdc, bmp)
    try:
        ok = u.PrintWindow(hwnd, mdc, 3)              # PW_CLIENTONLY | PW_RENDERFULLCONTENT

        class BIH(ctypes.Structure):
            _fields_ = [("biSize", wintypes.DWORD), ("biWidth", wintypes.LONG), ("biHeight", wintypes.LONG), ("biPlanes", wintypes.WORD),
                        ("biBitCount", wintypes.WORD), ("biCompression", wintypes.DWORD), ("biSizeImage", wintypes.DWORD),
                        ("biXPelsPerMeter", wintypes.LONG), ("biYPelsPerMeter", wintypes.LONG), ("biClrUsed", wintypes.DWORD), ("biClrImportant", wintypes.DWORD)]
        bi = BIH(); bi.biSize = ctypes.sizeof(BIH); bi.biWidth = w; bi.biHeight = -h; bi.biPlanes = 1; bi.biBitCount = 32
        buf = ctypes.create_string_buffer(w * h * 4)
        g.GetDIBits(mdc, bmp, 0, h, ctypes.addressof(buf), ctypes.addressof(bi), 0)
        if not ok:
            return None
        im = Image.frombuffer("RGB", (w, h), buf.raw, "raw", "BGRX", 0, 1)
        return im.copy()
    finally:
        g.SelectObject(mdc, old); g.DeleteObject(bmp); g.DeleteDC(mdc); u.ReleaseDC(hwnd, hdc)


def _sc_dark(im):
    from PIL import Image
    v = im.convert("L").resize((32, 32), Image.BOX)
    d = _sc_flat(v)
    return sum(d) / len(d) < 6 or max(d) - min(d) < 4


def _sc_visible(hwnd, rect):
    """Liegt an mehreren Punkten wirklich das RoK-Fenster oben (nicht verdeckt)?"""
    import ctypes
    from ctypes import wintypes
    u = ctypes.windll.user32
    l, t, r, b = rect
    root = u.GetAncestor(hwnd, 2)
    for fx, fy in ((0.5, 0.5), (0.15, 0.15), (0.85, 0.15), (0.15, 0.85), (0.85, 0.85)):
        pt = wintypes.POINT(int(l + (r - l) * fx), int(t + (b - t) * fy))
        h = u.WindowFromPoint(pt)
        if not h or u.GetAncestor(h, 2) != root:
            return False
    return True


AP_SIZES_SC = (50, 100, 500, 1000)                 # AP-Traenke (wie Website-Scanner)


def fmt_num_full(x, lang="de"):
    """12345678 -> '12.345.678' (de) / '12,345,678' (en) – ganze Zahl, nicht abgekuerzt."""
    try:
        return "{:,}".format(int(round(float(x)))).replace(",", "." if lang == "de" else ",")
    except (TypeError, ValueError):
        return str(x)


def scan_ai_json(txt):
    """KI-Antwort -> dict (auch wenn sie in ```json … ``` steht)."""
    t = str(txt or "").strip()
    m = re.search(r"\{.*\}", t, re.S)
    if not m:
        return None
    try:
        return json.loads(m.group(0))
    except ValueError:
        return None


def scan_capture():
    """Bild nur vom RoK-Fenster. Rueckgabe (bild, titel) oder (None, fehlertext-key)."""
    if sys.platform != "win32":
        return None, "scan_nowin"
    w = scan_find_window()
    if not w:
        return None, "scan_nowin"
    hwnd, title, rect = w
    W, H = rect[2] - rect[0], rect[3] - rect[1]
    im = None
    try:
        im = _sc_printwindow(hwnd, W, H)
    except Exception as ex:
        log("scan printwindow: %s" % ex)
    if im is None or _sc_dark(im):                     # z. B. MuMu mit GPU-Darstellung: Bildschirmbereich nehmen
        if not _sc_visible(hwnd, rect):
            return None, "scan_covered"
        try:
            from PIL import ImageGrab
            im = ImageGrab.grab(bbox=rect, all_screens=True).convert("RGB")
        except Exception as ex:
            log("scan grab: %s" % ex)
            return None, "scan_fail"
    return im, title


# ----- Windows-Texterkennung (eingebaut in Windows 10/11) ueber PowerShell, ohne Zusatz-Programme -----
SCAN_OCR_PS = r'''
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.SoftwareBitmap, Windows.Foundation, ContentType = WindowsRuntime]
$null = [Windows.Storage.Streams.RandomAccessStream, Windows.Storage.Streams, ContentType = WindowsRuntime]
$null = [Windows.Globalization.Language, Windows.Globalization, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Await($op, [Type]$t) { $m = $asTask.MakeGenericMethod($t); $task = $m.Invoke($null, @($op)); $null = $task.Wait(-1); $task.Result }
$eng = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
if ($eng -eq $null) { try { $eng = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage([Windows.Globalization.Language]::new('en-US')) } catch {} }
if ($eng -eq $null) { Write-Output '["#ERR keine OCR-Sprache"]'; exit }
$out = @()
foreach ($p in $args) {
  try {
    $f = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($p)) ([Windows.Storage.StorageFile])
    $s = Await ($f.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
    $d = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($s)) ([Windows.Graphics.Imaging.BitmapDecoder])
    $b = Await ($d.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
    $r = Await ($eng.RecognizeAsync($b)) ([Windows.Media.Ocr.OcrResult])
    $out += ,@($r.Lines | ForEach-Object { $_.Text })
    $s.Dispose()
  } catch { $out += ,@('#ERR ' + $_.Exception.Message) }
}
ConvertTo-Json -InputObject $out -Compress -Depth 4
'''


def scan_ocr(images):
    """Liste von Bildern -> Liste von Text-Zeilen je Bild (Windows-Texterkennung). Temp-Dateien werden sofort geloescht."""
    if sys.platform != "win32" or not images:
        return [None] * len(images)
    import subprocess
    import tempfile
    from PIL import Image
    tmp = tempfile.mkdtemp(prefix="wfc_scan_")
    paths = []
    try:
        for i, im in enumerate(images):
            w, h = im.size
            k = 3 if h < 60 else (2 if h < 140 else 1)     # kleine Bereiche vergroessern -> sicherere Erkennung
            p = os.path.join(tmp, "s%d.png" % i)
            im.resize((w * k, h * k), Image.LANCZOS).save(p)
            paths.append(p)
        ps = os.path.join(tmp, "ocr.ps1")
        open(ps, "w", encoding="utf-8-sig").write(SCAN_OCR_PS)
        r = subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", ps] + paths,
                           capture_output=True, timeout=60, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
        txt = r.stdout.decode("utf-8", "replace").strip()
        if not txt:
            log("scan ocr: %s" % r.stderr.decode("utf-8", "replace")[:300])
            return [None] * len(images)
        data = json.loads(txt)
        if len(images) == 1 and data and isinstance(data[0], str):
            data = [data]
        out = []
        for d in data:
            d = d if isinstance(d, list) else ([d] if d else [])
            out.append(None if d and str(d[0]).startswith("#ERR") else [str(x) for x in d])
        return out + [None] * (len(images) - len(out))
    except Exception as ex:
        log("scan ocr: %s" % ex)
        return [None] * len(images)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


SCAN_AP = {}                     # {gov: (AP gesamt beim Scan, zeitpunkt)} -> Wert „Dein AP“


# ---------- v1.9.1: Replay-Uhr finden – egal wo sie im Spielfenster steht ----------
CLK_PS = SCAN_OCR_PS[:SCAN_OCR_PS.index("if ($eng -eq $null) { Write-Output")] + r'''
if ($eng -eq $null) { [Console]::Out.WriteLine('NOOCR'); [Console]::Out.Flush(); exit }
[Console]::Out.WriteLine('READY'); [Console]::Out.Flush()
while ($true) {
  $ln = [Console]::In.ReadLine()
  if ($null -eq $ln) { break }
  if ($ln -eq '') { continue }
  $i = 0
  foreach ($b64 in $ln.Split('|')) {
    try {
      $p = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($b64))
      $f = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($p)) ([Windows.Storage.StorageFile])
      $s = Await ($f.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
      $d = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($s)) ([Windows.Graphics.Imaging.BitmapDecoder])
      $b = Await ($d.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
      $r = Await ($eng.RecognizeAsync($b)) ([Windows.Media.Ocr.OcrResult])
      foreach ($l in $r.Lines) {
        $x0 = 100000; $y0 = 100000; $x1 = 0; $y1 = 0
        try {
          foreach ($w in $l.Words) {
            $q = $w.BoundingRect
            if ($q.X -lt $x0) { $x0 = $q.X }
            if ($q.Y -lt $y0) { $y0 = $q.Y }
            if (($q.X + $q.Width) -gt $x1) { $x1 = $q.X + $q.Width }
            if (($q.Y + $q.Height) -gt $y1) { $y1 = $q.Y + $q.Height }
          }
        } catch { $x0 = 0; $y0 = 0; $x1 = 0; $y1 = 0 }
        $t = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes([string]$l.Text))
        [Console]::Out.WriteLine(('L|{0}|{1}|{2}|{3}|{4}|{5}' -f $i, [int]$x0, [int]$y0, [int]$x1, [int]$y1, $t))
      }
      $s.Dispose()
    } catch { [Console]::Out.WriteLine('E|' + $i) }
    $i++
  }
  [Console]::Out.WriteLine('END'); [Console]::Out.Flush()
}
'''


class ClockOcr:
    """Windows-Texterkennung als EIN laufender Hilfs-Prozess (statt je Bild PowerShell neu zu starten). Liefert Text + Platz im Bild."""

    def __init__(self):
        self.p, self.q, self.bad, self.used, self.n = None, None, 0, 0, 0
        self.noocr = False

    def _start(self):
        import subprocess, queue
        self.dir = os.path.join(DATA, "ocr"); os.makedirs(self.dir, exist_ok=True)
        ps = os.path.join(self.dir, "uhr.ps1")
        with open(ps, "w", encoding="utf-8-sig") as f:
            f.write(CLK_PS)
        self.p = subprocess.Popen(["powershell", "-NoLogo", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", ps],
                                  stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                                  creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
        q = self.q = queue.Queue()

        def pump(p=self.p, q=q):
            try:
                for ln in p.stdout:
                    q.put(ln.decode("ascii", "ignore").strip())
            except Exception:
                pass
            q.put(None)
        threading.Thread(target=pump, daemon=True).start()
        ln = q.get(timeout=30)
        if ln == "NOOCR":
            self.noocr = True
        if ln != "READY":
            raise RuntimeError("OCR-Start: %s" % ln)

    def close(self):
        p, self.p = self.p, None
        if p:
            try:
                p.stdin.close()
            except Exception:
                pass
            try:
                p.kill()
            except Exception:
                pass

    def read(self, images):
        """[Bild] -> je Bild [(text, x0, y0, x1, y1)] in Bildpunkten, None = nicht lesbar."""
        self.used = time.time()
        if sys.platform != "win32" or not images:
            return [None] * len(images)
        if self.bad < 3:
            try:
                if not self.p or self.p.poll() is not None:
                    self._start()
                ps = []
                for i, im in enumerate(images):
                    f = os.path.join(self.dir, "uhr%d.png" % i)
                    im.convert("RGB").save(f, compress_level=1); ps.append(base64.b64encode(f.encode("utf-8")).decode("ascii"))
                self.p.stdin.write(("|".join(ps) + "\n").encode("ascii")); self.p.stdin.flush()
                out, end = [[] for _ in images], time.time() + 25
                while True:
                    ln = self.q.get(timeout=max(0.1, end - time.time()))
                    if ln is None:
                        raise RuntimeError("OCR-Prozess beendet")
                    if ln == "END":
                        break
                    a = ln.split("|")
                    if a[0] == "L" and len(a) >= 7:
                        i = int(a[1]); t = base64.b64decode(a[6]).decode("utf-8", "replace")
                        x0, y0, x1, y1 = (int(v) for v in a[2:6])
                        if x1 <= x0 or y1 <= y0:                # ohne Wort-Rahmen -> ganzes Teilbild
                            x0, y0, (x1, y1) = 0, 0, images[i].size
                        out[i].append((t, x0, y0, x1, y1))
                    elif a[0] == "E":
                        out[int(a[1])] = None
                self.bad = 0
                return out
            except Exception as ex:
                self.bad += 1; self.close()
                log("uhr ocr: %s %s" % (type(ex).__name__, ex))
        res = scan_ocr(images)                              # Ersatz: der alte Weg (ein PowerShell je Aufruf, ohne Platz im Bild)
        return [None if r is None else [(t, 0, 0, im.width, im.height) for t in r] for r, im in zip(res, images)]


_CD = r"[\dOoIl|]"
CLK_EL = re.compile(r"(?<![\d:])(\d{1,2})\s?[:;.]\s?(\d{2})\s*[/|]\s*(?:\d{1,2}\s?[:;.]\s?)?\d{2}\s?[:;.]\s?\d{2}")
CLK_3 = re.compile(r"(?<![\dOoIl|:.,/])[0Oo]{1,2}\s?[:;.]\s?(" + _CD + r"{2})\s?[:;.]\s?(" + _CD + r"{2})(?!" + _CD + r"|\s?[:;.]\s?\d)")
CLK_2 = re.compile(r"(?<![\dOoIl|:.,/])(" + _CD + r"{1,2})\s?[:;.]\s?(" + _CD + r"{2})(?!" + _CD + r"|\s?[:;.]\s?\d)")
_CT = str.maketrans("OoIl|", "00111")


def clk_find(txt):
    """Uhrzeiten mm:ss in einer Zeile -> [(sekunden, "el" | "c", anfang 0..1, ende 0..1)]. „el“ = vergangene Zeit („14:49 / 1:00:02“)."""
    t = str(txt or ""); n = max(1, len(t)); out = []
    for m in CLK_EL.finditer(t):
        a, b = int(m.group(1)), int(m.group(2))
        if a < 60 and b < 60:
            out.append((a * 60 + b, "el", m.start() / n, m.end() / n))
    if out:
        return out
    for rx in (CLK_3, CLK_2):
        for m in rx.finditer(t):
            g1, g2 = m.group(1), m.group(2)
            if sum(c.isdigit() for c in g1 + g2) < 2:
                continue
            a, b = int(g1.translate(_CT)), int(g2.translate(_CT))
            if b < 60 and a * 60 + b <= 3600:
                out.append((a * 60 + b, "c", m.start() / n, m.end() / n))
    return out


def clk_nums(txt):
    """Ganze Zahlen einer Zeile (auch 2,677 / 2.677 / 2 677) fuer den Punktestand."""
    r = []
    for m in re.finditer(r"(?<![\d:.,])(\d{1,3}(?:[.,\u202f\u00a0 ]\d{3})+|\d{2,6})(?![\d:])", str(txt or "")):
        v = int(re.sub(r"\D", "", m.group(1)))
        if v >= 50:
            r.append(v)
    return r


class ClockFinder:
    """Merkt sich alle gefundenen Uhrzeiten ueber mehrere Bilder. Die Replay-Uhr ist die, die zaehlt (runter = Restzeit, hoch = vergangene Zeit)."""

    def __init__(self):
        self.c = []

    def feed(self, tc, hits, t_score=None):
        """hits: [(sekunden, art, (x0, y0, x1, y1) 0..1)] -> (sekunden, vergangen?, rahmen) sobald sicher, sonst None."""
        good = []
        for secs, kind, box, *abc in hits:
            cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
            q = next((q for q in self.c if abs(q["x"] - cx) < 0.05 and abs(q["y"] - cy) < 0.035), None)
            if q is None:
                q = {"x": cx, "y": cy, "h": [], "kind": kind, "abc": 0}; self.c.append(q)
            q["abc"] = max(q["abc"], abc[0] if abc else 0)     # Buchstaben in derselben Zeile (z. B. „Phase 2: 18:25“) -> eher ein anderer Countdown
            q["x"], q["y"], q["box"] = cx, cy, box
            if kind == "el":
                q["kind"] = "el"
            if not q["h"] or tc - q["h"][-1][0] > 0.5:
                q["h"].append((tc, secs)); del q["h"][:-7]
            left = 3600 - secs if q["kind"] == "el" else secs
            if t_score is not None:                          # Punktestand im selben Bild bestaetigt die Uhr sofort
                for el, lf in ((False, secs), (True, 3600 - secs)):
                    if abs((3600 - lf) - t_score) <= 12:
                        return secs, el, box
                continue
            dn = up = 0
            for (t0, s0), (t1, s1) in zip(q["h"], q["h"][1:]):
                r = (s1 - s0) / max(0.5, t1 - t0)
                if 0.4 <= -r <= 10:
                    dn += 1
                elif 0.4 <= r <= 10:
                    up += 1
                elif abs(s1 - s0) > 1:
                    dn = up = 0                                # Sprung / falsch gelesen -> von vorn
            if dn >= (4 if q["abc"] >= 4 else 2 if left < 1200 else 1) and not up and q["kind"] != "el":
                good.append((1 if q["abc"] < 4 else -1, left, secs, False, box))
            elif (up >= 2 or (up >= 1 and q["kind"] == "el")) and not dn:
                good.append((2 if q["kind"] == "el" else 0, left, secs, True, box))
        self.c = [q for q in self.c if q["h"] and tc - q["h"][-1][0] < 60][-40:]
        if not good:
            return None
        g = max(good, key=lambda x: (x[0], x[1]))              # Phasen-/Marsch-Countdowns sind immer kleiner als die Match-Uhr
        return g[2], g[3], g[4]


def clock_capture(masks, prefer=None):
    """Bild nur vom RoK-Fenster (fuer die Uhr) -> (bild, zeitpunkt, fenster) oder (None, 0, "scan_nowin" | "scan_covered").
    masks: Bildschirm-Rechtecke der eigenen Overlays (nur wichtig, wenn der Bildschirm abfotografiert werden muss)."""
    if sys.platform != "win32":
        return None, 0, "scan_nowin"
    w = scan_find_window()
    if not w:
        return None, 0, "scan_nowin"
    hwnd, _title, rect = w
    W, H, im = rect[2] - rect[0], rect[3] - rect[1], None
    t = time.time()
    try:
        im = _sc_printwindow(hwnd, W, H)
    except Exception as ex:
        log("uhr printwindow: %s" % ex)
    if im is None or _sc_dark(im):
        import ctypes
        from ctypes import wintypes
        from PIL import ImageGrab
        u = ctypes.windll.user32
        if u.GetForegroundWindow() != hwnd:
            pt = wintypes.POINT((rect[0] + rect[2]) // 2, (rect[1] + rect[3]) // 2)
            h = u.WindowFromPoint(pt)
            if not h or u.GetAncestor(h, 2) != u.GetAncestor(hwnd, 2):
                return None, 0, "scan_covered"
        t = time.time()
        im = ImageGrab.grab(bbox=rect, all_screens=True).convert("RGB")
        for m in masks or []:                                # eigenes Overlay zeigt auch eine Uhr -> schwarz uebermalen
            bx = (max(0, m[0] - rect[0]), max(0, m[1] - rect[1]), min(W, m[2] - rect[0]), min(H, m[3] - rect[1]))
            if bx[2] > bx[0] and bx[3] > bx[1]:
                im.paste((0, 0, 0), bx)
    return im, t, hwnd


def clock_tiles(W, H, n):
    """Teilbilder fuer die Suche: oben und unten (dort stehen Uhren), jedes dritte Mal auch die Mitte. Rahmen 0..1."""
    cols = ((0.0, 0.4), (0.3, 0.7), (0.6, 1.0))
    rows = [(0.0, 0.26), (0.78, 1.0)] + ([(0.22, 0.52), (0.5, 0.8)] if n % 3 == 2 else [])
    return [(x0, y0, x1, y1) for y0, y1 in rows for x0, x1 in cols]


def clock_crop(im, box, target_w=0, bw=False):
    """Ausschnitt vergroessern (Texterkennung braucht grosse Schrift); bw = helle Schrift schwarz auf weiss."""
    from PIL import Image
    W, H = im.size
    c = im.crop((int(box[0] * W), int(box[1] * H), max(int(box[0] * W) + 4, int(box[2] * W)), max(int(box[1] * H) + 4, int(box[3] * H))))
    k = max(1.0, min(3.0, 2000.0 / c.width)) if not target_w else max(1.0, min(4.0, float(target_w) / c.width))
    if k > 1.05:
        c = c.resize((int(c.width * k), int(c.height * k)), Image.LANCZOS)
    if bw:
        c = c.convert("L").point(lambda v: 0 if v > 165 else 255).convert("RGB")
    return c


def clock_read(ocr, im, boxes, bw=False, target_w=0):
    """Teilbilder lesen -> ([(sek, art, rahmen 0..1)], [zahlen], [texte])."""
    ims = [clock_crop(im, b, target_w, bw) for b in boxes]
    hits, nums, txts, ok = [], [], [], False
    for b, c, r in zip(boxes, ims, ocr.read(ims)):
        if r is None:
            continue
        ok = True
        for t, x0, y0, x1, y1 in r:
            txts.append(t); nums += clk_nums(t)
            for secs, kind, a, e in clk_find(t):
                fx = lambda v: b[0] + (b[2] - b[0]) * v / c.width
                fy = lambda v: b[1] + (b[3] - b[1]) * v / c.height
                abc = sum(1 for ch in re.sub(r"\[[^\]]*\]", "", t) if ch.isalpha() and ch not in "OoIl")
                hits.append((secs, kind, (fx(x0 + (x1 - x0) * a), fy(y0), fx(x0 + (x1 - x0) * e), fy(y1)), abc))
    return hits, nums, txts, ok


class App:
    def __init__(self):
        global FONT, MONO, TITLE, SCALE
        self.cfg = load_cfg()
        self.session_start = time.time()
        enable_dpi(); load_private_fonts()
        self.root = tk.Tk()
        SCALE = max(1.0, self.root.winfo_fpixels("1i") / 96.0)
        FONT = pick_font(self.root, "Segoe UI Variable Text", "Segoe UI", "Inter", "Helvetica")
        MONO = pick_font(self.root, "Cascadia Mono", "Consolas", "DejaVu Sans Mono", "Courier")
        TITLE = pick_font(self.root, "Cinzel", "Trajan Pro", "Georgia", "Times")
        self.root.title("Wiz fan Club App")

        def _click_away(ev):                                 # v1.8.5: Klick neben ein Feld -> Feld verliert Fokus -> speichert
            w = ev.widget
            try:
                if not isinstance(w, (tk.Entry, tk.Text, tk.Spinbox)) and str(w.focus_get()) != str(w):
                    fw = w.focus_get()
                    if isinstance(fw, (tk.Entry, tk.Text)) and w.winfo_toplevel() == fw.winfo_toplevel():
                        w.winfo_toplevel().focus_set()
            except Exception:
                pass
        self.root.bind_all("<Button-1>", _click_away, add="+")
        self.root.geometry("%dx%d" % (px(1000), px(660)))
        self.root.minsize(px(920), px(600))
        self.root.configure(bg=C["bg"])
        self.root.protocol("WM_DELETE_WINDOW", self.quit)
        try:
            self.root.iconbitmap(os.path.join(RES, "icon.ico"))
        except Exception:
            pass
        if IS_WIN:                                           # dunkle Titelleiste (Windows 10/11)
            try:
                import ctypes
                self.root.update()
                hwnd = ctypes.windll.user32.GetParent(self.root.winfo_id())
                v = ctypes.c_int(1)
                ctypes.windll.dwmapi.DwmSetWindowAttribute(hwnd, 20, ctypes.byref(v), ctypes.sizeof(v))
            except Exception:
                pass
        self.page = "home"
        self.started = time.time()
        self._fr_warned = set()
        self.update_avail, self._upd = None, {}               # v1.9.2: Update mit einem Klick
        self.scanner = Scanner(self)
        try:                                                 # v1.9.1: grosse Datenmenge aus der Speicher-Suche nehmen -> keine Aussetzer (0,3–0,8 s) mehr.
            gc.disable(); gc.collect(); gc.freeze()          # Aufraeumen NUR noch im Fenster-Faden (gc_step): lief es im Hintergrund, waehrend eine
        except Exception:                                    # Sperre gehalten wurde, konnte die App fuer immer einfrieren (alte Schalter-Variablen von Tk)
            pass
        self.mumu_st = {"msg": "", "ports": {}, "t": 0, "busy": False}
        threading.Thread(target=self.mumu_loop, daemon=True).start()
        threading.Thread(target=self.update_loop, daemon=True).start()
        self.root.after(3000, self.timer_tick)
        self.overlay = Overlay(self)
        self.icons = HeroIcons(self)
        self.feed = FeedWin(self, "feed")
        self.march = MarchWin(self, "march")
        self.tmwin = TimerWin(self, "tm")
        self.gearicons = GearIcons(self)
        self.gearwin = GearWin(self, "gear")                 # v1.8.5: Gear-Overlay
        self.noteswin = NotesWin(self, "notesw")             # v1.8.5: Notizen-Fenster
        self.aool = None                                     # v1.9.0: AoO-Match-Overlay
        self.aoolwin = AooLiveWin(self, "aoolive")
        self.aoofwin = AooFeedWin(self, "aoofeed")           # v1.9.1: Live-Feed zum Replay
        self._ov_rects, self._clk = [], {"state": "off", "txt": "", "t": 0, "tries": 0, "lock": None}
        threading.Thread(target=self.aool_ocr_loop, daemon=True).start()
        self.aoorec = AooRec(self)                           # v1.8.6: AoO-Replays (save\\abrecords)
        self.aoobridge = AooBridge(self)
        if self.cfg.get("aoo_on", True):                     # v1.8.9: Website kann Replays direkt holen („🖥 Aus der App holen“)
            self.root.after(3000, self.aoobridge.start)
        self.edge = EdgeFlash(self)
        self.compact = False
        self.toast = Toast(self)
        self.banner = Banner(self)
        self.leadbar = LeadBanner(self)
        self.border = ScreenBorder(self)
        self._feed, self._marches, self._march_all, self._kp_today = [], [], {}, 0
        self._flash = ("", 0)
        self.build_ui()
        threading.Thread(target=self.scanner.loop, daemon=True).start()
        threading.Thread(target=self.scanner.heat_loop, daemon=True).start()
        threading.Thread(target=self.lead_loop, daemon=True).start()
        self.root.after(4000, self.lead_check)              # Leadership-Freigabe (Reiter nur fuer freigegebene IDs)
        self.root.after(6000, self.sync_loop)               # Gear/Kalender von der Website
        threading.Thread(target=self.aoorec.loop, daemon=True).start()   # AoO-Replays
        for k_, v_ in (self.cfg.get("scan_ap") or {}).items():             # v1.8.7: „Dein AP“ aus dem letzten Scan
            try:
                SCAN_AP[str(k_)] = (float(v_[0]), float(v_[1]))
            except Exception:
                pass
        if self.cfg.get("token"):
            self.root.after(15000, lambda: threading.Thread(target=self.scan_fetch, daemon=True).start())
        self.root.after(2500, self.aoo_ui_loop)
        self.root.after(9000, self.rem_check)               # Erinnerungen
        self.root.after(12000, self.prebuild_step)          # Seiten vorbauen, wenn nichts los ist
        self.root.after(3000, self.lag_watch)               # Bremsen-Log
        self.root.after(90000, self.backup_loop)            # taegliches Backup
        if self.cfg.get("token"):
            threading.Thread(target=self.refresh_me, daemon=True).start()
        self._rok_up = rok_running(self.cfg.get("game_folders", [])) if self.cfg.get("rok_only") else True
        on = self.ov_on()
        self.overlay.show(on and self.cfg["overlay"].get("show", True))
        self.feed.show(on and self.cfg["overlay"].get("feed", True))
        self.march.show(on and self.cfg["overlay"].get("march", False))
        threading.Thread(target=hotkey_thread, args=(self,), daemon=True).start()
        if self.cfg.get("rok_only") and not self._rok_up and not START_LINK:
            self.root.withdraw()                           # wartet unsichtbar, bis Rise of Kingdoms startet
            self._hidden_for_rok = True
        elif self.cfg.get("start_min") and not START_LINK:
            self.root.iconify()
        register_protocol()
        threading.Thread(target=self.ipc_server, daemon=True).start()
        if START_LINK:
            self.root.after(800, lambda: self.handle_link(START_LINK))
        self.tick()

    # ---------- Ein-Klick-Verbindung ----------
    def ipc_server(self):
        try:
            srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            srv.bind(("127.0.0.1", IPC_PORT)); srv.listen(2)
        except OSError as e:
            log("ipc: %s" % e); return
        while True:
            try:
                c, _ = srv.accept()
                with c:
                    msg = c.recv(2000).decode("utf-8", "replace")
                    if msg.startswith("ver:"):
                        ver, _s, msg = msg[4:].partition("|")
                        if ver != APP_VERSION:          # andere (neuere) Version gestartet -> Platz machen
                            c.sendall(b"quit")
                            self.root.after(0, self.quit)
                            srv.close()
                            return
                        c.sendall(b"ok")
                self.root.after(0, lambda m=msg: self.handle_link(m))
            except Exception:
                time.sleep(0.5)

    def handle_link(self, msg):
        self.show_main()
        try:
            self.root.attributes("-topmost", True); self.root.after(300, lambda: self.root.attributes("-topmost", False))
        except tk.TclError:
            pass
        p = parse_link(msg)
        if not p:
            if str(msg).lower().startswith(PROTO + ":"):
                messagebox.showerror(self.t("err"), self.t("link_bad"))
            return
        code, site = p
        if not messagebox.askyesno("Wiz fan Club", self.t("link_ask", s=site)):
            return
        self.cfg["api_base"] = site
        dev = (self.cfg.get("device_name") or self.default_dev_name())[:40]
        self.cfg["device_name"] = dev; save_cfg(self.cfg)
        self.page = "conn"; self.render(); self.flash(self.t("link_busy"))

        def done(d, err):
            if err:
                messagebox.showerror(self.t("err"), str(err)); self.render(); return
            self.cfg["token"] = d["token"]; self.cfg["user_name"] = (d.get("user") or {}).get("name", "")
            save_cfg(self.cfg); self.page = "acc"
            self.flash(self.t("link_ok", n=self.cfg["user_name"] or "?"))
            self.run_bg(self.refresh_me)
        self.run_bg(lambda: self.api("pair", {"code": code, "device_name": dev}, auth=False), done)

    def auto_bind_main(self):
        """Profil-ID gefunden und noch nicht gebunden -> automatisch als Main binden."""
        prof = str(self.cfg.get("profile_gov") or "")
        if not prof or not prof.isdigit() or not self.cfg.get("token"):
            return
        if any(str(x["governor_id"]) == prof for x in self.cfg.get("links", [])):
            return
        if int(prof) not in self.scanner.owners:
            return
        name = (self.scanner.owners.get(int(prof)) or {}).get("name", "")
        try:
            d = self.api("link", {"governor_id": prof, "gov_name": name, "kind": "main"})
            self.cfg["links"] = d.get("links", []); save_cfg(self.cfg)
        except Exception as e:
            log("auto main: %s" % e)

    def t(self, k, **kw):
        s = TXT.get(self.cfg.get("lang", "de"), TXT["de"]).get(k, k)
        return s.format(**kw) if kw else s

    # ---------- API ----------
    def api(self, action, body=None, auth=True, path=None):
        url = self.cfg["api_base"].rstrip("/") + (path or ("/api/uploader?action=" + action))
        data = json.dumps(body).encode("utf-8") if body is not None else None
        req = urllib.request.Request(url, data=data, method="POST" if data else "GET")
        req.add_header("Content-Type", "application/json")
        req.add_header("User-Agent", "WizFanClubApp/" + APP_VERSION)
        if auth and self.cfg.get("token"):
            req.add_header("X-Device-Token", self.cfg["token"])
        try:
            with urllib.request.urlopen(req, timeout=90 if path else 30) as r:
                return json.loads(r.read().decode("utf-8") or "{}")
        except urllib.error.HTTPError as e:
            try:
                msg = json.loads(e.read().decode("utf-8")).get("error")
                if isinstance(msg, dict):                    # Vercel-Fehler {"code":..., "message":...}
                    msg = msg.get("message") or str(msg)
            except Exception:
                msg = None
            if e.code == 401 and msg and "protected" in str(msg).lower():
                msg = self.t("err_protected")
            if e.code == 404 and not msg:
                msg = self.t("err_404", u=self.cfg["api_base"])
            raise RuntimeError(msg or "HTTP %d" % e.code)
        except urllib.error.URLError as e:
            raise RuntimeError(str(e.reason))

    def run_bg(self, fn, done=None):
        def fin(res, err):
            try:
                done(res, err)
            except tk.TclError as e:                         # v1.9.1: Seite wurde inzwischen gewechselt -> Knopf/Text gibt es nicht mehr
                if "invalid command name" not in str(e):
                    raise

        def w():
            res = err = None
            try:
                res = fn()
            except Exception as e:
                err = e
                log("api: %s" % e)
            if done:
                try:
                    self.root.after(0, lambda: fin(res, err))
                except RuntimeError:                         # App wird gerade beendet
                    pass
        threading.Thread(target=w, daemon=True).start()

    def refresh_me(self):
        try:
            d = self.api("me")
            self.cfg["user_name"] = (d.get("user") or {}).get("name", "")
            self.cfg["profile_gov"] = str((d.get("user") or {}).get("profile_gov") or "")
            self.cfg["links"] = d.get("links", [])
            save_cfg(self.cfg)
            self.auto_bind_main()
        except Exception as e:
            log("me: %s" % e)
            if "neu koppeln" in str(e):
                self.cfg["token"] = ""; save_cfg(self.cfg)
        self.root.after(0, self.render)

    # ---------- Grundgeruest ----------
    def build_ui(self):
        for c in self.root.winfo_children():
            if not isinstance(c, tk.Toplevel):
                c.destroy()
        T = self.t
        side = tk.Frame(self.root, bg=C["side"], width=px(220))
        side.pack(side="left", fill="y"); side.pack_propagate(False)
        tk.Frame(self.root, bg=C["line"], width=1).pack(side="left", fill="y")
        head = tk.Frame(side, bg=C["side"]); head.pack(fill="x", padx=px(18), pady=(px(22), px(22)))
        lg = tk.Canvas(head, width=px(44), height=px(44), bg=C["side"], highlightthickness=0); lg.pack(side="left")
        draw_logo(lg, px(44))
        tt = tk.Frame(head, bg=C["side"]); tt.pack(side="left", padx=(px(10), 0))
        tk.Label(tt, text="WIZ FAN CLUB", bg=C["side"], fg=C["gold"], font=(TITLE, 13, "bold")).pack(anchor="w")
        tk.Label(tt, text="Battle App · v" + APP_VERSION, bg=C["side"], fg=C["dim"], font=(FONT, 8)).pack(anchor="w")
        ul, uc_ = self.upd_text()                            # v1.9.2: ein Knopf fuer Updates
        self._upd_lb = tk.Label(tt, text=ul, bg=C["side"], fg=uc_, font=(FONT, 8, "bold"), cursor="hand2", wraplength=px(140), justify="left")
        self._upd_lb.pack(anchor="w", pady=(px(3), 0))
        self._upd_lb.bind("<Button-1>", lambda e=None: self.upd_click())
        sf = tk.Frame(side, bg=C["side"]); sf.pack(fill="x", padx=px(14), pady=(0, px(8)))   # v1.8.4: Suche
        vq = tk.StringVar()
        eq = tk.Entry(sf, textvariable=vq, bg=C["card"], fg=C["text"], insertbackground=C["text"], relief="flat", font=(FONT, 9),
                      highlightthickness=1, highlightbackground=C["line"], highlightcolor=C["gold2"])
        eq.pack(fill="x", ipady=px(4))
        ph = "🔍 " + T("search_ph")
        eq.insert(0, ph); eq.configure(fg=C["dim"])

        def fin(_e=None):
            if vq.get() == ph:
                vq.set(""); eq.configure(fg=C["text"])

        def fout(_e=None):
            if not vq.get():
                eq.insert(0, ph); eq.configure(fg=C["dim"])
        eq.bind("<FocusIn>", fin); eq.bind("<FocusOut>", fout)
        eq.bind("<Return>", lambda e=None: self.search_popup(eq, vq.get()))
        self.nav = {}
        nsc = Scroll(side, C["side"])                         # v1.8.5: Reiter-Liste mit dem Mausrad scrollbar
        self._nav_sc = nsc
        navf = tk.Frame(nsc.inner, bg=C["side"]); navf.pack(fill="x")
        self._navf = navf

        def mk(key, txt, sub=False, cmd=None):
            cv = tk.Canvas(navf, height=px(34 if sub else 38), bg=C["side"], highlightthickness=0, cursor="hand2")
            cv.bind("<ButtonRelease-1>", lambda e, k=key: (cmd or (lambda: self.go(k)))())
            cv.bind("<Enter>", lambda e, k=key: self._hover(k, True))
            cv.bind("<Leave>", lambda e, k=key: self._hover(k, False))
            cv.bind("<Configure>", lambda e, k=key: self._draw_nav(k))
            self.nav[key] = {"cv": cv, "txt": txt, "hover": False, "sub": sub}
            return cv
        for key, ico, lab, _sub in PAGES:
            if key in NAV_HIDDEN:
                continue
            mk(key, "%s   %s" % (ico, T(lab)), sub=key in IN_GROUP)
        for gk, _gi, _gl, _gp, _ga in NAV_GROUPS:
            mk(gk, "", cmd=lambda gk=gk: self._toggle_grp(gk))
        self._nav_layout()
        foot = Card(side, pad=12, fill=C["card"], radius=14)
        foot.pack(side="bottom", fill="x", padx=px(12), pady=px(14))
        nsc.pack(fill="both", expand=True)
        self.side_user = tk.Label(foot.body, text="", bg=C["card"], fg=C["text"], font=(FONT, 9, "bold"), anchor="w", justify="left", wraplength=px(170))
        self.side_user.pack(anchor="w")
        self.status = tk.Label(foot.body, text="", bg=C["card"], fg=C["dim"], font=(FONT, 8), anchor="w", justify="left", wraplength=px(170))
        self.status.pack(anchor="w", pady=(px(4), 0))
        for w_ in (foot, foot.body, self.side_user, self.status):   # Klick aufs Namensfeld -> Accounts
            try:
                w_.bind("<Button-1>", lambda e=None: self.go("acc")); w_.configure(cursor="hand2")
            except tk.TclError:
                pass
        self.side_acc = tk.Frame(foot.body, bg=C["card"])          # Account-Wechsel: immer unten links
        self.side_acc.pack(anchor="w", fill="x", pady=(px(8), 0))
        self.main = tk.Frame(self.root, bg=C["bg"])
        self.main.pack(side="left", fill="both", expand=True)
        self.render()

    def _toggle_grp(self, gk):
        self.__dict__.setdefault("_grp_open", {})[gk] = not self._grp_is_open(gk)
        self._nav_layout()

    def _toggle_setgrp(self):
        self._toggle_grp("_setgrp")

    def _grp_is_open(self, gk):
        v = self.__dict__.get("_grp_open", {}).get(gk)
        return (IN_GROUP.get(getattr(self, "page", "home")) == gk) if v is None else v

    def _setgrp_is_open(self):
        return self._grp_is_open("_setgrp")

    def _nav_layout(self):
        """Leiste neu anordnen: Leadership nur mit Freigabe, Settings-Gruppe auf/zu."""
        if not getattr(self, "nav", None):
            return
        for k, n in self.nav.items():
            n["cv"].pack_forget()

        def put_group(gk, gi, gl, pages):
            op = self._grp_is_open(gk)
            g = self.nav[gk]
            g["txt"] = "%s   %s   %s" % (gi, self.t(gl), "▾" if op else "▸")
            g["cv"].pack(fill="x", padx=px(12), pady=(px(4), px(1)))
            if op:
                for key in pages:
                    if key in self.nav:
                        self.nav[key]["cv"].pack(fill="x", padx=(px(30), px(12)), pady=px(1))
        after = {g[4]: g for g in NAV_GROUPS}
        for key, _i, _l, _s in PAGES:
            if key in NAV_HIDDEN or key in IN_GROUP or key not in self.nav:
                continue
            if not (key == "lead" and not self.lead_ok()):
                self.nav[key]["cv"].pack(fill="x", padx=px(12), pady=px(1))
            if key in after:
                g = after[key]; put_group(g[0], g[1], g[2], g[3])
        for k in self.nav:
            self._draw_nav(k)

    def _draw_nav(self, k):
        n = self.nav[k]; cv = n["cv"]
        w, h = cv.winfo_width(), int(cv["height"])
        if w < 4:
            return
        act = k == self.page or (k in ("_setgrp", "_plangrp") and IN_GROUP.get(self.page) == k and not self._grp_is_open(k))
        cv.delete("all")
        if act or n["hover"]:
            rrect(cv, 1, 1, w - 1, h - 1, px(12), fill=C["gold_dim"] if act else C["card"], outline=C["gold2"] if act else "")
        cv.create_text(px(16), h / 2, text=n["txt"], anchor="w", fill=C["gold"] if act else (C["text"] if n["hover"] else C["muted"]), font=(FONT, 10, "bold"))

    def _hover(self, k, on):
        self.nav[k]["hover"] = on; self._draw_nav(k)

    def go(self, page):
        EntryBox.commit_all()                                # v1.8.5: ungespeicherte Eingaben vor dem Seitenwechsel sichern
        if page in IN_GROUP and not self._grp_is_open(IN_GROUP[page]):
            self.__dict__.setdefault("_grp_open", {})[IN_GROUP[page]] = True
            self.page = page
            self._nav_layout()
        self.page = page
        self._user_act = time.time()
        self._nav = True                                     # reiner Seitenwechsel -> zwischengespeicherte Seite darf benutzt werden
        self.render()

    # Diese Seiten werden nur einmal gebaut und danach nur ein- und ausgeblendet (schneller Wechsel).
    # Alles, was sich laufend aendert (Start, Timer, PvE, Accounts, Maersche), wird immer frisch gebaut.
    # v1.8.2: alle Seiten bleiben im Arbeitsspeicher. Seiten mit Live-Daten werden beim Zurueckkehren nur dann
    # neu gebaut, wenn sich ihre Daten geaendert haben (neue Mails, Modus, Account, Timer …) – sonst sofort da.
    CACHE_PAGES = ("snd", "hk", "ov", "set", "mk", "home", "marches", "pve", "tm", "lead", "acc")
    DYN_PAGES = ("home", "marches", "pve", "tm", "lead", "acc")

    def page_stamp(self, key):
        if key not in self.DYN_PAGES:
            return None
        sc, ov = self.scanner, self.cfg["overlay"]
        st = [len(sc.battles), sc.last_new, self.mode(), ov.get("focus"), self.cfg.get("lang"), getattr(self, "demo", False)]
        if key == "marches":
            st.append(int(time.time() // 300))                    # "vor X Min" spaetestens alle 5 Min. frisch
        elif key == "pve":
            st += [len(sc.lloot), len(sc.gather_days), int(time.time() // 600)]
        elif key in ("tm", "lead", "home"):
            st += [getattr(self, "_tm_owner", None), json.dumps(self.cfg.get("timers_run") or [], sort_keys=True, default=str)]
        elif key == "acc":
            st.append(tuple(sorted(sc.owners)))
        return tuple(st)

    def _page_scrolls(self, fr):
        out = []
        for sc in Scroll._live:
            try:
                if fr is not None and sc.winfo_exists() and str(sc).startswith(str(fr)):
                    out.append(sc)
            except tk.TclError:
                pass
        return out

    def render(self):
        t0 = time.time()
        try:
            self._render()
        finally:
            slow_log("Seite %s" % getattr(self, "page", "?"), t0)

    def _render(self):
        if not hasattr(self, "main"):
            return
        for k in self.nav:
            self._draw_nav(k)
        if self.cfg.get("token"):
            mn_ = next((x for x in self.cfg.get("links", []) if x.get("kind") == "main"), None)
            pn = self.pilot_name()
            self.side_user.configure(text="● " + (self.cfg.get("user_name") or "?") + (("\nID %s" % mn_.get("governor_id")) if mn_ and mn_.get("governor_id") else "")
                                     + (("\n🎮 %s → %s" % (self.t("pilot_piloting"), pn)) if pn else ""), fg=C["good"])
        else:
            self.side_user.configure(text="○ " + self.t("not_conn").split(".")[0], fg=C["muted"])
        self.side_acc_draw()
        nav, self._nav = getattr(self, "_nav", False), False
        pc = self.__dict__.setdefault("_pcache", {})        # Seite -> Rahmen (versteckt)
        cur = getattr(self, "_pcur", None)                   # gerade sichtbarer Rahmen
        state = (self.page, getattr(self, "mk_sub", ""), getattr(self, "ov_sub", ""))
        # 1) Seitenwechsel auf eine schon gebaute Seite -> nur einblenden
        if nav and self.page in pc:
            fr = pc[self.page]
            try:
                ok = fr.winfo_exists()
            except tk.TclError:
                ok = False
            if ok and self.page in self.DYN_PAGES and self.__dict__.get("_pstamp", {}).get(self.page) != self.page_stamp(self.page):
                ok = False                                   # Daten haben sich geaendert -> diese Seite frisch bauen
                if fr is not cur:
                    try:
                        fr.destroy()
                    except tk.TclError:
                        pass
            if ok:
                fr.place(relx=0, rely=0, relwidth=1, relheight=1, x=0); fr.lift()
                try:
                    self.main.update_idletasks()
                except tk.TclError:
                    pass
                if cur is not None and cur is not fr:
                    if any(f is cur for f in pc.values()):
                        self._hide_page(cur)             # andere gemerkte Seite -> verstecken
                    else:
                        try:
                            cur.destroy()                # nicht gemerkte Seite -> weg
                        except tk.TclError:
                            pass
                self._pcur, self._rstate = fr, state
                self._owners_keys = tuple(sorted(self.scanner.owners))
                return
            pc.pop(self.page, None)
        # 2) etwas hat sich geaendert (nicht nur Seitenwechsel) -> alle gemerkten Seiten verwerfen
        if not nav:
            for k, fr in list(pc.items()):
                if fr is not cur:
                    try:
                        fr.destroy()
                    except tk.TclError:
                        pass
                pc.pop(k, None)
        keep = []
        if state == getattr(self, "_rstate", None) and cur is not None:     # gleiche Seite neu gezeichnet -> nicht nach oben springen
            for sc in self._page_scrolls(cur):
                try:
                    keep.append(sc.cv.yview()[0])
                except tk.TclError:
                    pass
        self._rstate = state
        # 3) neue Seite unsichtbar bauen (liegt unter der alten), dann auf einmal zeigen -> kein Flackern
        # v1.8.2: ausserhalb des sichtbaren Bereichs bauen – unter Windows malen Kinder einer "darunter" liegenden
        # Seite sonst schon waehrend des Aufbaus ueber die alte Seite (Titel/Teile tauchen vorher auf).
        new = tk.Frame(self.main, bg=C["bg"])
        new.place(relx=0, rely=0, relwidth=1, relheight=1, x=-30000)
        key, ico, lab, sub = next(p for p in PAGES if p[0] == self.page)
        hd = tk.Frame(new, bg=C["bg"]); hd.pack(fill="x", padx=px(30), pady=(px(26), px(14)))
        tk.Label(hd, text=self.t(lab), bg=C["bg"], fg=C["text"], font=(FONT, 20, "bold")).pack(anchor="w")
        tk.Label(hd, text=self.t(sub), bg=C["bg"], fg=C["muted"], font=(FONT, 10)).pack(anchor="w", pady=(px(2), 0))
        tk.Frame(hd, bg=C["gold2"], height=2, width=px(48)).pack(anchor="w", pady=(px(10), 0))
        ptop = getattr(self, "pagetop_" + key, None)
        if ptop:                                      # v1.8.8: feste Leiste unter dem Titel (scrollt nicht mit)
            tb = tk.Frame(new, bg=C["bg"]); tb.pack(fill="x", padx=px(30), pady=(0, px(8)))
            try:
                ptop(tb)
            except Exception as ex:
                log("pagetop %s: %s" % (key, ex))
        if key in ("acc", "mk"):                      # diese Seiten scrollen selbst
            body = tk.Frame(new, bg=C["bg"]); body.pack(fill="both", expand=True, padx=px(30), pady=(0, px(22)))
        else:                                         # alle anderen: ganze Seite scrollbar, nichts wird abgeschnitten
            sc = Scroll(new, C["bg"]); sc.pack(fill="both", expand=True, padx=(px(30), px(8)), pady=(0, px(12)))
            body = tk.Frame(sc.inner, bg=C["bg"]); body.pack(fill="both", expand=True, padx=(0, px(22)), pady=(0, px(10)))
        try:
            getattr(self, "page_" + key)(body)
        finally:
            try:
                autowrap(new)                            # v1.8.8: lange Texte nie abschneiden (schmales Fenster)
            except Exception as ex:
                log("autowrap: %s" % ex)
            try:
                self.main.update_idletasks()             # Groessen ausrechnen + Zeilen umbrechen, solange die Seite noch unsichtbar ist
            except tk.TclError:
                pass
            if keep and any(keep):                       # Scroll-Position schon vor dem Zeigen setzen -> kein Springen
                try:
                    for sc, f in zip(self._page_scrolls(new), keep):
                        sc.cv.configure(scrollregion=sc.cv.bbox("all")); sc.cv.yview_moveto(f)
                except tk.TclError:
                    pass
            new.place_configure(x=0); new.lift()
            try:
                self.main.update_idletasks()             # fertige Seite einmal komplett zeichnen, erst dann die alte weg
            except tk.TclError:
                pass
            if cur is not None and cur is not new:
                old_page = next((k for k, f in pc.items() if f is cur), None)
                if nav and old_page:
                    self._hide_page(cur)                 # gemerkte Seite nur verstecken
                else:
                    try:
                        cur.destroy()
                    except tk.TclError:
                        pass
            self._pcur = new
            if key in self.CACHE_PAGES:
                pc[key] = new
                self.__dict__.setdefault("_pstamp", {})[key] = self.page_stamp(key)
        self._owners_keys = tuple(sorted(self.scanner.owners))
        pass

    def _hide_page(self, fr):
        try:
            fr.place_forget()
        except tk.TclError:
            pass

    # ---------- v1.8.4: Backup (Einstellungen + Cache, taeglich, die letzten 7) ----------
    def backup_dir(self):
        return os.path.join(DATA, "backups")

    def backup_run(self, force=False):
        try:
            d = self.backup_dir(); os.makedirs(d, exist_ok=True)
            tag = date.today().isoformat()
            have = sorted(f for f in os.listdir(d) if f.startswith("backup_") and f.endswith(".zip"))
            if not force and any(tag in f for f in have):
                return None
            import zipfile
            fn = os.path.join(d, "backup_%s%s.zip" % (tag, ("_" + time.strftime("%H%M")) if force else ""))
            try:
                self.scanner.save(force=True)
            except Exception:
                pass
            with zipfile.ZipFile(fn, "w", zipfile.ZIP_DEFLATED) as z:
                for p in (CFG_FILE, CACHE_FILE):
                    if os.path.isfile(p):
                        z.write(p, os.path.basename(p))
            have = sorted(f for f in os.listdir(d) if f.startswith("backup_") and f.endswith(".zip"))
            for old in have[:-7]:
                try:
                    os.remove(os.path.join(d, old))
                except OSError:
                    pass
            return fn
        except Exception as e:
            log("backup: %s" % e)
            return None

    def backup_loop(self):
        threading.Thread(target=self.backup_run, daemon=True).start()
        self.root.after(3 * 3600 * 1000, self.backup_loop)

    def backup_card(self, body):
        T = self.t
        o, c = card(body, "💾 " + T("bk_title")); o.pack(fill="x", pady=(px(14), 0))
        tk.Label(c, text=T("bk_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
        d = self.backup_dir()
        fs = sorted((f for f in os.listdir(d) if f.endswith(".zip")), reverse=True) if os.path.isdir(d) else []
        r = Flow(c, C["card"], gap=8, vgap=4); r.pack(fill="x")

        def now_():
            fn = self.backup_run(True)
            self.flash(("💾 " + T("bk_done")) if fn else ("✖ " + T("bk_err"))); self.render()
        r.add(Btn(r, "💾 " + T("bk_now"), now_, small=True))

        def open_():
            try:
                os.makedirs(d, exist_ok=True)
                if IS_WIN:
                    os.startfile(d)                                  # noqa
            except Exception as e:
                log("backup open: %s" % e)
        r.add(Btn(r, "📂 " + T("bk_open"), open_, "ghost", small=True))
        r.add(tk.Label(r, text=T("bk_count", n=len(fs)), bg=C["card"], fg=C["dim"], font=(FONT, 8)))
        for f in fs[:7]:
            row = tk.Frame(c, bg=C["card2"], padx=px(10), pady=px(3)); row.pack(fill="x", pady=px(1))
            try:
                sz = os.path.getsize(os.path.join(d, f)) / 1e6
            except OSError:
                sz = 0
            tk.Label(row, text="%s  ·  %.1f MB" % (f, sz), bg=C["card2"], fg=C["text"], font=(FONT, 9)).pack(side="left")

            def restore(f=f):
                if not messagebox.askyesno("Wiz fan Club", T("bk_restore_q", f=f)):
                    return
                try:
                    import zipfile
                    self.backup_run(True)                            # vorher den jetzigen Stand sichern
                    with zipfile.ZipFile(os.path.join(d, f)) as z:
                        for nm in z.namelist():
                            if nm in (os.path.basename(CFG_FILE), os.path.basename(CACHE_FILE)):
                                z.extract(nm, DATA)
                    messagebox.showinfo("Wiz fan Club", T("bk_restored"))
                    self.quit()
                except Exception as e:
                    messagebox.showerror("Wiz fan Club", str(e))
            Btn(row, "↺ " + T("bk_restore"), restore, "ghost", small=True).pack(side="right")

    # ---------- v1.8.4: Suche in den Einstellungen ----------
    def search_index(self):
        T = self.t
        idx = []
        for key, _i, lab, sub in PAGES:
            if key not in NAV_HIDDEN and (key != "lead" or self.lead_ok()):
                idx.append((T(lab), T(sub), (key, None, None)))
        for top, tl, subs in self.OV_TREE_L:
            for sk, sl, _f, _k in subs:
                idx.append(("%s › %s" % (T(tl), T(sl)), T("tab_ov"), ("ov", top, sk)))
        extra = [("snd_master", "snd"), ("hosp_at", "mk"), ("goal_wday", ("ov", "view", "goals")), ("goal_mday", ("ov", "view", "goals")),
                 ("rem_title", "cal"), ("ls_title", "lead"), ("burn_title", "lead"), ("fr_lim", ("ov", "view", "gen")), ("edge_title", ("ov", "all", "allg")),
                 ("cache_title", "set"), ("mumu_title", "set"), ("heat_title", "set"), ("ap_title", "set"), ("bk_title", "set"), ("reread", "set"),
                 ("card_folders", "set"), ("march_sort", ("ov", "march", "march")), ("hero_one", ("ov", "march", "march")), ("demo_mode", ("ov", None, None)),
                 ("note_add", "notes"), ("gear_ov", "gear"), ("cal_title", "cal"), ("hk_sound_l", "hk"), ("mod_click", "home"), ("acc_focus", "home")]
        for k, dest in extra:
            d = dest if isinstance(dest, tuple) else (dest, None, None)
            pg = next((T(p[2]) for p in PAGES if p[0] == d[0]), "")
            idx.append((T(k), pg, d))
        return idx

    def search_go(self, dest):
        page, top, sk = dest
        if page == "ov" and top:
            self.ov_sub = top
            if sk:
                self.__dict__.setdefault("ov_sub2", {})[top] = sk
            self._nav = False
            self.page = "ov"; self.render(); return
        self.go(page)

    def search_popup(self, ent, q):
        q = (q or "").strip().lower()
        if len(q) < 2:
            return
        hits = [h for h in self.search_index() if q in h[0].lower() or q in h[1].lower()][:14]
        m = tk.Menu(self.root, tearoff=0, bg=C["card"], fg=C["text"], activebackground=C["gold_dim"], activeforeground=C["gold"], font=(FONT, 10))
        if not hits:
            m.add_command(label=self.t("search_none"), state="disabled")
        for lab, where, dest in hits:
            m.add_command(label="%s   ·   %s" % (lab, where), command=lambda d=dest: self.search_go(d))
        try:
            m.tk_popup(ent.winfo_rootx(), ent.winfo_rooty() + ent.winfo_height())
        finally:
            m.grab_release()

    # ---------- v1.8.4: Einrichtung beim ersten Start ----------
    def page_setup(self, body):
        T = self.t
        step = int(getattr(self, "setup_step", 0))
        steps = [T("su_s1"), T("su_s2"), T("su_s3"), T("su_s4")]
        bar = Flow(body, C["bg"], gap=8, vgap=4); bar.pack(fill="x", pady=(0, px(10)))
        for i, s_ in enumerate(steps):
            bar.add(Chip(bar, "%d · %s" % (i + 1, s_), i == step, lambda i=i: (setattr(self, "setup_step", i), self.render())))
        o, c = card(body, "✨ " + T("su_title")); o.pack(fill="x")
        if step == 0:
            tk.Label(c, text=T("su_lang"), bg=C["card"], fg=C["text"], font=(FONT, 10)).pack(anchor="w")
            r = Flow(c, C["card"], gap=8); r.pack(fill="x", pady=(px(8), 0))
            for lg, nm in (("de", "Deutsch"), ("en", "English")):
                r.add(Chip(r, nm, self.cfg.get("lang") == lg, lambda lg=lg: (self.cfg.__setitem__("lang", lg), save_cfg(self.cfg), self.build_ui())))
        elif step == 1:
            if self.cfg.get("token"):
                tk.Label(c, text="✔ " + T("connected", n=self.cfg.get("user_name") or "?"), bg=C["card"], fg=C["good"], font=(FONT, 11, "bold")).pack(anchor="w")
            else:
                tk.Label(c, text=T("su_conn"), bg=C["card"], fg=C["text"], font=(FONT, 10), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
                self.page_conn(c)
        elif step == 2:
            tk.Label(c, text=T("su_folders"), bg=C["card"], fg=C["text"], font=(FONT, 10), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
            for g in self.cfg.get("game_folders", []):
                ok = os.path.isdir(os.path.join(g, "save", "mailcache"))
                tk.Label(c, text=("✔ " if ok else "✖ ") + g, bg=C["card"], fg=C["good"] if ok else C["bad"], font=(FONT, 9)).pack(anchor="w")
            r = Flow(c, C["card"], gap=8); r.pack(fill="x", pady=(px(8), 0))
            r.add(Btn(r, "🔍 " + T("detect"), lambda: (self.detect(), self.render()), small=True))
            r.add(Btn(r, "+ " + T("add"), lambda: (self.add_folder(), self.render()), "ghost", small=True))
            ln = next((x for x in self.cfg.get("links", []) if x.get("kind") == "main"), None)
            tk.Label(c, text=("👤 " + T("su_main", n=ln.get("gov_name") or ln.get("governor_id"))) if ln else T("su_nomain"),
                     bg=C["card"], fg=C["muted"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(px(10), 0))
        else:
            tk.Label(c, text=T("su_ov"), bg=C["card"], fg=C["text"], font=(FONT, 10), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
            vm = tk.BooleanVar(value=self.cfg["overlay"].get("all_on", True))
            Toggle(c, T("all_on"), vm, lambda: self.set_master(vm.get())).pack(anchor="w")
            r = tk.Frame(c, bg=C["card"]); r.pack(anchor="w", pady=(px(8), 0))
            Seg(r, [("fight", "⚔ " + T("mode_fight")), ("off", "🪓 " + T("mode_off")), ("ark", "🏛 " + T("mode_ark"))], self.mode(), self.set_mode).pack(side="left")
        nv = Flow(body, C["bg"], gap=8); nv.pack(fill="x", pady=(px(12), 0))
        if step > 0:
            nv.add(Btn(nv, "← " + T("su_back"), lambda: (setattr(self, "setup_step", step - 1), self.render()), "ghost", small=True))
        if step < 3:
            nv.add(Btn(nv, T("su_next") + " →", lambda: (setattr(self, "setup_step", step + 1), self.render()), small=True))
        else:
            nv.add(Btn(nv, "✔ " + T("su_done"), lambda: (self.cfg.__setitem__("setup_done", 1), save_cfg(self.cfg), self.go("home")), small=True))
        nv.add(Btn(nv, T("su_skip"), lambda: (self.cfg.__setitem__("setup_done", 1), save_cfg(self.cfg), self.go("home")), "ghost", small=True), px(20))

    # ---------- v1.8.4: weniger Lag ----------
    PREBUILD = ("marches", "pve", "tm", "snd", "hk", "set", "acc", "ov", "notes", "cal", "gear")

    def prebuild_step(self, todo=None):
        """Nach dem Start, wenn nichts los ist: Seiten nacheinander unsichtbar vorbauen -> auch das erste Oeffnen ist sofort da."""
        if todo is None:
            todo = [k for k in self.PREBUILD]
        pc = self.__dict__.setdefault("_pcache", {})
        if time.time() - getattr(self, "_user_act", 0) < 3:     # gerade geklickt -> spaeter
            self.root.after(1500, lambda: self.prebuild_step(todo)); return
        while todo and (todo[0] in pc or todo[0] == self.page):
            todo.pop(0)
        if not todo:
            return
        key = todo.pop(0)
        old, t0 = self.page, time.time()
        try:
            self.page = key
            fr = tk.Frame(self.main, bg=C["bg"])
            fr.place(relx=0, rely=0, relwidth=1, relheight=1, x=-30000)
            _k, _i, lab, sub = next(p for p in PAGES if p[0] == key)
            hd = tk.Frame(fr, bg=C["bg"]); hd.pack(fill="x", padx=px(30), pady=(px(26), px(14)))
            tk.Label(hd, text=self.t(lab), bg=C["bg"], fg=C["text"], font=(FONT, 20, "bold")).pack(anchor="w")
            tk.Label(hd, text=self.t(sub), bg=C["bg"], fg=C["muted"], font=(FONT, 10)).pack(anchor="w", pady=(px(2), 0))
            tk.Frame(hd, bg=C["gold2"], height=2, width=px(48)).pack(anchor="w", pady=(px(10), 0))
            if key in ("acc", "mk"):
                body = tk.Frame(fr, bg=C["bg"]); body.pack(fill="both", expand=True, padx=px(30), pady=(0, px(22)))
            else:
                sc = Scroll(fr, C["bg"]); sc.pack(fill="both", expand=True, padx=(px(30), px(8)), pady=(0, px(12)))
                body = tk.Frame(sc.inner, bg=C["bg"]); body.pack(fill="both", expand=True, padx=(0, px(22)), pady=(0, px(10)))
            getattr(self, "page_" + key)(body)
            self.main.update_idletasks()
            fr.place_forget()
            pc[key] = fr
            self.__dict__.setdefault("_pstamp", {})[key] = self.page_stamp(key)
        except Exception as e:
            log("prebuild %s: %s" % (key, e))
        finally:
            self.page = old
        slow_log("Seite vorgebaut: %s" % key, t0, 0.25)
        self.root.after(700, lambda: self.prebuild_step(todo))

    def lag_watch(self, last=None):
        """Bremsen-Log: haengt die Oberflaeche laenger als 200 ms, steht es mit Seite in app_log.txt."""
        now = time.time()
        if last is not None:
            late = now - last - 0.25
            if late > 0.2:
                log("⏱ LAG: Oberfläche hing %d ms (Seite %s)" % (late * 1000, getattr(self, "page", "?")))
        self.root.after(250, lambda: self.lag_watch(time.time()))

    # ---------- Seiten ----------
    def page_home(self, body):
        T, ov = self.t, self.cfg["overlay"]
        if not self.cfg.get("setup_done"):
            if self.cfg.get("token") and self.cfg.get("links"):
                self.cfg["setup_done"] = 1; save_cfg(self.cfg)      # bestehende Nutzer: keine Einrichtung noetig
            else:
                self.page_setup(body); return                         # v1.8.4: Einrichtung beim ersten Start
        if not self.cfg.get("token"):                    # noch nicht verbunden -> direkt das Verbinden zeigen
            self.page_conn(body); return
        up = getattr(self, "update_avail", None)
        if up:                                               # „Du nutzt eine alte Version“
            uc = Card(body, "⬆ " + T("upd_title"), border=C["gold"]); uc.pack(fill="x", pady=(0, px(12)))
            tk.Label(uc.body, text=T("upd_text", old=APP_VERSION, new=up["ver"]), bg=C["card"], fg=C["text"], font=(FONT, 10), wraplength=px(640),
                     justify="left").pack(anchor="w")
            import webbrowser
            ur = Flow(uc.body, C["card"], gap=8, vgap=4); ur.pack(fill="x", pady=(px(8), 0))
            ur.add(Btn(ur, "⬆ " + T("upd_now"), self.upd_click, small=True))
            ur.add(Btn(ur, T("upd_web"), lambda: webbrowser.open(up["url"]), "ghost", small=True))
            self._upd_card = tk.Label(uc.body, text="", bg=C["card"], fg=C["gold"], font=(FONT, 9), wraplength=px(640), justify="left")
            self._upd_card.pack(anchor="w", pady=(px(4), 0))
            self.upd_draw()
        # --- Status
        c = Card(body, T("card_status")); c.pack(fill="x")
        hb = tk.Frame(c.body, bg=C["card"]); hb.pack(anchor="w", fill="x", pady=(0, px(8)))
        self.focus_bar(hb, C["card"]).pack(side="left")                          # Account-Auswahl oben im Status
        self.pilot_bar(hb, C["card"]).pack(side="left", padx=(px(16), 0))       # v1.8.7: Pilot-Modus daneben
        self.home_status = tk.Label(c.body, text="", bg=C["card"], fg=C["text"], font=(FONT, 10), justify="left", anchor="w")
        self.home_status.pack(anchor="w", fill="x")
        r = tk.Frame(c.body, bg=C["card"]); r.pack(fill="x", pady=(px(10), 0))
        Btn(r, "📊  " + T("open_site"), self.open_site).pack(side="left")
        Btn(r, "🔗 " + T("tab_conn"), lambda: self.go("conn"), "ghost", small=True).pack(side="left", padx=px(8))
        # --- Modus (Fight / Offseason) + Charakter
        c = Card(body, "🎮 " + T("mode_title")); c.pack(fill="x", pady=(px(12), 0))
        r = tk.Frame(c.body, bg=C["card"]); r.pack(fill="x")
        Seg(r, [("fight", "⚔ " + T("mode_fight")), ("off", "🪓 " + T("mode_off")), ("ark", "🏛 " + T("mode_ark"))], self.mode(), self.set_mode).pack(side="left")
        va = tk.BooleanVar(value=bool(self.cfg.get("mode_auto")))
        Toggle(r, T("mode_auto"), va, lambda: (self.cfg.__setitem__("mode_auto", va.get()), save_cfg(self.cfg))).pack(side="left", padx=(px(18), 0))
        vk = tk.BooleanVar(value=bool(self.cfg.get("ark_auto", True)))
        Toggle(c.body, "🏛 " + T("ark_auto"), vk, lambda: (self.cfg.__setitem__("ark_auto", vk.get()), save_cfg(self.cfg))).pack(anchor="w", pady=(px(6), 0))
        pass                                                 # v1.7: Timer nicht mehr auf der Startseite (eigener Reiter)
        self.sound_master(body)
        # --- 3 kurze Zahlen
        self.home = {}                                       # v1.7: KP-Kacheln nicht mehr auf der Startseite (stehen in Overview)
        # --- Overlay schnell schalten
        c = Card(body, "🪟 " + T("h_quick")); c.pack(fill="x", pady=(px(12), 0))
        g = tk.Frame(c.body, bg=C["card"]); g.pack(fill="x")
        on = ov.get("all_on", True)
        vm = tk.BooleanVar(value=on)
        Toggle(g, T("all_on"), vm, lambda: self.set_master(vm.get())).grid(row=0, column=0, sticky="w", padx=(0, px(24)), pady=px(3))
        vc = tk.BooleanVar(value=self.cfg["overlay"].get("clickthrough", False))   # v1.8.4: Durchklicken gehoert zum Overlay
        Toggle(g, T("mod_click"), vc, lambda: self.set_clickthrough(vc.get())).grid(row=1, column=0, sticky="w", padx=(0, px(24)), pady=px(3))
        tk.Label(c.body, text=T("all_on_info") if on else T("all_off_info"), bg=C["card"], fg=C["good"] if on else C["bad"],
                 font=(FONT, 9, "bold"), wraplength=px(640), justify="left").pack(anchor="w", pady=(px(6), 0))
        Btn(c.body, "🪟 " + T("ov_settings"), lambda: self.go("ov"), "ghost", small=True).pack(anchor="w", pady=(px(6), 0))
        self.update_home()

    def update_home(self):
        if self.page != "home" or not getattr(self, "home", None) or not getattr(self, "home_status", None):
            return
        vals = getattr(self, "_vals", {}) or {}
        tone = vals.get("_tone", {})
        try:
            for k, lb in self.home.items():
                col = C["good"] if tone.get(k) == "good" else C["bad"] if tone.get(k) == "bad" else (C["gold"] if k == "m_kp" else C["text"])
                txt = vals.get(k, "–")
                if lb.cget("text") != txt or lb.cget("fg") != col:
                    lb.configure(text=txt, fg=col)
            T = self.t
            act = self.scanner.active[0]
            up = getattr(self, "_last_upload", None)
            lines = ["●  " + T("connected", n=self.cfg.get("user_name") or "?"),
                     "⚡  " + T("h_active", n=self.acc_name(act) if act else "–"),
                     "📤  " + (T("h_uploaded", t=self.ago(up[0]), n=up[1]) if up else T("h_upload_none" if self.cfg.get("upload") else "h_upload_off")),
                     "📨  " + (self.scanner.status or "…")]
            hl = getattr(self.scanner, "heat_left", None)
            if hl:                                           # Heatmap-Punkte werden nachgeholt
                lines.append("🗺  " + T("h_heat", n=hl))
            elif getattr(self.scanner, "heat_arch", None):
                lines.append("🗺  " + T("h_heat_arch", f=self.scanner.heat_arch))
            if self.cfg.get("loot_up", True):                # Beute-Zaehler (zum Pruefen, ob Beute ankommt)
                ls = self.scanner.loot_stat
                lines.append("🎁  " + T("h_loot", r=ls.get("rows", 0), d=ls.get("days", 0),
                                         t=self.ago(ls["last"]) if ls.get("last") else "–")
                             + (("  ·  " + T("h_loot_left", n=self.scanner.loot_left)) if getattr(self.scanner, "loot_left", 0) else ""))
            if getattr(self, "up_err", None) and time.time() < max(getattr(self.scanner, "_up_wait", 0), 0):
                lines.append("⚠  " + T("h_up_err", e=str(self.up_err)[:80]))
            txt = "\n".join(lines)
            if self.home_status.cget("text") != txt:
                self.home_status.configure(text=txt)
        except tk.TclError:
            pass

    # ---------- Seite „Maersche“ ----------
    def range_since(self, rk, since_txt=None):
        return range_since_ts(rk, since_txt, self.session_start)

    OVW_RANGES = [["r_session", "r_today", "r_4h", "r_24h", "r_2d", "r_3d", "r_4d", "r_5d", "r_6d"], ["r_7d", "r_14d", "r_30d", "r_since"]]

    def since_fields(self, parent, bg, cur, on_set):
        """„Seit“: zwei Felder – Datum (TT.MM.JJJJ) und Uhrzeit (HH:MM). Leere Uhrzeit = ab 0 Uhr."""
        T = self.t
        ts = parse_since(cur) if cur else None
        d0 = datetime.fromtimestamp(ts) if ts else None
        f = tk.Frame(parent, bg=bg)
        tk.Label(f, text=T("since_d"), bg=bg, fg=C["muted"], font=(FONT, 9)).pack(side="left")
        vd = tk.StringVar(value=d0.strftime("%d.%m.%Y") if d0 else datetime.now().strftime("%d.%m.%Y"))
        ed = entry(f, vd, 11, center=True); ed.pack(side="left", padx=(px(4), px(10)), ipady=3)
        tk.Label(f, text=T("since_t"), bg=bg, fg=C["muted"], font=(FONT, 9)).pack(side="left")
        vt = tk.StringVar(value=d0.strftime("%H:%M") if d0 else "00:00")
        et = entry(f, vt, 6, center=True); et.pack(side="left", padx=(px(4), px(6)), ipady=3)
        st = tk.Label(f, text="", bg=bg, fg=C["dim"], font=(FONT, 8))

        def done(_e=None):
            txt = (vd.get().strip() + " " + (vt.get().strip() or "00:00")).strip()
            if parse_since(txt) is None:
                st.config(text="✖ " + T("since_bad"), fg=C["bad"]); return
            st.config(text="✔", fg=C["good"]); on_set(txt)
        for e_ in (ed, et):
            e_.bind("<Return>", done)
        Btn(f, "✔", done, "ghost", small=True).pack(side="left")
        Btn(f, "🕒 " + T("since_now"), lambda: (vd.set(datetime.now().strftime("%d.%m.%Y")), vt.set(datetime.now().strftime("%H:%M")), done()),
            "ghost", small=True).pack(side="left", padx=(px(4), 0))
        st.pack(side="left", padx=(px(6), 0))
        return f

    def page_marches(self, body):
        """Uebersicht: PvP / PvE (nur Ansicht), Zeitraum, Kennzahlen (anklickbar), Maersche – alles scrollt zusammen."""
        T, lang = self.t, self.cfg["lang"]
        view = getattr(self, "ovw_view", None) or self.mode()
        pve = view == "off"
        test = bool(getattr(self, "ovw_test", False))
        rk = self.cfg.get("marches_range", "r_7d")
        allr = [r for row in self.OVW_RANGES for r in row]
        if rk not in allr:
            rk = "r_7d"
        top = Flow(body, C["bg"], gap=8); top.pack(fill="x", pady=(0, px(8)))
        top.add(Seg(top, [("fight", "⚔ PvP"), ("off", "🪓 PvE"), ("ark", "🏛 Ark")], view, lambda v: (setattr(self, "ovw_view", v), setattr(self, "ovw_metric", None), self.render()), small=True))
        top.add(tk.Label(top, text=T("ovw_view_info"), bg=C["bg"], fg=C["dim"], font=(FONT, 8)))
        tc = Chip(top, "🧪 " + T("demo_mode"), test or bool(getattr(self, "demo", False)), lambda: None)
        tc.cmd = lambda: (setattr(self, "ovw_test", not test), self.render())
        top.add(tc, px(20))
        for row in self.OVW_RANGES:                          # Zeitraum in 2 Reihen (bricht bei schmalem Fenster weiter um)
            rr = Flow(body, C["bg"]); rr.pack(fill="x", pady=(0, px(4)))
            for r_ in row:
                lab = T(r_).split(" (")[0].replace("Letzte ", "").replace("Last ", "")
                rr.add(Chip(rr, lab, rk == r_, lambda r_=r_: (self.cfg.__setitem__("marches_range", r_), save_cfg(self.cfg), self.render())))
        if rk == "r_since" and not test:
            self.since_fields(body, C["bg"], self.cfg.get("marches_since", ""),
                              lambda txt: (self.cfg.__setitem__("marches_since", txt), save_cfg(self.cfg), self.render())).pack(anchor="w", pady=(px(2), px(6)))
        with self.scanner.lock:
            bs = list(self.scanner.battles.values())
            GATHER_REF["boss"] = dict(self.scanner.bosses)
        ids = getattr(self, "_ids_cur", None)
        if test or getattr(self, "demo", False):             # Testmodus: Beispieldaten fuer jeden gleich
            bs, ids = demo_battles(), None
        aom = self.cfg.get("ovw_aoo", "all")
        if view == "ark":                                    # v1.8.8: eigener Reiter Ark -> nur Ark-Matches
            aom = "aoo"
            bs = [b for b in bs if b.get("aoo")]
            self.aoo_matches(body, bs, ids)
        elif not pve:                                        # v1.8.5: Ark of Osiris getrennt ansehen
            ar = Flow(body, C["bg"], gap=6); ar.pack(fill="x", pady=(px(2), px(4)))
            n_aoo = len({b.get("aoo") for b in bs if b.get("aoo") and (ids is None or b["pid"] in ids)})
            for k_, lab_ in (("all", T("aoo_all")), ("kvk", T("aoo_kvk")), ("aoo", T("aoo_only", n=n_aoo))):
                ar.add(Chip(ar, lab_, aom == k_, lambda k_=k_: (self.cfg.__setitem__("ovw_aoo", k_), save_cfg(self.cfg), self.render())))
            if aom == "kvk":
                bs = [b for b in bs if not b.get("aoo")]
            elif aom == "aoo":
                bs = [b for b in bs if b.get("aoo")]
                self.aoo_matches(body, bs, ids)
        since = self.range_since(rk, self.cfg.get("marches_since"))
        acc_since_ = (self.cfg.get("acc_since") or {}).get(str(self.focus_id())) if self.focus_id() else None
        if acc_since_ and acc_since_ > since and not (test or getattr(self, "demo", False)):
            since = acc_since_
        day = datetime.combine(date.today(), datetime.min.time()).timestamp()
        F = lambda v: fmt_num(v, lang)
        metric = getattr(self, "ovw_metric", None)
        if pve:
            ps, avg = pve_stats(bs, ids, 0, since)
            ap = pve_ap(bs, ids, since)
            per = ap["per"]
            rows = [{"k": k, "n": v["n"], "barbs": v["today"], "chain": v["avg"], "lvl": v["lvl"], "last": v["last"],
                     "forts": (per.get(k) or {}).get("forts", 0)} for k, v in ps.items() if v["n"] or v["today"] or test]
            for k, p in per.items():                         # Maersche, die nur Forts gemacht haben
                if p.get("forts") and k and k[0] and not any(r["k"] == k for r in rows):
                    rows.append({"k": k, "n": 0, "barbs": 0, "chain": 0, "lvl": 0, "last": 0, "forts": p["forts"]})
            tot = sum(r["barbs"] for r in rows)
            ap_d, ap_a = pve_ap(bs, ids, day), pve_ap(bs, ids, 0)
        else:
            ms = march_stats(bs, ids, since)
            rows = [dict(v, k=k) for k, v in ms.items() if v["n"] > 0]
            tot = {k: sum(r.get(k, 0) for r in rows) for k in ("kp", "kills", "acc", "dead", "sev", "edead", "esev", "own", "en", "ekp", "n")}
        # --- Kennzahlen (anklicken = Maersche zeigen nur diesen Wert)
        kp_ = tk.Frame(body, bg=C["bg"]); kp_.pack(fill="x", pady=(px(10), 0))
        if pve:
            spec = [("barbs", "🪓 " + T("ovw_barbs"), F(tot), T("ovw_today_all", d=F(pve_ap(bs, ids, day)["kills"]), a=F(ap_a["kills"])), C["gold"]),
                    ("forts", "🏯 " + T("ovw_forts"), F(ap["forts"]), T("ovw_today_all", d=F(ap_d["forts"]), a=F(ap_a["forts"])), "#fb923c"),
                    (None, "🗡 " + T("src_baulur"), F(boss_sum(ids, since)["n"]), T("ovw_today_all", d=F(boss_sum(ids, day)["n"]), a=F(boss_sum(ids, 0)["n"])), None),
                    ("chain", "🔗 " + T("ovw_chains"), ("%.1f" % avg).replace(".", "," if lang == "de" else ".") if avg else "–", T("ovw_chain_meta"), None)]
        else:
            tr = trade_of(tot)
            spec = [("kp", "⚔ " + T("mt_total_kp"), F(tot["kp"]), T("mt_meta_kp", n=tot["n"], m=len(rows)), C["gold"]),
                    ("acc", "★ " + T("mt_acc"), F(tot["acc"]), "", "#c084fc"),
                    ("dead", "☠ " + T("mt_dead"), F(tot["dead"]), "", None),
                    ("trade", "⚖ " + T("mt_trade"), fmt_trade(tr), T("tk_" + TRADE_FMT.get("kind", "loss")), C["good"] if (tr or 0) >= 1 else C["bad"])]
        cards = []
        for key, lab, val, meta, vcol in spec:
            c_ = kpi(kp_, lab + ("  ✓" if key and key == metric else ""), val, meta, value_col=vcol)
            if key:
                def pick(_e=None, key=key):
                    self.ovw_metric = None if getattr(self, "ovw_metric", None) == key else key
                    self.render()
                for w_ in [c_] + list(c_.winfo_children()) + [x for ch in c_.winfo_children() for x in ch.winfo_children()] + \
                          [y for ch in c_.winfo_children() for x in ch.winfo_children() for y in x.winfo_children()]:
                    try:
                        w_.bind("<Button-1>", pick); w_.configure(cursor="hand2")
                    except tk.TclError:
                        pass
            cards.append(c_)
        responsive(kp_, cards, 4, 760)
        hd = tk.Frame(body, bg=C["bg"]); hd.pack(fill="x", pady=(px(16), px(8)))
        tk.Label(hd, text=T("ovw_marches") + ("  ·  🧪 " + T("ovw_test_s") if test else "") + ("  ·  " + T("ovw_only") if metric else ""),
                 bg=C["bg"], fg=C["text"], font=(FONT, 13, "bold")).pack(side="left")
        tk.Label(hd, text=T("ovw_click_hint"), bg=C["bg"], fg=C["dim"], font=(FONT, 8)).pack(side="right")
        if metric and pve and metric not in ("barbs", "forts", "chain"):
            metric = None
        if metric and not pve and metric not in ("kp", "acc", "dead", "trade"):
            metric = None
        rows.sort(key=lambda r: -((r.get(metric) or 0) if metric and metric != "trade" else (r.get("barbs") if pve else r.get("kp", 0)) or 0))
        self.mtab = MarchTable(body, self, pve, metric)
        self.mtab.pack(fill="x")
        self.mtab.set(rows)

    def timeline(self, body, bs, ids, since, pve):
        """Zeitstrahl ueber dem Zeitraum: PvP = Kill Points, PvE = getoetete Barbaren (je Abschnitt ein Balken)."""
        T, lang = self.t, self.cfg["lang"]
        now = time.time()
        mine = [b for b in bs if not b.get("arch") and (ids is None or b["pid"] in ids)]
        t0 = since or min((b["t"] for b in mine), default=now - 86400)
        t0 = max(t0, now - 400 * 86400)
        span = max(3600, now - t0)
        n = 24
        vals = [0.0] * n
        for b in mine:
            if b["t"] < t0:
                continue
            i = min(n - 1, int((b["t"] - t0) / span * n))
            if pve:
                vals[i] += sum(1 for f in b["fights"] if len(f) > 16 and not f[0] and _is_barb(f) and _npc_dead(f))
            else:
                vals[i] += sum(f[1] for f in b["fights"] if f[0])
        cv = tk.Canvas(body, bg=C["bg"], height=px(96), highlightthickness=0, bd=0); cv.pack(fill="x", pady=(px(4), 0))

        def draw(_e=None):
            cv.delete("all")
            W, H = cv.winfo_width(), px(96)
            if W < 50:
                return
            rrect(cv, 1, 1, W - 2, H - 2, px(12), fill=C["card"], outline=C["line"])
            mx = max(vals) or 1
            bw = (W - px(28)) / n
            for i, v in enumerate(vals):
                x = px(14) + i * bw
                h = (H - px(34)) * v / mx
                cv.create_rectangle(x + 2, H - px(20) - max(1, h), x + bw - 2, H - px(20), fill=C["gold2"] if v else "#1a2234", outline="")
            fmt = "%H:%M" if span <= 86400 * 1.01 else "%d.%m."
            for i in (0, n // 2, n):
                tx = px(14) + i * bw
                cv.create_text(tx, H - px(10), text=time.strftime(fmt, time.localtime(t0 + span * i / n)), fill=C["dim"], font=(FONT, 7),
                               anchor="w" if i == 0 else ("e" if i == n else "center"))
            cv.create_text(px(16), px(12), text=("🪓 " + T("ovw_tl_pve") if pve else "⚔ " + T("ovw_tl_pvp")) + "  ·  max " + fmt_num(mx, lang),
                           anchor="w", fill=C["muted"], font=(FONT, 8, "bold"))
        cv.bind("<Configure>", draw)

    def page_conn(self, body):
        T = self.t
        o, c = card(body, T("card_status")); o.pack(fill="x")
        if self.cfg.get("token"):
            tk.Label(c, text="● " + T("connected", n=self.cfg.get("user_name") or "?"), bg=C["card"], fg=C["good"], font=(FONT, 12, "bold")).pack(anchor="w")
            chips = tk.Frame(c, bg=C["card"]); chips.pack(anchor="w", pady=(8, 4))
            links = self.cfg.get("links", [])
            for x in links:
                tk.Label(chips, text="%s · %s · %s" % (self.t("k_" + (x.get("kind") or "alt")), x.get("gov_name") or "?", x["governor_id"]), bg=C["gold_dim"], fg=C["gold"],
                         font=(FONT, 9, "bold"), padx=8, pady=3).pack(side="left", padx=(0, 6))
            if not links:
                tk.Label(chips, text=T("unlinked_hint"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(side="left")
            Btn(c, T("disconnect"), self.disconnect, "danger", small=True).pack(anchor="w", pady=(8, 0))
        else:
            tk.Label(c, text="○ " + T("not_conn"), bg=C["card"], fg=C["muted"], font=(FONT, 10), wraplength=560, justify="left").pack(anchor="w")
        o, c = card(body, T("card_new")); o.pack(fill="x", pady=14)
        left = tk.Frame(c, bg=C["card"]); left.pack(side="left", fill="y")
        tk.Label(left, text=T("steps1"), bg=C["card"], fg=C["gold"], font=(FONT, 10, "bold"), justify="left", wraplength=px(430)).pack(anchor="w", pady=(0, px(8)))
        tk.Label(left, text=T("steps"), bg=C["card"], fg=C["muted"], font=(FONT, 9), justify="left").pack(anchor="w")
        tk.Label(left, text=T("site"), bg=C["card"], fg=C["muted"], font=(FONT, 8, "bold")).pack(anchor="w", pady=(14, 2))
        self.v_site = tk.StringVar(value=self.cfg["api_base"])
        r = tk.Frame(left, bg=C["card"]); r.pack(anchor="w")
        entry(r, self.v_site, 30).pack(side="left", ipady=5)
        Btn(r, T("open_page") + " ↗", self.open_page, "ghost", small=True).pack(side="left", padx=8)
        right = tk.Frame(c, bg=C["card"]); right.pack(side="right", padx=(20, 0))
        tk.Label(right, text=T("dev_name").upper(), bg=C["card"], fg=C["muted"], font=(FONT, 8, "bold")).pack(anchor="w")
        self.v_dev = tk.StringVar(value=self.cfg.get("device_name") or self.default_dev_name())
        entry(right, self.v_dev, 18).pack(fill="x", ipady=4, pady=(2, 8))
        tk.Label(right, text=T("code").upper(), bg=C["card"], fg=C["muted"], font=(FONT, 8, "bold")).pack(anchor="w")
        self.v_code = tk.StringVar()
        e = entry(right, self.v_code, 8, big=True, center=True); e.pack(ipady=6, pady=4)
        e.auto = False                                       # Koppeln nur mit Enter / Knopf
        e.bind("<Return>", lambda _e: self.pair())
        self.v_code.trace_add("write", lambda *_: self.v_code.get() != self.v_code.get().upper()[:6] and self.v_code.set(self.v_code.get().upper()[:6]))
        self.btn_pair = Btn(right, T("pair"), self.pair, width=e.winfo_reqwidth()); self.btn_pair.pack(pady=(px(6), 0))

    def page_acc(self, body):
        T = self.t
        tk.Label(body, text=T("acc_info"), bg=C["bg"], fg=C["muted"], font=(FONT, 10), wraplength=640, justify="left").pack(anchor="w")
        tk.Label(body, text=T("kinds_info"), bg=C["bg"], fg=C["dim"], font=(FONT, 8), wraplength=640, justify="left").pack(anchor="w", pady=(2, 0))
        prof = str(self.cfg.get("profile_gov") or "")
        if self.cfg.get("token"):
            tk.Label(body, text=T("prof_id", id=prof) if prof else T("prof_none"), bg=C["bg"], fg=C["gold"] if prof else C["bad"],
                     font=(FONT, 9, "bold"), wraplength=640, justify="left").pack(anchor="w", pady=(6, 0))
        if self.cfg.get("token"):                     # neue ID von Hand (z. B. Pilot-Account, der noch keine Mails hat)
            ar = tk.Frame(body, bg=C["bg"]); ar.pack(fill="x", pady=(px(10), 0))
            tk.Label(ar, text=T("add_id"), bg=C["bg"], fg=C["muted"], font=(FONT, 9)).pack(side="left", padx=(0, px(8)))
            self.v_addid = tk.StringVar()
            entry(ar, self.v_addid, 12).pack(side="left")
            Btn(ar, T("add_btn"), lambda: self.add_id("pilot"), small=True).pack(side="left", padx=(px(8), 0))
            Btn(ar, T("add_alt"), lambda: self.add_id("alt"), "ghost", small=True).pack(side="left", padx=(px(6), 0))
        sc = Scroll(body, C["bg"]); sc.pack(fill="both", expand=True, pady=(px(10), 0))
        links = {str(x["governor_id"]): x for x in self.cfg.get("links", [])}
        act = self.scanner.active[0]
        with self.scanner.lock:
            owners = dict(self.scanner.owners)
        for gid, x in links.items():                 # gebunden, aber noch keine Mails auf diesem PC
            if gid.isdigit() and int(gid) not in owners:
                owners[int(gid)] = {"name": x.get("gov_name") or "", "mails": 0, "last": 0}
        if not owners:
            tk.Label(sc.inner, text=T("no_acc"), bg=C["bg"], fg=C["dim"], font=(FONT, 10), wraplength=560, justify="left").pack(anchor="w", pady=20)
        kcol = {"main": C["gold"], "alt": "#7dd3fc", "pilot": "#c4b5fd"}
        def grp_of(pid):
            if self.is_pilot(pid):
                return "pilots"
            return "farms" if self.is_farm(pid) else "mains"
        GO = {"mains": 0, "pilots": 1, "farms": 2}
        order = sorted(owners.items(), key=lambda kv: (GO[grp_of(kv[0])], str(kv[0]) != prof, -kv[1].get("last", 0)))
        cnt = {}
        for pid, _o in order:
            cnt[grp_of(pid)] = cnt.get(grp_of(pid), 0) + 1
        closed = set(self.cfg.get("acc_closed", ["farms"]))   # zugeklappte Gruppen werden gar nicht erst gebaut

        def toggle(g):
            cl = set(self.cfg.get("acc_closed", ["farms"]))
            cl.symmetric_difference_update({g})
            self.cfg["acc_closed"] = sorted(cl); save_cfg(self.cfg); self.render()
        grp_shown = set()
        for pid, o in order:
            gk = grp_of(pid)
            if gk not in grp_shown:                          # Ueberschrift: Mains / Piloten / Farms – anklicken = auf-/zuklappen
                grp_shown.add(gk)
                hl = tk.Label(sc.inner, text="%s  %s %s  (%d)" % ("▸" if gk in closed else "▾", {"mains": "⭐", "pilots": "🎮", "farms": "🌾"}[gk],
                                                                  T("grp_" + gk), cnt[gk]),
                              bg=C["bg"], fg=C["gold"], font=(FONT, 12, "bold"), cursor="hand2")
                hl.pack(anchor="w", pady=(px(12), px(2)))
                hl.bind("<Button-1>", lambda e=None, g=gk: toggle(g))
            if gk in closed:
                continue
            ln = links.get(str(pid))
            kind = (ln or {}).get("kind") or ("alt" if ln else None)
            rc = Card(sc.inner, pad=10, border=kcol.get(kind, C["line"]) if ln else C["line"], radius=14)
            rc.pack(fill="x", pady=px(4), padx=(0, px(6)))
            row = rc.body
            name = o.get("name") or "?"
            A = px(42)
            av = tk.Canvas(row, width=A, height=A, bg=C["card"], highlightthickness=0); av.pack(side="left", padx=(px(4), px(12)))
            col = kcol.get(kind, C["muted"]) if ln else C["muted"]
            av.create_oval(2, 2, A - 2, A - 2, fill=C["card2"], outline=col, width=2)
            av.create_text(A / 2, A / 2, text=name[:1].upper(), fill=col, font=(FONT, 13, "bold"))
            info = tk.Frame(row, bg=C["card"]); info.pack(side="left", fill="x", expand=True)
            top = tk.Frame(info, bg=C["card"]); top.pack(anchor="w")
            tk.Label(top, text=name, bg=C["card"], fg=C["text"], font=(FONT, 11, "bold")).pack(side="left")
            if act and int(act) == int(pid):
                tk.Label(top, text="⚡ " + T("now_active"), bg=C["card"], fg=C["good"], font=(FONT, 8, "bold")).pack(side="left", padx=(px(8), 0))
            if ln:
                tk.Label(top, text=T("k_" + kind), bg=C["card2"], fg=kcol[kind], font=(FONT, 8, "bold"), padx=6).pack(side="left", padx=8)
                if ln.get("status") == "pending":
                    tk.Label(top, text="⏳ " + T("pending"), bg=C["card"], fg="#fbbf24", font=(FONT, 8, "bold")).pack(side="left")
            last = datetime.fromtimestamp(o["last"]).strftime("%d.%m.%Y %H:%M") if o.get("last") else "–"
            tk.Label(info, text="ID %s  ·  %s" % (pid, T("reports", n=o.get("mails", 0), t=last)), bg=C["card"], fg=C["dim"], font=(FONT, 9)).pack(anchor="w")
            if ln and ln.get("status") == "pending":
                tk.Label(info, text=T("pending_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8)).pack(anchor="w")
            btns = tk.Frame(row, bg=C["card"]); btns.pack(side="right", padx=px(4))
            st_ = (self.cfg.get("acc_since") or {}).get(str(pid))
            lab = "⏱ %s %s" % (T("since_acc"), datetime.fromtimestamp(st_).strftime("%d.%m. %H:%M") if st_ else T("since_none"))
            sb = Btn(btns, lab, lambda p=pid: None, "ghost" if not st_ else "gold", small=True)
            sb.pack(side="right", padx=(px(6), 0))
            sb._cmd = lambda p=pid, w=sb: self.since_menu(p, w)
            if ln:
                Btn(btns, T("unbind"), lambda p=pid: self.bind_acc(p, False), "ghost", small=True).pack(side="right")
            elif prof and str(pid) == prof:
                Btn(btns, "★ " + T("b_main"), lambda p=pid: self.bind_acc(p, True, "main"), small=True).pack(side="right")
            else:
                Btn(btns, T("b_pilot"), lambda p=pid: self.bind_acc(p, True, "pilot"), "ghost", small=True).pack(side="right", padx=(6, 0))
                Btn(btns, T("b_alt"), lambda p=pid: self.bind_acc(p, True, "alt"), small=True).pack(side="right")

    def ago(self, t):
        d = max(0, time.time() - (t or 0))
        if d < 3600:
            return self.t("mk_ago_m", n=int(d // 60))
        if d < 86400:
            return self.t("mk_ago_h", n=int(d // 3600))
        return self.t("mk_ago_d", n=int(d // 86400))

    # ---------- Overlay-Module ----------
    def update_modules(self, ids, since, changed):
        bs = self.cur_battles()
        ov = self.cfg["overlay"]
        mr = ov.get("march_reset", "last")
        gap = 0
        demo = getattr(self, "demo", False)
        cards = recent_cards(bs, ids, int(ov.get("feed_n", 4)), not ov.get("feed_pve"), 0 if demo else int(ov.get("feed_settle", 0)), ov.get("feed_merge", False),
                             per_march=ov.get("feed_per_march", True), max_age=0 if demo else int(ov.get("feed_age", 900) or 0))
        if ov.get("feed_more", True) and cards:            # Summe des Marsches im Zeitraum (KP, Trade, Acclaim) fuer den Feed
            tot = march_stats(bs, ids, since, False, True)
            for c in cards:
                r = tot.get(tuple(c.get("h") or ()))
                if r:
                    c["tkp"], c["tacc"] = r["kp"], r["acc"]
                    c["ttr"] = trade_of(r)
        try:
            self.burn_auto_check(bs)
        except Exception as e:
            log("burn auto: %s" % e)
        newest = cards[0] if cards else None
        old = self._feed[0]["id"] if self._feed else None
        self._feed = cards
        if newest and old and newest["id"] != old and newest["t"] >= self.started - 60 and self.popup_on("battle") and not demo:
            hk = tuple(newest.get("h") or ())                    # Pop-up nach jedem neuen Bericht (gleicher Marsch hoechstens 1x pro Minute)
            last = getattr(self, "_toast_last", {})
            if time.time() - last.get(hk, 0) > 60:
                last[hk] = time.time(); self._toast_last = last
                self.toast.show(newest)
        msince = since
        if ov.get("march_range"):                              # Maersche: eigener Zeitraum (sonst wie das Haupt-Overlay)
            msince = range_since_ts(ov["march_range"], ov.get("march_since"), self.session_start)
        ms = march_stats(bs, ids, msince, mr == "last", ov.get("pvp_only", True))
        if mr == "last":                       # "zuletzt benutzt" trotzdem aus allen Berichten (fuer die Auto-Reihenfolge)
            for k, v in pvp_last(bs, ids).items():
                if k in ms:
                    ms[k]["last"] = max(ms[k]["last"], v)
        self._march_all = ms
        ms_all = march_stats(bs, ids, 0, False, True)        # je Marsch seit Beginn (KP gesamt / Acclaim gesamt)
        gm_day = {}                                          # Edelsteine je Marsch heute (wenn die Sammel-Mail den Kommandanten nennt)
        day = datetime.combine(date.today(), datetime.min.time()).timestamp()
        pve, self._chain_avg = pve_stats(bs, ids, 0, day)
        for c in self._feed:                                 # Feed: Barbaren-Karte zeigt die Kette dieses Ausflugs
            if not c["pvp"]:
                c["chain"], c["clvl"] = pve_stats.chain_of.get(c["id"], (0, 0))
        apd = pve_ap(bs, ids, day)                           # AP heute (gesamt + je Marsch) fuer AP-Waste und Barbaren-Ziel
        with self.scanner.lock:
            GATHER_REF["d"] = dict(self.scanner.gather)
            GATHER_REF["days"] = dict(self.scanner.gather_days)
            GATHER_REF["boss"] = dict(self.scanner.bosses)
            GATHER_REF["loot"] = dict(self.scanner.lloot)
        self._gems_today = gems_total(ids, day)
        for g in GATHER_REF["d"].values():
            if g.get("h") and g["t"] >= day and (ids is None or g.get("pid") in ids):
                hk_ = tuple(g["h"]); gm_day[hk_] = gm_day.get(hk_, 0) + g["res"].get("gems", 0)
        self._barb_today = apd["kills"]
        self.update_pve_extra(bs, ids, day)
        pl = pvp_last(bs, ids)
        self._pve = pve
        kind = ov.get("march_kind", "auto")
        if kind == "pve":
            auto = [k for k, _v in sorted(pve.items(), key=lambda kv: -kv[1]["last"]) if _v["last"]]
        elif kind == "auto":
            lastp = dict(pl)
            for k, v in pve.items():
                if v["last"]:                                # nur Fort-Rallys mit mitgetroffenen Barbaren -> kein Barbaren-Marsch
                    lastp[k] = max(lastp.get(k, 0), v["last"])
            auto = [k for k, _v in sorted(lastp.items(), key=lambda kv: -kv[1])]
        else:
            auto = [k for k, _v in sorted(ms.items(), key=lambda kv: -kv[1]["last"])]
        if ov.get("march_sort", "kp") == "kp":               # automatisch: Marsch mit den meisten KP (PvE: meisten Barbaren) oben
            sc = lambda k: (ms.get(tuple(k)) or {}).get("kp", 0) + (pve.get(tuple(k)) or {}).get("today", 0) * 1000
            auto.sort(key=lambda k: -sc(k))
        idle = 0 if demo else int(ov.get("march_idle", 600) or 0)            # automatisch: Marsch ohne Kampf seit X Min. verschwindet, kommt beim naechsten Kampf wieder
        if idle:
            now_ = time.time()
            act = lambda k: max(pl.get(tuple(k), 0), (pve.get(tuple(k)) or {}).get("last", 0), (ms.get(tuple(k)) or {}).get("last", 0))
            auto = [k for k in auto if now_ - act(k) <= idle]
        slots = (ov.get("march_slots") or [None] * 7)
        rows, used = [], set()
        n = int(ov.get("march_n", 4))
        for i in range(n):
            k = tuple(slots[i]) if i < len(slots) and slots[i] else None
            if not k:
                k = next((a for a in auto if a not in used and tuple(a) not in [tuple(x) for x in slots if x]), None)
            if not k:
                rows.append({"k": None, "kp": 0, "own": 0, "en": 0, "kills": 0, "acc": 0, "dead": 0, "n": 0, "slot": n - i})
                continue                                   # leerer Platz bleibt stehen -> nichts rutscht hoch
            used.add(k)
            st = ms.get(tuple(k), {})
            pv = pve.get(tuple(k))
            is_pve = kind == "pve" or (kind == "auto" and pv and pv["last"] > pl.get(tuple(k), 0))
            rows.append({"k": tuple(k), "kp": st.get("kp", 0), "own": st.get("own", 0), "en": st.get("en", 0), "kills": st.get("kills", 0),
                         "acc": st.get("acc", 0), "dead": st.get("dead", 0), "n": st.get("n", 0), "slot": n - i,
                         "pve": bool(is_pve), "lvl": pv["lvl"] if pv else 0, "chain": pv["chain"] if pv else 0, "today": pv["today"] if pv else 0,
                         "avg": pv["avg"] if pv else 0,
                         "apw": (apd["per"].get(tuple(k)) or {}).get("waste", 0), "ap": (apd["per"].get(tuple(k)) or {}).get("ap", 0),
                         "run_ap": (apd["per"].get(tuple(k)) or {}).get("run_ap", 0), "t0": (apd["per"].get(tuple(k)) or {}).get("t0", 0),
                         "kp_all": (ms_all.get(tuple(k)) or {}).get("kp", 0), "acc_all": (ms_all.get(tuple(k)) or {}).get("acc", 0),
                         "gems": gm_day.get(tuple(k))})
        self._marches = rows
        self.update_exp(bs, ids)
        self._kp_today = kp_since(bs, ids, day)
        self._acc_today = acc_since(bs, ids, day)
        if changed:
            self.root.after(50, lambda: self.auto_mode(bs, ids))

    def update_pve_extra(self, bs, ids, day):
        """War Frenzy, Wochen-/30-Tage-Ziele, Pilot-Bilanz, neue Trial-Bosse."""
        ov = self.cfg["overlay"]
        act = self.scanner.active[0]
        self._frenzy_iv = frenzy_ivs(bs, {act} if act else ids, day - 3600)    # War Frenzy gilt je Account -> eingeloggter Account
        gh = {}
        self.goals_migrate()
        for k, _i, _c, _o, _cu in self.GOALS2.get(self.mode(), []):
            if not ov.get("g2_" + k):
                continue
            since = self.goal_since(ov.get("g2_%s_p" % k, "d"), k)
            if k == "kp":
                gh[k] = kp_since(bs, ids, since)
            elif k == "acc":
                gh[k] = acc_since(bs, ids, since)
            elif k in ("barb", "fort"):
                ap = pve_ap(bs, ids, since)
                gh[k] = ap["kills"] if k == "barb" else ap["forts"] + fort_extra(ids, since)
                if k == "fort" and ov.get("fort_goal_farms"):       # v1.8.8: Ziel inkl. Farm-Forts
                    fs_ = set(FORT_CTX.get("farms") or ()) - set(ids or ())
                    if fs_:
                        gh[k] += pve_ap(bs, fs_, since)["forts"] + fort_extra(fs_, since)
            else:
                gh[k] = gems_total(ids, since)
        self._goal_have = gh
        ln = next((x for x in self.cfg.get("links", []) if act and str(x["governor_id"]) == str(act)), None)
        if act and self.is_pilot(act):                        # gerade pilotierter Account (z. B. Saif): Bilanz heute – auch ohne Bindung
            self._pilot = (self.acc_name(str(act)), kp_since(bs, {act}, day), acc_since(bs, {act}, day))
        else:
            self._pilot = None
        # neue Trial-Bosse -> Meldung im Overlay
        seen = getattr(self, "_boss_seen", None)
        cur = set(GATHER_REF["boss"])
        if seen is not None:
            for bid in cur - seen:
                b = GATHER_REF["boss"][bid]
                if b["t"] < self.started - 60 or not self.mod_on("boss") or not any(x in str(b.get("n", "")) for x in BAULUR_NAMES):
                    continue
                sub = "+%d 💎 · ⏩ %s" % (b["gems"], fmt_min(b["speed"])) + ("  ·  X:%d Y:%d" % (b["x"], b["y"]) if b["x"] else "")
                self.overlay.add_alert({"icon": "👹", "title": self.t("boss_down", n=b["n"]).upper(), "sub": sub, "tone": "good",
                                        "until": time.time() + 60})
                self.alert_sound("boss")
                self.popup("boss", "👹", self.t("boss_down", n=b["n"]), sub, C["good"])
        self._boss_seen = cur

    def pve_changed(self):
        GEMS_SRC["v"], GEMS_SRC["speed"] = self.cfg.get("gems_src", "both"), self.cfg.get("speed_mode", "sep")
        self._sig = None; self._ver_used = None
        self.render()

    # ---------- 📣 Discord: Name im Marker (jede App meldet neue Marker, der Server postet nur einmal) ----------
    def mention_share(self, mk):
        if not self.cfg.get("token") or not self.cfg.get("mention_share", True) or time.time() - (mk.get("t") or 0) > 900:
            return
        txt = str(mk.get("text") or "")
        norm = norm_name(txt)
        if len(norm) < 3:
            return
        key = "%d_%d_%s_%d" % (int(mk.get("x") or 0), int(mk.get("y") or 0), norm[:40], int(mk.get("t") or 0) // 300)
        sent = self.__dict__.setdefault("_ment_sent", set())
        if key in sent:
            return
        sent.add(key)
        self.run_bg(lambda: self.api("mention", {"key": key, "text": txt[:150], "norm": norm[:300], "x": mk.get("x"), "y": mk.get("y")}))

    def discord_card(self, body):
        T = self.t
        o, c = card(body, "📣 " + T("dc_title")); o.pack(fill="x", pady=(px(14), 0))
        tk.Label(c, text=T("dc_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
        if not self.cfg.get("token"):
            tk.Label(c, text=T("dc_need_conn"), bg=C["card"], fg=C["bad"], font=(FONT, 9)).pack(anchor="w"); return
        mp = self.main_plain()
        tk.Label(c, text=T("dc_name", n=mp or "–"), bg=C["card"], fg=C["gold"], font=(FONT, 11, "bold")).pack(anchor="w")
        dc = self.cfg.setdefault("discord", {})
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(6), 0))
        tk.Label(r, text=T("dc_id"), bg=C["card"], fg=C["muted"], font=(FONT, 9), width=16, anchor="w").pack(side="left")
        vi = tk.StringVar(value=dc.get("id", ""))
        entry(r, vi, 22).pack(side="left")
        st = tk.Label(c, text="", bg=C["card"], fg=C["dim"], font=(FONT, 8)); 
        vo = tk.BooleanVar(value=bool(dc.get("on")))

        def save(_e=None):
            dc["id"] = "".join(ch for ch in vi.get() if ch.isdigit())
            dc["on"] = vo.get(); save_cfg(self.cfg)
            if vo.get() and (len(dc["id"]) < 15 or len(mp) < 3):
                st.config(text="✖ " + T("dc_bad"), fg=C["bad"]); return

            def done(d, err):
                st.config(text=("✖ " + str(err)) if err else ("✔ " + T("dc_ok_on" if dc["on"] else "dc_ok_off")), fg=C["bad"] if err else C["good"])
            self.run_bg(lambda: self.api("mention_reg", {"on": dc["on"], "discord_id": dc["id"], "name": mp}), done)
        Toggle(c, T("dc_on"), vo, save).pack(anchor="w", pady=(px(8), 0))
        Btn(c, "✔ " + T("dc_save"), save, "ghost", small=True).pack(anchor="w", pady=(px(6), 0))
        st.pack(anchor="w", pady=(px(4), 0))
        tk.Label(c, text=T("dc_how"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w", pady=(px(6), 0))
        vs = tk.BooleanVar(value=self.cfg.get("mention_share", True))
        Toggle(c, T("dc_share"), vs, lambda: (self.cfg.__setitem__("mention_share", vs.get()), save_cfg(self.cfg))).pack(anchor="w", pady=(px(8), 0))

    def lead_card(self, body):
        T = self.t
        o, c = card(body, "📢 " + T("lm_title")); o.pack(fill="x", pady=(px(14), 0))
        tk.Label(c, text=T("lm_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
        vo = tk.BooleanVar(value=self.sw_get("lead"))
        Toggle(c, T("lead_on"), vo, lambda: self.sw_set("lead", vo.get())).pack(anchor="w")
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(6), 0))
        tk.Label(r, text=T("lead_kd"), bg=C["card"], fg=C["muted"], font=(FONT, 9), width=16, anchor="w").pack(side="left")
        vk = tk.StringVar(value=str(self.cfg.get("kingdom") or ""))
        e = entry(r, vk, 8, center=True); e.pack(side="left")
        sv = lambda _e=None: (self.cfg.__setitem__("kingdom", "".join(ch for ch in vk.get() if ch.isdigit())), save_cfg(self.cfg))
        e.bind("<Return>", sv); e.bind("<FocusOut>", sv)
        Btn(c, "▶ " + T("edge_test"), lambda: self.lead_show({"title": T("lead_demo_t"), "body": T("lead_demo_b"),
                                                                "ends_at": datetime.utcfromtimestamp(time.time() + 20).strftime("%Y-%m-%dT%H:%M:%S+00:00")}),
            "ghost", small=True).pack(anchor="w", pady=(px(8), 0))

    # ---------- 📢 Leadership-Nachrichten (Supabase-Tabelle leader_msgs, nur lesen) ----------
    def lead_fetch(self, since_iso):
        q = "leader_msgs?select=*&order=created_at.asc&limit=20&created_at=gt." + urllib.parse.quote(since_iso)
        req = urllib.request.Request(SB_URL + "/rest/v1/" + q)
        req.add_header("apikey", SB_ANON); req.add_header("Authorization", "Bearer " + SB_ANON)
        req.add_header("User-Agent", "WizFanClubApp/" + APP_VERSION)
        with urllib.request.urlopen(req, timeout=20) as r:
            return json.loads(r.read().decode("utf-8") or "[]")

    def lead_loop(self):
        """Alle 30 s (Overlay an) bzw. 2 Min. nach neuen Leadership-Nachrichten fragen. Neue -> Banner mit Countdown, Ton, Pop-up, roter Rand."""
        time.sleep(15)
        fails = 0
        while True:
            vis = self.ov_on() and self.cfg["overlay"].get("show", True)
            wait = 30 if vis else 120
            try:
                if self.cfg.get("lead_on", True):
                    last = self.cfg.get("lead_last") or datetime.utcfromtimestamp(time.time() - 1800).strftime("%Y-%m-%dT%H:%M:%SZ")
                    rows = self.lead_fetch(last) or []
                    fails = 0
                    for r in rows if isinstance(rows, list) else []:
                        self.cfg["lead_last"] = str(r.get("created_at") or last)
                        self.root.after(0, lambda r=r: self.lead_show(r))
                    if rows:
                        save_cfg(self.cfg)
            except urllib.error.HTTPError as e:
                fails += 1
                if e.code in (401, 404):                     # Tabelle (noch) nicht da -> selten fragen
                    wait = 900
                log("leadership: %s" % e)
            except Exception as e:
                fails += 1
                log("leadership: %s" % e)
            time.sleep(wait * (1 + min(fails, 4)))

    def my_gov_ids(self):
        return {str(x.get("governor_id")) for x in self.cfg.get("links", []) if x.get("governor_id")} | ({str(self.cfg.get("profile_gov"))} if self.cfg.get("profile_gov") else set())

    def lead_ok(self):
        """Leadership-Reiter nur fuer freigegebene Governor-IDs (Tabelle lead_access, Abfrage ueber die Website)."""
        return bool(getattr(self, "_lead_access", False))

    def lead_check(self):
        """Fragt im Hintergrund, ob die eigene ID Leadership nutzen darf (beim Start und alle 30 Min.)."""
        if not self.cfg.get("token"):
            return
        def fn():
            return self.api("lead_me")
        def done(d, e):
            ok = bool(d and d.get("ok"))
            if ok != getattr(self, "_lead_access", False):
                self._lead_access = ok
                self._nav_layout()
                if self.page == "lead" and not ok:
                    self.go("home")
        self.run_bg(fn, done)
        self.root.after(30 * 60 * 1000, self.lead_check)

    def lead_send(self, text, secs, test=False, sub=""):
        T = self.t
        text = (text or "").strip()
        if not text:
            self.flash("✖ " + T("ls_empty")); return
        body = {"text": text[:80], "sub": (sub or "")[:120], "secs": int(max(0, secs)), "test": bool(test)}
        def done(d, e):
            if e or not d or not d.get("ok"):
                self.flash("✖ " + T("ls_err", e=str(e or (d or {}).get("error") or "?")[:80]))
            else:
                self.flash("📢 " + T("ls_test_ok" if test else "ls_ok"))
        self.run_bg(lambda: self.api("lead_send", body), done)

    def lead_show(self, r):
        T = self.t
        kd = r.get("kingdom") or r.get("kd")
        mine = str(self.cfg.get("kingdom") or "")
        if kd and mine and str(kd) != mine:
            return
        title = str(r.get("title") or r.get("text") or r.get("msg") or "").strip()
        sub = str(r.get("body") or r.get("message") or "").strip() if (r.get("title")) else ""
        ends = r.get("ends_at") or r.get("until") or r.get("expires_at")
        end_ts = None
        try:
            if ends:
                end_ts = datetime.fromisoformat(str(ends).replace("Z", "+00:00")).timestamp()
        except ValueError:
            end_ts = None
        created = None
        try:
            created = datetime.fromisoformat(str(r.get("created_at")).replace("Z", "+00:00")).timestamp()
        except (ValueError, TypeError):
            pass
        if end_ts and end_ts < time.time():
            return                                           # schon vorbei
        if not end_ts and created and time.time() - created > 900:
            return                                           # alte Nachricht ohne Countdown
        if not title:
            return
        tg = str(r.get("target_gov") or "").strip()
        if tg and tg not in self.my_gov_ids():                  # Test-Nachricht nur an den Absender
            return
        self._lead_in_timer = bool(end_ts)
        if end_ts and end_ts - time.time() > 2 and not str(r.get("id", "")).startswith("pv"):   # Countdown laeuft im Timer-Fenster weiter (mit Ton + rotem Rand bei 0)
            run = self.timers_run()
            pid = "lead_%s" % (r.get("id") or int(created or time.time()))
            if not any(x.get("p") == pid for x in run):
                run.append({"p": pid, "n": "📢 " + title[:40], "i": "📢", "end": end_ts, "len": max(1, end_ts - time.time()), "done": 0, "lead": 1})
                self.cfg["timers_run"] = run; save_cfg(self.cfg)
                try:
                    self.apply_windows(); self.tm_draw_all(True)
                except Exception:
                    pass
        self.leadbar.show(title, sub, end_ts)
        self.alert_sound("lead")
        self.popup("lead", "📢", title, (sub + ("  ·  " if sub and end_ts else "") + (T("lead_in", t=fmt_dur(end_ts - time.time())) if end_ts else "")).strip(), "#f97316")

    def karuak_alert(self, es):
        """Trial of Kau Karuak geschafft: Overlay-Meldung + Ton + Pop-up (mehrere Level = eine Meldung)."""
        if not self.mod_on("boss"):
            return
        lang, T = self.cfg["lang"], self.t
        top = max(es, key=lambda e: e.get("lvl", 0))
        coins = sum((e.get("it") or {}).get("2_234", 0) for e in es)
        keys = sum(v for e in es for k, v in (e.get("it") or {}).items() if k in ("2_910", "2_911", "2_912"))
        sub = "+%s 🪙" % fmt_num(coins, lang) + (" · 🔑 %d" % keys if keys else "") + (" · 💎 %s" % fmt_num(sum(e.get("gems", 0) for e in es), lang) if any(e.get("gems") for e in es) else "")
        title = T("kar_done", l=top.get("lvl", 0), d=(top.get("diff") or "").title())
        self.overlay.add_alert({"icon": "🗿", "title": title.upper(), "sub": sub, "tone": "good", "until": time.time() + 90})
        self.alert_sound("boss")
        self.popup("karuak", "🗿", title, sub, C["good"])
        self._sig = None

    def update_exp(self, bs, ids):
        """50 % Army Expansion erkennen: Truppen beim Start des neuesten Berichts (letzte 3 Std.) >= Grenze."""
        ac = self.cfg["alerts"]
        lim = int(ac.get("exp_limit", 400000))
        last = max((b for b in bs if b.get("init") and (ids is None or b["pid"] in ids) and time.time() - b["t"] < 3 * 3600),
                   key=lambda b: (b["t"], b.get("mt", 0)), default=None)
        old = getattr(self, "_exp", None)
        self._exp = (last["init"] >= lim, last["init"], last["t"]) if last else None
        if old and self._exp and old[0] and not self._exp[0] and ac.get("exp_alert", True) and self._exp[2] >= self.started and self.mod_on("exp"):
            self.overlay.add_alert({"icon": "🪖", "title": self.t("exp_gone").upper(), "sub": self.t("exp_troops", n=fmt_num(self._exp[1], self.cfg["lang"])),
                                    "tone": "bad", "blink": True, "until": time.time() + 60 * float(ac.get("dur_army", ac.get("show_min", 10)))})
            self.alert_sound("exp")
            self.popup("exp", "🪖", self.t("exp_gone"), self.t("exp_troops", n=fmt_num(self._exp[1], self.cfg["lang"])))

    def set_module(self, key, on):
        self.cfg["overlay"][key] = on; save_cfg(self.cfg)
        {"feed": self.feed, "march": self.march}.get(key, self.overlay).show(on and self.ov_on())

    def set_march_slot(self, idx, k):
        sl = self.cfg["overlay"].setdefault("march_slots", [None] * 7)
        while len(sl) < 7:
            sl.append(None)
        if k:                                           # gleicher Marsch nicht auf zwei Plaetzen
            for j in range(len(sl)):
                if sl[j] and tuple(sl[j]) == tuple(k):
                    sl[j] = None
        sl[idx] = list(k) if k else None
        save_cfg(self.cfg); self._sig = None
        self.update_modules(getattr(self, "_ids_cur", None), getattr(self, "_since_cur", 0), True)
        self.march.draw(True)
        if self.page == "ov" and getattr(self, "ov_sub", "") == "march":
            self.render()

    def march_details(self, k):
        """Alle Berichte eines Marsches: Zeit, Gegner, KP, PvP?, und welches Gefecht. Zum Vergleichen mit dem Spiel."""
        T, ov, lang = self.t, self.cfg["overlay"], self.cfg["lang"]
        k = tuple(k)
        ids = getattr(self, "_ids_cur", None)
        with self.scanner.lock:
            bs = [b for b in self.scanner.battles.values() if tuple(b.get("h") or ()) == k and (ids is None or b["pid"] in ids) and not b.get("arch")]
        bs.sort(key=lambda b: (b["t"], b.get("mt", 0)))
        day = datetime.combine(date.today(), datetime.min.time()).timestamp()
        order = {}                                       # Hauptbericht -> Bericht-Nr. (wie im Spiel: Teil-Berichte gehoeren dazu)
        sid = streak_ids(bs)
        gk = lambda b: sid.get(b["id"]) or b.get("par") or b["id"]
        for b in bs:
            order.setdefault(gk(b), len(order) + 1)
        rows = []
        for b in bs:
            g = order[gk(b)]
            kp_all = sum(f[1] for f in b["fights"]); kp_pvp = sum(f[1] for f in b["fights"] if f[0])
            en = next((f[10] for f in b["fights"] if f[10]), "") or ("NPC" if b["fights"] else "–")
            rows.append((b, g, kp_all, kp_pvp, en))
        pvp_only = ov.get("pvp_only", True)
        rel = [r for r in rows if any(f[0] for f in r[0]["fights"]) or (not pvp_only and r[0]["fights"])]
        last_g = max((r[1] for r in rel), default=0)
        tot_g = sum(r[3] for r in rows if r[1] == last_g)
        tot_day = sum(r[3] for r in rows if r[0]["t"] >= day)
        tot_all = sum(r[3] for r in rows)
        w = tk.Toplevel(self.root); w.title("Wiz fan Club – " + self.pair_name(k)); w.configure(bg=C["bg"])
        w.geometry("%dx%d" % (px(900), px(580)))
        hd = tk.Frame(w, bg=C["bg"]); hd.pack(fill="x", padx=px(18), pady=(px(14), px(8)))
        tk.Label(hd, text="🔍 " + self.pair_name(k), bg=C["bg"], fg=C["text"], font=(FONT, 14, "bold")).pack(anchor="w")
        kr = tk.Frame(w, bg=C["bg"]); kr.pack(fill="x", padx=px(18))
        for lab, v, col in ((T("md_fight"), tot_g, C["gold"]), (T("md_today"), tot_day, None), (T("md_all"), tot_all, None), (T("md_reports"), len(rows), None)):
            kpi(kr, lab, fmt_num(v, lang) if lab != T("md_reports") else str(v), value_col=col).pack(side="left", padx=(0, px(8)))
        cur_parts = [r for r in rows if r[1] == last_g]
        cmax = max((r[0].get("cno") or 0 for r in cur_parts), default=0)
        if cmax:
            ok_ = len(cur_parts) >= cmax
            tk.Label(w, text=T("md_parts", h=len(cur_parts), n=cmax) + ("" if ok_ else "  " + T("md_parts_miss")), bg=C["bg"],
                     fg=C["good"] if ok_ else "#fb923c", font=(FONT, 9, "bold"), wraplength=px(680), justify="left").pack(anchor="w", padx=px(18), pady=(px(6), 0))
        tk.Label(w, text=T("md_info"), bg=C["bg"], fg=C["dim"], font=(FONT, 9), wraplength=px(680), justify="left").pack(anchor="w", padx=px(18), pady=(px(8), px(4)))
        sc = Scroll(w, C["bg"]); sc.pack(fill="both", expand=True, padx=(px(18), px(6)), pady=(0, px(6)))
        lines = ["%s | %s" % (self.pair_name(k), APP_VERSION), "Zeit | Gefecht | KP gesamt | KP PvP | Kaempfe | Gegner | ID"]
        hdr = tk.Frame(sc.inner, bg=C["bg"]); hdr.pack(fill="x")
        for txt, wd in ((T("md_time"), 14), ("#", 4), ("KP PvP", 12), (T("md_kp_all"), 12), (T("md_n"), 6), (T("md_enemy"), 18)):
            tk.Label(hdr, text=txt, bg=C["bg"], fg=C["muted"], font=(FONT, 9, "bold"), width=wd, anchor="w").pack(side="left")
        for b, gi, ka, kpv, en in rows[::-1][:200]:
            cur = gi == last_g
            r = tk.Frame(sc.inner, bg=C["card"] if cur else C["bg"]); r.pack(fill="x", pady=1)
            vals = (datetime.fromtimestamp(b["t"]).strftime("%d.%m. %H:%M:%S"), str(gi), fmt_num(kpv, lang), fmt_num(ka, lang), str(len(b["fights"])), en[:22])
            for (txt, wd), col in zip(zip(vals, (14, 4, 12, 12, 6, 18)), (C["text"], C["gold"] if cur else C["dim"], C["gold"], C["muted"], C["muted"], C["text"])):
                tk.Label(r, text=txt, bg=r["bg"], fg=col, font=(FONT, 9), width=wd, anchor="w").pack(side="left")
        for b, gi, ka, kpv, en in rows[::-1][:300]:
            lines.append("%s | %d | %d | %d | %d | %s | %s" % (datetime.fromtimestamp(b["t"]).strftime("%d.%m. %H:%M:%S"), gi, ka, kpv, len(b["fights"]), en, b["id"]))
        bt = tk.Frame(w, bg=C["bg"]); bt.pack(fill="x", padx=px(18), pady=(0, px(12)))
        Btn(bt, "📋 " + T("md_copy"), lambda: self.copy_text("\n".join(lines)), small=True).pack(side="left")
        Btn(bt, "📤 " + T("md_export"), lambda: self.export_reports(bs[-15:]), "ghost", small=True).pack(side="left", padx=(px(8), 0))

    def export_reports(self, bs):
        """Die neuesten Berichte dieses Marsches komplett (entschluesselt) als Datei – damit Claude die echten Felder sieht."""
        out = {"app": APP_VERSION, "mails": []}
        for b in bs:
            try:
                m = read_mail(b["file"])
                out["mails"].append({"file": os.path.basename(b["file"]), "summary": {k: b.get(k) for k in ("id", "par", "t", "mt", "h", "init", "rem")}, "mail": m})
            except Exception as e:
                out["mails"].append({"file": b.get("file"), "error": str(e)})
        fn = os.path.join(DATA, "bericht_export.json")
        with open(fn, "w", encoding="utf-8") as f:
            json.dump(out, f, ensure_ascii=False, indent=1, default=str)
        self.flash("📤 " + fn)
        try:
            if IS_WIN:
                os.startfile(DATA)
        except Exception:
            pass

    def pair_name(self, k):
        return "%s + %s" % (self.hero_name(k[0]), self.hero_name(k[1])) if k else "⚡ " + self.t("march_auto")

    def slot_menu(self, parent, idx):
        m = tk.Menu(parent, tearoff=0, bg=C["card"], fg=C["text"], activebackground=C["gold_dim"], activeforeground=C["gold"])
        m.add_command(label="⚡ " + self.t("march_auto"), command=lambda: self.set_march_slot(idx, None))
        m.add_separator()
        for k, st in sorted(getattr(self, "_march_all", {}).items(), key=lambda kv: -kv[1]["last"])[:15]:
            m.add_command(label="%s   (%s)" % (self.pair_name(k), self.ago(st["last"])), command=lambda k=k: self.set_march_slot(idx, k))
        return m

    def set_clickthrough(self, on):
        self.cfg["overlay"]["clickthrough"] = on; save_cfg(self.cfg)
        for f in [self.overlay, self.feed, self.march, self.gearwin, self.noteswin, self.aoolwin, self.aoofwin] + self.tm_windows():
            if f.win:
                if f is self.overlay:
                    f._win_style()
                else:
                    f.style()
        self.flash(self.t("ct_on") if on else self.t("ct_off"))

    def hotkey(self, act):
        ov = self.cfg["overlay"]
        if act == "hk_overlay":
            self.set_master(not ov.get("all_on", True))
        elif act == "hk_reset":
            self.reset_session(); self.flash(self.t("ov_reset"))
        elif act == "hk_click":
            self.set_clickthrough(not ov.get("clickthrough", False))
        elif act in ("hk_flag", "hk_fort"):
            self.burn_start(act[3:])
        elif act.startswith("hk_t") and act[4:].isdigit():
            if int(act[4:]) < len(self.timer_presets()):
                self.timer_toggle(int(act[4:]))            # gleiche Taste nochmal = Timer stoppen
        elif act.startswith("hk_g") and act[4:].isdigit():
            if int(act[4:]) < len(self.gem_presets()):
                self.timer_toggle("g" + act[4:])
        elif act == "hk_scan":                              # v1.8.9: KI-Scan der zuletzt gewaehlten Ansicht
            self.scan_ai(self.cfg.get("scan_last_view") or "items")
        elif act in ("hk_gear", "hk_notes"):                 # v1.8.5: Gear-/Notizen-Fenster ein/aus
            k = "gear" if act == "hk_gear" else "notesw"
            self.sw_set(k, not self.sw_get(k))
        elif act == "hk_sound":                              # v1.8.4: alle Toene an/aus
            ac = self.cfg["alerts"]
            ac["sound_on"] = not ac.get("sound_on", True); SOUND_MASTER["on"] = ac["sound_on"]; save_cfg(self.cfg)
            self.flash(("🔊 " + self.t("snd_on_now")) if ac["sound_on"] else ("🔇 " + self.t("snd_off_now")))
            if ac["sound_on"]:
                play_sound("ding", 80)
            if self.page in ("home", "snd"):
                self.render()
        elif act == "hk_compact":
            self.compact = not self.compact
            self.apply_windows(); self.flash("🗗 " + self.t("compact_on" if self.compact else "compact_off"))

    def open_site(self):
        import webbrowser
        webbrowser.open(self.cfg["api_base"].rstrip("/") + "/")

    def focus_id(self):
        """Welcher Account wird gezaehlt? auto = der gerade gespielte (neueste Mail), all = alle gebundenen, sonst feste ID."""
        if self.cfg.get("pilot_on") and self.cfg.get("pilot_gid"):     # v1.8.7: Pilot-Modus
            return int(self.cfg["pilot_gid"])
        f = str(self.cfg["overlay"].get("focus", "auto"))
        if f == "all":
            return None
        if f == "auto":
            a = self.scanner.active[0]
            return int(a) if a else None
        return int(f) if f.isdigit() else None

    def acc_name(self, gid):
        if not gid:
            return ""
        o = self.scanner.owners.get(int(gid)) or {}
        ln = next((x for x in self.cfg.get("links", []) if str(x["governor_id"]) == str(gid)), {})
        return o.get("name") or ln.get("gov_name") or str(gid)

    def set_focus(self, f):
        self.cfg["overlay"]["focus"] = f; save_cfg(self.cfg); self._sig = None; self._web_due = 0
        self.overlay._drawn = None
        self.side_acc_draw()
        if self.page in ("ov", "home", "marches", "pve", "acc"):
            self.render()

    def is_pilot(self, gid):
        """Pilot = als Pilot verknuepft ODER (Main ist gebunden) jede andere ID am PC, die keine Farm ist – wie auf der Website."""
        ln = next((x for x in self.cfg.get("links", []) if str(x["governor_id"]) == str(gid)), None)
        if ln:
            return ln.get("kind") == "pilot"
        has_main = any(x.get("kind") == "main" for x in self.cfg.get("links", []))
        return bool(gid) and has_main and not self.is_farm(gid)

    def is_farm(self, gid):
        """Farm = als Farm verknuepft ODER Mails kommen aus MuMu (und nicht als Main/Pilot verknuepft)."""
        ln = next((x for x in self.cfg.get("links", []) if str(x["governor_id"]) == str(gid)), None)
        if ln:
            return ln.get("kind") == "alt"
        try:
            return bool((self.scanner.owners.get(int(gid)) or {}).get("farm"))
        except (ValueError, TypeError):
            return False

    @staticmethod
    def ver_tuple(v):
        return _ver(v)

    def upd_check(self):
        """Neueste fertige Version holen -> True, wenn sie neuer ist als diese."""
        inf = upd_info("test" if "-test" in APP_VERSION else "main")
        self.update_avail = inf if _ver(inf["ver"]) > _ver(APP_VERSION) else None
        return bool(self.update_avail)

    def update_loop(self):
        """Beim Start und alle 3 Std. nachsehen, ob es eine neuere fertige Version gibt – laden tut die App erst auf Knopfdruck."""
        time.sleep(15)
        for f in (os.path.join(UPD_DIR, x) for x in (os.listdir(UPD_DIR) if os.path.isdir(UPD_DIR) else [])):
            if os.path.abspath(f) != os.path.abspath(sys.executable) and not self._upd.get("state"):       # Reste vom letzten Update wegraeumen
                try:
                    os.remove(f)
                except OSError:
                    pass
        while True:
            try:
                if self._upd.get("state") not in ("load", "start"):
                    was = (self.update_avail or {}).get("ver")
                    if self.upd_check() and was != self.update_avail["ver"]:
                        self.root.after(0, lambda: (self.flash("⬆ " + self.t("upd_new", v=self.update_avail["ver"])), self.page == "home" and self.render()))
            except Exception as e:
                log("update check: %s" % e)
            time.sleep(3 * 3600)

    def upd_click(self):
        """DER Update-Knopf: nachsehen, laden, pruefen, austauschen, neu starten."""
        if self._upd.get("state") in ("check", "load", "start"):
            return
        self._upd = {"state": "check", "pct": 0, "t": time.time()}

        def job():
            try:
                if not self.upd_check():
                    self._upd = {"state": "ok", "t": time.time()}; return
                if not FROZEN:                               # als .py gestartet -> nichts zum Austauschen
                    raise RuntimeError(self.t("upd_nofrozen"))
                inf = self.update_avail
                self._upd = {"state": "load", "pct": 0, "t": time.time()}
                f = upd_download(inf, os.path.join(UPD_DIR, "WizFanClubApp_%s.exe" % re.sub(r"[^0-9A-Za-z.-]", "", inf["ver"])), lambda p: self._upd.__setitem__("pct", p))
                log("update: v%s geladen und geprueft" % inf["ver"])
                self._upd = {"state": "start", "t": time.time()}
                self.root.after(600, lambda: self.upd_restart(f))
            except Exception as e:
                log("update: %s" % e)
                self._upd = {"state": "err", "err": str(e)[:160], "t": time.time()}
        threading.Thread(target=job, daemon=True).start()
        self.upd_draw()

    def upd_restart(self, f):
        try:
            self.scanner.save(); save_cfg(self.cfg)
            app_launch(f, ["--upd-wait=%d" % os.getpid(), "--upd-to=" + os.path.abspath(sys.executable)])
        except Exception as e:                               # z. B. vom Virenscanner blockiert -> diese Version laeuft einfach weiter
            log("update start: %s" % e)
            self._upd = {"state": "err", "err": str(e)[:160], "t": time.time()}
            return
        self.quit()

    def upd_text(self):
        """(Text, Farbe) fuer den Update-Knopf links unter dem Namen."""
        T, u, st = self.t, self._upd, self._upd.get("state")
        if st in ("ok", "err") and time.time() - u.get("t", 0) > 12:
            u.clear(); st = None
        if st == "check":
            return "⏳ " + T("upd_s_check"), C["gold"]
        if st == "load":
            return "⬇ " + T("upd_s_load", p=u.get("pct", 0)), C["gold"]
        if st == "start":
            return "🔄 " + T("upd_s_start"), C["good"]
        if st == "ok":
            return "✔ " + T("upd_s_ok"), C["good"]
        if st == "err":
            return "⚠ " + T("upd_s_err"), C["bad"]
        if self.update_avail:
            return "⬆ " + T("upd_s_new", v=self.update_avail["ver"]), C["gold"]
        return "🔄 " + T("upd_s_find"), C["dim"]

    def upd_draw(self):
        """Jede Sekunde (beim Laden oefter): Knopf links + Karte auf der Startseite."""
        try:
            tx, col = self.upd_text()
            if self._upd_lb.cget("text") != tx or str(self._upd_lb.cget("fg")) != col:
                self._upd_lb.configure(text=tx, fg=col)
            w = getattr(self, "_upd_card", None)
            if w and self.page == "home":
                e = self._upd.get("err") if self._upd.get("state") == "err" else ""
                tx = (tx + (" – " + e if e else "")) if self._upd.get("state") else ""
                if w.cget("text") != tx:
                    w.configure(text=tx, fg=col)
        except (tk.TclError, AttributeError):
            self._upd_card = None
        if self._upd.get("state") in ("check", "load") and not getattr(self, "_upd_fast", False):
            self._upd_fast = True
            self.root.after(250, lambda: (setattr(self, "_upd_fast", False), self.upd_draw()))

    def main_gid(self):
        ln = next((x for x in self.cfg.get("links", []) if x.get("kind") == "main"), None)
        return str(ln["governor_id"]) if ln else (str(self.cfg.get("profile_gov")) if self.cfg.get("profile_gov") else None)

    def acc_items(self):
        """Auswahl fuer das Aufklappfeld: Main, Automatisch, Alle, dann alle Accounts (gebunden + gesehen)."""
        T = self.t
        act = self.scanner.active[0]
        items = [("auto", "⚡ " + T("f_auto") + (" · " + self.acc_name(act) if act else "")), ("all", "👥 " + T("f_all"))]
        ids = []
        mg = self.main_gid()
        if mg:
            ids.append(mg)
        for x in self.cfg.get("links", []):
            if str(x["governor_id"]) not in ids:
                ids.append(str(x["governor_id"]))
        for pid in sorted(self.scanner.owners, key=lambda p: -self.scanner.owners[p].get("last", 0)):
            if str(pid) not in ids:
                ids.append(str(pid))
        kinds = {str(x["governor_id"]): x.get("kind") for x in self.cfg.get("links", [])}
        ico = {"main": "⭐", "alt": "🌾", "pilot": "🎮"}
        mains = [g for g in ids if not self.is_farm(g)]
        farms = [g for g in ids if self.is_farm(g)]
        for title, grp in (("⭐ " + T("grp_mains"), mains), ("🌾 " + T("grp_farms"), farms)):    # 2 Gruppen: Mains / Farms
            if grp:
                items.append((None, "── " + title + " ──"))
                for gid in grp:
                    items.append((gid, "   %s %s" % (ico.get(kinds.get(gid) or ("main" if gid == mg else ("alt" if gid in farms else "")), "👤"), self.acc_name(gid))))
        return items

    def cur_battles(self):
        """Berichte fuer Anzeige/Rechnen – im Testmodus die Beispiel-Berichte. Ark of Osiris optional ausblenden."""
        if getattr(self, "demo", False):
            return demo_battles()
        bl = self.scanner.battle_list()
        if self.cfg["overlay"].get("aoo_count", True):
            return bl
        k = (id(bl), len(bl))
        if getattr(self, "_noaoo", (None,))[0] != k:
            self._noaoo = (k, [b for b in bl if not b.get("aoo")])
        return self._noaoo[1]

    def aoo_matches(self, body, bs, ids):
        """Ark of Osiris: eine Zeile je Match (RoomId) mit KP, Toten, Trade."""
        T, lang = self.t, self.cfg["lang"]
        M = {}
        for b in bs:
            if not b.get("aoo") or (ids is not None and b["pid"] not in ids):
                continue
            m = M.setdefault(b["aoo"], {"t0": b["t"], "t1": b["t"], "kp": 0, "dead": 0, "sev": 0, "ekp": 0, "edead": 0, "esev": 0, "n": 0, "acc": set()})
            m["t0"], m["t1"] = min(m["t0"], b["t"]), max(m["t1"], b["t"]); m["n"] += 1; m["acc"].add(b.get("name") or "")
            for f in b["fights"]:
                m["kp"] += f[1]; m["ekp"] += f[2]; m["dead"] += f[3]; m["sev"] += f[4]; m["edead"] += f[6]; m["esev"] += f[7]
        o, c = card(body, "🏛 " + T("aoo_title")); o.pack(fill="x", pady=(px(6), px(4)))
        if not M:
            tk.Label(c, text=T("aoo_none"), bg=C["card"], fg=C["muted"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w"); return
        F = lambda v: fmt_num(v, lang)
        for rid, m in sorted(M.items(), key=lambda kv: -kv[1]["t1"]):
            r = tk.Frame(c, bg=C["card2"], padx=px(10), pady=px(5)); r.pack(fill="x", pady=px(2))
            tk.Label(r, text="%s  ·  Match %s" % (datetime.fromtimestamp(m["t0"]).strftime("%a %d.%m. %H:%M"), rid), bg=C["card2"], fg=C["gold"],
                     font=(FONT, 9, "bold")).pack(side="left")
            tr = fmt_trade(trade_of({"en": m["edead"] + m["esev"], "own": m["dead"] + m["sev"], "kp": m["kp"], "ekp": m["ekp"]}))
            tk.Label(r, text="   ⚔ %s KP  ·  💀 %s  ·  ⚖ %s  ·  %d %s  ·  %s" % (F(m["kp"]), F(m["dead"]), tr, m["n"], T("aoo_reports"),
                                                                       ", ".join(sorted(x for x in m["acc"] if x))[:40]),
                     bg=C["card2"], fg=C["text"], font=(FONT, 9)).pack(side="left")

    def set_demo(self, on):
        """🧪 Testmodus: alle Overlay-Fenster und die Uebersicht zeigen Beispieldaten. Echte Daten/Einstellungen bleiben unveraendert."""
        self.demo = bool(on)
        self._sig = None; self._sig_reset() if hasattr(self, "_sig_reset") else None
        self._demo_timers = []
        if on:
            now = time.time()
            self._demo_timers = [{"p": 0, "n": "Farm", "i": "🌾", "end": now + 1500, "len": 5400, "done": 0},
                                 {"p": "g0", "n": "Gems 1 L3", "i": "💎", "end": now + 45, "len": 5400, "done": 0, "gem": 1},
                                 {"p": "flag_demo", "n": "Flagge brennt X:604 Y:635", "i": "🔥", "end": now + 900, "len": 1200, "done": 0,
                                  "xy": [604, 635], "burn": 1}]
            self.overlay.add_alert({"icon": "🧪", "title": self.t("demo_mode").upper(), "sub": self.t("demo_info_s"), "tone": "gold", "until": now + 8})
        self.flash("🧪 " + self.t("demo_on" if on else "demo_off"))
        try:
            self.overlay._drawn = None; self.apply_windows(); self.tm_draw_all(True)
        except Exception:
            pass
        self.render()

    def side_acc_draw(self):
        """Account-Auswahl in der linken Leiste (ueberall sichtbar)."""
        fr = getattr(self, "side_acc", None)
        if fr is None:
            return
        f = str(self.cfg["overlay"].get("focus", "auto"))
        items = self.acc_items()
        key = (f, tuple((str(v), t) for v, t in items), self.cfg.get("lang"))
        if key == getattr(self, "_side_acc_key", None):
            return
        self._side_acc_key = key
        for w in fr.winfo_children():
            w.destroy()
        tk.Label(fr, text=self.t("acc_focus"), bg=C["card"], fg=C["dim"], font=(FONT, 8)).pack(anchor="w")
        cur = next((t for v, t in items if str(v) == f), f)
        cur = cur if len(cur) <= 18 else cur[:17] + "…"
        DropDown(fr, cur, items, f, self.set_focus).pack(anchor="w", pady=(px(2), 0))

    def focus_bar(self, parent, bg):
        """Aufklappfeld: welcher Charakter wird gezaehlt (Standard: Main)."""
        T, f = self.t, str(self.cfg["overlay"].get("focus", "auto"))
        bar = tk.Frame(parent, bg=bg)
        tk.Label(bar, text=T("acc_focus"), bg=bg, fg=C["muted"], font=(FONT, 9)).pack(side="left", padx=(0, px(8)))
        items = self.acc_items()
        cur = next((t for v, t in items if str(v) == f), f)
        DropDown(bar, cur, items, f, self.set_focus).pack(side="left")
        return bar

    def hero_name(self, hid):
        """Kommandanten-Name aus den Spieldateien (einmal geladen)."""
        if not hid:
            return "–"
        if getattr(self, "_heroes", None) is None:
            self._heroes = {}
            if UP is not None:
                for g in self.cfg.get("game_folders", []):
                    try:
                        self._heroes = UP.load_hero_names(g, "de" if self.cfg.get("lang") == "de" else "en") or {}
                        if self._heroes:
                            break
                    except Exception:
                        pass
        return self._heroes.get(hid) or self._heroes.get(str(hid)) or "#%s" % hid

    def copy_xy(self, mk):
        self.root.clipboard_clear()
        self.root.clipboard_append("X:%d Y:%d" % (mk["x"], mk["y"]))
        self.flash(self.t("mk_copied") + " – X:%d Y:%d" % (mk["x"], mk["y"]))

    def ball_words(self):
        rules = self.cfg["markers"].get("rules") or []
        src = rules[0].get("words", "") if rules else self.cfg["markers"].get("words", "")
        return [w.strip().lower() for w in str(src).split(",") if w.strip()]

    # ---------- Seite „Alarme“: Marker-Liste | Einstellungen & Test ----------
    def page_mk(self, body):
        T, mc = self.t, self.cfg["markers"]
        sub = getattr(self, "mk_sub", "list")
        tabs = tk.Frame(body, bg=C["bg"]); tabs.pack(fill="x", pady=(0, px(10)))
        if sub == "lead":
            sub = self.mk_sub = "list"                       # v1.8: Schnell-Texte stehen jetzt im Reiter „Leadership“
        Seg(tabs, [("list", T("al_tab_list")), ("runes", T("al_tab_runes")), ("set", T("al_tab_set"))], sub,
            lambda v: (setattr(self, "mk_sub", v), self.render())).pack(side="left")
        if sub == "snd":
            sc = Scroll(body, C["bg"]); sc.pack(fill="both", expand=True)
            self.page_sounds(sc.inner)
            return
        if sub == "set":
            sc = Scroll(body, C["bg"]); sc.pack(fill="both", expand=True)
            self.page_alarm_settings(sc.inner)
            return
        if sub == "lead":
            sc = Scroll(body, C["bg"]); sc.pack(fill="both", expand=True)
            self.page_leadership(sc.inner)
            return
        if sub == "runes":
            sc = Scroll(body, C["bg"]); sc.pack(fill="both", expand=True)
            self.page_runes(sc.inner)
            return
        bar = tk.Frame(body, bg=C["bg"]); bar.pack(fill="x", pady=(0, px(10)))
        grp = {"filter": {}, "sort": {}}

        def pick(what, key):                                 # Pille sofort orange (vorher erst nach Seitenwechsel)
            self.set_mk(what, key)
            for k2, ch in grp[what].items():
                ch.set(k2 == key)
            self.refresh_markers(True)
        for key, lab in (("all", "mk_all"), ("ball", "mk_ball")):
            ch = Chip(bar, T(lab), mc.get("filter", "all") == key, lambda key=key: pick("filter", key)); ch.pack(side="left", padx=(0, px(6))); grp["filter"][key] = ch
        tk.Frame(bar, bg=C["bg"], width=px(14)).pack(side="left")
        for key, lab in (("new", "mk_sort_new"), ("ball", "mk_sort_ball")):
            ch = Chip(bar, T(lab), mc.get("sort", "new") == key, lambda key=key: pick("sort", key)); ch.pack(side="left", padx=(0, px(6))); grp["sort"][key] = ch
        Btn(bar, "🗑 " + T("mk_clear"), self.clear_markers, "danger", small=True).pack(side="right")
        tk.Label(body, text=T("mk_ttl"), bg=C["bg"], fg=C["dim"], font=(FONT, 8)).pack(anchor="w", pady=(0, px(6)))
        self.mk_list = MarkerList(body, self)
        self.mk_list.pack(fill="both", expand=True)
        self._mk_sig = None
        self.refresh_markers(True)

    def sound_chips(self, parent, cur, cb, vol=None, per_row=7, dur=None):
        """Ton-Auswahl: eingebaute Toene als Knoepfe + eigene Toene im Aufklappfeld (scrollbar) + „📁 Neu …“.
        Klick = auswaehlen + anhoeren. Eigene Toene bleiben fest in der Liste."""
        bg = bg_of(parent)
        box = tk.Frame(parent, bg=bg)
        chips = {}
        own = sound_lib()
        curb = os.path.basename(str(cur)[5:]).lower() if str(cur).startswith("file:") else None
        V = lambda: vol() if vol else self.cfg["alerts"].get("volume", 80)

        def pick(n):
            for k, ch in chips.items():
                ch.set(k == n)
            dd.set(str(n).startswith("file:"))
            dd.text = ("🎵 " + os.path.splitext(n[5:])[0][:22] + "  ▾") if str(n).startswith("file:") else ("🎵 " + self.t("snd_ownlist", n=len(own)) + "  ▾")
            dd._st = None; dd.draw()
            cb(n); play_sound(n, V(), dur() if dur else 0)
        r1 = tk.Frame(box, bg=bg); r1.pack(anchor="w")
        for n in SOUNDS:
            ch = Chip(r1, self.t("snd_" + n), n == cur, lambda n=n: pick(n)); ch.pack(side="left", padx=(0, px(4)), pady=px(2))
            chips[n] = ch
        r2 = tk.Frame(box, bg=bg); r2.pack(anchor="w")
        items = [("file:" + f, "🎵 " + os.path.splitext(f)[0]) for f, _p in own]
        cur_own = next((v for v, _t in items if curb and v[5:].lower() == curb), None)
        dd = DropDown(r2, ("🎵 " + os.path.splitext(cur_own[5:])[0][:22]) if cur_own else ("🎵 " + self.t("snd_ownlist", n=len(own))), items, cur_own or "", pick)
        dd.configure(width=px(250)); dd.set(bool(cur_own)); dd.pack(side="left", padx=(0, px(4)), pady=px(2))
        if not items:
            dd.unbind("<Button-1>")

        def new():
            p = filedialog.askopenfilename(title=self.t("snd_own"), filetypes=[(self.t("snd_files"), "*.wav *.mp3"), ("*", "*.*")])
            if not p:
                return
            try:                                                 # Kopie in den App-Ordner -> bleibt fest in der Liste
                d = os.path.join(DATA, "sounds"); os.makedirs(d, exist_ok=True)
                dst = os.path.join(d, os.path.basename(p))
                if os.path.abspath(p) != os.path.abspath(dst):
                    shutil.copyfile(p, dst)
            except Exception as e:
                log("sound copy: %s" % e)
            cb("file:" + os.path.basename(p)); play_sound("file:" + os.path.basename(p), V())
            self.render()
        Chip(r2, "📁 " + self.t("snd_new"), False, new).pack(side="left", padx=(0, px(4)), pady=px(2))
        return box

    def page_snd(self, body):
        self.page_sounds(body)

    def page_hk(self, body):
        """Eigener Reiter: alle Tastenkuerzel, je Aktion bis zu 3 Kombinationen."""
        T = self.t
        o, c = card(body, "⌨ " + T("hk_title")); o.pack(fill="x")
        tk.Label(c, text=T("hk_set_info2"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(660), justify="left").pack(anchor="w", pady=(0, px(6)))
        ok = set(getattr(self, "_hotkeys_ok", None) or [])
        groups = [(T("hk_g_app"), ["hk_overlay", "hk_reset", "hk_click", "hk_compact", "hk_sound", "hk_gear", "hk_notes", "hk_scan"]), (T("hk_g_tm"), ["hk_t%d" % i for i in range(len(self.timer_presets()))] + ["hk_flag", "hk_fort"]),
                  (T("hk_g_gems"), ["hk_g%d" % i for i in range(len(self.gem_presets()))])]
        for gl, acts in groups:
            if not self.fold_head(c, "hk:" + gl[:12], gl, C["card"]):
                continue
            for act in acts:
                r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=px(3))
                if act.startswith("hk_t") and act[4:].isdigit():
                    pp = self.timer_presets()[int(act[4:])]; lab_ = "%s %s" % (pp.get("i", "⏱"), pp["n"])
                elif act.startswith("hk_g") and act[4:].isdigit():
                    pp = self.gem_presets()[int(act[4:])]; lab_ = "💎 %s" % pp["n"]
                else:
                    lab_ = T(act + "_l")
                tk.Label(r, text=lab_, bg=C["card"], fg=C["text"], font=(FONT, 10), width=20, anchor="w").pack(side="left")
                combos = hotkey_combos(self, act) + ["", "", ""]
                for slot in range(3):
                    vv = tk.StringVar(value=combos[slot])
                    e = entry(r, vv, 14, center=True); e.pack(side="left", padx=(0, px(4)))
                    e.bind("<KeyPress>", lambda ev, vv=vv, act=act, slot=slot: self.capture_key(ev, vv, act, slot))
                if IS_WIN:
                    good = any((cb, act) in [(c_, a_) for c_, a_ in hotkey_list(self)] for cb in combos if cb) and act in ok
                    tk.Label(r, text="✔" if act in ok else "✖ " + T("hk_busy"), bg=C["card"], fg=C["good"] if act in ok else C["bad"],
                             font=(FONT, 9, "bold")).pack(side="left", padx=px(6))
        Btn(c, "↺ " + T("hk_reset_all"), self.reset_hotkeys, "ghost", small=True).pack(anchor="w", pady=(px(10), 0))

    def page_pve(self, body):
        before = list(body.winfo_children())
        self._page_pve(body)
        folds = self.cfg.setdefault("folds", {})                  # v1.8.4: jede Karte auf-/zuklappbar (Ueberblick)
        for i, w in enumerate([w for w in body.winfo_children() if w not in before]):
            if isinstance(w, Card) and w.title_lbl:
                w.foldable(folds, "pve_%s" % re.sub(r"\W+", "", (w._title or str(i)))[:20], lambda: save_cfg(self.cfg))

    def _page_pve(self, body):
        """Eigener Reiter: Edelsteine, Speed-ups, Kahar, War Frenzy (Baulurs stehen in der Uebersicht)."""
        T, lang, ac = self.t, self.cfg["lang"], self.cfg["alerts"]
        ids = getattr(self, "_ids_cur", None)
        with self.scanner.lock:
            GATHER_REF["boss"] = dict(self.scanner.bosses)
            GATHER_REF["loot"] = dict(self.scanner.lloot)
            GATHER_REF["d"] = dict(self.scanner.gather)
            GATHER_REF["days"] = dict(self.scanner.gather_days)
        day = datetime.combine(date.today(), datetime.min.time()).timestamp()
        cols = [(T("today_s"), day), (T("pv_7d"), day - 6 * 86400), (T("pv_30d"), day - 29 * 86400), (T("pv_all"), 0)]

        def table(c, rows):
            g = tk.Frame(c, bg=C["card"]); g.pack(anchor="w", pady=(px(4), 0))
            tk.Label(g, text="", bg=C["card"]).grid(row=0, column=0)
            for j, (cl, _s) in enumerate(cols):
                tk.Label(g, text=cl, bg=C["card"], fg=C["muted"], font=(FONT, 9, "bold"), width=11, anchor="e").grid(row=0, column=j + 1, padx=px(4))
            for i, (lab, vals, col) in enumerate(rows):
                tk.Label(g, text=lab, bg=C["card"], fg=C["text"], font=(FONT, 10), anchor="w", width=22).grid(row=i + 1, column=0, sticky="w", pady=px(2))
                for j, v in enumerate(vals):
                    tk.Label(g, text=v, bg=C["card"], fg=col, font=(FONT, 10, "bold"), width=11, anchor="e").grid(row=i + 1, column=j + 1, padx=px(4))
        with self.scanner.lock:
            GATHER_REF["loot"] = dict(self.scanner.lloot)
        sums = [boss_sum(ids, s_) for _c, s_ in cols]
        gat = [gather_sum(GATHER_REF["d"], ids, s_).get("gems", 0) for _c, s_ in cols]
        ls = [loot_sum(ids, s_) for _c, s_ in cols]
        # Edelsteine (zuerst) – Sammeln, Barbaren, Forts, Baulurs
        o, c = card(body, "💎 " + T("gem_title")); o.pack(fill="x")
        SRC = [("barb", "🪓", "src_barb"), ("fort", "🏯", "src_fort"), ("baulur", "🗡", "src_baulur")]
        grows = [("🌾 " + T("gem_gat"), [fmt_num(v, lang) for v in gat], C["text"])]
        for k, ico, lab in SRC:
            grows.append(("%s %s" % (ico, T(lab)), [fmt_num(l_["gems"].get(k, 0), lang) for l_ in ls], C["text"]))
        grows.append(("Σ " + T("gem_sum"), [fmt_num(gems_total(ids, s_), lang) for _c, s_ in cols], "#f0abfc"))
        table(c, grows)
        self.chips_row_cfg(c, "Σ " + T("gem_src"), self.cfg, "gems_src", ["gather", "loot", "both"], lambda v: T("gs_" + v), "both", self.pve_changed)
        tk.Label(c, text=T("gem_src_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(660), justify="left").pack(anchor="w", pady=(px(4), 0))
        # Speed-ups: Heilung, Universal, Training (Bau/Forschung nur auf der Website)
        o, c = card(body, "⏩ " + T("spd_title")); o.pack(fill="x", pady=(px(12), 0))
        comb = self.cfg.get("speed_mode", "sep") == "comb"
        cats = ([("heal+uni", "❤+🌐", "sp_hu")] if comb else [("heal", "❤", "sp_heal"), ("uni", "🌐", "sp_uni")]) + [("train", "🪖", "sp_train")]

        def spv(l_, k):
            return l_["sp"].get("heal", 0) + l_["sp"].get("uni", 0) if k == "heal+uni" else l_["sp"].get(k, 0)
        table(c, [("%s %s" % (ico, T(lab)), [fmt_days(spv(l_, k)) if spv(l_, k) else "0" for l_ in ls], C["gold"] if k != "train" else C["text"])
                  for k, ico, lab in cats])
        self.chips_row_cfg(c, "⏩ " + T("sp_mode"), self.cfg, "speed_mode", ["sep", "comb"], lambda v: T("spm_" + v), "sep", self.pve_changed)
        tk.Label(c, text=T("spd_info3"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(660), justify="left").pack(anchor="w", pady=(px(4), 0))
        # Kahar
        with self.scanner.lock:
            bs_ = list(self.scanner.battles.values())
        aps = [pve_ap(bs_, ids, s_) for _c, s_ in cols]
        o, c = card(body, "👹 Kahar"); o.pack(fill="x", pady=(px(12), 0))
        table(c, [("👹 " + T("kh_n"), [fmt_num(a_["kahar"], lang) for a_ in aps], C["gold"]),
                  ("💎 " + T("src_kahar") + " · " + T("gem_title"), [fmt_num(l_["gems"].get("kahar", 0), lang) for l_ in ls], C["text"])])

    def frenzy_card(self, body):
        """War Frenzy (15 Min. nach dem letzten PvP-Kampf): Anzeige im Overlay + Warnung – steht unter Overlay → Display → Allgemein."""
        T, ac = self.t, self.cfg["alerts"]
        day = datetime.combine(date.today(), datetime.min.time()).timestamp()
        o, c = card(body, "🔥 War Frenzy"); o.pack(fill="x", pady=(px(12), 0))
        tk.Label(c, text=T("fr_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(660), justify="left").pack(anchor="w", pady=(0, px(6)))
        left, run, today = frenzy_state(getattr(self, "_frenzy_iv", None) or [], time.time(), day)
        tk.Label(c, text=(T("fr_now", t=self.fmt_left(left), r=fmt_hm(run)) if left > 0 else T("fr_none")) + "   ·   " +
                 T("fr_today", t=fmt_hm(today), l=int(float(ac.get("frenzy_h", 16)))),
                 bg=C["card"], fg="#fb923c" if left > 0 else C["text"], font=(FONT, 10, "bold")).pack(anchor="w")
        for key, lab, dflt in (("frenzy_show", "fr_show", True), ("frenzy_today", "fr_show_today", False), ("frenzy_warn", "fr_warn_on", True)):
            vv = tk.BooleanVar(value=ac.get(key, dflt))
            Toggle(c, T(lab), vv, lambda key=key, vv=vv: (ac.__setitem__(key, vv.get()), save_cfg(self.cfg), setattr(self.overlay, "_drawn", None))).pack(anchor="w", pady=(px(4), 0))
        self.chips_row_cfg(c, "⏳ " + T("fr_lim"), ac, "frenzy_h", [8, 12, 16, 20], lambda v: "%d h" % v, 16)
        self.chips_row_cfg(c, "⚠ " + T("fr_pre"), ac, "frenzy_pre", [0, 15, 30, 60], lambda v: T("off") if not v else "%d min" % v, 30)


    def page_tm(self, body):
        """Eigener Reiter: 7 Timer + Edelstein-Minen + Timer-Overlay."""
        T = self.t
        self.timer_card(body)
        # Gems-Timer: 7 Felder, jede Zeit selbst (haengt vom Kommandanten ab)
        c = Card(body, "💎 " + T("gt_title")); c.pack(fill="x", pady=(px(12), 0))
        tk.Label(c.body, text=T("gt_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(660), justify="left").pack(anchor="w", pady=(0, px(6)))
        if self.fold_head(c.body, "tm:gems", T("tm_g_gems", n=len(self.gem_presets())), C["card"], small=True):
            for i in range(len(self.gem_presets())):
                self.timer_row(c.body, "g%d" % i)
            self.timer_add_row(c.body, True)
        Btn(body, "📢 " + T("burn_moved"), lambda: self.go("lead"), "ghost", small=True).pack(anchor="w", pady=(px(12), 0))
        tk.Label(body, text="🪟 " + T("tm_ov_moved"), bg=C["bg"], fg=C["dim"], font=(FONT, 9)).pack(anchor="w", pady=(px(12), 0))
        Btn(body, "🪟 " + T("tm_ov"), lambda: (setattr(self, "ov_sub", "tmov"), self.go("ov")), "ghost", small=True).pack(anchor="w", pady=(px(4), 0))

    def _ov_timer(self, body):
        """Overlay-Reiter „Timer“: alles zum Timer-Fenster (Groesse, welche Timer, Farben, eigener Rahmen-Alarm)."""
        T = self.t
        ov = self.cfg["overlay"]
        o, c = card(body, "🪟 " + T("tm_ov")); o.pack(fill="x", pady=(px(12), 0))
        vt = tk.BooleanVar(value=ov.get("tm_win", True))
        Toggle(c, T("tm_ov_on"), vt, lambda: (self.set_opt("tm_win", vt.get()), self.tmwin.draw(True))).pack(anchor="w")
        vi = tk.BooleanVar(value=ov.get("show_timers", False))
        Toggle(c, T("show_timers"), vi, lambda: (self.set_opt("show_timers", vi.get()), setattr(self.overlay, "_drawn", None), self.overlay.draw())).pack(anchor="w", pady=(px(6), 0))
        for k_, d_ in (("tm_orange", 60), ("tm_red", 10), ("tm_gems_pos", "below")):
            ov.setdefault(k_, d_)
        tdraw = lambda: (self.tm_draw_all(True), setattr(self.overlay, "_drawn", None), self.overlay.draw())
        vsp = tk.BooleanVar(value=ov.get("tm_split", False))
        Toggle(c, T("tm_split"), vsp, lambda: (self.set_opt("tm_split", vsp.get()), self.apply_windows(), tdraw())).pack(anchor="w", pady=(px(6), 0))
        self.chips_row(c, "▭ " + T("tm_style"), "tm_style", ["num", "bar", "both"], lambda v: T("tms_" + v), tdraw)
        self.chips_row(c, "💎 " + T("tm_gems_pos"), "tm_gems_pos", ["below", "top", "mix"], lambda v: T("tgp_" + v), tdraw)
        vco = tk.BooleanVar(value=ov.get("tm_colors", True))
        Toggle(c, T("tm_colors"), vco, lambda: (self.set_opt("tm_colors", vco.get()), tdraw())).pack(anchor="w", pady=(px(8), 0))
        self.chips_row(c, "🟠 " + T("tm_orange"), "tm_orange", [30, 60, 120, 300], lambda v: "%d s" % v if v < 60 else "%d min" % (v // 60), tdraw, ("s", 1, 0, 3600))
        self.chips_row(c, "🔴 " + T("tm_red"), "tm_red", [5, 10, 30, 60], lambda v: "%d s" % v, tdraw, ("s", 1, 0, 3600))
        self.slider_row(c, "🔠 " + T("ov_size"), "tm_size", 8, 20, 10, "", lambda: self.tm_draw_all(True))
        self.slider_row(c, "↔ " + T("ov_width"), "tm_width", 140, 420, 220, "px", lambda: self.tm_draw_all(True))
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(8), 0))
        tk.Label(r, text="◐ " + T("ov_alpha"), bg=C["card"], fg=C["muted"], font=(FONT, 9), width=16, anchor="w").pack(side="left", padx=(0, px(6)))
        Slider(r, float(ov.get("alpha_tm", 0.9)), 0.2, 1.0, lambda v: self.set_alpha_of("alpha_tm", v, False), lambda v: self.set_alpha_of("alpha_tm", v, True),
               width=260, fmt=lambda v: "%d %%" % round(v * 100)).pack(side="left")
        tk.Label(c, text=T("tm_move_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8)).pack(anchor="w", pady=(px(8), 0))
        # Roter Bildschirmrand beim Ablauf
        ac = self.cfg["alerts"]
        o, c = card(body, "🟥 " + T("edge_title")); o.pack(fill="x", pady=(px(12), 0))
        tk.Label(c, text=T("edge_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w")
        g = tk.Frame(c, bg=C["card"]); g.pack(anchor="w", pady=(px(4), 0))
        for n_, (k_, lab) in enumerate((("tm", "edge_tm"), ("gem", "edge_gem"), ("burn", "edge_burn"), ("lead", "edge_lead"))):
            vv = tk.BooleanVar(value=ac.get("edge_" + k_, True))
            Toggle(g, T(lab), vv, lambda k_=k_, vv=vv: (ac.__setitem__("edge_" + k_, vv.get()), save_cfg(self.cfg))).grid(row=n_ // 2, column=n_ % 2, sticky="w", padx=(0, px(24)), pady=px(2))
        self.chips_row_cfg(c, "⏱ " + T("edge_secs"), ac, "edge_secs", [3, 5, 10], lambda v: "%d s" % v, 5)
        self.chips_row_cfg(c, "▭ " + T("edge_px"), ac, "edge_px", [6, 10, 16, 24], lambda v: "%d px" % v, 10)
        Btn(c, "🧪 " + T("edge_test"), lambda: self.edge.flash(int(ac.get("edge_secs", 5)), int(ac.get("edge_px", 10))), "ghost", small=True).pack(anchor="w", pady=(px(8), 0))

    def sound_master(self, parent):
        """Haupt-Schalter (Ton an/aus) + Haupt-Lautstaerke fuer ALLE Toene."""
        T, ac = self.t, self.cfg["alerts"]
        o, c = card(parent, "🔊 " + T("snd_master")); o.pack(fill="x", pady=(px(12), 0))
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x")
        vs = tk.BooleanVar(value=ac.get("sound_on", True))

        def onoff():
            ac["sound_on"] = vs.get(); SOUND_MASTER["on"] = vs.get(); save_cfg(self.cfg)
        Toggle(r, T("snd_on"), vs, onoff).pack(side="left")
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(8), 0))
        tk.Label(r, text="🔉 " + T("snd_mvol"), bg=C["card"], fg=C["muted"], font=(FONT, 9), width=16, anchor="w").pack(side="left", padx=(0, px(6)))

        def mv(v, save):
            ac["master_vol"] = int(v); SOUND_MASTER["vol"] = int(v)
            if save:
                save_cfg(self.cfg); play_sound("ding", 80)
        Slider(r, float(ac.get("master_vol", 100)), 0, 100, lambda v: mv(v, False), lambda v: mv(v, True), width=300,
               fmt=lambda v: "%d %%" % v).pack(side="left")

    def snd_hint(self, c):
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(8), 0))
        Btn(r, "🔊 " + self.t("snd_goto"), lambda: self.go("snd"), "ghost", small=True).pack(side="left")

    # ---------- Sounds: ein Ton je Alarm ----------
    def snd_get(self, key):
        """(Ton, Lautstaerke, Dauer) fuer einen Alarm – neu je Alarm, sonst alter gemeinsamer Ton."""
        sc = self.cfg.setdefault("sounds", {}).get(key) or {}
        ac, mc = self.cfg["alerts"], self.cfg["markers"]
        meta = next((it for _g, its in SND_GROUPS for it in its if it[0] == key), None)
        dflt = meta[3] if meta else "ding"
        if "s" not in sc and meta and meta[4]:
            w, k2 = meta[4]
            dflt = (mc if w == "m" else ac).get(k2, dflt)
        if "s" not in sc and key in ("army", "attack", "def", "shield", "exp"):   # Standard bei „Buff abgelaufen“
            hit = next((f for f, _p in sound_lib() if f.lower().startswith("ah-shit-here-we-go-again")), None)
            if hit:
                dflt = "file:" + hit
        return sc.get("s", dflt), int(sc.get("v", ac.get("volume", 80))), float(sc.get("d", 0) or 0)

    def snd_set(self, key, **kw):
        self.cfg.setdefault("sounds", {}).setdefault(key, {}).update(kw); save_cfg(self.cfg)

    def alert_sound(self, key):
        n, v, d = self.snd_get(key)
        play_sound(n, v, d)

    def page_sounds(self, body):
        """Eigener Reiter: fuer JEDEN Alarm Ton, Lautstaerke und Dauer – sortiert nach Marker, Buffs, Nachrichten, Gebaeude, Kampf."""
        T, ac, mc = self.t, self.cfg["alerts"], self.cfg["markers"]
        self.sound_master(body)
        tk.Label(body, text="📁 " + T("snd_folder", p=os.path.join(DATA, "sounds")), bg=C["bg"], fg=C["dim"], font=(FONT, 8),
                 wraplength=px(660), justify="left").pack(anchor="w", pady=(px(6), 0))
        self.vol_chips = {}

        def row(parent, icon, label, cur, vol, dur, on_s, on_v, on_d, test):
            box = tk.Frame(parent, bg=C["card2"], padx=px(10), pady=px(8)); box.pack(fill="x", pady=px(3))
            top = tk.Frame(box, bg=C["card2"]); top.pack(fill="x")
            tk.Label(top, text="%s  %s" % (icon, label), bg=C["card2"], fg=C["text"], font=(FONT, 10, "bold")).pack(side="left")
            Btn(top, "▶ " + T("snd_play"), test, "ghost", small=True).pack(side="right")
            self.sound_chips(box, cur, on_s, vol=lambda: int(vol()), dur=lambda: float(dur() or 0)).pack(anchor="w", pady=(px(6), 0))
            vr = tk.Frame(box, bg=C["card2"]); vr.pack(fill="x", pady=(px(4), 0))
            tk.Label(vr, text="🔈 " + T("mk_vol"), bg=C["card2"], fg=C["muted"], font=(FONT, 9)).pack(side="left", padx=(0, px(6)))
            Slider(vr, float(vol()), 0, 100, lambda v: None, on_v, width=170, fmt=lambda v: "%d %%" % v).pack(side="left", padx=(0, px(16)))
            tk.Label(vr, text="⏱ " + T("mk_dur"), bg=C["card2"], fg=C["muted"], font=(FONT, 9)).pack(side="left", padx=(0, px(6)))
            Slider(vr, float(dur()), 0, 30, lambda v: None, on_d, width=150, fmt=lambda v: T("mk_once") if v < 1 else "%d s" % v).pack(side="left")

        # Marker-Regeln (Ball, Runen …) – Ton steht in der Regel selbst
        rules = mc.setdefault("rules", [])
        for gk, items in SND_GROUPS:
            o, c = card(body, T(gk)); o.pack(fill="x", pady=(px(12), 0))
            if not self.fold_head(c, "snd:" + gk, T("fold_n", n=len(items) + (min(4, len(rules)) if gk == "snd_g_marker" else 0)), C["card"], small=True):
                continue
            if gk == "snd_g_marker":
                ri = rune_idx(rules)
                for i, rr in enumerate(rules[:4]):
                    rule = lambda i=i: self.cfg["markers"]["rules"][i]
                    row(c, "🎯" if i == 0 else ("🔷" if i == ri else "📍"), rr.get("name") or "Marker %d" % (i + 1), rr.get("sound", "ding"),
                        lambda i=i: rule(i).get("vol", ac.get("volume", 80)), lambda i=i: rule(i).get("dur", 0),
                        lambda n, i=i: self.set_rule(i, sound=n), lambda v, i=i: self.set_rule(i, vol=int(v)), lambda v, i=i: self.set_rule(i, dur=int(v)),
                        lambda i=i: play_sound(rule(i).get("sound", "ding"), int(rule(i).get("vol", ac.get("volume", 80))), float(rule(i).get("dur", 0) or 0)))
            for key, icon, lab, _d, _alt in items:
                row(c, icon, T(lab), self.snd_get(key)[0], lambda key=key: self.snd_get(key)[1], lambda key=key: self.snd_get(key)[2],
                    lambda n, key=key: self.snd_set(key, s=n), lambda v, key=key: self.snd_set(key, v=int(v)), lambda v, key=key: self.snd_set(key, d=int(v)),
                    lambda key=key: self.alert_sound(key))

    def page_alarm_settings(self, body):
        T, mc, ac = self.t, self.cfg["markers"], self.cfg["alerts"]
        rules = mc.setdefault("rules", [])
        sec = getattr(self, "al_sec", "marker")
        tabs = tk.Frame(body, bg=C["bg"]); tabs.pack(anchor="w", pady=(0, px(10)))      # 2 Zeilen -> nichts abgeschnitten
        for grp in ((("marker", "📍 " + T("as_marker")), ("buffs", "⏳ " + T("as_buffs")), ("msgs", "✉ " + T("as_msgs"))),
                    (("bld", "🏰 " + T("as_bld")), ("popups", "💬 " + T("as_popups")), ("test", "🔊 " + T("as_test")))):
            Seg(tabs, list(grp), sec, lambda v: (setattr(self, "al_sec", v), self.render())).pack(anchor="w", pady=(0, px(6)))
        if sec == "marker":
            # --- Marker-Regeln
            o, c = card(body, "📍 " + T("al_rules")); o.pack(fill="x")
            tk.Label(c, text=T("al_rules_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(8)))
            self.rule_vars = []
            ri = rune_idx(rules)
            for i, r in enumerate(rules[:4]):
                box = tk.Frame(c, bg=C["card2"], padx=px(10), pady=px(8)); box.pack(fill="x", pady=px(4))
                top = tk.Frame(box, bg=C["card2"]); top.pack(fill="x")
                tk.Label(top, text="🎯" if i == 0 else ("🔷" if i == ri else "📍"), bg=C["card2"], fg=C["text"], font=(FONT, 12)).pack(side="left")
                vn, vw = tk.StringVar(value=r.get("name", "")), tk.StringVar(value=r.get("words", ""))
                en = entry(top, vn, 10); en.pack(side="left", padx=px(6))
                tk.Label(top, text=T("al_words"), bg=C["card2"], fg=C["muted"], font=(FONT, 9)).pack(side="left", padx=(px(6), px(4)))
                ew = entry(top, vw, 30); ew.pack(side="left", fill="x", expand=True)
                for e_ in (en, ew):
                    e_.bind("<FocusOut>", lambda _e, i=i, vn=vn, vw=vw: self.set_rule(i, name=vn.get(), words=vw.get()))
                    e_.bind("<Return>", lambda _e, i=i, vn=vn, vw=vw: self.set_rule(i, name=vn.get(), words=vw.get()))
            self.snd_hint(c)
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(8), 0))
            for i, (key, lab) in enumerate((("sound", "mk_sound"), ("overlay", "mk_overlay"), ("alarm_all", "mk_all_alarm"))):
                v = tk.BooleanVar(value=mc.get(key, False))
                Toggle(r, T(lab), v, lambda key=key, v=v: self.set_mk(key, v.get())).grid(row=i // 2, column=i % 2, sticky="w", padx=(0, px(18)), pady=px(2))
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(8), 0))
            tk.Label(r, text=T("mk_keep"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(side="left", padx=(0, px(6)))
            kl = tk.Label(r, text=str(mc.get("keep_ball", 5)), bg=C["card"], fg=C["text"], font=(FONT, 10, "bold"), width=3)
            def kstep(d):
                n = max(1, min(20, int(self.cfg["markers"].get("keep_ball", 5)) + d)); kl.configure(text=str(n))
                self.set_mk("keep_ball", n); self.scanner.prune_markers()
            Btn(r, "−", lambda: kstep(-1), "ghost", small=True).pack(side="left"); kl.pack(side="left"); Btn(r, "+", lambda: kstep(1), "ghost", small=True).pack(side="left")
            tk.Label(r, text="  ·  " + T("mk_ttl"), bg=C["card"], fg=C["dim"], font=(FONT, 8)).pack(side="left")

        if sec == "marker":
            # --- Dein Name im Marker
            o, c = card(body, "📣 " + T("al_names")); o.pack(fill="x", pady=(px(12), 0))
            mp = self.main_plain()
            if mp:
                tk.Label(c, text=mp, bg=C["card"], fg=C["gold"], font=(FONT, 16, "bold")).pack(anchor="w", pady=(0, px(2)))
            tk.Label(c, text=T("al_names_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x")
            vn = tk.StringVar(value=mc.get("my_names", ""))
            en_ = entry(r, vn, 30); en_.pack(side="left")
            en_.bind("<FocusOut>", lambda _e: (self.set_mk("my_names", vn.get()), self.render()))
            en_.bind("<Return>", lambda _e: (self.set_mk("my_names", vn.get()), self.render()))
            self.snd_hint(c)

        if sec == "buffs":
            # --- Buffs
            o, c = card(body, "⏳ " + T("al_buffs")); o.pack(fill="x", pady=(px(12), 0))
            tk.Label(c, text=T("al_buffs_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x")
            for i, (key, lab) in enumerate((("buff_army", "bf_army"), ("buff_attack", "bf_attack"), ("buff_def", "bf_def"), ("buff_shield", "bf_shield"))):
                v = tk.BooleanVar(value=ac.get(key, False))
                Toggle(r, T(lab), v, lambda key=key, v=v: self.set_al(key, v.get())).grid(row=i // 2, column=i % 2, sticky="w", padx=(0, px(18)), pady=px(2))
            self.snd_hint(c)

            # 50 % Expansion aus den Kampfberichten
            tk.Label(c, text="🪖 " + T("exp_title"), bg=C["card"], fg=C["gold"], font=(FONT, 10, "bold")).pack(anchor="w", pady=(px(12), px(2)))
            tk.Label(c, text=T("exp_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w")
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(4), 0))
            for i, (key, lab) in enumerate((("exp_show", "exp_show"), ("exp_alert", "exp_alert"))):
                v = tk.BooleanVar(value=ac.get(key, True))
                Toggle(r, T(lab), v, lambda key=key, v=v: (self.set_al(key, v.get()), setattr(self.overlay, "_drawn", None), self.overlay.draw())
                       ).grid(row=0, column=i, sticky="w", padx=(0, px(18)))
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(6), 0))
            tk.Label(r, text=T("exp_limit"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(side="left", padx=(0, px(6)))
            ve = tk.StringVar(value=str(int(ac.get("exp_limit", 400000)) // 1000))
            ee = entry(r, ve, 6, center=True); ee.pack(side="left")
            tk.Label(r, text="K", bg=C["card"], fg=C["dim"], font=(FONT, 9)).pack(side="left", padx=(px(4), px(12)))

            def set_lim(_e=None):
                try:
                    self.set_al("exp_limit", int(float(ve.get().replace(",", ".")) * 1000))
                    self._sig = None
                except ValueError:
                    pass
            ee.bind("<Return>", set_lim); ee.bind("<FocusOut>", set_lim)
            ex = getattr(self, "_exp", None)
            tk.Label(r, text=(T("exp_now_on") if ex[0] else T("exp_now_off")) % fmt_num(ex[1], self.cfg["lang"]) if ex else T("exp_none"),
                     bg=C["card"], fg=(C["good"] if ex and ex[0] else C["bad"]) if ex else C["dim"], font=(FONT, 9, "bold")).pack(side="left")
            # Kingdom-Buff (z. B. Healing First) – Timer im Overlay unter "50 % aktiv"
            tk.Label(c, text="💚 " + T("kb_title"), bg=C["card"], fg=C["gold"], font=(FONT, 10, "bold")).pack(anchor="w", pady=(px(14), px(2)))
            tk.Label(c, text=T("kb_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w")
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(4), 0))
            vk = tk.BooleanVar(value=ac.get("kbuff_show", True))
            Toggle(r, T("kb_show"), vk, lambda: (self.set_al("kbuff_show", vk.get()), setattr(self.overlay, "_drawn", None), self.overlay.draw())).pack(side="left")
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(6), 0))
            tk.Label(r, text=T("kb_manual"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(side="left", padx=(0, px(6)))

            def kb_start(h):
                man = ac.setdefault("kbuff_manual", {})
                man.clear()
                if h:
                    man["Healing First"] = time.time() + h * 3600
                save_cfg(self.cfg); self.overlay._drawn = None; self.overlay.draw(); self.render()
            Btn(r, "▶ 4 h", lambda: kb_start(4), "ghost", small=True).pack(side="left", padx=(0, px(4)))
            Btn(r, "■ " + T("kb_stop"), lambda: kb_start(0), "ghost", small=True).pack(side="left", padx=(0, px(10)))
            act = self.kbuff_active()
            tk.Label(r, text=" · ".join("%s %s" % (n, self.kb_left(u)) for n, u in act) if act else T("kb_none"),
                     bg=C["card"], fg=C["good"] if act else C["dim"], font=(FONT, 9, "bold")).pack(side="left")

        if sec == "popups":
            self.popups_card(body)

        if sec == "msgs":
            # --- Nachrichten: gespaeht, Lost Kingdom, Lazarett
            o, c = card(body, "✉ " + T("al_msgs")); o.pack(fill="x", pady=(px(12), 0))
            tk.Label(c, text=T("al_msgs_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x")
            for i, key in enumerate(("msg_scout", "msg_rank", "msg_hospdead")):
                v = tk.BooleanVar(value=ac.get(key, True))
                Toggle(r, T(key), v, lambda key=key, v=v: self.set_al(key, v.get())).grid(row=i // 2, column=i % 2, sticky="w", padx=(0, px(18)), pady=px(2))
            hr = tk.Frame(c, bg=C["card"]); hr.pack(fill="x", pady=(px(8), 0))
            tk.Label(hr, text="🏥 " + T("hosp_at"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(side="left", padx=(0, px(8)))
            hch = {}

            def hset(key):
                self.set_al(key, not ac.get(key, True)); hch[key].set(ac.get(key, True))
            for key, lab in (("msg_hosp70", "70 %"), ("msg_hosp85", "85 %"), ("msg_hospfull", T("hosp_full"))):
                hch[key] = Chip(hr, lab, ac.get(key, True), lambda key=key: hset(key)); hch[key].pack(side="left", padx=(0, px(4)))
            self.snd_hint(c)

        if sec == "bld":
            # --- Gebaeude / Flaggen
            o, c = card(body, "🏰 " + T("al_bld")); o.pack(fill="x", pady=(px(12), 0))
            v = tk.BooleanVar(value=ac.get("bld", True))
            Toggle(c, T("al_bld_on"), v, lambda: self.set_al("bld", v.get())).pack(anchor="w")
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(6), 0))
            tk.Label(r, text=T("al_bld_filter"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(side="left", padx=(0, px(6)))
            vf = tk.StringVar(value=ac.get("bld_filter", ""))
            ef = entry(r, vf, 22); ef.pack(side="left")
            ef.bind("<FocusOut>", lambda _e: self.set_al("bld_filter", vf.get())); ef.bind("<Return>", lambda _e: self.set_al("bld_filter", vf.get()))
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(6), 0))
            for lab, val in ((T("bld_all"), ""), ("Pass 7", "7 Pass"), ("Pass 7 + Altar", "7 Pass, Altar"), ("Kingsland", "Kingsland, Ziggurat")):
                Chip(r, lab, ac.get("bld_filter", "") == val, lambda val=val: (self.set_al("bld_filter", val), self.render())).pack(side="left", padx=(0, px(4)))
            self.snd_hint(c)

        if sec == "test":
            # --- Allgemein + Test
            o, c = card(body, "🧪 " + T("al_test")); o.pack(fill="x", pady=(px(12), 0))
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x")
            tk.Label(r, text=T("al_volume"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(side="left", padx=(0, px(6)))
            self.vol_chips = {}
            for vv in (30, 60, 80, 100):
                ch = Chip(r, "%d%%" % vv, int(ac.get("volume", 80)) == vv, lambda vv=vv: self.set_volume(vv)); ch.pack(side="left", padx=(0, px(4)))
                self.vol_chips[vv] = ch
            self.show_chips = {}
            for key, lab in (("dur_army", "al_dur_army"), ("show_min", "al_dur_other")):
                r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(8), 0))
                tk.Label(r, text="⏱ " + T(lab), bg=C["card"], fg=C["muted"], font=(FONT, 9), width=22, anchor="w").pack(side="left", padx=(0, px(6)))
                cur = int(ac.get(key, ac.get("show_min", 10)))
                chs = {}
                for mm in (1, 2, 3, 5, 10, 30):
                    ch = Chip(r, "%d min" % mm, cur == mm, lambda mm=mm, key=key, chs=chs: (self.set_al(key, mm), [x.set(k2 == mm) for k2, x in chs.items()]))
                    ch.pack(side="left", padx=(0, px(4))); chs[mm] = ch
            # Pop-up-Dauer (Standard 5 s)
            self.al_slider(c, "💬 " + T("pop_dur"), "pop_dur", 1, 20, 5, "s")
            # Test-Knoepfe: der zuletzt geklickte wird orange, Ton kommt immer
            tk.Label(c, text=T("t_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8)).pack(anchor="w", pady=(px(10), 0))
            tchips = {}

            def run_t(k):
                for k2, ch in tchips.items():
                    ch.set(k2 == k)
                self.test_alert(k)
            for grp in ((("🎯", "ball"), ("📍", "marker"), ("⏳", "buff"), ("🏰", "bld"), ("📣", "name")),
                        (("🪖", "army"), ("🔭", "scout"), ("⚔", "battle"), ("🏆", "rank"), ("💚", "kbuff")),
                        (("🏥", "hosp70"), ("⚠", "hosp85"), ("💀", "hospdead"), ("▶", "all"))):
                r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(6), 0))
                for ico, k in grp:
                    ch = Chip(r, ico + " " + T("t_" + k), False, lambda k=k: run_t(k)); ch.pack(side="left", padx=(0, px(6)))
                    tchips[k] = ch
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(10), 0))
            Btn(r, "💾 " + T("mk_export"), self.export_samples, "ghost", small=True).pack(side="left")
            tk.Label(r, text="  " + T("mk_export_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8)).pack(side="left")

    def rune_markers(self):
        rules = self.cfg["markers"].get("rules", [])
        ri = rune_idx(rules)
        if ri < 0:
            return []
        with self.scanner.lock:
            ms = [m for m in self.scanner.markers.values() if marker_rule(m, rules) == ri]
        return sorted(ms, key=lambda m: (m.get("num") or 999, -m["t"]))

    def page_runes(self, body):
        """Runen-Uebersicht: alle Runen-Marker als Kacheln – Nummer, Koordinaten, Alter, Kopieren."""
        T = self.t
        ms = self.rune_markers()
        self._rune_sig = (len(ms), int(time.time() // 30))
        top = tk.Frame(body, bg=C["bg"]); top.pack(fill="x", pady=(0, px(10)))
        kpi(top, "🔷 " + T("rn_active"), str(len(ms)), value_col=RUNE_COL).pack(side="left", padx=(0, px(10)))
        newest = max((m["t"] for m in ms), default=0)
        kpi(top, T("rn_newest"), self.ago(newest) if newest else "–").pack(side="left", padx=(0, px(10)))
        ov = self.cfg["overlay"]
        tb = tk.Frame(body, bg=C["bg"]); tb.pack(fill="x", pady=(0, px(10)))
        v = tk.BooleanVar(value=ov.get("runes", True))
        Toggle(tb, T("rn_overlay"), v, lambda: (self.set_opt("runes", v.get()), setattr(self.overlay, "_drawn", None), self.overlay.draw()),
               bg=C["bg"]).pack(side="left", padx=(0, px(24)))
        cr = tk.Frame(tb, bg=C["bg"]); cr.pack(side="left")
        tk.Label(cr, text=T("rn_n"), bg=C["bg"], fg=C["muted"], font=(FONT, 9)).pack(side="left", padx=(0, px(6)))
        for n in (1, 2, 3, 4, 5, 8):
            Chip(cr, str(n), int(ov.get("rune_n", 3)) == n, lambda n=n: (self.set_opt("rune_n", n), setattr(self.overlay, "_drawn", None),
                                                                     self.overlay.draw(), self.render())).pack(side="left", padx=(0, px(4)))
        if not ms:
            o, c = card(body, "🔷 " + T("al_tab_runes")); o.pack(fill="x")
            tk.Label(c, text=T("rn_empty"), bg=C["card"], fg=C["dim"], font=(FONT, 10), wraplength=px(620), justify="left").pack(anchor="w")
            return
        grid = tk.Frame(body, bg=C["bg"]); grid.pack(fill="x")
        cols = 3
        for i, m in enumerate(ms):
            f = tk.Frame(grid, bg=C["card"], highlightthickness=1, highlightbackground="#1e3a52", padx=px(12), pady=px(10))
            f.grid(row=i // cols, column=i % cols, sticky="nsew", padx=(0, px(10)), pady=(0, px(10)))
            grid.columnconfigure(i % cols, weight=1, uniform="rn")
            h = tk.Frame(f, bg=C["card"]); h.pack(fill="x")
            tk.Label(h, text="🔷 " + (T("rn_rune") + (" %d" % m["num"] if m.get("num") else "")).upper(), bg=C["card"], fg=RUNE_COL,
                     font=(FONT, 11, "bold")).pack(side="left")
            tk.Label(h, text=self.ago(m["t"]), bg=C["card"], fg=C["dim"], font=(FONT, 8)).pack(side="right")
            tk.Label(f, text="X %d · Y %d" % (m["x"], m["y"]), bg=C["card"], fg=C["gold"], font=(FONT, 14, "bold")).pack(anchor="w", pady=(px(4), 0))
            tk.Label(f, text=(m.get("text") or "–")[:60], bg=C["card"], fg=C["text"], font=(FONT, 9), wraplength=px(220), justify="left").pack(anchor="w")
            b = tk.Frame(f, bg=C["card"]); b.pack(fill="x", pady=(px(8), 0))
            Btn(b, "📋 " + T("mk_copy"), lambda m=m: self.copy_xy(m), small=True).pack(side="left")
            Btn(b, "✕", lambda m=m: (self.del_marker(m.get("key")), self.render()), "ghost", small=True).pack(side="left", padx=(px(6), 0))

    def page_lead(self, body):
        """Reiter Leadership: Nachricht mit Timer senden, Flagge/Festung brennt, Schnell-Texte fuer Marker, Leadership-Nachrichten."""
        T = self.t
        self.lead_send_card(body)
        o, c = card(body, "🔥 " + T("burn_title")); o.pack(fill="x", pady=(px(14), 0))
        tk.Label(c, text=T("burn_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(660), justify="left").pack(anchor="w", pady=(0, px(6)))
        for kind, ico in (("flag", "🔥"), ("fort", "🏯")):
            r = tk.Frame(c, bg=C["card"]); r.pack(anchor="w", pady=px(3))
            Btn(r, "%s %s" % (ico, T("burn_" + kind + "_n")), lambda kind=kind: self.burn_start(kind), small=True).pack(side="left")
            vv = tk.StringVar(value=fmt_dur(self.burn_secs(kind)))
            e = entry(r, vv, 7, center=True); e.pack(side="left", padx=(px(10), px(2)))
            tk.Label(r, text="⌨ " + (hotkey_combos(self, "hk_" + kind) or ["–"])[0], bg=C["card"], fg=C["dim"], font=(FONT, 8)).pack(side="left", padx=(px(10), 0))

            def sv(_e=None, kind=kind, vv=vv):
                sec = parse_dur(vv.get())
                if sec:
                    self.cfg["burn_%s_s" % kind] = sec; save_cfg(self.cfg)
                vv.set(fmt_dur(self.burn_secs(kind)))
            e.bind("<Return>", sv); e.bind("<FocusOut>", sv)
        va = tk.BooleanVar(value=bool(self.cfg.get("burn_auto", True)))
        Toggle(c, "🤖 " + T("burn_auto"), va, lambda: (self.cfg.__setitem__("burn_auto", va.get()), save_cfg(self.cfg))).pack(anchor="w", pady=(px(8), 0))
        tk.Label(c, text=T("burn_auto_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(660), justify="left").pack(anchor="w")
        runs = [r for r in self.timers_run() if r.get("burn")]
        if runs:
            tk.Label(c, text=T("burn_running"), bg=C["card"], fg=C["muted"], font=(FONT, 9, "bold")).pack(anchor="w", pady=(px(10), px(2)))
        for r in runs:
            row = tk.Frame(c, bg=C["card2"], padx=px(10), pady=px(4)); row.pack(fill="x", pady=px(2))
            st_ = r.get("end", 0) - r.get("len", 0)
            tk.Label(row, text="%s %s" % (r.get("i", "🔥"), r.get("n", "")), bg=C["card2"], fg=C["text"], font=(FONT, 10, "bold")).pack(side="left")
            tk.Label(row, text="  %s %s · %s" % (T("burn_since"), datetime.fromtimestamp(st_).strftime("%d.%m. %H:%M"),
                                                 T("lead_in", t=fmt_dur(max(0, r["end"] - time.time())))), bg=C["card2"], fg=C["dim"], font=(FONT, 9)).pack(side="left")
            Btn(row, "■", lambda r=r: (self.timer_stop(r["p"]), self.render()), "ghost", small=True).pack(side="right")
            if r.get("xy"):
                Btn(row, "📋 X:%d Y:%d" % tuple(r["xy"]), lambda r=r: (self.root.clipboard_clear(), self.root.clipboard_append("X:%d Y:%d" % tuple(r["xy"])),
                                                                    self.flash("📋 X:%d Y:%d" % tuple(r["xy"]))), "ghost", small=True).pack(side="right", padx=(0, px(6)))
        self.page_leadership(body)
        self.lead_card(body)

    def lead_send_card(self, body):
        """v1.8.4: Leadership-Nachricht an alle Apps – eigener Text + in wie vielen Minuten (z. B. „Pass 5 Rally“ in 10 Min.)."""
        T = self.t
        o, c = card(body, "📢 " + T("ls_title")); o.pack(fill="x")
        tk.Label(c, text=T("ls_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(660), justify="left").pack(anchor="w", pady=(0, px(6)))
        vt = tk.StringVar(value=self.cfg.get("ls_last_text", ""))
        r = Flow(c, C["card"], gap=8, vgap=6); r.pack(fill="x")
        r.add(tk.Label(r, text=T("ls_text"), bg=C["card"], fg=C["muted"], font=(FONT, 9)))
        et = entry(r, vt, 30); r.add(et)
        r.add(tk.Label(r, text=T("ls_in"), bg=C["card"], fg=C["muted"], font=(FONT, 9)), px(10))
        vm = tk.StringVar(value=self.cfg.get("ls_last_min", "10"))
        em = entry(r, vm, 6, center=True); r.add(em)
        r.add(tk.Label(r, text=T("ls_min"), bg=C["card"], fg=C["dim"], font=(FONT, 8)))
        q = Flow(c, C["card"], gap=6, vgap=4); q.pack(fill="x", pady=(px(6), 0))
        q.add(tk.Label(q, text=T("ls_quick"), bg=C["card"], fg=C["dim"], font=(FONT, 8)))
        for txt_, mn in (("Pass 5 Rally", 10), ("Pass 7 öffnet" if self.cfg.get("lang") == "de" else "Pass 7 opens", 5), ("Altar Rally", 5), ("Flag Rally", 3)):
            q.add(Chip(q, "%s · %d'" % (txt_, mn), False, lambda t_=txt_, m_=mn: (vt.set(t_), vm.set(str(m_)))))
        b = Flow(c, C["card"], gap=8, vgap=6); b.pack(fill="x", pady=(px(10), 0))

        def send(test):
            secs = parse_dur(vm.get(), 0) or 0
            self.cfg["ls_last_text"], self.cfg["ls_last_min"] = vt.get(), vm.get(); save_cfg(self.cfg)
            self.lead_send(vt.get(), secs, test)
        b.add(Btn(b, "📢 " + T("ls_send"), lambda: send(False), small=True))
        b.add(Btn(b, "🧪 " + T("ls_test"), lambda: send(True), "ghost", small=True))
        b.add(Btn(b, "👁 " + T("ls_preview"), lambda: self.lead_show({"title": vt.get() or "Pass 5 Rally", "id": "pv%d" % time.time(),
                                                                       "created_at": datetime.utcnow().isoformat() + "Z",
                                                                       "ends_at": datetime.utcfromtimestamp(time.time() + (parse_dur(vm.get(), 60) or 60)).isoformat() + "Z"}),
                  "ghost", small=True))
        r2 = Flow(c, C["card"], gap=8, vgap=4); r2.pack(fill="x", pady=(px(8), 0))
        r2.add(tk.Label(r2, text=T("ls_secs"), bg=C["card"], fg=C["muted"], font=(FONT, 9)))
        vs = tk.StringVar(value=str(self.cfg.get("lead_secs", 10)))
        es = entry(r2, vs, 4, center=True); r2.add(es)

        def ssv(_e=None):
            try:
                self.cfg["lead_secs"] = max(3, min(120, int(vs.get()))); save_cfg(self.cfg)
            except ValueError:
                pass
        es.bind("<Return>", ssv); es.bind("<FocusOut>", ssv)
        r2.add(tk.Label(r2, text=T("ls_secs_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8)))

    def burn_auto_check(self, bs):
        """Automatisch: Kampf gegen ein Gebaeude (keine Spieler, kein NPC) und danach 0 Gegner uebrig -> Flagge brennt, Timer mit Koordinaten."""
        if not self.cfg.get("burn_auto", True):
            return
        seen = self.__dict__.setdefault("_burn_seen", set())
        lim = time.time() - 900
        for b in sorted((b for b in bs if b["t"] >= lim), key=lambda b: -b["t"])[:30]:
            if b["id"] in seen or time.time() - b["t"] > 900 or b["t"] < self.started - 60:
                continue
            seen.add(b["id"])
            hit = [f for f in b["fights"] if len(f) > 18 and not f[0] and not f[14] and not f[12] and f[18] == 0 and (f[6] or f[7] or f[1])]
            if not hit:
                continue
            xy = tuple(b.get("xy") or ()) or None
            if xy and any(r.get("burn") and tuple(r.get("xy") or ()) == xy for r in self.timers_run()):
                continue
            log("flagge brennt (auto): %s %s" % (b["id"], xy))
            self.burn_start("flag", xy=xy)

    def page_leadership(self, body):
        """Schnell-Texte fuer Marker: einmal eintragen, dann mit einem Klick kopieren und im Spiel einfuegen."""
        T, mc = self.t, self.cfg["markers"]
        o, c = card(body, "✍ " + T("lead_title")); o.pack(fill="x")
        tk.Label(c, text=T("lead_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(8)))
        sn = mc.setdefault("snippets", [])
        for i, txt in enumerate(sn):
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=px(3))
            v = tk.StringVar(value=txt)
            e = entry(r, v, 36); e.pack(side="left", fill="x", expand=True)
            e.bind("<FocusOut>", lambda _e, i=i, v=v: self.set_snippet(i, v.get()))
            e.bind("<Return>", lambda _e, i=i, v=v: (self.set_snippet(i, v.get()), _e is not None and self.copy_text(v.get())))
            Btn(r, "📋 " + T("mk_copy"), lambda v=v, i=i: (self.set_snippet(i, v.get()), self.copy_text(v.get())), small=True).pack(side="left", padx=(px(8), 0))
            Btn(r, "✕", lambda i=i: self.del_snippet(i), "ghost", small=True).pack(side="left", padx=(px(6), 0))
        Btn(c, "+ " + T("lead_add"), self.add_snippet, "ghost", small=True).pack(anchor="w", pady=(px(8), 0))

    def copy_text(self, txt):
        self.root.clipboard_clear(); self.root.clipboard_append(txt)
        self.flash("📋 " + self.t("mk_copied") + ": " + txt[:30])

    def set_snippet(self, i, txt):
        sn = self.cfg["markers"].setdefault("snippets", [])
        if 0 <= i < len(sn) and sn[i] != txt:
            sn[i] = txt; save_cfg(self.cfg)

    def add_snippet(self):
        self.cfg["markers"].setdefault("snippets", []).append(""); save_cfg(self.cfg); self.render()

    def del_snippet(self, i):
        sn = self.cfg["markers"].setdefault("snippets", [])
        if 0 <= i < len(sn):
            sn.pop(i); save_cfg(self.cfg); self.render()

    def set_rule(self, i, **kw):
        rules = self.cfg["markers"].setdefault("rules", [])
        if 0 <= i < len(rules):
            rules[i].update(kw); save_cfg(self.cfg)
            self.overlay._drawn = None

    def set_popup(self, k, on):
        if k == "battle":
            self.cfg["overlay"]["toast"] = on
        else:
            self.cfg.setdefault("popups", {})[k] = on
        save_cfg(self.cfg)

    def set_popup_col(self, k, col):
        self.cfg.setdefault("popups_col", {})[k] = col; save_cfg(self.cfg)

    def test_popups(self, only=None):
        T = self.t
        demo = {"battle": None, "ball": ("🎯", "BALL 2  ·  X 612 · Y 845", "Pass 7", C["bad"]), "marker": ("📍", "RALLY  ·  X 540 · Y 700", "TEST", C["gold"]),
                "mention": ("📣", T("mention_title"), "Mirox Rally Pass 7", "#fb923c"), "army": ("🪖", T("bf_ended", b=T("bf_army")).upper(), "TEST", C["bad"]),
                "buff": ("⏳", T("bf_ended", b=T("bf_attack")).upper(), "TEST", C["bad"]), "exp": ("🪖", T("exp_gone"), T("exp_troops", n="276K"), C["bad"]),
                "scout": ("🔭", T("ms_scout"), "TEST [ABC]Spion", C["bad"]), "hosp": ("🏥", T("ms_hosp", p=85), "TEST", C["bad"]),
                "rank": ("🏆", T("ms_rank", t="S+"), "TEST", C["gold"]), "bld": ("🏰", T("bld_lost", n="Lvl 7 Pass"), "X 616 · Y 879", C["bad"])}
        for k, _i, _d in self.POPUPS:
            if (only == k) or (only is None and self.popup_on(k)):
                if k == "battle":
                    self.test_alert("battle")
                else:
                    ic, ti, su, co = demo.get(k) or (_i, T("pp_" + k), T("demo_s"), C["gold"])
                    self.toast.show_msg(ic, ti, su, self.popup_col(k, co), k)

    def set_al(self, key, val):
        self.cfg["alerts"][key] = val; save_cfg(self.cfg)

    def set_volume(self, v):
        self.set_al("volume", v)
        for k, ch in self.vol_chips.items():
            ch.set(k == v)
        play_sound("ding", v)

    def set_show_min(self, m):
        self.set_al("show_min", m)
        for k, ch in self.show_chips.items():
            ch.set(k == m)

    def marker_items(self):
        mc, rules = self.cfg["markers"], self.cfg["markers"].get("rules", [])
        with self.scanner.lock:
            mks = list(self.scanner.markers.values())
        for m in mks:
            m["_rule"] = marker_rule(m, rules)
            m["_ball"] = m["_rule"] == 0
            m["_rname"] = rules[m["_rule"]].get("name", "") if m["_rule"] >= 0 else ""
        if mc.get("filter") == "ball":
            mks = [m for m in mks if m["_ball"]]
        mks.sort(key=lambda m: ((not m["_ball"]) if mc.get("sort") == "ball" else 0, -m["t"]))
        return mks[:80]

    def refresh_markers(self, force=False):
        if self.page == "mk" and getattr(self, "mk_sub", "list") == "runes":
            ms = self.rune_markers()
            if force or (len(ms), int(time.time() // 30)) != getattr(self, "_rune_sig", None):
                self.render()
            return
        if self.page != "mk" or not getattr(self, "mk_list", None) or getattr(self, "mk_sub", "list") != "list":
            return
        with self.scanner.lock:
            sig = (len(self.scanner.markers), max((m["t"] for m in self.scanner.markers.values()), default=0), int(time.time() // 60))
        if force or sig != self._mk_sig:
            self._mk_sig = sig
            try:
                self.mk_list.set(self.marker_items())
            except tk.TclError:
                pass

    def del_marker(self, key):
        self.scanner.delete_marker(key); self.refresh_markers(True); self.overlay._drawn = None; self.overlay.draw()

    def clear_markers(self):
        if messagebox.askyesno("Wiz fan Club", self.t("mk_clear") + "?"):
            with self.scanner.lock:
                keys = list(self.scanner.markers)
            for k in keys:
                self.scanner.delete_marker(k)
            self.overlay.alerts = []
            self.refresh_markers(True); self.overlay._drawn = None; self.overlay.draw()

    def set_words(self):
        self.set_rule(0, words=self.v_words.get()); self.refresh_markers(True)

    def set_mk(self, key, val):
        self.cfg["markers"][key] = val; save_cfg(self.cfg)

    def export_samples(self):
        out = {"app": APP_VERSION, "mails": []}
        with self.scanner.lock:
            paths = list(self.scanner.samples)
        for p in paths:
            try:
                out["mails"].append(read_mail(p))
            except Exception:
                pass
        fn = os.path.join(DATA, "marker_beispiel.json")
        with open(fn, "w", encoding="utf-8") as f:
            json.dump(out, f, ensure_ascii=False, indent=1)
        self.flash(self.t("mk_exported", p=fn))
        try:
            os.startfile(DATA)                     # Ordner im Explorer oeffnen (nur Windows)
        except Exception:
            messagebox.showinfo("Wiz fan Club", self.t("mk_exported", p=fn))

    # ---------- Alarme ausloesen ----------
    def main_plain(self):
        """Name des Main-Accounts in normalen Buchstaben ('Mıʀøx' -> 'Mirox') – fuer Marker-Anzeige und Discord."""
        ln = next((x for x in self.cfg.get("links", []) if x.get("kind") == "main" and x.get("gov_name")), None)
        n = norm_name(ln["gov_name"]) if ln else norm_name(self.cfg.get("user_name", ""))
        return n[:1].upper() + n[1:] if n else ""

    def my_names(self):
        """Eigene Namen (Eingabe + Namen deiner Accounts), vereinfacht fuer die Suche."""
        raw = [x for x in str(self.cfg["markers"].get("my_names", "")).split(",")]
        raw += [x.get("gov_name") for x in self.cfg.get("links", [])]
        raw += [o.get("name") for o in self.scanner.owners.values()]
        return sorted({n for n in (norm_name(x) for x in raw if x) if len(n) >= 3})

    def mentioned(self, mk):
        txt = norm_name(mk.get("text", ""))
        return next((n for n in self.my_names() if n in txt), None)

    def mention_alarm(self, mk):
        """Dein Name steht im Marker (z. B. „Mirox Rally“): blinkt im Overlay UND in der App."""
        ac = self.cfg["alerts"]
        self.overlay.add_alert({"icon": "📣", "title": self.t("mention_title").upper(), "sub": (mk.get("text") or "")[:52],
                                "tone": "orange", "blink": True, "xy": (mk["x"], mk["y"]) if mk.get("x") else None, "key": mk.get("key")})
        self.alert_sound("mention")
        self.popup("mention", "📣", self.t("mention_title"), (mk.get("text") or "")[:50], "#fb923c")
        self._mention_until = time.time() + 120
        self._mention_text = mk.get("text") or ""
        if IS_WIN:                                       # Taskleisten-Knopf der App blinkt
            try:
                import ctypes
                class FW(ctypes.Structure):
                    _fields_ = [("cbSize", ctypes.c_uint), ("hwnd", ctypes.c_void_p), ("dwFlags", ctypes.c_uint), ("uCount", ctypes.c_uint), ("dwTimeout", ctypes.c_uint)]
                hwnd = ctypes.windll.user32.GetParent(self.root.winfo_id())
                fw = FW(ctypes.sizeof(FW), hwnd, 0x3 | 0xC, 10, 0)
                ctypes.windll.user32.FlashWindowEx(ctypes.byref(fw))
            except Exception:
                pass

    def alarm(self, mk, rule=None):
        mc = self.cfg["markers"]
        self.mention_share(mk)
        if not self.mod_on("markers"):                  # in diesem Modus (z. B. PvE) keine Marker-Alarme
            self.refresh_markers(True)
            return
        rules = mc.get("rules", [])
        if rule is None:
            rule = marker_rule(mk, rules)
        if self.mentioned(mk):                  # dein Name steht drin -> dieser Alarm hat Vorrang
            self.mention_alarm(mk)
            self.refresh_markers(True)
            return
        if rule < 0 and not mc.get("alarm_all"):
            return
        name = rules[rule].get("name", "") if rule >= 0 else self.t("mk_new")
        ball = rule == 0
        # Ball-Marker stehen schlicht als farbiger Text in der Overlay-Liste (gruen -> orange -> rot),
        # nur wenn die Liste aus ist, kommt die grosse Meldung.
        ov_ = self.cfg["overlay"]
        quiet = ov_.get("mk_mode", "ball") != "off" and (
            (ball and int(ov_.get("ball_n", 3)) > 0) or (rule == rune_idx(rules) and ov_.get("runes", True)))
        if mc.get("overlay", True) and quiet:
            self.overlay._drawn = None; self.overlay.draw()
        elif mc.get("overlay", True):
            self.overlay.add_alert({"icon": "🎯" if ball else "📍", "title": "%s  X %d · Y %d" % ((name or "Marker").upper(), mk["x"], mk["y"]),
                                    "sub": ((mk.get("text") or "") + "  · " + self.ago(mk["t"])).strip(" ·"), "tone": "bad" if ball else "gold",
                                    "blink": ball, "xy": (mk["x"], mk["y"]), "key": mk.get("key")})
        if mc.get("sound", True):                            # je Marker eigene Lautstaerke + Dauer
            if rule >= 0:
                rr = rules[rule]
                play_sound(rr.get("sound", "ding"), int(rr.get("vol", self.cfg["alerts"].get("volume", 80))), float(rr.get("dur", 0) or 0))
            else:
                self.alert_sound("other")
        self.popup("ball" if ball else "marker", "🎯" if ball else "📍",
                   "%s%s  ·  X %d · Y %d" % ((name or "Marker").upper(), (" %d" % mk["num"]) if mk.get("num") else "", mk["x"], mk["y"]),
                   (mk.get("text") or "")[:50], C["bad"] if ball else C["gold"])
        self.refresh_markers(True)

    def event_alarm(self, ev):
        ac = self.cfg["alerts"]
        who = self.acc_name(ev.get("pid")) if ev.get("pid") else ""
        if ev["ev"] == "msg":
            k, T, vol = ev["kind"], self.t, ac.get("volume", 80)
            if not ac.get("msg_" + k, True):
                return
            sub = "%s%s" % ((who + " · ") if who else "", self.ago(ev["t"]))
            if not self.mod_on({"kbuff": "kbuff", "scout": "scout"}.get(k, "hosp" if k.startswith("hosp") else "x")):
                return                                       # in diesem Modus (PvP/PvE) ausgeschaltet
            if k == "kbuff":                                 # Kingdom-Buff: nur Anzeige mit Timer unter "50 % aktiv"
                if ac.get("kbuff_show", True):
                    self.alert_sound("kbuff")
                    self.overlay._drawn = None
                    self.popup("kbuff", "💚", T("kb_heal"), T("kb_until", t=self.kb_left(ev.get("until", 0))), C["good"])
                return
            if k == "scout":                                 # wie Army-Buff: rot blinkend im Overlay – Name des Spaehers darunter
                nm = ev.get("by") or scout_name(ev.get("text"))
                self.overlay.add_alert({"icon": "🔭", "title": T("ms_scout").upper(), "sub": ("👤 " + nm) if nm else sub, "tone": "bad", "blink": True})
                self.popup("scout", "🔭", T("ms_scout"), ("👤 " + nm) if nm else sub)
                self.alert_sound("scout")
            elif k == "rank":                                # Pop-up wie nach einem Kampf
                tier = ev.get("tier") or "?"
                self.popup("rank", "🏆", T("ms_rank", t=tier), sub, C["gold"])
                self.alert_sound("rank")
            if k.startswith("hosp"):
                self.popup("hosp", "💀" if k == "hospdead" else "🏥", T("ms_dead") if k == "hospdead" else T("ms_hosp", p=ev.get("pct") or 70), sub)
            if k == "hosp70":                              # wie Army-Buff
                self.overlay.add_alert({"icon": "🏥", "title": T("ms_hosp", p=ev.get("pct") or 70).upper(), "sub": sub, "tone": "bad", "blink": True})
                self.alert_sound("hosp70")
            elif k in ("hosp85", "hospfull"):                # + Warnung oben am Bildschirmrand
                self.overlay.add_alert({"icon": "🏥", "title": T("ms_hosp", p=ev.get("pct") or 85).upper(), "sub": sub, "tone": "bad", "blink": True})
                self.banner.show("⚠  " + T("ms_banner85", p=ev.get("pct") or 85).upper())
                self.alert_sound("hosp85")
            elif k == "hospdead":                            # alles: Meldung + Warnung oben + lila Rahmen
                n = ev.get("n") or 0
                self.overlay.add_alert({"icon": "💀", "title": T("ms_dead").upper(), "sub": (fmt_num(n, self.cfg["lang"]) + " " + T("ms_died")) if n else sub,
                                        "tone": "bad", "blink": True})
                self.banner.show("☠  " + T("ms_banner_dead", n=fmt_num(n, self.cfg["lang"]) if n else "?").upper(), "#c084fc", 20)
                self.border.show("#a855f7", 60)
                self.alert_sound("hospdead")
            return
        if ev["ev"] == "buff":
            if not self.mod_on("exp" if ev["kind"] == "army" else "buffs"):
                return
            if not ac.get({"army": "buff_army", "attack": "buff_attack", "def": "buff_def", "shield": "buff_shield"}[ev["kind"]]):
                return
            icon = {"army": "🪖", "attack": "⚔", "def": "🛡", "shield": "🕊"}[ev["kind"]]
            title = self.t("bf_ended", b=self.t("bf_" + ev["kind"])).upper()
            sub = "%s%s" % ((who + " · ") if who else "", self.ago(ev["t"]))
            a = {"icon": icon, "title": title, "sub": sub, "tone": "bad", "blink": True}
            if ev["kind"] == "army":
                a["until"] = time.time() + 60 * float(ac.get("dur_army", ac.get("show_min", 10)))
            self.overlay.add_alert(a)
            self.popup("army" if ev["kind"] == "army" else "buff", icon, title, sub)
            self.alert_sound(ev["kind"])
        elif ev["ev"] == "bld":
            if not ac.get("bld", True) or not self.mod_on("bld"):
                return
            flt = [x.strip().lower() for x in str(ac.get("bld_filter", "")).split(",") if x.strip()]
            if flt and not any(x in (ev.get("text", "") + " " + ev.get("name", "")).lower() for x in flt):
                return
            if ev["ours"]:
                icon, title, tone = "🏰", self.t("bld_won", n=ev["name"]), "green"
            elif ev["lost"]:
                icon, title, tone = "💥", self.t("bld_lost", n=ev["name"]), "bad"
            else:
                icon, title, tone = "🏰", ev["name"], "blue"
            self.overlay.add_alert({"icon": icon, "title": title.upper(), "sub": "X %d · Y %d%s" % (ev["x"], ev["y"], ("  · [%s]" % ev["ally"]) if ev.get("ally") else ""),
                                    "tone": tone, "blink": ev["lost"], "xy": (ev["x"], ev["y"])})
            self.alert_sound("bld_won" if ev["ours"] else ("bld_lost" if ev["lost"] else "bld_other"))
            self.popup("bld", icon, title, "X %d · Y %d" % (ev["x"], ev["y"]), C["bad"] if ev["lost"] else (C["good"] if ev["ours"] else C["gold"]))

    def al_slider(self, c, label, key, lo, hi, dflt, unit=""):
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(8), 0))
        tk.Label(r, text=label, bg=C["card"], fg=C["muted"], font=(FONT, 9), width=22, anchor="w").pack(side="left", padx=(0, px(6)))
        Slider(r, float(self.cfg["alerts"].get(key, dflt) or dflt), lo, hi, lambda v: None, lambda v: self.set_al(key, int(round(v))),
               width=240, fmt=lambda v: ("%d %s" % (round(v), unit)).strip()).pack(side="left")

    def test_alert(self, kind):
        """Test: Ton kommt IMMER (Schalter werden fuer den Test kurz eingeschaltet)."""
        mc, ac = self.cfg["markers"], self.cfg["alerts"]
        saved = {("m", k): mc.get(k) for k in ("sound", "overlay")}
        saved.update({("a", k): ac.get(k) for k in ("buff_attack", "buff_army", "msg_bld", "bld_sound_on")})
        mc["sound"] = mc["overlay"] = True
        ac["buff_attack"] = ac["buff_army"] = True
        try:
            self._test_alert(kind)
        finally:
            for (w, k), v in saved.items():
                d = mc if w == "m" else ac
                if v is None:
                    d.pop(k, None)
                else:
                    d[k] = v
        if kind == "battle":
            self.alert_sound("battle")

    def _test_alert(self, kind):
        now = int(time.time())
        rules = self.cfg["markers"].get("rules", [])
        if kind == "kbuff":
            self.popup("kbuff", "💚", self.t("kb_heal"), self.t("kb_until", t="4:00 h"), C["good"])
            return
        if kind == "ball":
            w = (self.ball_words() or ["ball"])[0]
            self.alarm({"x": 612, "y": 845, "t": now, "text": "TEST %s Pass 7" % w, "key": None, "num": 2}, 0)
        elif kind == "marker":
            self.alarm({"x": 540, "y": 700, "t": now, "text": "TEST", "key": None}, 1 if len(rules) > 1 else -1)
        elif kind == "name":
            nm = (self.my_names() or ["mirox"])[0]
            self.mention_alarm({"x": 600, "y": 800, "t": now, "text": "%s Rally Pass 7 (TEST)" % nm.capitalize(), "key": None})
        elif kind == "buff":
            self.event_alarm({"ev": "buff", "kind": "attack", "t": now, "pid": self.scanner.active[0], "text": "TEST"})
        elif kind == "army":
            self.event_alarm({"ev": "buff", "kind": "army", "t": now, "pid": self.scanner.active[0], "text": "TEST"})
        elif kind in ("scout", "rank", "hosp70", "hosp85", "hospdead"):
            ac = self.cfg["alerts"]; was = ac.get("msg_" + kind, True); ac["msg_" + kind] = True
            self.event_alarm({"ev": "msg", "kind": kind, "t": now, "pid": self.scanner.active[0], "text": "TEST [ABC]Spion" if kind == "scout" else "TEST",
                              "tier": "S+", "pct": 85 if kind == "hosp85" else 70, "n": 1374555})
            ac["msg_" + kind] = was
        elif kind == "battle":
            h = next(iter(getattr(self, "_march_all", {}) or {}), (0, 0))
            self.toast.show({"win": True, "pvp": True, "kp": 1181930, "trade": 2.4, "h": list(h), "enemy": "TEST", "lvl": 0, "marches": 4})
        elif kind == "all":
            for i, k in enumerate(("ball", "name", "buff", "bld", "scout", "battle", "rank", "hosp70", "hosp85", "hospdead")):
                self.root.after(i * int((self.toast.dur() + 0.8) * 1000), lambda k=k: self.test_alert(k))
        else:
            self.event_alarm({"ev": "bld", "t": now, "name": "Lvl 7 Pass", "ours": False, "lost": True, "ally": "TEST", "x": 616, "y": 879, "text": "Fall of Lvl 7 Pass"})

    # ---------- Position der Overlay-Fenster ----------
    def _pos_get(self, which):
        ov = self.cfg["overlay"]
        if which == "ov":                     # gespeicherte Position (wird beim Ziehen und per Knopf aktualisiert)
            return int(ov.get("x", 60)), int(ov.get("y", 60))
        return self.float_of(which).pos()

    def _pos_size(self, which):
        w = self.overlay.win if which == "ov" else self.float_of(which).win
        if w:
            w.update_idletasks()
            return w.winfo_width(), w.winfo_height()
        return px(260), px(300)

    def move_win(self, which, x=None, y=None, dx=0, dy=0, preset=None):
        """Fenster per Knopf verschieben (geht auch mit Durchklick an)."""
        cx, cy = self._pos_get(which)
        if preset:
            sw, sh = self.root.winfo_screenwidth(), self.root.winfo_screenheight()
            ww, wh = self._pos_size(which)
            m = px(12)
            col, row = preset
            x = {"l": m, "c": (sw - ww) // 2, "r": sw - ww - m}[col]
            y = {"t": m, "m": (sh - wh) // 2, "b": sh - wh - px(60)}[row]
        x = cx + dx if x is None else x
        y = cy + dy if y is None else y
        x, y = self.overlay._on_screen(int(x), int(y))
        ov = self.cfg["overlay"]
        if which == "ov":
            ov["x"], ov["y"] = x, y
            if self.overlay.win:
                self.overlay.win.geometry("+%d+%d" % (x, y))
        else:
            ov["pos_" + which] = [x, y]
            f = self.float_of(which)
            if f.win:
                f.win.geometry("+%d+%d" % (x, y))
        save_cfg(self.cfg)
        pv = getattr(self, "_pos_vars", {}).get(which)
        if pv:
            pv[0].set(str(x)); pv[1].set(str(y))
        lab = getattr(self, "_pos_lab", {}).get(which)
        if lab:
            try:
                lab.configure(text="X %d · Y %d" % (x, y))
            except tk.TclError:
                pass

    def pos_card(self, body, which=None):
        T = self.t
        o, c = card(body, "📐 " + T("pos_title")); o.pack(fill="x", pady=(px(14), 0))
        tk.Label(c, text=T("pos_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(8)))
        sub = which or getattr(self, "pos_which", "march")
        row = tk.Frame(c, bg=C["card"]); row.pack(fill="x")
        # 3x3 Raster: Ecke / Mitte waehlen
        g = tk.Frame(row, bg=C["card"]); g.pack(side="left", padx=(0, px(24)))
        tk.Label(g, text=T("pos_quick"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).grid(row=0, column=0, columnspan=3, sticky="w", pady=(0, px(4)))
        sym = {("l", "t"): "↖", ("c", "t"): "↑", ("r", "t"): "↗", ("l", "m"): "←", ("c", "m"): "•", ("r", "m"): "→",
               ("l", "b"): "↙", ("c", "b"): "↓", ("r", "b"): "↘"}
        for ri, rw in enumerate("tmb"):
            for ci, cl in enumerate("lcr"):
                Btn(g, sym[(cl, rw)], lambda p=(cl, rw): self.move_win(sub, preset=p), "ghost", small=True).grid(row=ri + 1, column=ci, padx=px(2), pady=px(2), sticky="we")
        # Feinjustieren
        f = tk.Frame(row, bg=C["card"]); f.pack(side="left", anchor="n")
        tk.Label(f, text=T("pos_fine"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).grid(row=0, column=0, columnspan=3, sticky="w", pady=(0, px(4)))
        st = int(self.cfg["overlay"].get("pos_step", 10))
        Btn(f, "▲", lambda: self.move_win(sub, dy=-int(self.cfg["overlay"].get("pos_step", 10))), "ghost", small=True).grid(row=1, column=1, padx=px(2), pady=px(2))
        Btn(f, "◀", lambda: self.move_win(sub, dx=-int(self.cfg["overlay"].get("pos_step", 10))), "ghost", small=True).grid(row=2, column=0, padx=px(2), pady=px(2))
        Btn(f, "▶", lambda: self.move_win(sub, dx=int(self.cfg["overlay"].get("pos_step", 10))), "ghost", small=True).grid(row=2, column=2, padx=px(2), pady=px(2))
        Btn(f, "▼", lambda: self.move_win(sub, dy=int(self.cfg["overlay"].get("pos_step", 10))), "ghost", small=True).grid(row=3, column=1, padx=px(2), pady=px(2))
        x, y = self._pos_get(sub)
        self._pos_lab = {sub: tk.Label(f, text="X %d · Y %d" % (x, y), bg=C["card"], fg=C["gold"], font=(FONT, 10, "bold"))}
        self._pos_lab[sub].grid(row=2, column=1, padx=px(10))
        # Schrittweite + exakte Eingabe
        e = tk.Frame(row, bg=C["card"]); e.pack(side="left", anchor="n", padx=(px(24), 0))
        tk.Label(e, text=T("pos_step"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(anchor="w", pady=(0, px(4)))
        sr = tk.Frame(e, bg=C["card"]); sr.pack(anchor="w")
        for n in (1, 10, 50):
            Chip(sr, "%d px" % n, st == n, lambda n=n: (self.set_opt("pos_step", n), self.render())).pack(side="left", padx=(0, px(4)))
        tk.Label(e, text=T("pos_exact"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(anchor="w", pady=(px(10), px(4)))
        xr = tk.Frame(e, bg=C["card"]); xr.pack(anchor="w")
        vx, vy = tk.StringVar(value=str(x)), tk.StringVar(value=str(y))
        self._pos_vars = {sub: (vx, vy)}
        tk.Label(xr, text="X", bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(side="left")
        ex = entry(xr, vx, 6); ex.pack(side="left", padx=(px(4), px(8)))
        tk.Label(xr, text="Y", bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(side="left")
        ey = entry(xr, vy, 6); ey.pack(side="left", padx=(px(4), px(8)))

        def go_exact(_e=None):
            try:
                self.move_win(sub, x=int(vx.get()), y=int(vy.get()))
            except ValueError:
                pass
        for w_ in (ex, ey):
            w_.bind("<Return>", go_exact)
        Btn(xr, T("pos_set"), go_exact, small=True).pack(side="left")

    def size_rows(self, c, sub):
        """v1.8.4: Groesse des Fensters – steht direkt unter der Deckkraft in „Aussehen“."""
        T, ov = self.t, self.cfg["overlay"]
        if sub == "march":
            self.slider_row(c, "🖼 " + T("icon_px"), "march_icon_px", 20, 80, int(ov.get("icon_px", 40)), "px", lambda: self.march.draw(True), live=False)
            self.slider_row(c, "↕ " + T("march_gap"), "march_gap", 40, 250, 96, "px", lambda: self.march.draw(True))
        elif sub == "gear":
            self.slider_row(c, "🖼 " + T("icon_px"), "gear_px", 26, 72, 40, "px", lambda: self.gearwin.draw(True), live=False)
        elif sub == "notesw":
            self.slider_row(c, "🔠 " + T("ov_size"), "notes_size", 7, 16, 9, "", lambda: self.noteswin.draw(True))
            self.slider_row(c, "↔ " + T("ov_width"), "notes_width", 160, 460, 240, "px", lambda: self.noteswin.draw(True))
        elif sub == "tm":
            self.slider_row(c, "🔠 " + T("ov_size"), "tm_size", 8, 20, 10, "", lambda: self.tm_draw_all(True))
            self.slider_row(c, "↔ " + T("ov_width"), "tm_width", 140, 420, 220, "px", lambda: self.tm_draw_all(True))
        else:
            self.slider_row(c, "🖼 " + T("icon_px"), "feed_icon_px", 20, 80, int(ov.get("icon_px", 40)), "px", lambda: self.feed.draw(True), live=False)
            self.slider_row(c, "↕ " + T("feed_gap"), "feed_gap", 0, 30, 6, "px", lambda: self.feed.draw(True))

    def page_ov(self, body):
        T = self.t
        mr = Flow(body, C["bg"], gap=8); mr.pack(fill="x", pady=(0, px(8)))
        mr.add(tk.Label(mr, text=T("mode_edit"), bg=C["bg"], fg=C["muted"], font=(FONT, 9)))
        mr.add(Seg(mr, [("fight", "⚔ " + T("mode_fight")), ("off", "🪓 " + T("mode_off")), ("ark", "🏛 " + T("mode_ark"))], self.mode(), self.set_mode, small=True))
        ck = Chip(mr, "🖱 " + T("sw_click") + (" · " + T("on_s") if self.sw_get("click") else ""), self.sw_get("click"), lambda: None)
        ck.cmd = lambda: (self.sw_set("click", not self.sw_get("click")), self.render())
        mr.add(ck, px(28))                                   # eigener, abgesetzter Schalter
        dm = Chip(mr, "🧪 " + T("demo_mode"), bool(getattr(self, "demo", False)), lambda: None)
        dm.cmd = lambda: self.set_demo(not getattr(self, "demo", False))
        mr.add(dm, px(12))
        self.switch_bar(body, C["bg"]).pack(fill="x", pady=(0, px(10)))
        # 2 Ebenen: Oberkategorie (Anzeige, Werte, Maersche, Feed, Position) -> Unterpunkte
        top = getattr(self, "ov_sub", "all")
        if top not in self.OV_TREE:
            top = self.ov_sub = "all"
        tabs_flow(body, [(k, T(lab)) for k, lab, _subs in self.OV_TREE_L], top, lambda v: (setattr(self, "ov_sub", v), self.render()), C["bg"]).pack(fill="x", pady=(0, px(4)))
        subs = self.OV_TREE[top]
        cur = (getattr(self, "ov_sub2", {}) or {}).get(top, subs[0][0])
        if cur not in [k for k, _l, _f, _i in subs]:
            cur = subs[0][0]
        if len(subs) > 1:
            sb = tk.Frame(body, bg=C["bg"]); sb.pack(fill="x", pady=(px(2), px(4)))
            tk.Label(sb, text="↳", bg=C["bg"], fg=C["dim"], font=(FONT, 11)).pack(side="left", anchor="n", padx=(px(4), px(6)))
            tabs_flow(sb, [(k, T(l)) for k, l, _f, _i in subs], cur,
                      lambda v: (self.__dict__.setdefault("ov_sub2", {}).__setitem__(top, v), self.render()), C["bg"]).pack(side="left", fill="x", expand=True)
        _k, _l, fn, keep = next(x for x in subs if x[0] == cur)
        rr = tk.Frame(body, bg=C["bg"]); rr.pack(fill="x")
        Btn(rr, "↺ " + T("reset_tab"), lambda: self.reset_tab(cur), "ghost", small=True).pack(side="right")
        before = list(body.winfo_children())
        getattr(self, fn)(body)
        if keep is not None:                                 # nur die Karten dieses Unterpunkts zeigen
            new = [w for w in body.winfo_children() if w not in before]
            for i, w in enumerate(new):
                if i not in keep:
                    w.destroy()

    # Oben: Display (Haupt-Overlay), Maersche, Feed, Pop-ups, Timer – darunter je Fenster: Allgemein, Werte, Zeitraum, Aussehen (+ Position)
    OV_TREE_L = [
        ("all", "ovc_all", [("allg", "ovs_gen", "_ov_all_gen", None)]),
        ("view", "ovc_view", [("gen", "ovs_gen", "_ov_view_gen", None), ("vals", "ovs_vals", "_ov_vals", [0]), ("order", "ovs_order", "_ov_vals", [1]),
                              ("goals", "ovs_goals", "_ov_vals", [2]), ("range", "ovs_range", "_ov_range_main", None),
                              ("mods", "ovs_mods", "_ov_view_extra", [0]), ("look", "ovs_look", "_ov_look_main", None)]),
        ("march", "ovc_march", [("march", "ovs_gen", "_ov_march", [0]), ("mvals", "ovs_vals", "_ov_march", [1]),
                                ("mrange", "ovs_range", "_ov_range_march", None), ("mlook", "ovs_look", "_ov_look_march", None)]),
        ("feed", "ovc_feed", [("feed", "ovs_gen", "_ov_modules", [0]), ("fvals", "ovs_vals", "_ov_modules", [1]), ("flook", "ovs_look", "_ov_look_feed", None)]),
        ("pops", "ovc_pops", [("pops", "ovs_gen", "_ov_popups", None), ("plook", "ovs_look", "_ov_look_pops", None), ("ppos", "pp_pos", "_ov_pos_pops", None)]),
        ("tmov", "ovc_tm", [("tmov", "ovs_gen", "_ov_timer", [0]), ("tvals", "ovs_vals", "_ov_vals_tm", None), ("tlook", "ovs_look", "_ov_look_tm", None)]),
        ("gearw", "ovc_gear", [("gearg", "ovs_gen", "_ov_gear", None), ("gearl", "ovs_look", "_ov_look_gear", None)]),
        ("notew", "ovc_notes", [("noteg", "ovs_gen", "_ov_notesw", None), ("notel", "ovs_look", "_ov_look_notesw", None)]),
    ]
    OV_TREE = {k: subs for k, _l, subs in OV_TREE_L}

    # ---------- Overlay-Seite: Fenster-Leiste, Allgemein, Zeitraum, Was anzeigen, Aussehen ----------
    WIN_KEY = {"ov": "show", "march": "march", "feed": "feed", "tm": "tm_win", "gear": "gear_win", "notesw": "notes_win"}
    WIN_DEF = {"ov": True, "march": False, "feed": True, "tm": True, "gear": False, "notesw": True}
    SW_ITEMS = [("ov", "🪟", "sw_main"), ("march", "⚔", "sw_march"), ("feed", "📰", "sw_feed"), ("tm", "⏱", "sw_tm"),
                ("gear", "🛡", "sw_gear"), ("notesw", "📝", "sw_notes"),
                ("lead", "📢", "sw_lead"), ("pop", "💬", "sw_pop"), ("click", "🖱", "sw_click")]

    def sw_get(self, k):
        ov = self.cfg["overlay"]
        if k in self.WIN_KEY:
            return bool(ov.get(self.WIN_KEY[k], self.WIN_DEF[k]))
        if k == "lead":
            return bool(self.cfg.get("lead_on", True))
        if k == "pop":
            return bool(self.cfg.get("popups_master", True))
        return bool(ov.get("clickthrough", False))

    def sw_set(self, k, on):
        """Schalter der Fenster-Leiste (Overlay-Seite + Rechtsklick-Menue)."""
        if k in self.WIN_KEY:
            self.cfg["overlay"][self.WIN_KEY[k]] = on; save_cfg(self.cfg); self.apply_windows()
            if on:
                self.ov_blink(k, force=True)
        elif k == "lead":
            self.cfg["lead_on"] = on; save_cfg(self.cfg)
            if not on:
                self.leadbar.hide()
        elif k == "pop":
            self.cfg["popups_master"] = on; save_cfg(self.cfg)
        else:
            self.set_clickthrough(on)
        for kk, ch in list(getattr(self, "_sw_chips", {}).items()):
            try:
                ch.set(self.sw_get(kk))
            except tk.TclError:
                pass

    def switch_bar(self, parent, bg):
        T = self.t
        f = Flow(parent, bg)
        f.add(tk.Label(f, text=T("sw_title"), bg=bg, fg=C["muted"], font=(FONT, 9)))
        self._sw_chips = {}
        for k, ico, lab in self.SW_ITEMS:
            if k == "click":                                 # Durchklicken steht als eigener Schalter oben neben PvP/PvE
                continue
            ch = f.add(Chip(f, ico + " " + T(lab), self.sw_get(k), lambda k=k: self.sw_set(k, not self.sw_get(k))))
            self._sw_chips[k] = ch
        return f

    def sw_menu(self, m, mk):
        """Gleiche Schalter als Untermenue im Rechtsklick-Menue."""
        T, sm = self.t, mk(m)
        for k, ico, lab in self.SW_ITEMS:
            v = tk.BooleanVar(value=self.sw_get(k)); self.overlay._vars.append(v)
            sm.add_checkbutton(label=ico + " " + T(lab), variable=v, command=lambda k=k, v=v: self.sw_set(k, v.get()))
        m.add_cascade(label="🪟 " + T("sw_title").rstrip(":"), menu=sm)

    def win_of(self, w):
        return {"ov": self.overlay, "march": self.march, "feed": self.feed, "tm": self.tmwin, "gear": self.gearwin, "notesw": self.noteswin}.get(w)

    def float_of(self, which):
        return {"feed": self.feed, "tm": self.tmwin, "gear": self.gearwin, "notesw": self.noteswin}.get(which, self.march)

    def ov_blink(self, w, force=False):
        """Live-Vorschau: das betroffene Fenster blinkt kurz gelb auf, wenn man seine Einstellung aendert."""
        if not force and getattr(self, "page", "") != "ov":
            return
        now = time.time()
        bl = self.__dict__.setdefault("_blink_t", {})
        if now - bl.get(w, 0) < 1.2:
            return
        bl[w] = now
        ws = [self.win_of(w)] + (list(getattr(self, "tm_split", {}).values()) if w == "tm" else [])
        wins = []
        for o in ws:
            win = getattr(o, "win", None)
            try:
                if win is not None and win.winfo_viewable():
                    wins.append(win)
            except tk.TclError:
                pass

        def step(i):
            for win in wins:
                try:
                    if i % 2 == 0 and i < 6:
                        win.configure(highlightthickness=3, highlightbackground="#f5c542", highlightcolor="#f5c542")
                    else:
                        win.configure(highlightthickness=0)
                except tk.TclError:
                    pass
            if i < 6:
                self.root.after(160, lambda: step(i + 1))
        if wins:
            step(0)

    def ov_touch(self, key):
        """v1.8: kein Blinken mehr beim Aendern – nur beim Einschalten in der Fenster-Leiste (sw_set)."""
        return
        k = str(key)
        if k.startswith(("march", "hero_one", "trade_fmt", "alpha_march")):
            w = "march"
        elif k.startswith(("feed", "alpha_feed")):
            w = "feed"
        elif k.startswith(("tm_", "alpha_tm", "show_timers")):
            w = "tm"
        elif k.startswith(("lock_", "range", "since", "g2_", "calc_", "popups", "toast", "alpha_toast")):
            return
        else:
            w = "ov"
        self.ov_blink(w)

    # Zuruecksetzen je Reiter: welche Einstellungen gehoeren dazu ("*" = alles mit diesem Anfang)
    RESET_KEYS = {
        "allg": ["show", "march", "feed", "tm_win", "lock_*", "locked", "source", "style"],
        "gen": ["frenzy_*"],
        "range": ["range", "since"],
        "mrange": ["march_range", "march_since"], "mvals": ["march_vals", "march_pve_vals"], "mlook": ["alpha_march", "march_icon_px", "march_gap"],
        "fvals": ["feed_fields"], "flook": ["alpha_feed", "feed_icon_px", "feed_gap"], "plook": ["alpha_toast"],
        "tvals": ["tm_hide"], "tlook": ["alpha_tm", "tm_size", "tm_width"],
        "mods": ["mod_off", "show_clock", "mk_mode", "ball_n"],
        "look": ["icons", "mk_coords", "spacing", "size", "width_add", "mode_badge", "alpha"],
        "vals": ["metrics", "metric_*", "mcol", "march_vals", "march_pve_vals", "feed_fields", "tm_hide"],
        "order": ["metrics", "metric_*", "mcol"],
        "goals": ["g2_*"],
        "march": ["march_*", "hero_one", "trade_fmt"],
        "feed": ["feed_*", "calc_every"],
        "perf": ["calc_every"],
        "pops": ["toast", "pop_*"],
        "tmov": ["tm_*", "show_timers"],
        "pos": ["pos_*", "x", "y", "march_x", "march_y", "feed_x", "feed_y", "tm_x", "tm_y"],
    }

    def reset_tab(self, sub):
        T = self.t
        if not messagebox.askyesno("Wiz fan Club", T("reset_tab_q", t=T(dict((k, l) for _t, _l, subs in self.OV_TREE_L for k, l, _f, _i in subs).get(sub, "ovs_gen")))):
            return
        ov = self.cfg["overlay"]
        dflt = self.default_profile(self.mode(), copy.deepcopy(DEFAULT_CFG["overlay"]))
        pats = self.RESET_KEYS.get(sub, [])
        keys = set()
        for p in pats:
            if p.endswith("*"):
                keys |= {k for k in list(ov) + list(dflt) if k.startswith(p[:-1])}
            else:
                keys.add(p)
        keys.discard("march")  if sub == "march" else None    # Marsch-Fenster an/aus bleibt (steht unter Allgemein)
        for k in keys:
            if k in dflt:
                ov[k] = copy.deepcopy(dflt[k])
            else:
                ov.pop(k, None)
        if sub == "tmov":
            al = self.cfg.setdefault("alerts", {})
            for k in [k for k in al if k.startswith("edge_")]:
                al.pop(k)
        save_cfg(self.cfg)
        self._sig = None
        try:
            self.apply_windows(); self._sig_reset()
            self.overlay._drawn = None; self.overlay.draw(); self.feed.draw(True); self.tm_draw_all(True)
        except Exception as e:
            log("reset_tab: %s" % e)
        self.flash("↺ " + T("reset_done"))
        self.render()

    def _ov_all_gen(self, body):
        """Reiter „Allgemein“: Einstellungen, die fuer alle Overlay-Fenster gelten."""
        self._ov_gen_cards2(body)
        before = list(body.winfo_children())                 # roter Bildschirmrand (gilt fuer alle Fenster)
        self._ov_timer(body)
        for i, w in enumerate([w for w in body.winfo_children() if w not in before]):
            if i != 1:
                w.destroy()

    def _ov_view_gen(self, body):
        self.frenzy_card(body)

    def _ov_gen_cards(self, body):
        T, ov = self.t, self.cfg["overlay"]
        self._ov_gen_cards2(body)
        self.frenzy_card(body)

    def _ov_gen_cards2(self, body):
        T, ov = self.t, self.cfg["overlay"]
        o, c = card(body, "🪟 " + T("gen_wins")); o.pack(fill="x", pady=(px(10), 0))
        tk.Label(c, text=T("gen_wins_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
        g = tk.Frame(c, bg=C["card"]); g.pack(anchor="w")
        for i, (w, lab) in enumerate((("ov", "sw_main"), ("march", "sw_march"), ("feed", "sw_feed"), ("tm", "sw_tm"), ("gear", "sw_gear"), ("notesw", "sw_notes"))):
            tk.Label(g, text=T(lab), bg=C["card"], fg=C["text"], font=(FONT, 10, "bold"), width=14, anchor="w").grid(row=i, column=0, sticky="w", pady=px(3))
            vs = tk.BooleanVar(value=self.sw_get(w))
            Toggle(g, T("ov_show_s"), vs, lambda w=w, vs=vs: self.sw_set(w, vs.get())).grid(row=i, column=1, sticky="w", padx=(0, px(24)))
            vl = tk.BooleanVar(value=self.is_locked(w))
            Toggle(g, T("ov_lock_s"), vl, lambda w=w, vl=vl: self.set_opt("lock_" + w, vl.get())).grid(row=i, column=2, sticky="w")
        g2 = tk.Frame(c, bg=C["card"]); g2.pack(anchor="w", pady=(px(10), 0))
        for i, k in enumerate(("lead", "pop", "click")):
            v = tk.BooleanVar(value=self.sw_get(k))
            Toggle(g2, dict((a, T(l)) for a, _i, l in self.SW_ITEMS)[k], v, lambda k=k, v=v: self.sw_set(k, v.get())).grid(row=0, column=i, sticky="w", padx=(0, px(24)))
        if getattr(self, "_pilot", None):
            tk.Label(c, text="🎮 " + T("pilot_top_info"), bg=C["card"], fg=C["muted"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(px(8), 0))
        o, c = card(body, "⚙ " + T("gen_data")); o.pack(fill="x", pady=(px(14), 0))
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x")
        tk.Label(r, text=T("ov_source"), bg=C["card"], fg=C["muted"], font=(FONT, 9), width=16, anchor="w").pack(side="left", padx=(0, px(6)))
        self.src_chips = {}
        for sv in ("web", "local"):
            ch = Chip(r, T("src_" + sv), ov.get("source", "web") == sv, lambda sv=sv: self.set_source(sv))
            ch.pack(side="left", padx=(0, px(4))); self.src_chips[sv] = ch
        va = tk.BooleanVar(value=ov.get("aoo_count", True))      # v1.8.5: Ark of Osiris mitzaehlen?
        Toggle(c, "🏛 " + T("aoo_count"), va, lambda: (self.set_opt("aoo_count", va.get()), self._sig_reset())).pack(anchor="w", pady=(px(8), 0))
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(8), 0))
        tk.Label(r, text=T("ov_style"), bg=C["card"], fg=C["muted"], font=(FONT, 9), width=16, anchor="w").pack(side="left", padx=(0, px(6)))
        self.style_chips = {}
        for st in OV_STYLES:
            ch = Chip(r, T("st_" + st), ov.get("style", "tiles") == st, lambda st=st: self.set_style(st))
            ch.pack(side="left", padx=(0, px(4))); self.style_chips[st] = ch

    def range_block(self, c, rkey, skey, after, with_like_main=False):
        """Zeitraum-Pillen + 'seit Datum/Uhrzeit' fuer ein Fenster."""
        T, ov = self.t, self.cfg["overlay"]
        chips = Flow(c, C["card"]); chips.pack(fill="x")
        rch = {}
        opts = ([""] if with_like_main else []) + (["r_ark"] if self.mode() == "ark" else []) + RANGES

        def pick(rk):
            ov[rkey] = rk
            if not rk and rkey != "range":
                ov.pop(rkey, None)
            save_cfg(self.cfg)
            for k2, ch in rch.items():
                ch.set(k2 == rk)
            after()
        for i, rk in enumerate(opts):
            lab = T("r_like_main") if not rk else T(rk).split(" (")[0]
            rch[rk] = chips.add(Chip(chips, lab, (ov.get(rkey) or "") == rk, lambda rk=rk: pick(rk)))
        tk.Label(c, text=T("ov_since2"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(anchor="w", pady=(px(8), px(2)))

        def set_since(txt):
            ov[skey] = txt
            pick("r_since")
        self.since_fields(c, C["card"], ov.get(skey, ""), set_since).pack(anchor="w")
        return rch

    def _ov_range_main(self, body):
        T = self.t
        main_after = lambda: (setattr(self, "_sig", None), setattr(self.overlay, "_drawn", None), self.overlay.draw())
        o, c = card(body, "🪟 " + T("range_main")); o.pack(fill="x", pady=(px(10), 0))
        self.range_chips = self.range_block(c, "range", "since", main_after)
        r = tk.Frame(c, bg=C["card"]); r.pack(anchor="w", pady=(px(10), 0))
        Btn(r, "↺  " + T("ov_reset"), self.reset_session, "ghost", small=True).pack(side="left")
        tk.Label(r, text=T("session_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(480), justify="left").pack(side="left", padx=(px(10), 0))

    def _ov_range_march(self, body):
        T, ov = self.t, self.cfg["overlay"]
        o, c = card(body, "⚔ " + T("range_march")); o.pack(fill="x", pady=(px(10), 0))
        self.range_block(c, "march_range", "march_since", lambda: (self._sig_reset(), self.march.draw(True)), True)

        def all_same():
            ov.pop("march_range", None); ov.pop("march_since", None); save_cfg(self.cfg)
            self._sig_reset(); self.render()
        Btn(c, "⇉ " + T("range_all"), all_same, "ghost", small=True).pack(anchor="w", pady=(px(10), 0))

    def _ov_look_main(self, body):
        before = list(body.winfo_children())
        self._ov_view_extra(body)
        new = [w for w in body.winfo_children() if w not in before]
        for i, w in enumerate(new):
            if i != 1:
                w.destroy()
        self.pos_card(body, "ov")

    def _ov_look_win(self, body, w, akey):
        """Aussehen eines Fensters: Durchsichtigkeit + Position & Groesse."""
        T, ov = self.t, self.cfg["overlay"]
        o, c = card(body, "🎨 " + T("look_title")); o.pack(fill="x", pady=(px(10), 0))
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x")
        tk.Label(r, text="◐ " + T("ov_alpha"), bg=C["card"], fg=C["muted"], font=(FONT, 9), width=16, anchor="w").pack(side="left", padx=(0, px(6)))
        Slider(r, float(ov.get(akey, ov.get("alpha", 0.85))), 0.2, 1.0, lambda v: self.set_alpha_of(akey, v, False),
               lambda v: self.set_alpha_of(akey, v, True), width=260, fmt=lambda v: "%d %%" % round(v * 100)).pack(side="left")
        if w in ("march", "feed", "tm", "gear", "notesw"):
            self.size_rows(c, w)                             # Groesse direkt unter Deckkraft, ueber Position
        if w:
            self.pos_card(body, w)

    def _ov_look_march(self, body):
        self._ov_look_win(body, "march", "alpha_march")

    def _ov_look_feed(self, body):
        self._ov_look_win(body, "feed", "alpha_feed")

    def _ov_look_tm(self, body):
        self._ov_look_win(body, "tm", "alpha_tm")

    def _ov_look_gear(self, body):
        self._ov_look_win(body, "gear", "alpha_gear")

    def _ov_look_notesw(self, body):
        self._ov_look_win(body, "notesw", "alpha_notesw")

    # ---------- v1.8.5: Gear-Overlay + Notizen-Fenster ----------
    def gear_win_sets(self):
        """Welche Charaktere im Gear-Fenster stehen: gewaehlte Gruppe, eigene Auswahl oder automatisch die Gruppe mit dem Main (max. 7)."""
        ov, sd = self.cfg["overlay"], self.sync_data()
        sets = [x for x in sd.get("sets") or [] if isinstance(x, dict)]
        by = {x.get("id"): x for x in sets}
        grps = sd.get("groups") or []
        src, out = ov.get("gear_grp", ""), []
        if src == "_pick":
            out = [by[i] for i in ov.get("gear_win_ids") or [] if i in by]
        elif src:
            g = next((g for g in grps if g.get("id") == src), None)
            out = [by[i] for i in (g or {}).get("members") or [] if i in by]
        if not out:
            main = next((x for x in sets if x.get("main")), None)
            g = next((g for g in grps if main and main.get("id") in (g.get("members") or [])), None)
            out = [by[i] for i in g.get("members") or [] if i in by] if g else ([main] if main else sets[:1])
        return out[:max(1, min(7, int(ov.get("gear_max", 7))))]

    def gear_pick_grp(self, gid):
        self.cfg["overlay"]["gear_grp"] = gid or ""; save_cfg(self.cfg); self.gearwin.draw(True)
        if self.page == "ov":
            self.render()

    def _ov_gear(self, body):
        T, ov, sd = self.t, self.cfg["overlay"], self.sync_data()
        o, c = card(body, "🛡 " + T("gw_title")); o.pack(fill="x", pady=(px(10), 0))
        tk.Label(c, text=T("gw_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(660), justify="left").pack(anchor="w", pady=(0, px(8)))
        vw = tk.BooleanVar(value=self.sw_get("gear"))
        Toggle(c, T("gw_on"), vw, lambda: (self.sw_set("gear", vw.get()), self.render())).pack(anchor="w")
        if not (sd.get("sets") or []):
            tk.Label(c, text=T("gear_none"), bg=C["card"], fg=C["muted"], font=(FONT, 9), wraplength=px(660), justify="left").pack(anchor="w", pady=(px(8), 0))
            return
        cur = ov.get("gear_grp", "")
        r = Flow(c, C["card"], gap=6, vgap=4); r.pack(fill="x", pady=(px(10), 0))
        r.add(tk.Label(r, text=T("gw_src"), bg=C["card"], fg=C["muted"], font=(FONT, 9), width=16, anchor="w"))
        opts = [("", "⭐ " + T("gw_auto"))] + [(g.get("id"), "🧩 " + str(g.get("name") or "Set")) for g in sd.get("groups") or []] + [("_pick", "✋ " + T("gw_pick"))]
        for k, lab in opts:
            r.add(Chip(r, lab, cur == k, lambda k=k: self.gear_pick_grp(k)))
        if cur == "_pick":
            ids = list(ov.get("gear_win_ids") or [])
            r2 = Flow(c, C["card"], gap=6, vgap=4); r2.pack(fill="x", pady=(px(8), 0))
            for st in sd.get("sets") or []:
                sid = st.get("id")

                def tg(sid=sid):
                    l_ = list(self.cfg["overlay"].get("gear_win_ids") or [])
                    l_.remove(sid) if sid in l_ else l_.append(sid)
                    self.cfg["overlay"]["gear_win_ids"] = l_[:7]; save_cfg(self.cfg); self.gearwin.draw(True); self.render()
                r2.add(Chip(r2, ("⭐ " if st.get("main") else "") + str(st.get("name") or "Set"), sid in ids, tg))
        self.chips_row(c, T("gw_max"), "gear_max", [1, 2, 3, 4, 5, 6, 7], str, lambda: self.gearwin.draw(True))
        vb = tk.BooleanVar(value=ov.get("gear_bp", True))
        Toggle(c, T("gw_bp"), vb, lambda: (self.set_opt("gear_bp", vb.get()), self.gearwin.draw(True))).pack(anchor="w", pady=(px(8), 0))
        vc = tk.BooleanVar(value=ov.get("gear_compact", False))
        Toggle(c, T("gw_compact"), vc, lambda: (self.set_opt("gear_compact", vc.get()), self.gearwin.draw(True))).pack(anchor="w", pady=(px(4), 0))
        tk.Label(c, text=T("gw_legend"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(660), justify="left").pack(anchor="w", pady=(px(8), 0))

    def note_show(self, n):
        v = n.get("show")
        if v not in ("off", "ov", "win"):
            v = "ov" if n.get("ov") else "off"
        return v

    def _ov_notesw(self, body):
        T, ov = self.t, self.cfg["overlay"]
        o, c = card(body, "📝 " + T("nw_title")); o.pack(fill="x", pady=(px(10), 0))
        tk.Label(c, text=T("nw_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(660), justify="left").pack(anchor="w", pady=(0, px(8)))
        vw = tk.BooleanVar(value=self.sw_get("notesw"))
        Toggle(c, T("nw_on"), vw, lambda: (self.sw_set("notesw", vw.get()), self.render())).pack(anchor="w")
        self.chips_row(c, T("nw_max"), "notes_max", [3, 5, 8, 12, 20], str, lambda: self.noteswin.draw(True))
        for n in self.notes():
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(6), 0))
            tk.Label(r, text="📝 " + (n.get("title") or "")[:30], bg=C["card"], fg=C["text"], font=(FONT, 9, "bold"), width=24, anchor="w").pack(side="left")
            Seg(r, [("off", T("ns_off")), ("ov", T("ns_ov")), ("win", T("ns_win"))], self.note_show(n),
                lambda v, n=n: self.set_note_show(n, v), small=True).pack(side="left")

    def set_note_show(self, n, v):
        n["show"] = v; n["ov"] = v == "ov"
        save_cfg(self.cfg); self._sig_reset()
        self.apply_windows(); self.noteswin.draw(True)
        try:
            self.overlay._drawn = None; self.overlay.draw()
        except Exception:
            pass

    def _ov_look_pops(self, body):
        self._ov_look_win(body, None, "alpha_toast")
        self.popups_card(body, "look")

    def _ov_pos_pops(self, body):
        self.popups_card(body, "pos")

    def _ov_vals_tm(self, body):
        T = self.t
        o, c = card(body, "📊 " + T("tm_vals")); o.pack(fill="x", pady=(px(10), 0))
        chs = {}

        def tg(k):
            h = list(self.cfg["overlay"].get("tm_hide") or [])
            h.remove(k) if k in h else h.append(k)
            self.cfg["overlay"]["tm_hide"] = h; save_cfg(self.cfg); self.tm_draw_all(True)
            for k2, ch in chs.items():
                ch.set(k2 not in h)
        chs.update(self.chip_blocks(c, [("⏱ " + T("tm_title"), [("tm", "⏱ " + T("edge_tm")), ("gem", "💎 " + T("edge_gem")), ("burn", "🔥 " + T("edge_burn"))])],
                                    lambda k: k not in (self.cfg["overlay"].get("tm_hide") or []), tg))

    def _ov_view_extra(self, body):
        T, ov = self.t, self.cfg["overlay"]
        o, c = card(body, MODE_ICON.get(self.mode(), "⚔") + " " + T("mods_title", m=T("mode_" + self.mode()))); o.pack(fill="x", pady=(px(14), 0))
        tk.Label(c, text=T("mods_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
        mchips, r = {}, Flow(c, C["card"]); r.pack(fill="x")
        vtest = tk.BooleanVar(value=bool(getattr(self, "mod_test", False)))

        def mt(k):
            if vtest.get():                                  # Testmodus: Klick zeigt nur ein Beispiel, aendert nichts
                self.mod_demo(k); return
            off = list(self.cfg["overlay"].get("mod_off") or [])
            off.remove(k) if k in off else off.append(k)
            self.cfg["overlay"]["mod_off"] = off; save_cfg(self.cfg)
            for k2, ch in mchips.items():
                ch.set(k2 not in off)
            self.overlay._drawn = None; self.overlay.draw(); self.ov_blink("ov")
        icons = {"markers": "🎯", "exp": "🪖", "buffs": "⏳", "kbuff": "💚", "hosp": "🏥", "scout": "🔭", "bld": "🏰", "frenzy": "🔥", "pilot": "🎮", "boss": "👹", "notes": "📝", "gear": "🛡"}
        for i, k in enumerate(self.MODS):
            mchips[k] = r.add(Chip(r, icons[k] + " " + T("mod_" + k + "_s"), self.mod_on(k), lambda k=k: mt(k)))
        Toggle(c, "🧪 " + T("mod_test"), vtest, lambda: setattr(self, "mod_test", vtest.get())).pack(anchor="w", pady=(px(8), 0))
        tk.Label(c, text=T("mod_test_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w")
        vcl = tk.BooleanVar(value=ov.get("show_clock", True))
        Toggle(c, T("show_clock"), vcl, lambda: (self.set_opt("show_clock", vcl.get()), setattr(self.overlay, "_drawn", None), self.overlay.draw())).pack(anchor="w", pady=(px(8), 0))
        # Ball-Marker
        tk.Label(c, text="📍 " + T("ov_mk_mode"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(anchor="w", pady=(px(10), px(4)))
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x")
        self.mm_chips = {}
        for mm in ("off", "ball", "all"):
            ch = Chip(r, T("mm_" + mm), ov.get("mk_mode", "ball") == mm, lambda mm=mm: self.set_mk_mode(mm))
            ch.pack(side="left", padx=(0, px(4))); self.mm_chips[mm] = ch
        tk.Label(c, text="🎯 " + T("ov_ball_n"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(anchor="w", pady=(px(6), px(4)))
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x")
        self.balln_chips = {}
        for n in range(1, 6):
            ch = Chip(r, str(n), int(ov.get("ball_n", 3)) == n, lambda n=n: self.set_ball_n(n))
            ch.pack(side="left", padx=(0, px(4))); self.balln_chips[n] = ch
        # --- Aussehen
        o, c = card(body, "🎨 " + T("look_title")); o.pack(fill="x", pady=(px(14), 0))
        g = tk.Frame(c, bg=C["card"]); g.pack(fill="x")
        for i, (key, lab) in enumerate((("icons", "opt_icons"), ("mk_coords", "opt_coords"))):
            v = tk.BooleanVar(value=ov.get(key, True))
            Toggle(g, T(lab), v, lambda key=key, v=v: (self.set_opt(key, v.get()), setattr(self.overlay, "_drawn", None), self.overlay.draw(),
                                                       self.march.draw(True))).grid(row=0, column=i, sticky="w", padx=(0, px(24)))
        redr = lambda: (setattr(self.overlay, "_drawn", None), self.overlay.draw())
        self.slider_row(c, "↕ " + T("opt_spacing"), "spacing", 0, 40, 5, "px", redr)
        self.slider_row(c, "🔠 " + T("ov_size"), "size", 8, 22, 11, "", redr)
        self.slider_row(c, "↔ " + T("ov_width"), "width_add", -60, 200, 0, "px", redr)
        vb = tk.BooleanVar(value=self.cfg["overlay"].get("mode_badge", True))
        Toggle(c, T("mode_badge"), vb, lambda: (self.set_opt("mode_badge", vb.get()), redr())).pack(anchor="w", pady=(px(8), 0))
        tk.Label(c, text="◐ " + T("ov_alpha"), bg=C["card"], fg=C["muted"], font=(FONT, 9, "bold")).pack(anchor="w", pady=(px(12), 0))
        for key, lab in (("alpha", "sw_main"),):
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(2), 0))
            tk.Label(r, text=T(lab), bg=C["card"], fg=C["text"], font=(FONT, 9), width=16, anchor="w").pack(side="left", padx=(0, px(6)))
            cur = float(ov.get(key, ov.get("alpha", 0.85)))
            Slider(r, cur, 0.2, 1.0, lambda v, key=key: self.set_alpha_of(key, v, False),
                   lambda v, key=key: self.set_alpha_of(key, v, True), width=260, fmt=lambda v: "%d %%" % round(v * 100)).pack(side="left")

    def mod_demo(self, k):
        """Testmodus 'Was anzeigen': ein Beispiel fuer dieses Modul kurz im Overlay zeigen."""
        T = self.t
        try:
            icons = {"markers": "🎯", "exp": "🪖", "buffs": "⏳", "kbuff": "💚", "hosp": "🏥", "scout": "🔭", "bld": "🏰", "frenzy": "🔥", "pilot": "🎮", "boss": "👹", "notes": "📝", "gear": "🛡"}
            a = {"icon": icons.get(k, "🧪"), "title": T("mod_" + k + "_s").upper(), "sub": T("demo_s"), "tone": "gold", "until": time.time() + 8}
            if k == "markers":
                a.update(title="MIROX  X 512 · Y 384", sub=T("demo_marker"), tone="bad", xy=(512, 384), blink=True)
            self.overlay.add_alert(a)
            self.flash("🧪 " + T("mod_" + k + "_s"))
        except Exception as e:
            log("mod_demo: %s" % e); self.flash("🧪 " + T("mod_" + k + "_s"))

    def _ov_vals_win(self, body):
        """Werte je Fenster: Haupt-Overlay, Marsch-Leiste, Feed, Timer."""
        T = self.t
        w = getattr(self, "vals_win", "ov")
        r = tk.Frame(body, bg=C["bg"]); r.pack(anchor="w", pady=(px(6), 0))
        tk.Label(r, text=T("vals_for"), bg=C["bg"], fg=C["muted"], font=(FONT, 9)).pack(side="left", padx=(0, px(8)))
        Seg(r, [("ov", T("sw_main")), ("march", T("sw_march")), ("feed", T("sw_feed")), ("tm", T("sw_tm"))], w,
            lambda v: (setattr(self, "vals_win", v), self.render()), small=True).pack(side="left")
        before = list(body.winfo_children())
        if w == "ov":
            self._ov_vals_main(body); keep = [0]
        elif w == "march":
            self._ov_march(body); keep = [1]
        elif w == "feed":
            self._ov_modules(body); keep = [1]
        else:
            o, c = card(body, "📊 " + T("tm_vals")); o.pack(fill="x", pady=(px(14), 0)); keep = [0]
            hide = list(self.cfg["overlay"].get("tm_hide") or [])
            g = tk.Frame(c, bg=C["card"]); g.pack(anchor="w")

            def tg(k):
                h = list(self.cfg["overlay"].get("tm_hide") or [])
                h.remove(k) if k in h else h.append(k)
                self.cfg["overlay"]["tm_hide"] = h; save_cfg(self.cfg); self.tm_draw_all(True); self.ov_blink("tm")
            for i, (k, lab) in enumerate((("tm", "edge_tm"), ("gem", "edge_gem"), ("burn", "edge_burn"))):
                v = tk.BooleanVar(value=k not in hide)
                Toggle(g, T(lab), v, lambda k=k: tg(k)).grid(row=0, column=i, sticky="w", padx=(0, px(24)))
        new = [x for x in body.winfo_children() if x not in before]
        for i, x in enumerate(new):
            if i not in keep:
                x.destroy()

    def _ov_popups(self, body):
        T = self.t
        o, c = card(body, "💬 " + T("pops_master_t")); o.pack(fill="x", pady=(px(10), 0))
        vm = tk.BooleanVar(value=self.sw_get("pop"))
        Toggle(c, T("pops_master"), vm, lambda: self.sw_set("pop", vm.get())).pack(anchor="w")
        tk.Label(c, text=T("pops_master_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w")
        vt = tk.BooleanVar(value=self.cfg["overlay"].get("toast", True))
        Toggle(c, T("mod_toast"), vt, lambda: (self.set_opt("toast", vt.get()), setattr(self, "_sig", None))).pack(anchor="w", pady=(px(8), 0))
        self.popups_card(body)

    def chips_row(self, c, label, key, opts, fmt, after=None, custom=None):
        """Zeile mit Auswahl-Pillen. custom=(einheit, faktor, min, max): eigenes Feld fuer freie Zahl."""
        ov = self.cfg["overlay"]
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(8), 0))
        tk.Label(r, text=label, bg=C["card"], fg=C["muted"], font=(FONT, 9), width=16, anchor="w").pack(side="left", padx=(0, px(6)))
        chs = {}
        vv = tk.StringVar()

        def pick(v, from_entry=False):
            self.cfg["overlay"][key] = v; save_cfg(self.cfg); self._sig = None; self.ov_touch(key)
            for k2, ch in chs.items():
                ch.set(k2 == v)
            if custom and not from_entry:
                vv.set(self._fmt_custom(v, custom))
            if after:
                after()
        fl = Flow(r, C["card"]); fl.pack(side="left", fill="x", expand=True)
        for v in opts:
            ch = fl.add(Chip(fl, fmt(v), ov.get(key) == v, lambda v=v: pick(v))); chs[v] = ch
        if custom:
            unit, fac, lo, hi = custom
            vv.set(self._fmt_custom(ov.get(key, 0), custom))
            cf = tk.Frame(fl, bg=C["card"])
            e = entry(cf, vv, 6, center=True); e.pack(side="left", padx=(px(4), px(4)))
            tk.Label(cf, text=unit, bg=C["card"], fg=C["dim"], font=(FONT, 9)).pack(side="left")
            fl.add(cf, px(4))

            def done(_e=None):
                try:
                    x = float(vv.get().replace(",", "."))
                except ValueError:
                    return
                v = int(round(min(hi, max(lo, x)) * fac))
                pick(v, True)
            e.bind("<Return>", done); e.bind("<FocusOut>", done)
        return r

    def chips_row_cfg(self, c, label, d, key, vals, fmt, dflt, after=None):
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(6), 0))
        tk.Label(r, text=label, bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(side="left", padx=(0, px(6)))
        chips = {}

        def pick(v):
            d[key] = v; save_cfg(self.cfg)
            for k2, ch in chips.items():
                ch.set(k2 == v)
            if after:
                after()
        fl = Flow(r, C["card"]); fl.pack(side="left", fill="x", expand=True)
        for v in vals:
            chips[v] = fl.add(Chip(fl, fmt(v), d.get(key, dflt) == v, lambda v=v: pick(v)))

    def slider_row(self, c, label, key, lo, hi, dflt, unit="px", after=None, live=True):
        """Groessen immer als Schieberegler: ziehen = live, loslassen = speichern."""
        ov = self.cfg["overlay"]
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(8), 0))
        tk.Label(r, text=label, bg=C["card"], fg=C["muted"], font=(FONT, 9), width=16, anchor="w").pack(side="left", padx=(0, px(6)))

        def setv(v, save):
            v = int(round(v))
            if self.cfg["overlay"].get(key) == v and not save:
                return
            self.cfg["overlay"][key] = v; self._sig = None
            if save:
                save_cfg(self.cfg); self.ov_touch(key)
            if after and (live or save):
                after()
        Slider(r, float(ov.get(key, dflt) or dflt), lo, hi, lambda v: setv(v, False), lambda v: setv(v, True), width=260,
               fmt=lambda v: ("%d %s" % (round(v), unit)).strip()).pack(side="left")
        return r

    @staticmethod
    def _fmt_custom(v, custom):
        x = (v or 0) / custom[1]
        return ("%g" % round(x, 2)).replace(".", ",")

    def _ov_mods(self, body):
        self._ov_march(body)
        self._ov_modules(body)

    def _ov_modules(self, body):
        T, ov = self.t, self.cfg["overlay"]
        # --- Module
        o, c = card(body, "📰 " + T("ovt_feed")); o.pack(fill="x", pady=(px(14), 0))
        g = tk.Frame(c, bg=C["card"]); g.pack(fill="x")
        items = (("feed", "mod_feed"), ("feed_pve", "mod_feed_pve"))
        for i, (key, lab) in enumerate(items):
            v = tk.BooleanVar(value=ov.get(key, key in ("feed", "toast", "icons", "mk_coords", "march_icons")))
            if key == "clickthrough":
                cmd = lambda v=v: self.set_clickthrough(v.get())
            elif key in ("feed", "march"):
                cmd = lambda key=key, v=v: self.set_module(key, v.get())
            elif key in ("icons", "mk_coords", "march_icons"):
                cmd = lambda key=key, v=v: (self.set_opt(key, v.get()), setattr(self.overlay, "_drawn", None), self.overlay.draw(), self.march.draw(True))
            else:
                cmd = lambda key=key, v=v: (self.set_opt(key, v.get()), setattr(self, "_sig", None))
            Toggle(g, T(lab), v, cmd).grid(row=i // 2, column=i % 2, sticky="w", padx=(0, px(24)), pady=px(3))
        self.chips_row(c, T("feed_n"), "feed_n", [1, 2, 3, 4, 5, 6, 7], str, lambda: self.feed.draw(True))
        self.chips_row(c, "⏱ " + T("feed_settle"), "feed_settle", [0, 10, 15, 30, 60], lambda v: T("live") if not v else "%d s" % v,
                       lambda: (self._sig_reset(), self.feed.draw(True)), ("s", 1, 0, 600))
        self.chips_row(c, "💤 " + T("feed_age"), "feed_age", [0, 300, 900, 1800, 3600], lambda v: T("off") if not v else "%d min" % (v // 60),
                       lambda: (self._sig_reset(), self.feed.draw(True)), ("min", 60, 0, 600))
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(8), 0))
        vpm = tk.BooleanVar(value=ov.get("feed_per_march", True))
        Toggle(r, T("feed_per_march"), vpm, lambda: (self.set_opt("feed_per_march", vpm.get()), self._sig_reset(), self.feed.draw(True))).pack(anchor="w")
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(8), 0))
        vfm = tk.BooleanVar(value=ov.get("feed_more", True))
        Toggle(r, T("feed_more"), vfm, lambda: (self.set_opt("feed_more", vfm.get()), self._sig_reset(), self.feed.draw(True))).pack(anchor="w")
        c0 = c
        o, c = card(body, "📊 " + T("feed_fields") + " · " + T("pos_feed")); o.pack(fill="x", pady=(px(14), 0))
        ff_chips = {}

        def ff_toggle(v):
            cur_ = list(self.cfg["overlay"].get("feed_fields") or ["trade", "sum_kp", "sum_trade"])
            cur_.remove(v) if v in cur_ else cur_.append(v)
            self.cfg["overlay"]["feed_fields"] = cur_; save_cfg(self.cfg)
            for k2, ch in ff_chips.items():
                ch.set(k2 in cur_)
            self.feed.draw(True)
        ff_chips.update(self.chip_blocks(c, [("⚔ " + T("ff_report"), [(v, T("ff_" + v)) for v in ("trade", "acc")]),
                                             ("Σ " + T("ff_march"), [(v, T("ff_" + v)) for v in ("sum_kp", "sum_trade", "sum_acc")])],
                                        lambda v: v in (self.cfg["overlay"].get("feed_fields") or ["trade", "sum_kp", "sum_trade"]), ff_toggle))
        c = c0
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(8), 0))
        vm = tk.BooleanVar(value=ov.get("feed_merge", False))
        Toggle(r, T("feed_merge"), vm, lambda: (self.set_opt("feed_merge", vm.get()), self._sig_reset(), self.feed.draw(True))).pack(anchor="w")
        # Leistung (gehoert zu „Allgemein“)
        tk.Label(c, text="⚙ " + T("perf_title"), bg=C["card"], fg=C["gold"], font=(FONT, 9, "bold")).pack(anchor="w", pady=(px(14), 0))
        self.chips_row(c, T("calc_every"), "calc_every", [2, 5, 10], lambda v: "%d s" % v, None, ("s", 1, 1, 60))
        tk.Label(c, text="💡 " + T("calc_short"), bg=C["card"], fg=C["text"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(px(4), 0))
        tk.Label(c, text=T("calc_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w", pady=(px(4), 0))
        tk.Label(c, text=T("perf_tips"), bg=C["card"], fg=C["muted"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(px(8), 0))

    def _ov_march(self, body):
        T, ov = self.t, self.cfg["overlay"]
        o, c = card(body, "⚔ " + T("mod_march")); o.pack(fill="x", pady=(px(14), 0))
        g = Flow(c, C["card"], gap=24, vgap=6); g.pack(fill="x", pady=(0, px(8)))
        for k_, d_ in (("march_sort", "kp"), ("trade_kind", "loss"), ("trade_fmt", "pct")):
            ov.setdefault(k_, d_)
        vm_ = tk.BooleanVar(value=ov.get("march", False))
        g.add(Toggle(g, T("march_show"), vm_, lambda: self.set_module("march", vm_.get())))
        vi_ = tk.BooleanVar(value=ov.get("march_icons", True))
        g.add(Toggle(g, T("opt_march_icons"), vi_, lambda: (self.set_opt("march_icons", vi_.get()), self.march.draw(True))))
        vo = tk.BooleanVar(value=ov.get("hero_one", False))
        g.add(Toggle(g, T("hero_one"), vo, lambda: (self.set_opt("hero_one", vo.get()), self.march.draw(True), self.feed.draw(True))))
        tk.Label(c, text=T("slot_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(8)))
        n = int(ov.get("march_n", 4))
        sl = list(ov.get("march_slots") or []) + [None] * 7
        cur = {r["slot"]: r for r in getattr(self, "_marches", [])}
        grid = tk.Frame(c, bg=C["card"]); grid.pack(fill="x")
        for i in range(n):
            slot = n - i
            r = tk.Frame(grid, bg=C["card2"], padx=px(10), pady=px(6)); r.pack(fill="x", pady=px(2))
            tk.Label(r, text=str(slot), bg=C["card2"], fg=C["gold"], font=(FONT, 13, "bold"), width=2).pack(side="left")
            k = tuple(sl[i]) if sl[i] else None
            row = cur.get(slot) or {}
            shown = row.get("k")
            txt = self.pair_name(k) if k else "⚡ %s%s" % (T("march_auto_s"), (" → " + self.pair_name(shown)) if shown else "")
            tk.Label(r, text=txt, bg=C["card2"], fg=C["text"] if k else C["muted"], font=(FONT, 10, "bold" if k else "normal"),
                     anchor="w").pack(side="left", fill="x", expand=True, padx=(px(8), 0))
            if shown:
                tk.Label(r, text="⚔ %s" % fmt_num(row.get("kp", 0), self.cfg["lang"]), bg=C["card2"], fg=C["gold"], font=(FONT, 9, "bold")).pack(side="left", padx=px(8))
            b = Btn(r, T("slot_choose"), lambda: None, "ghost", small=True); b.pack(side="right")
            if shown:
                Btn(r, "🔍", lambda k=shown: self.march_details(k), "ghost", small=True).pack(side="right", padx=(0, px(6)))
            b._cmd = lambda i=i, b=b: self.slot_menu(self.root, i).tk_popup(b.winfo_rootx(), b.winfo_rooty() + b.winfo_height())
            Btn(r, "✕", lambda i=i: self.remove_slot(i), "ghost", small=True).pack(side="right", padx=(0, px(6)))   # Zeile weg, Anzahl −1
            Btn(r, "▼", lambda i=i: self.slot_move(i, 1), "ghost", small=True).pack(side="right", padx=(0, px(4)))
            Btn(r, "▲", lambda i=i: self.slot_move(i, -1), "ghost", small=True).pack(side="right", padx=(0, px(4)))
        rb = tk.Frame(c, bg=C["card"]); rb.pack(fill="x", pady=(px(6), 0))
        Btn(rb, "⚡ " + T("slot_all_auto"), self.slots_auto, "ghost", small=True).pack(side="left")
        Btn(rb, "📌 " + T("slot_fix_now"), self.slots_fix, "ghost", small=True).pack(side="left", padx=(px(6), 0))
        self.chips_row(c, "⚡ " + T("march_sort"), "march_sort", ["kp", "last"], lambda v: T("msort_" + v), lambda: (self._sig_reset(), self.march.draw(True)))
        redraw_all = lambda: (TRADE_FMT.update(v=self.cfg["overlay"].get("trade_fmt", "pct")), self.march.draw(True), self.feed.draw(True))
        if self.mode() in ("fight", "ark"):                   # Trades nur bei PvP / Ark
            self.chips_row(c, "⚖ " + T("trade_kind"), "trade_kind", ["loss", "kp"], lambda v: T("tk_" + v), lambda: (TRADE_FMT.update(kind=self.cfg["overlay"].get("trade_kind", "loss")), self._sig_reset(), redraw_all()))
            self.chips_row(c, "⚖ " + T("trade_fmt"), "trade_fmt", ["pct", "ratio"], lambda v: T("tf_" + v), redraw_all)
        tk.Label(c, text=T("streak_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w", pady=(px(2), 0))
        self.chips_row(c, T("march_kind"), "march_kind", ["auto", "pvp", "pve"], lambda v: T("mk_" + v),
                       lambda: (self._sig_reset(), self.march.draw(True)))
        self.chips_row(c, T("march_n"), "march_n", [1, 2, 3, 4, 5, 6, 7], str, lambda: (self.march.draw(True), self._sig_reset(), self.render()))
        c0 = c
        o, c = card(body, "📊 " + T("march_vals") + " · " + T("pos_march")); o.pack(fill="x", pady=(px(14), 0))
        tk.Label(c, text=T("march_vals_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w")
        chs = {}

        def mv_toggle(v):
            pve_ = v.startswith("pv:")
            key, dflt, allv, mx = ("march_pve_vals", ["lvl", "avg", "today", "waste"], MarchWin.PVE_VALS, 5) if pve_ else \
                                  ("march_vals", ["kp", "trade"], list(MarchWin.VALS), 4)
            v_ = v[3:]
            cur_ = list(self.cfg["overlay"].get(key) or dflt)
            if v_ in cur_ and len(cur_) > 1:
                cur_.remove(v_)
            elif v_ not in cur_ and len(cur_) < mx:
                cur_.append(v_)
            self.cfg["overlay"][key] = [x for x in allv if x in cur_]; save_cfg(self.cfg)
            for k2, ch in chs.items():
                ch.set(is_on(k2))
            self.march.draw(True)

        def is_on(k):
            if k.startswith("pv:"):
                return k[3:] in (self.cfg["overlay"].get("march_pve_vals") or ["lvl", "avg", "today", "waste"])
            return k[3:] in (self.cfg["overlay"].get("march_vals") or ["kp", "trade"])
        blocks = [("⚔ PvP · max 4", [("vp:" + v, MarchWin.VALS[v][0] + " " + T("mv_" + v)) for v in MarchWin.VALS]),
                  ("🪓 PvE · max 5", [("pv:" + v, T("pv_" + v)) for v in MarchWin.PVE_VALS])]
        if self.mode() == "off":
            blocks.reverse()
        chs.update(self.chip_blocks(c, blocks, is_on, mv_toggle))
        c = c0
        self.chips_row(c, "💤 " + T("march_idle"), "march_idle", [0, 300, 600, 900, 1800], lambda v: T("off") if not v else "%d min" % (v // 60),
                       lambda: (self._sig_reset(), self.march.draw(True)), ("min", 60, 0, 240))
        self.chips_row(c, T("march_reset"), "march_reset", ["last", "sum"], lambda v: T("mr_" + v),
                       lambda: (self._sig_reset(), self.march.draw(True)))
        self.slider_row(c, "↕ " + T("march_gap"), "march_gap", 40, 250, 96, "px", lambda: self.march.draw(True))
        tk.Label(c, text=T("last_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w", pady=(px(8), 0))
        tk.Label(c, text=T("march_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w", pady=(px(4), 0))

    def _sig_reset(self):
        self._sig = None
        self.update_modules(getattr(self, "_ids_cur", None), getattr(self, "_since_cur", 0), True)
        self.march.draw(True)

    def remove_slot(self, i):
        """✕ in der Marsch-Liste: diese Zeile weg, die anderen ruecken nach, Anzahl −1."""
        ov = self.cfg["overlay"]
        sl = (list(ov.get("march_slots") or []) + [None] * 7)[:7]
        sl.pop(i); sl.append(None)
        ov["march_slots"] = sl
        ov["march_n"] = max(1, int(ov.get("march_n", 4)) - 1)
        save_cfg(self.cfg); self._sig_reset(); self.render()

    def slot_move(self, i, d):
        """▲▼: Reihenfolge der Marsch-Leiste selbst festlegen. Automatische Plaetze werden dabei auf den gerade gezeigten Marsch fixiert."""
        ov = self.cfg["overlay"]
        n = int(ov.get("march_n", 4))
        j = i + d
        if not (0 <= j < n):
            return
        sl = (list(ov.get("march_slots") or []) + [None] * 7)[:7]
        shown = {n - r["slot"]: r.get("k") for r in getattr(self, "_marches", []) if r.get("k")}
        for x in (i, j):
            if not sl[x] and shown.get(x):
                sl[x] = list(shown[x])
        sl[i], sl[j] = sl[j], sl[i]
        ov["march_slots"] = sl; save_cfg(self.cfg); self._sig_reset(); self.render()

    def slots_auto(self):
        self.cfg["overlay"]["march_slots"] = [None] * 7; save_cfg(self.cfg)
        self._sig_reset(); self.render()

    def slots_fix(self):
        """Die gerade automatisch gezeigten Maersche fest auf ihre Plaetze legen."""
        sl = [None] * 7
        for i, r in enumerate(getattr(self, "_marches", [])[:7]):
            sl[i] = list(r["k"]) if r.get("k") else None
        self.cfg["overlay"]["march_slots"] = sl; save_cfg(self.cfg)
        self._sig_reset(); self.render(); self.flash("📌 " + self.t("slot_fixed"))

    def _ov_vals(self, body):
        self._ov_vals_main(body)
        T, ov = self.t, self.cfg["overlay"]
        redraw = lambda: (setattr(self.overlay, "_drawn", None), self.overlay.draw())
        o, c = card(body, "🏁 " + T("goals_title") + " · " + {"fight": "⚔ PvP", "off": "🪓 PvE", "ark": "🏛 Ark"}.get(self.mode(), "⚔ PvP")); o.pack(fill="x", pady=(px(14), 0))
        tk.Label(c, text=T("goals2_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w")
        self.goals_migrate()
        lang = self.cfg["lang"]
        # Reset-Tag der Woche (gilt fuer alle Wochen-Ziele)
        ov.setdefault("goal_wday", 0)
        self.chips_row(c, "📅 " + T("goal_wday"), "goal_wday", list(range(7)), lambda v: T("wd_%d" % v), redraw, None)
        tk.Label(c, text=T("goal_wday_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
        ov.setdefault("goal_mday", 1)
        mr_ = Flow(c, C["card"], gap=8, vgap=4); mr_.pack(fill="x", pady=(0, px(6)))
        mr_.add(tk.Label(mr_, text="🗓 " + T("goal_mday"), bg=C["card"], fg=C["muted"], font=(FONT, 9, "bold")))
        vmd = tk.StringVar(value=str(ov.get("goal_mday", 1)))
        emd = entry(mr_, vmd, 4, center=True); mr_.add(emd)

        def md_done(_e=None):
            try:
                v_ = min(28, max(1, int(vmd.get().strip().rstrip("."))))
            except ValueError:
                return
            vmd.set(str(v_)); self.set_opt("goal_mday", v_); self._sig_reset(); redraw()
        emd.bind("<Return>", md_done); emd.bind("<FocusOut>", md_done)
        mr_.add(tk.Label(mr_, text=T("goal_mday_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8)))
        keys = []
        for k, ico, _col, opts, cu in self.GOALS2.get(self.mode(), []):
            keys.append(k)
            self.chips_row(c, "%s %s" % (ico, T("gk_" + k)), "g2_" + k, [int(v) for v in opts],
                           lambda v: T("off") if not v else fmt_num(v, lang), redraw, cu)
            pr = Flow(c, C["card"], gap=6, vgap=4); pr.pack(fill="x", pady=(px(2), px(4)))
            pr.add(tk.Label(pr, text="", bg=C["card"], width=16))
            pr.add(Seg(pr, [(p, T("gp_" + p)) for p in self.GOAL_PER], ov.get("g2_%s_p" % k, "d"),
                       lambda v, k=k: (self.set_opt("g2_%s_p" % k, v), redraw()), small=True))
            pr.add(Btn(pr, "↺ " + T("goal_reset"), lambda k=k: self.goal_reset([k]), "ghost", small=True), 10)
            r_ = float(ov.get("g2_%s_r" % k, 0) or 0)
            if r_ > self.goal_start(ov.get("g2_%s_p" % k, "d")):
                pr.add(tk.Label(pr, text=T("goal_since") + " " + time.strftime("%d.%m. %H:%M", time.localtime(r_)), bg=C["card"], fg=C["gold"], font=(FONT, 8, "bold")))
        if keys:
            br = tk.Frame(c, bg=C["card"]); br.pack(anchor="w", pady=(px(6), 0))
            Btn(br, "↺ " + T("goal_reset_all"), lambda keys=tuple(keys): self.goal_reset(keys), "ghost", small=True).pack(side="left")
            tk.Label(br, text=T("goal_reset_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8)).pack(side="left", padx=(px(8), 0))
    def archive_card(self, body):
        T = self.t
        ar = self.cfg.setdefault("archive", {})
        o, c = card(body, "🗄 " + T("arc_title")); o.pack(fill="x", pady=(px(14), 0))
        tk.Label(c, text=T("arc_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
        vo = tk.BooleanVar(value=bool(ar.get("on")))
        Toggle(c, T("arc_on"), vo, lambda: (ar.__setitem__("on", vo.get()), save_cfg(self.cfg), setattr(self.scanner, "_arch_t", 0))).pack(anchor="w")
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(6), 0))
        tk.Label(r, text="📁 " + self.scanner.archive_dir(), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(side="left")

        def pick_dir():
            d = filedialog.askdirectory(title=T("arc_title"))
            if d:
                ar["dir"] = d; save_cfg(self.cfg); self.render()
        Btn(r, T("arc_dir"), pick_dir, "ghost", small=True).pack(side="left", padx=(px(8), 0))
        Btn(r, "📂", lambda: open_path(self.scanner.archive_dir()), "ghost", small=True).pack(side="left", padx=(px(6), 0))
        self.chips_row_cfg(c, "🗑 " + T("arc_keep"), ar, "keep_days", [0, 30, 90, 180, 365], lambda v: T("arc_never") if not v else "%d %s" % (v, T("days_s")), 0)
        try:
            zs = [f for f in os.listdir(self.scanner.archive_dir()) if f.endswith(".zip")]
            mb = sum(os.path.getsize(os.path.join(self.scanner.archive_dir(), f)) for f in zs) / 1048576
            tk.Label(c, text=T("arc_stat", n=len(zs), mb="%.1f" % mb, m=len(self.scanner.arch_done)), bg=C["card"], fg=C["dim"], font=(FONT, 8)).pack(anchor="w", pady=(px(4), 0))
        except OSError:
            pass

    def fort_ctx(self):
        """v1.8.8: Woche/Tag/Monat-Beginn, Forts-Korrektur und Farm-IDs fuer die Werte."""
        try:
            FORT_CTX["wk0"], FORT_CTX["m0"] = self.goal_start("w"), self.goal_start("m")
            FORT_CTX["d0"] = self.goal_start("d")
            FORT_CTX["fix"] = self.cfg.get("fort_fix") or {}
            FORT_CTX["detail"] = bool(self.cfg["overlay"].get("fort_farm_detail"))
            fs = set()
            with self.scanner.lock:
                own = list(self.scanner.owners.items())
            for p, o in own:
                if p and self.is_farm(p):
                    fs.add(int(p)); FORT_CTX["names"][int(p)] = o.get("name") or str(p)
            FORT_CTX["farms"] = fs
        except Exception as e:
            log("fort_ctx: %s" % e)

    def fort_week_app(self, gid):
        """Forts dieser Woche laut Mails (ohne Korrektur)."""
        self.fort_ctx()
        return pve_ap(self.cur_battles(), {int(gid)}, FORT_CTX["wk0"])["forts"]

    def fort_set(self, gid, game_val):
        """Spielwert eintragen -> Differenz zu den Mails zaehlt diese Woche dazu (naechste Woche automatisch weg)."""
        n = self.fort_week_app(gid)
        fx = self.cfg.setdefault("fort_fix", {})
        if game_val is None:
            fx.pop(str(gid), None)
        else:
            fx[str(gid)] = [FORT_CTX["wk0"], int(game_val) - n]
        save_cfg(self.cfg); self.fort_ctx(); self._sig = None
        return n

    def fort_card(self, body):
        T, ov = self.t, self.cfg["overlay"]
        o, c = card(body, "🏯 " + T("ff_title")); o.pack(fill="x", pady=(px(14), 0))
        tk.Label(c, text=T("ff_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
        gid = self.focus_id()
        if not gid:
            tk.Label(c, text=T("ff_noacc"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(anchor="w")
        else:
            n = self.fort_week_app(gid)
            fx = (self.cfg.get("fort_fix") or {}).get(str(gid))
            cur_fix = int(fx[1]) if fx and abs(float(fx[0]) - FORT_CTX["wk0"]) < 3700 else 0
            r = tk.Frame(c, bg=C["card"]); r.pack(anchor="w", fill="x")
            tk.Label(r, text=T("ff_line", n=self.acc_name(gid) or gid, a=n, g=n + cur_fix), bg=C["card"], fg=C["text"], font=(FONT, 10)).pack(side="left")
            r2 = tk.Frame(c, bg=C["card"]); r2.pack(anchor="w", pady=(px(6), 0))
            tk.Label(r2, text=T("ff_game"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(side="left", padx=(0, px(6)))
            vv = tk.StringVar(value=str(n + cur_fix) if cur_fix else "")
            e = entry(r2, vv, 6, center=True); e.pack(side="left")
            def done(_e=None):
                t_ = vv.get().strip()
                if not t_:
                    self.fort_set(gid, None)
                else:
                    try:
                        v = int(float(t_.replace(",", ".")))
                    except ValueError:
                        return
                    if v < 0 or v > 5000:
                        return
                    self.fort_set(gid, v)
                self.flash("🏯 " + T("ff_saved")); self.render()
            e.bind("<Return>", done)
            Btn(r2, T("ff_apply"), done, "gold", small=True).pack(side="left", padx=(px(6), 0))
            Btn(r2, T("ff_clear"), lambda: (vv.set(""), done()), "ghost", small=True).pack(side="left", padx=(px(6), 0))
            if cur_fix:
                tk.Label(c, text=T("ff_phone", d=("+" if cur_fix > 0 else "") + str(cur_fix)), bg=C["card"], fg=C["dim"], font=(FONT, 8)).pack(anchor="w", pady=(px(4), 0))
        vd = tk.BooleanVar(value=ov.get("fort_farm_detail", False))
        Toggle(c, T("ff_detail"), vd, lambda: (self.set_opt("fort_farm_detail", vd.get()), setattr(self, "_sig", None))).pack(anchor="w", pady=(px(8), 0))
        vg = tk.BooleanVar(value=ov.get("fort_goal_farms", False))
        Toggle(c, T("ff_goal"), vg, lambda: (self.set_opt("fort_goal_farms", vg.get()), setattr(self, "_goal_have", {}), setattr(self, "_sig", None))).pack(anchor="w", pady=(px(4), 0))
        # AP je Fort-Level
        tk.Label(c, text=T("ff_lv_title"), bg=C["card"], fg=C["gold"], font=(FONT, 10, "bold")).pack(anchor="w", pady=(px(10), px(2)))
        tk.Label(c, text=T("ff_lv_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(4)))
        apc = self.cfg.setdefault("ap_cost", dict(AP_COST))
        lvt = apc.setdefault("fort_lv", {})
        g = tk.Frame(c, bg=C["card"]); g.pack(anchor="w")
        for i in range(10):
            tk.Label(g, text="Lv %d" % (i + 1), bg=C["card"], fg=C["muted"], font=(FONT, 9)).grid(row=i // 5, column=(i % 5) * 2, sticky="w", padx=(0, px(4)), pady=px(2))
            vv2 = tk.StringVar(value=str(lvt.get(str(i + 1), "") or ""))
            e2 = entry(g, vv2, 5, center=True); e2.grid(row=i // 5, column=(i % 5) * 2 + 1, sticky="w", padx=(0, px(12)))
            def done2(_e=None, k=str(i + 1), vv2=vv2):
                t_ = vv2.get().strip()
                try:
                    if t_:
                        lvt[k] = max(0, int(float(t_.replace(",", "."))))
                    else:
                        lvt.pop(k, None)
                except ValueError:
                    return
                AP_COST["fort_lv"] = dict(lvt); save_cfg(self.cfg); self._sig = None
            e2.bind("<Return>", done2); e2.bind("<FocusOut>", done2)

    def ap_card(self, body):
        T, ov = self.t, self.cfg["overlay"]
        o, c = card(body, "🧪 " + T("ap_title")); o.pack(fill="x", pady=(px(14), 0))
        tk.Label(c, text=T("ap_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
        apc = self.cfg.setdefault("ap_cost", dict(AP_COST))
        g = tk.Frame(c, bg=C["card"]); g.pack(anchor="w")
        for i, (k, lab) in enumerate((("barb", "ap_barb"), ("step", "ap_step"), ("min", "ap_min"), ("kahar", "ap_kahar"), ("fort_gain", "ap_fort_gain"))):
            tk.Label(g, text=T(lab), bg=C["card"], fg=C["muted"], font=(FONT, 9)).grid(row=i // 2, column=(i % 2) * 2, sticky="w", padx=(0, px(6)), pady=px(3))
            vv = tk.StringVar(value=str(apc.get(k, AP_COST.get(k, 0))))
            e = entry(g, vv, 6, center=True); e.grid(row=i // 2, column=(i % 2) * 2 + 1, sticky="w", padx=(0, px(20)))
            def done(_e=None, k=k, vv=vv):
                try:
                    apc[k] = max(0, int(float(vv.get().replace(",", "."))))
                except ValueError:
                    return
                AP_COST.update(apc); save_cfg(self.cfg); self._sig = None
            e.bind("<Return>", done); e.bind("<FocusOut>", done)
        vw = tk.BooleanVar(value=ov.get("show_waste", True))
        Toggle(c, T("show_waste"), vw, lambda: (self.set_opt("show_waste", vw.get()), self.march.draw(True))).pack(anchor="w", pady=(px(8), 0))
        tk.Label(c, text=T("ap_fort_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w", pady=(px(6), 0))


    def _ov_vals_main(self, body):
        T, ov = self.t, self.cfg["overlay"]
        o, c = card(body, T("card_values")); o.pack(fill="both", expand=True, pady=(14, 0))
        tk.Label(c, text=T("vals_explain"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(4)))
        self.metric_chips = {}
        cur = self.mode()
        for mo in ((cur,) if cur == "ark" else (cur, "off" if cur == "fight" else "fight")):        # aktueller Modus zuerst
            tk.Label(c, text=MODE_ICON.get(mo, "⚔") + " " + T("mode_" + mo), bg=C["card"], fg=C["gold"] if mo == cur else C["muted"],
                     font=(FONT, 11, "bold")).pack(anchor="w", pady=(px(8), px(2)))
            blocks = [(T(gk), [(k, "%s  %s" % (ICONS.get(k, ""), T(k))) for k in keys]) for gm, gk, keys in M_GROUPS if gm == ("fight" if mo == "ark" else mo)]
            self.metric_chips.update(self.chip_blocks(c, blocks, lambda k: k in self.cfg["overlay"]["metrics"], self.toggle_metric))
        tk.Label(c, text=T("ov_hint"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=600, justify="left").pack(anchor="w", pady=(10, 0))
        # Reihenfolge
        o, c = card(body, "↕ " + T("order_title")); o.pack(fill="x", pady=(14, 0))
        tk.Label(c, text=T("order_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
        ms = list(ov["metrics"])
        for i, k in enumerate(ms):
            r = tk.Frame(c, bg=C["card2"], padx=px(10), pady=px(4)); r.pack(fill="x", pady=px(2))
            tk.Label(r, text="%d" % (i + 1), bg=C["card2"], fg=C["gold"], font=(FONT, 11, "bold"), width=2).pack(side="left")
            tk.Label(r, text="%s  %s" % (ICONS.get(k, ""), T(k)), bg=C["card2"], fg=C["text"], font=(FONT, 10), anchor="w").pack(side="left", fill="x", expand=True)
            Btn(r, "✕", lambda k=k: self.toggle_metric(k), "ghost", small=True).pack(side="right")
            DropDown(r, "%s %d" % (T("pos_s"), i + 1), [(j, "%s %d" % (T("pos_s"), j + 1)) for j in range(len(ms))], i,
                     lambda j, i=i: self.move_metric_to(i, j)).pack(side="right", padx=(0, px(6)))
            Btn(r, "▼", lambda i=i: self.move_metric(i, 1), "ghost", small=True).pack(side="right", padx=(0, px(4)))
            Btn(r, "▲", lambda i=i: self.move_metric(i, -1), "ghost", small=True).pack(side="right", padx=(0, px(4)))
            ColorDots(r, mcol(self.cfg, k, ""), lambda col, k=k: self.set_metric_col(k, col)).pack(side="right", padx=(0, px(10)))
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(8), 0))
        vl = tk.BooleanVar(value=ov.get("metric_lab_col", False))
        Toggle(r, T("metric_lab_col"), vl, lambda: (self.set_opt("metric_lab_col", vl.get()), setattr(self.overlay, "_drawn", None), self.overlay.draw())).pack(anchor="w")
        tk.Label(c, text=T("metric_col_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w", pady=(px(4), 0))

    def move_metric_to(self, i, j):
        ms = list(self.cfg["overlay"]["metrics"])
        if 0 <= i < len(ms) and 0 <= j < len(ms) and i != j:
            ms.insert(j, ms.pop(i))
            self.cfg["overlay"]["metrics"] = ms; save_cfg(self.cfg)
            self.overlay._drawn = None; self.overlay.draw(); self.render()

    def set_metric_col(self, k, col):
        ov = self.cfg["overlay"]
        mc = ov.get("metric_cols")
        if mc is None:
            mc = dict(MCOL_DEFAULT)
        mc[k] = col or ""
        ov["metric_cols"] = mc
        save_cfg(self.cfg); self.overlay._drawn = None; self.overlay.draw()
        self.feed.draw(True); self.march.draw(True)

    def move_metric(self, i, d):
        ms = self.cfg["overlay"]["metrics"]
        j = i + d
        if 0 <= j < len(ms):
            ms[i], ms[j] = ms[j], ms[i]
            save_cfg(self.cfg); self.overlay._drawn = None; self.overlay.draw(); self.render()

    def page_set(self, body):
        T = self.t
        o, c = card(body, T("card_folders")); o.pack(fill="x")
        for g in self.cfg["game_folders"]:
            r = tk.Frame(c, bg=C["card2"]); r.pack(fill="x", pady=2)
            ok = os.path.isdir(os.path.join(g, "save", "mailcache"))
            tk.Label(r, text=("✔ " if ok else "✖ ") + g, bg=C["card2"], fg=C["text"] if ok else C["bad"], font=(FONT, 9), anchor="w", padx=10, pady=6).pack(side="left", fill="x", expand=True)
            x = tk.Label(r, text="✕", bg=C["card2"], fg=C["dim"], font=(FONT, 10, "bold"), padx=10, cursor="hand2"); x.pack(side="right")
            x.bind("<Button-1>", lambda e, g=g: self.remove_folder(g))
        r = tk.Frame(c, bg=C["card"]); r.pack(anchor="w", pady=(8, 0))
        Btn(r, "+ " + T("add"), self.add_folder, "ghost", small=True).pack(side="left")
        Btn(r, "🔍 " + T("detect"), self.detect, "ghost", small=True).pack(side="left", padx=6)

        self.ap_card(body)
        self.fort_card(body)
        self.backup_card(body)
        self.archive_card(body)
        self.discord_card(body)
        # --- MuMu-Farmen (Android-Emulator) per ADB
        o, c = card(body, "📱 " + T("mumu_title")); o.pack(fill="x", pady=(px(14), 0))
        tk.Label(c, text=T("mumu_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
        mm = self.cfg.setdefault("mumu", {})
        vm = tk.BooleanVar(value=bool(mm.get("on")))
        Toggle(c, T("mumu_on"), vm, lambda: (mm.__setitem__("on", vm.get()), save_cfg(self.cfg), self.mumu_st.__setitem__("now", True), self.render())).pack(anchor="w")
        self.chips_row_cfg(c, "⏱ " + T("mumu_every"), mm, "every", [2, 5, 10, 30], lambda v: "%d min" % v, 5)
        st = self.mumu_st
        if st.get("busy"):
            txt, col = T("mumu_busy"), C["gold"]
        elif st.get("msg") == "ok":
            txt = T("mumu_ok", n=len(st.get("ports") or {}), m=sum(a for a, _b in (st.get("ports") or {}).values()), t=time.strftime("%H:%M", time.localtime(st["t"])))
            col = C["good"]
        else:
            txt, col = T("mumu_" + (st.get("msg") or "idle")) if st.get("msg") else T("mumu_idle"), C["muted"]
        tk.Label(c, text=txt, bg=C["card"], fg=col, font=(FONT, 9, "bold"), wraplength=px(640), justify="left").pack(anchor="w", pady=(px(6), 0))
        r = tk.Frame(c, bg=C["card"]); r.pack(anchor="w", pady=(px(6), 0))
        Btn(r, "⟳ " + T("mumu_now"), lambda: (mm.__setitem__("on", True), save_cfg(self.cfg), self.mumu_st.__setitem__("now", True), self.flash(T("mumu_busy"))), "ghost", small=True).pack(side="left")
        if st.get("adb"):
            tk.Label(c, text="adb: " + st["adb"], bg=C["card"], fg=C["dim"], font=(FONT, 8)).pack(anchor="w", pady=(px(4), 0))

        # --- Cache (App-Speicher) – Groesse, Sammel-Mails zusammenfassen, leeren
        # --- Heatmap-Punkte (fest auf der Website) + Archiv-Ordner
        o, c = card(body, "🗺 " + T("heat_title")); o.pack(fill="x", pady=(px(14), 0))
        tk.Label(c, text=T("heat_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w")
        hl = getattr(self.scanner, "heat_left", None)
        tk.Label(c, text=T("heat_stat", n=getattr(self, "heat_sent", 0), m=len(self.scanner.heat_done)) + ("  ·  " + T("h_heat", n=hl) if hl else ""),
                 bg=C["card"], fg=C["text"], font=(FONT, 9, "bold")).pack(anchor="w", pady=(px(4), px(4)))
        for p in list(self.cfg.get("heat_archives") or []):
            r = tk.Frame(c, bg=C["card"]); r.pack(anchor="w", fill="x")
            tk.Label(r, text="📁 " + p, bg=C["card"], fg=C["text"], font=(FONT, 9)).pack(side="left")
            Btn(r, "✕", lambda p=p: (self.cfg["heat_archives"].remove(p), save_cfg(self.cfg), self.render()), "ghost", small=True).pack(side="left", padx=(px(6), 0))

        def add_arch():
            from tkinter import filedialog
            d = filedialog.askdirectory(title=T("heat_add"))
            if d:
                d = os.path.normpath(d)
                lst = self.cfg.setdefault("heat_archives", [])
                if d not in lst:
                    lst.append(d); save_cfg(self.cfg)
                self.render()

        def resend():
            if messagebox.askyesno("Wiz fan Club", T("heat_resend_q")):
                with self.scanner.lock:
                    self.scanner.heat_done.clear()
                    self.scanner.loot_done.clear()                 # Beute auch neu (Barbaren-Tage werden nicht doppelt gezaehlt)
                self.cfg["heat_arch_done"] = {}; self.cfg["heat_arch_pos"] = {}; save_cfg(self.cfg); self.scanner.dirty = True; self.render()
        r = tk.Frame(c, bg=C["card"]); r.pack(anchor="w", pady=(px(8), 0))
        Btn(r, "📁 " + T("heat_add"), add_arch, small=True).pack(side="left")
        # Beute hochladen (rok_loot + Barbaren-Tagessummen)
        ls = self.scanner.loot_stat
        vl = tk.BooleanVar(value=self.cfg.get("loot_up", True))
        Toggle(c, T("loot_on"), vl, lambda: (self.cfg.__setitem__("loot_up", vl.get()), save_cfg(self.cfg))).pack(anchor="w", pady=(px(10), 0))
        tk.Label(c, text=T("h_loot", r=ls.get("rows", 0), d=ls.get("days", 0), t=self.ago(ls["last"]) if ls.get("last") else "–"),
                 bg=C["card"], fg=C["text"], font=(FONT, 9, "bold")).pack(anchor="w", pady=(px(2), 0))
        tk.Label(c, text=T("loot_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w")
        Btn(r, "↻ " + T("heat_resend"), resend, "ghost", small=True).pack(side="left", padx=(px(6), 0))

        o, c = card(body, "🧹 " + T("cache_title")); o.pack(fill="x", pady=(px(14), 0))
        try:
            mb = os.path.getsize(CACHE_FILE) / 1e6
        except OSError:
            mb = 0
        with self.scanner.lock:
            ng, nd = len(self.scanner.gather), len(self.scanner.gather_days)
        tk.Label(c, text=T("cache_size", mb="%.1f" % mb, g=ng, d=nd), bg=C["card"], fg=C["text"], font=(FONT, 9, "bold")).pack(anchor="w")
        tk.Label(c, text=T("cache_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w", pady=(px(2), px(4)))
        self.chips_row_cfg(c, "🗂 " + T("cache_keep"), self.cfg, "gather_keep", [7, 14, 30], lambda v: "%d %s" % (v, T("days_s")), 14)

        def clr():
            if messagebox.askyesno("Wiz fan Club", T("cache_clear_q")):
                self.scanner.clear_gather(); self._sig = None; self.render()
        r = tk.Frame(c, bg=C["card"]); r.pack(anchor="w", pady=(px(8), 0))
        Btn(r, "🧹 " + T("cache_clear"), clr, "ghost", small=True).pack(side="left")
        Btn(r, "🗜 " + T("cache_compact"), lambda: (self.scanner.compact_gather(), self.scanner.save(force=True), self.render()), "ghost", small=True).pack(side="left", padx=(px(6), 0))

        def reread():
            if messagebox.askyesno("Wiz fan Club", T("reread_q")):
                with self.scanner.lock:
                    self.scanner.seen.clear()                  # jede Mail wird neu ausgewertet (Kaempfe ueberschreiben sich per ID, nichts doppelt)
                    self.scanner.ll_done.clear()
                    self.scanner.dirty = True
                self._sig = None; self.flash("↻ " + T("reread_busy")); self.render()
        Btn(r, "↻ " + T("reread"), reread, "ghost", small=True).pack(side="left", padx=(px(6), 0))
        tk.Label(c, text=T("reread_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(640), justify="left").pack(anchor="w", pady=(px(4), 0))

        row = tk.Frame(body, bg=C["bg"]); row.pack(fill="x", pady=14)
        o, c = card(row, T("card_upload")); set_cards = [o]
        v = tk.BooleanVar(value=self.cfg.get("upload", False))
        tg = Toggle(c, T("upload"), v, lambda: self.set_cfg("upload", v.get())); tg.pack(anchor="w")
        if UP is None:
            tg.lb.configure(fg=C["dim"]); tg.unbind("<Button-1>"); tg.cv.unbind("<Button-1>"); tg.lb.unbind("<Button-1>")
            tk.Label(c, text=T("upload_off"), bg=C["card"], fg=C["bad"], font=(FONT, 8), wraplength=300, justify="left").pack(anchor="w", pady=(6, 0))
        else:
            tk.Label(c, text=T("upload_hint"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=300, justify="left").pack(anchor="w", pady=(6, 0))
        r = tk.Frame(c, bg=C["card"]); r.pack(anchor="w", pady=(8, 0))
        tk.Label(r, text=T("upload_days"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(side="left")
        dl = tk.Label(r, text=str(self.cfg.get("upload_days", 14)), bg=C["card"], fg=C["text"], font=(FONT, 10, "bold"), width=4)
        def dstep(d):
            n = max(1, min(365, int(self.cfg.get("upload_days", 14)) + d)); dl.configure(text=str(n)); self.set_cfg("upload_days", n)
        Btn(r, "−", lambda: dstep(-7), "ghost", small=True).pack(side="left", padx=(6, 0)); dl.pack(side="left"); Btn(r, "+", lambda: dstep(7), "ghost", small=True).pack(side="left")


        o, c = card(row, T("card_start")); set_cards.append(o); responsive(row, set_cards, 2, 720)
        Btn(c, "🪟  " + T("autostart"), self.autostart, "ghost", small=True).pack(anchor="w")
        v2 = tk.BooleanVar(value=self.cfg.get("start_min", False))
        Toggle(c, T("start_min"), v2, lambda: self.set_cfg("start_min", v2.get())).pack(anchor="w", pady=8)
        v3 = tk.BooleanVar(value=self.cfg.get("rok_only", False))
        Toggle(c, T("rok_only"), v3, lambda: (self.set_cfg("rok_only", v3.get()), self.check_rok(), self.render())).pack(anchor="w", pady=(0, 4))
        tk.Label(c, text=T("rok_only_info") + "  " + (T("rok_now_on") if rok_running(self.cfg.get("game_folders", [])) else T("rok_now_off")),
                 bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(300), justify="left").pack(anchor="w", pady=(0, 8))
        r = tk.Frame(c, bg=C["card"]); r.pack(anchor="w")
        for code, lab in (("de", "Deutsch"), ("en", "English")):
            Chip(r, lab, self.cfg.get("lang", "de") == code, lambda code=code: self.set_lang(code)).pack(side="left", padx=(0, 6))

    def capture_key(self, ev, vv, act, slot=0):
        """Ins Feld klicken und die gewuenschte Kombination druecken (z. B. Strg+Umschalt+F2). F1–F12 und Ziffernblock gehen auch allein."""
        k = ev.keysym
        if k in ("Control_L", "Control_R", "Alt_L", "Alt_R", "Shift_L", "Shift_R", "Super_L", "Super_R", "Meta_L", "Meta_R"):
            return "break"
        if k in ("BackSpace", "Escape", "Delete"):
            vv.set(""); self.set_hotkey(act, slot, ""); return "break"
        parts = []
        if ev.state & 0x4:
            parts.append("Strg")
        if (ev.state & 0x20000) if IS_WIN else (ev.state & 0x8):     # Windows: 0x8 = NumLock, nicht Alt
            parts.append("Alt")
        if ev.state & 0x1:
            parts.append("Shift")
        key = k.upper() if len(k) == 1 else {"space": "SPACE", "Prior": "PAGEUP", "Next": "PAGEDOWN"}.get(k, k.upper())
        if key.startswith("KP_") and key[3:].isdigit():
            key = "NUM" + key[3:]
        vk = getattr(ev, "keycode", 0) if IS_WIN else 0
        if 0x60 <= vk <= 0x69:                               # Windows: Ziffernblock liefert sonst die normale Zahl
            key = "NUM%d" % (vk - 0x60)
        elif vk in _VK_NUMOP:
            key = _VK_NUMOP[vk]
        elif key in ("KP_ADD", "KP_SUBTRACT", "KP_MULTIPLY", "KP_DIVIDE", "KP_DECIMAL"):
            key = {"KP_ADD": "NUMPLUS", "KP_SUBTRACT": "NUMMINUS", "KP_MULTIPLY": "NUMMUL", "KP_DIVIDE": "NUMDIV", "KP_DECIMAL": "NUMDEC"}[key]
        combo = "+".join(parts + [key])
        alone_ok = key in _VK                                # F-Tasten / Ziffernblock / Pos1 … auch ohne Strg/Alt/Shift
        if (not parts and not alone_ok) or not parse_hotkey(combo):
            self.flash("⌨ " + self.t("hk_need_mod")); return "break"
        vv.set(combo)
        self.set_hotkey(act, slot, combo)
        return "break"

    def set_hotkey(self, act, slot, combo):
        hk = self.cfg.setdefault("hotkeys", {})
        cur = hotkey_combos(self, act) + ["", "", ""]
        cur = cur[:3]
        cur[slot] = combo
        hk[act] = [c for c in cur if c] or [""]
        save_cfg(self.cfg); restart_hotkeys(self)
        self.root.after(400, self.render)

    def reset_hotkeys(self):
        self.cfg["hotkeys"] = {}; save_cfg(self.cfg); restart_hotkeys(self); self.root.after(400, self.render)

    # ---------- Aktionen ----------
    def pair(self):
        code = self.v_code.get().strip().upper().replace(" ", "")
        self.cfg["api_base"] = self.v_site.get().strip().rstrip("/") or DEFAULT_CFG["api_base"]
        if len(code) != 6:
            messagebox.showwarning("Wiz fan Club", self.t("code") + ": 6"); return
        self.btn_pair.enable(False)

        def done(d, err):
            if err:
                self.btn_pair.enable(True); messagebox.showerror(self.t("err"), str(err)); return
            self.cfg["token"] = d["token"]; self.cfg["user_name"] = (d.get("user") or {}).get("name", "")
            save_cfg(self.cfg); self.page = "acc"
            self.run_bg(self.refresh_me)
        dev = (self.v_dev.get().strip() or "PC")[:40]           # selbst gewaehlter Name – nie der Windows-Computername
        self.cfg["device_name"] = dev; save_cfg(self.cfg)
        self.run_bg(lambda: self.api("pair", {"code": code, "device_name": dev}, auth=False), done)

    def default_dev_name(self):
        """Vorschlag: In-Game-Name des zuletzt aktiven Accounts, sonst „PC“."""
        try:
            with self.scanner.lock:
                o = max(self.scanner.owners.values(), key=lambda x: x.get("last", 0), default=None)
            return ("%s PC" % o["name"])[:40] if o and o.get("name") else "PC"
        except Exception:
            return "PC"

    def disconnect(self):
        if messagebox.askyesno("Wiz fan Club", self.t("disconnect") + "?"):
            self.cfg["token"] = ""; self.cfg["user_name"] = ""; self.cfg["links"] = []; self.cfg["profile_gov"] = ""
            save_cfg(self.cfg); self.render()

    def open_page(self):
        import webbrowser
        self.cfg["api_base"] = self.v_site.get().strip().rstrip("/") or DEFAULT_CFG["api_base"]
        save_cfg(self.cfg)
        webbrowser.open(self.cfg["api_base"] + "/uploader.html")

    def since_menu(self, pid, w):
        """Ab wann zaehlen die Stats dieses Accounts? (z. B. Beginn des Pilotierens)"""
        T = self.t
        m = tk.Menu(self.root, tearoff=0, bg=C["card"], fg=C["text"], activebackground=C["gold_dim"], activeforeground=C["gold"])
        m.add_command(label="⏱ " + T("since_now"), command=lambda: self.set_since_acc(pid, time.time()))
        m.add_command(label="✎ " + T("since_enter"), command=lambda: self.ask_since(pid))
        m.add_command(label="✕ " + T("since_none"), command=lambda: self.set_since_acc(pid, None))
        m.tk_popup(w.winfo_rootx(), w.winfo_rooty() + w.winfo_height())

    def ask_since(self, pid):
        from tkinter import simpledialog
        v = simpledialog.askstring("Wiz fan Club", self.t("since_ask"), parent=self.root,
                                   initialvalue=datetime.now().strftime("%d.%m.%Y %H:%M"))
        if not v:
            return
        for fmt in ("%d.%m.%Y %H:%M", "%d.%m.%Y", "%d.%m. %H:%M", "%Y-%m-%d %H:%M", "%Y-%m-%d"):
            try:
                d = datetime.strptime(v.strip(), fmt)
                if d.year == 1900:
                    d = d.replace(year=datetime.now().year)
                self.set_since_acc(pid, d.timestamp()); return
            except ValueError:
                pass
        messagebox.showwarning("Wiz fan Club", self.t("since_ask"))

    def set_since_acc(self, pid, ts):
        d = self.cfg.setdefault("acc_since", {})
        if ts:
            d[str(pid)] = int(ts)
        else:
            d.pop(str(pid), None)
        save_cfg(self.cfg); self._sig = None; self._web_due = 0; self.overlay._drawn = None
        self.render()

    def add_id(self, kind):
        gid = "".join(ch for ch in self.v_addid.get() if ch.isdigit())
        if not (5 <= len(gid) <= 12):
            messagebox.showwarning("Wiz fan Club", self.t("c_id") + "?"); return
        self.bind_acc(int(gid), True, kind)

    def bind_acc(self, pid, on, kind="alt"):
        if not self.cfg.get("token"):
            messagebox.showinfo("Wiz fan Club", self.t("need_conn")); self.go("conn"); return
        name = (self.scanner.owners.get(int(pid)) or {}).get("name", "")

        def done(d, err):
            if err:
                messagebox.showerror(self.t("err"), str(err)); return
            self.cfg["links"] = d.get("links", []); save_cfg(self.cfg); self.render()
        self.run_bg(lambda: self.api("link" if on else "unlink", {"governor_id": str(pid), "gov_name": name, "kind": kind}), done)

    def fold_head(self, c, key, title, bg, small=False):
        """Aufklappbare Gruppe: Kopfzeile ▾/▸ – Klick klappt zu/auf (wird gemerkt). True = offen."""
        folds = self.cfg.setdefault("folds", {})
        opened = not folds.get(key, False)
        h = tk.Label(c, text=("▾ " if opened else "▸ ") + title, bg=bg, fg=C["dim"] if small else C["gold"],
                     font=(FONT, 9 if small else 10, "bold"), cursor="hand2")
        h.pack(anchor="w", pady=(px(4) if small else px(10), px(2)))

        def tog(_e=None):
            folds[key] = opened; save_cfg(self.cfg); self.render()
        h.bind("<Button-1>", tog)
        return opened

    def chip_blocks(self, parent, blocks, is_on, toggle, bg=None):
        """Werte-Auswahl einheitlich: kleine Bloecke (Titel + gleich breite Pillen untereinander), bricht bei schmalem Fenster um."""
        bg = bg or C["card"]
        cf = fnt(FONT, 9, "bold")
        allk = [(k, lab) for _t, items in blocks for k, lab in items]
        cw = max([measure(cf, lab) for _k, lab in allk] + [px(120)]) + px(30)
        fl = Flow(parent, bg, gap=8, vgap=8); fl.pack(fill="x", pady=(px(4), 0))
        chips = {}
        for title, items in blocks:
            bx = tk.Frame(fl, bg=C["card2"], padx=px(10), pady=px(8))
            tk.Label(bx, text=title, bg=C["card2"], fg=C["gold"], font=(FONT, 9, "bold"), anchor="w").pack(anchor="w", pady=(0, px(4)))
            for k, lab in items:
                ch = Chip(bx, lab, is_on(k), lambda k=k: toggle(k))
                ch.configure(width=cw); ch.pack(anchor="w", pady=px(2)); chips[k] = ch
            fl.add(bx)
        return chips

    def popups_card(self, body, part="gen"):
        """Pop-ups: gen = was erscheint + Anzeigedauer je Art · look = Farben · pos = eigene Position je Art."""
        T = self.t
        al = self.cfg["alerts"]
        pc = self.cfg.get("popups_col") or {}
        title = {"gen": "pp_title", "look": "pp_look", "pos": "pp_pos"}[part]
        o, c = card(body, "💬 " + T(title)); o.pack(fill="x", pady=(px(12), 0))
        tk.Label(c, text=T({"gen": "pp_info", "look": "pp_look_info", "pos": "pp_pos_info"}[part]), bg=C["card"], fg=C["dim"], font=(FONT, 9),
                 wraplength=px(640), justify="left").pack(anchor="w", pady=(0, px(6)))
        g = tk.Frame(c, bg=C["card"]); g.pack(fill="x")
        durs = al.setdefault("pop_durs", {})
        for i, (k, icon, _d) in enumerate(self.POPUPS):
            if part == "gen":
                v = tk.BooleanVar(value=self.popup_on(k))
                Toggle(g, "%s  %s" % (icon, T("pp_" + k)), v, lambda k=k, v=v: self.set_popup(k, v.get())).grid(row=i, column=0, sticky="w", padx=(0, px(18)), pady=px(2))
                cur = durs.get(k) or int(al.get("pop_dur", 5) or 5)
                DropDown(g, "⏱ %d s" % cur, [(n, "%d s" % n) for n in (2, 3, 5, 8, 12, 20, 30)], cur,
                         lambda n, k=k: (durs.__setitem__(k, n), save_cfg(self.cfg), self.render())).grid(row=i, column=1, sticky="w")
            elif part == "look":
                tk.Label(g, text="%s  %s" % (icon, T("pp_" + k)), bg=C["card"], fg=C["text"], font=(FONT, 9), anchor="w", width=24).grid(row=i, column=0, sticky="w", pady=px(2))
                ColorDots(g, pc.get(k, ""), lambda col, k=k: self.set_popup_col(k, col)).grid(row=i, column=1, sticky="w")
            else:
                tk.Label(g, text="%s  %s" % (icon, T("pp_" + k)), bg=C["card"], fg=C["text"], font=(FONT, 9), anchor="w", width=24).grid(row=i, column=0, sticky="w", pady=px(2))
                own = bool((self.cfg["overlay"].get("pos_toasts") or {}).get(k))
                Btn(g, "✥ " + T("pp_place"), lambda k=k: self.toast.place_mode(k), "gold" if own else "ghost", small=True).grid(row=i, column=1, sticky="w", padx=(0, px(6)))
                if own:
                    Btn(g, "↺", lambda k=k: ((self.cfg["overlay"].get("pos_toasts") or {}).pop(k, None), save_cfg(self.cfg), self.render()),
                        "ghost", small=True).grid(row=i, column=2, sticky="w")
            Btn(g, "▶", lambda k=k: self.test_popups(only=k), "ghost", small=True).grid(row=i, column=3, sticky="w", padx=(px(8), 0))
        r = tk.Frame(c, bg=C["card"]); r.pack(fill="x", pady=(px(8), 0))
        if part == "pos":
            Btn(r, "✥ " + T("pp_place_all"), self.toast.place_mode, "ghost", small=True).pack(side="left")
        Btn(r, "▶ " + T("pp_test"), self.test_popups, "ghost", small=True).pack(side="left", padx=(px(8), 0))

    POPUPS = [("battle", "⚔", True), ("ball", "🎯", False), ("marker", "📍", False), ("mention", "📣", True), ("army", "🪖", False),
              ("buff", "⏳", False), ("exp", "🪖", False), ("scout", "🔭", False), ("hosp", "🏥", False), ("rank", "🏆", True), ("bld", "🏰", False), ("kbuff", "💚", False), ("timer", "⏱", True),
              ("burn", "🔥", True), ("frenzy", "🔥", True), ("boss", "👹", True), ("karuak", "🗿", True), ("lead", "📢", True)]

    def popup_on(self, kind):
        if not self.cfg.get("popups_master", True):          # alle Pop-ups aus
            return False
        p = self.cfg.get("popups") or {}
        if kind == "battle":
            return self.cfg["overlay"].get("toast", True)
        if kind == "army" and "army" not in p and self.cfg["alerts"].get("buff_popup"):
            return True
        return p.get(kind, dict((k, d) for k, _i, d in self.POPUPS).get(kind, False))

    def popup_col(self, kind, dflt=None):
        return (self.cfg.get("popups_col") or {}).get(kind) or dflt

    def popup(self, kind, icon, title, sub, col=None):
        if self.popup_on(kind):
            self.toast.show_msg(icon, title, sub, self.popup_col(kind, col or C["bad"]), kind)

    MODS = ["markers", "exp", "buffs", "kbuff", "hosp", "scout", "bld", "frenzy", "pilot", "boss", "notes", "gear"]      # je Modus (PvP / PvE) ein-/ausschaltbar

    def mod_on(self, k):
        return k not in (self.cfg["overlay"].get("mod_off") or [])

    # ---------- Ziele (Tag / Woche / 30 Tage) + Zusatz-Zeilen im Overlay ----------
    GOAL_KEYS = [("kp", "🏁", "#e8c15a"), ("acc", "★", "#c084fc"), ("barb", "🪓", "#7dd3fc"), ("gems", "💎", "#f0abfc")]

    # Ziele je Modus: PvP = KP + Acclaim, PvE = Barbaren + Forts (+ Edelsteine); jedes Ziel mit eigenem Zeitraum
    GOALS2 = {"fight": [("kp", "🏁", "#e8c15a", [0, 100e6, 250e6, 500e6], ("Mio.", 1000000, 0, 100000)),
                        ("acc", "★", "#c084fc", [0, 500e3, 1e6, 2e6], ("Tsd.", 1000, 0, 1000000))],
              "off": [("barb", "🪓", "#7dd3fc", [0, 50, 100, 200], ("", 1, 0, 100000)),
                      ("fort", "👹", "#fb923c", [0, 50, 75, 100], ("", 1, 0, 100000)),
                      ("gems", "💎", "#f0abfc", [0, 1000, 2000, 5000], ("", 1, 0, 10000000))]}
    GOAL_PER = ["d", "w", "m", "y"]

    def goals_migrate(self):
        """Alte Ziele (goal_kp, goal_kp_w …) einmalig ins neue Format (je Ziel Wert + Zeitraum)."""
        ov = self.cfg["overlay"]
        for k_ in [k_ for k_ in ov if k_.startswith("g2_") and k_.endswith("_p") and ov[k_] == "3d"]:
            ov[k_] = "w"                                         # "3 Tage" gibt es nicht mehr
        if ov.get("g2_done"):
            return
        for k in ("kp", "acc", "barb", "gems"):
            for suf, per in (("", "d"), ("_w", "w"), ("_m", "m")):
                v = int(ov.get("goal_" + k + suf, 0) or 0)
                if v and not ov.get("g2_" + k):
                    ov["g2_" + k], ov["g2_%s_p" % k] = v, per
        ov["g2_done"] = 1

    def goal_start(self, per):
        """Beginn des laufenden Ziel-Zeitraums. Woche: ab dem gewaehlten Reset-Tag 0:00 (z. B. Montag bis naechsten Montag)."""
        day = datetime.combine(date.today(), datetime.min.time()).timestamp()
        if per in ("w", "_w"):
            wd = int(self.cfg["overlay"].get("goal_wday", 0) or 0) % 7
            back = (date.today().weekday() - wd) % 7
            return datetime.combine(date.today() - timedelta(days=back), datetime.min.time()).timestamp()
        if per in ("m", "_m"):                               # Monat ab dem gewaehlten Tag (z. B. 1. oder 10.)
            md = min(28, max(1, int(self.cfg["overlay"].get("goal_mday", 1) or 1)))
            td = date.today()
            st = td.replace(day=md) if td.day >= md else (td.replace(day=1) - timedelta(days=1)).replace(day=md)
            return datetime.combine(st, datetime.min.time()).timestamp()
        if per == "y":                                       # Jahr ab 1. Januar
            return datetime.combine(date.today().replace(month=1, day=1), datetime.min.time()).timestamp()
        if per == "3d":
            return day - 2 * 86400
        return day

    def goal_since(self, per, k=None):
        """Zeitraum-Beginn; wurde das Ziel per ↺ zurueckgesetzt, zaehlt es ab dann (bis der naechste Zeitraum beginnt)."""
        st = self.goal_start(per)
        if k:
            st = max(st, float(self.cfg["overlay"].get("g2_%s_r" % k, 0) or 0))
        return st

    def goal_reset(self, keys):
        ov, now = self.cfg["overlay"], time.time()
        for k in keys:
            ov["g2_%s_r" % k] = now
        save_cfg(self.cfg)
        self._goal_have = {k: v for k, v in getattr(self, "_goal_have", {}).items() if k not in keys}
        self._sig_reset()
        try:
            setattr(self.overlay, "_drawn", None); self.overlay.draw()
        except Exception:
            pass
        self.flash("↺ " + self.t("goal_reset_done"))
        self.render()

    def goal_per_txt(self, k):
        ov, T = self.cfg["overlay"], self.t
        per = ov.get("g2_%s_p" % k, "d")
        txt = T("gp_" + per)                                   # v1.8.5 kurz: „Week/Mon“, „Month/10.“, „ab 18:30“
        if per == "w":
            txt += "/" + T("wd_%d" % (int(ov.get("goal_wday", 0) or 0) % 7))
        elif per == "m":
            txt += "/%d." % min(28, max(1, int(ov.get("goal_mday", 1) or 1)))
        r = float(ov.get("g2_%s_r" % k, 0) or 0)
        if r > self.goal_start(per):
            txt += " · " + T("goal_from") + " " + time.strftime("%H:%M" if time.time() - r < 86400 else "%d.%m.", time.localtime(r))
        return txt

    def ov_goals(self):
        """[(Ziel, erreicht, Text, Farbe)] – nur die Ziele des aktuellen Modus (PvP: KP, Acclaim · PvE: Barbaren, Forts, Edelsteine)."""
        self.goals_migrate()
        ov, T, out = self.cfg["overlay"], self.t, []
        gh = getattr(self, "_goal_have", {})
        for k, ico, col, _o, _c in self.GOALS2.get(self.mode(), []):
            g = int(ov.get("g2_" + k, 0) or 0)
            if g:
                out.append((g, gh.get(k, 0), "%s %s · %s" % (ico, T("gks_" + k), self.goal_per_txt(k)), col))
        return out

    # =================== v1.8.4: Notizen, Erinnerungen, Kalender, Gear (von der Website) ===================
    def notes(self):
        n = self.cfg.get("notes")
        if not isinstance(n, list):
            n = self.cfg["notes"] = []
        return n

    def page_notes(self, body):
        T = self.t
        top = Flow(body, C["bg"], gap=8); top.pack(fill="x", pady=(0, px(8)))

        def add_note():
            self.notes().append({"id": "n%d" % int(time.time() * 1000), "title": T("note_new"), "items": [], "ov": False, "open": True})
            save_cfg(self.cfg); self.render()
        top.add(Btn(top, "＋ " + T("note_add"), add_note, small=True))
        top.add(tk.Label(top, text=T("note_info"), bg=C["bg"], fg=C["dim"], font=(FONT, 8)))
        if not self.notes():
            tk.Label(body, text=T("note_none"), bg=C["bg"], fg=C["muted"], font=(FONT, 10)).pack(anchor="w", pady=px(10))
        for n in self.notes():
            self.note_card(body, n)

    def note_card(self, body, n):
        T = self.t
        o = tk.Frame(body, bg=C["card"], highlightthickness=1, highlightbackground=C["line"], padx=px(14), pady=px(10))
        o.pack(fill="x", pady=(0, px(10)))
        hd = Flow(o, C["card"], gap=8, vgap=4); hd.pack(fill="x")
        op = n.get("open", True)
        hd.add(Btn(hd, "▾" if op else "▸", lambda: (n.__setitem__("open", not op), save_cfg(self.cfg), self.render()), "ghost", small=True))
        vt = tk.StringVar(value=n.get("title", ""))
        et = entry(hd, vt, 24); hd.add(et)

        def st(_e=None):
            n["title"] = vt.get().strip()[:40] or T("note_new"); save_cfg(self.cfg); self._sig_reset()
        et.bind("<Return>", st); et.bind("<FocusOut>", st)
        done_n = sum(1 for i in n.get("items", []) if i.get("done"))
        hd.add(tk.Label(hd, text="%d/%d" % (done_n, len(n.get("items", []))), bg=C["card"], fg=C["dim"], font=(FONT, 9, "bold")))
        hd.add(tk.Label(hd, text=T("ns_lbl"), bg=C["card"], fg=C["muted"], font=(FONT, 9)), px(10))
        hd.add(Seg(hd, [("off", T("ns_off")), ("ov", T("ns_ov")), ("win", T("ns_win"))], self.note_show(n),
                   lambda v, n=n: (self.set_note_show(n, v), self.render()), small=True))

        def delete():
            if messagebox.askyesno("Wiz fan Club", T("note_del_q", n=n.get("title", ""))):
                self.notes().remove(n); save_cfg(self.cfg); self._sig_reset(); self.render()
        hd.add(Btn(hd, "🗑", delete, "ghost", small=True))
        if not op:
            return
        items = n.setdefault("items", [])
        for i, it in enumerate(items):
            r = tk.Frame(o, bg=C["card"]); r.pack(fill="x", pady=px(1))
            vd = tk.BooleanVar(value=bool(it.get("done")))
            tk.Checkbutton(r, variable=vd, bg=C["card"], activebackground=C["card"], selectcolor=C["card2"], fg=C["text"],
                           command=lambda it=it, vd=vd: (it.__setitem__("done", vd.get()), save_cfg(self.cfg), self._sig_reset(), self.render())).pack(side="left")
            tk.Label(r, text="%d." % (i + 1), bg=C["card"], fg=C["dim"], font=(FONT, 9, "bold"), width=3).pack(side="left")
            vi = tk.StringVar(value=it.get("t", ""))
            ei = entry(r, vi, 40); ei.pack(side="left", fill="x", expand=True)

            def si(_e=None, it=it, vi=vi):
                it["t"] = vi.get().strip()[:80]; save_cfg(self.cfg); self._sig_reset()
            ei.bind("<Return>", si); ei.bind("<FocusOut>", si)

            def mv(d, i=i):
                j = i + d
                if 0 <= j < len(items):
                    items[i], items[j] = items[j], items[i]; save_cfg(self.cfg); self._sig_reset(); self.render()
            Btn(r, "🗑", lambda it=it: (items.remove(it), save_cfg(self.cfg), self._sig_reset(), self.render()), "ghost", small=True).pack(side="right")
            Btn(r, "▼", lambda: mv(1), "ghost", small=True).pack(side="right")
            Btn(r, "▲", lambda: mv(-1), "ghost", small=True).pack(side="right", padx=(px(6), 0))
        ar = tk.Frame(o, bg=C["card"]); ar.pack(fill="x", pady=(px(6), 0))
        vn = tk.StringVar()
        en = entry(ar, vn, 40); en.pack(side="left", fill="x", expand=True)
        en.auto = False

        def add_item(_e=None):
            t = vn.get().strip()
            if t:
                items.append({"t": t[:80], "done": False}); save_cfg(self.cfg); self._sig_reset(); self.render()
        en.bind("<Return>", add_item)
        Btn(ar, "＋ " + T("note_item_add"), add_item, small=True).pack(side="left", padx=(px(6), 0))

    # ---------- Erinnerungen (Wochentag + Uhrzeit, Vorwarnung) ----------
    def reminders(self):
        r = self.cfg.get("reminders")
        if not isinstance(r, list):
            r = self.cfg["reminders"] = [{"id": "r_sunday", "n": "Sonntag Reset" if self.cfg.get("lang") == "de" else "Sunday reset",
                                          "wd": [6], "time": "23:59", "pre": 60, "on": False, "ov": True}]
        return r

    @staticmethod
    def rem_next(r, now=None):
        """Naechster Termin einer Erinnerung (Unix-Zeit) oder None."""
        now = now or time.time()
        try:
            hh, mm = [int(x) for x in str(r.get("time") or "00:00").split(":")[:2]]
        except ValueError:
            return None
        wds = r.get("wd") or list(range(7))
        if r.get("date"):                                   # einmalig an einem Datum
            try:
                d = datetime.strptime(r["date"], "%Y-%m-%d").replace(hour=hh, minute=mm)
                return d.timestamp() if d.timestamp() > now - 60 else None
            except ValueError:
                return None
        base = datetime.fromtimestamp(now).replace(hour=hh, minute=mm, second=0, microsecond=0)
        for i in range(8):
            d = base + timedelta(days=i)
            if d.weekday() in wds and d.timestamp() > now - 60:
                return d.timestamp()
        return None

    def rem_check(self):
        """Alle 20 s: Vorwarnung und Termin von Erinnerungen -> Timer (Countdown im Timer-Fenster), Ton, Pop-up."""
        try:
            now, T = time.time(), self.t
            fired = self.__dict__.setdefault("_rem_fired", set())
            changed = False
            for r in self.reminders():
                if not r.get("on", True):
                    continue
                nx = self.rem_next(r, now)
                if not nx:
                    continue
                pre = int(r.get("pre", 0) or 0) * 60
                key = "%s_%d" % (r["id"], int(nx))
                if pre and nx - pre <= now < nx and key + "_pre" not in fired:
                    fired.add(key + "_pre")
                    run = self.timers_run()
                    if r.get("ov", True) and not any(x.get("p") == "rem_" + key for x in run):
                        run.append({"p": "rem_" + key, "n": r.get("n", ""), "i": "⏰", "end": nx, "len": max(1, nx - now), "done": 0, "rem": 1})
                        self.cfg["timers_run"] = run; changed = True
                    self.alert_sound("timer")
                    self.popup("timer", "⏰", r.get("n", ""), T("rem_in", t=fmt_dur(nx - now)), "#38bdf8")
                if nx <= now < nx + 60 and key + "_at" not in fired:
                    fired.add(key + "_at")
                    if not pre:
                        self.alert_sound("timer")
                        self.popup("timer", "⏰", r.get("n", ""), T("rem_now"), "#38bdf8")
            if changed:
                save_cfg(self.cfg)
                try:
                    self.apply_windows(); self.tm_draw_all(True)
                except Exception:
                    pass
        except Exception as e:
            log("reminders: %s" % e)
        self.root.after(20000, self.rem_check)

    def rem_card(self, body):
        T = self.t
        o, c = card(body, "⏰ " + T("rem_title")); o.pack(fill="x", pady=(px(14), 0))
        tk.Label(c, text=T("rem_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(660), justify="left").pack(anchor="w", pady=(0, px(6)))
        for r in self.reminders():
            row = tk.Frame(c, bg=C["card2"], padx=px(10), pady=px(6)); row.pack(fill="x", pady=px(3))
            f1 = Flow(row, C["card2"], gap=8, vgap=4); f1.pack(fill="x")
            von = tk.BooleanVar(value=r.get("on", True))
            f1.add(Toggle(f1, "", von, lambda r=r, von=von: (r.__setitem__("on", von.get()), save_cfg(self.cfg))))
            vn = tk.StringVar(value=r.get("n", ""))
            en = entry(f1, vn, 18); f1.add(en)
            vt = tk.StringVar(value=r.get("time", "00:00"))
            et = entry(f1, vt, 6, center=True); f1.add(et)

            def sv(_e=None, r=r, vn=vn, vt=vt):
                r["n"] = vn.get().strip()[:40] or "⏰"
                t_ = vt.get().strip().replace(".", ":")
                if re.match(r"^\d{1,2}:\d{2}$", t_):
                    r["time"] = "%02d:%s" % (int(t_.split(":")[0]) % 24, t_.split(":")[1])
                save_cfg(self.cfg)
            en.bind("<Return>", sv); en.bind("<FocusOut>", sv); et.bind("<Return>", sv); et.bind("<FocusOut>", sv)
            f1.add(tk.Label(f1, text=T("rem_pre"), bg=C["card2"], fg=C["muted"], font=(FONT, 9)), px(6))
            vp = tk.StringVar(value=str(r.get("pre", 0)))
            ep = entry(f1, vp, 4, center=True); f1.add(ep)

            def sp(_e=None, r=r, vp=vp):
                try:
                    r["pre"] = max(0, min(1440, int(vp.get()))); save_cfg(self.cfg)
                except ValueError:
                    pass
            ep.bind("<Return>", sp); ep.bind("<FocusOut>", sp)
            f1.add(tk.Label(f1, text=T("rem_min"), bg=C["card2"], fg=C["dim"], font=(FONT, 8)))
            nx = self.rem_next(r)
            f1.add(tk.Label(f1, text=("→ " + datetime.fromtimestamp(nx).strftime("%a %d.%m. %H:%M")) if nx else "–", bg=C["card2"], fg=C["gold"], font=(FONT, 8, "bold")), px(6))
            f1.add(Btn(f1, "🗑", lambda r=r: (self.reminders().remove(r), save_cfg(self.cfg), self.render()), "ghost", small=True))
            f2 = Flow(row, C["card2"], gap=4, vgap=4); f2.pack(fill="x", pady=(px(4), 0))
            wds = r.setdefault("wd", [])
            for d in range(7):
                f2.add(Chip(f2, T("wd_%d" % d), d in wds, lambda d=d, r=r: (r["wd"].remove(d) if d in r["wd"] else r["wd"].append(d), save_cfg(self.cfg), self.render())))
            f2.add(tk.Label(f2, text=T("rem_wd_info"), bg=C["card2"], fg=C["dim"], font=(FONT, 8)), px(6))
            vo = tk.BooleanVar(value=r.get("ov", True))
            f2.add(Toggle(f2, T("rem_ov"), vo, lambda r=r, vo=vo: (r.__setitem__("ov", vo.get()), save_cfg(self.cfg))), px(10))

        def add():
            self.reminders().append({"id": "r%d" % int(time.time() * 1000), "n": T("rem_new"), "wd": [], "time": "20:00", "pre": 10, "on": True, "ov": True})
            save_cfg(self.cfg); self.render()
        Btn(c, "＋ " + T("rem_add"), add, small=True).pack(anchor="w", pady=(px(8), 0))

    # ---------- Website-Sync: Gear, Blaupausen, Kalender ----------
    def sync_fetch(self, force=False):
        if not self.cfg.get("token"):
            return
        if not force and time.time() - getattr(self, "_sync_at", 0) < 540:
            return
        self._sync_at = time.time()

        def done(d, e):
            if d and d.get("ok"):
                self._sync = d.get("sync") or {}
                self.cfg["sync_cache"] = self._sync
                self.gear_apply_pending()                     # v1.8.8: offene App-Aenderungen behalten
                save_cfg(self.cfg)
                self._sig_reset()
                if self.page in ("gear", "cal"):
                    self.render()
            elif e:
                self._sync_err = str(e)
        self.run_bg(lambda: self.api("appsync"), done)

    def sync_loop(self):
        self.sync_fetch()
        self.root.after(60000, self.sync_loop)

    def sync_data(self):
        s = getattr(self, "_sync", None)
        if s is None:
            s = self._sync = self.cfg.get("sync_cache") or {}
        return s or {}

    ROMAN = {0: "–", 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V"}
    SLOT_DE = {"helm": "Helm", "chest": "Brust", "weapon": "Waffe", "gloves": "Hand", "legs": "Hose", "acc1": "Acc 1", "acc2": "Acc 2", "boots": "Schuhe"}
    SLOT_EN = {"helm": "Helm", "chest": "Chest", "weapon": "Weapon", "gloves": "Gloves", "legs": "Legs", "acc1": "Acc 1", "acc2": "Acc 2", "boots": "Boots"}

    def gear_line(self, s):
        """(Kopf, Zusammenfassung, Teile-Zeile) eines Gear-Sets."""
        T = self.t
        sl = self.SLOT_DE if self.cfg.get("lang") == "de" else self.SLOT_EN
        parts = []
        for x in s.get("slots") or []:
            if not x.get("n"):
                continue
            r_ = int(x.get("r") or 0)
            parts.append("%s %s%s" % (sl.get(x.get("s"), x.get("s")), self.ROMAN.get(int(x.get("t") or 0), x.get("t")),
                                      "🔴" if r_ >= 100 else (" %d %%" % r_ if r_ > 0 else "")))
        n_items = len([x for x in s.get("slots") or [] if x.get("n")])
        pct = s.get("pct")
        summ = "🔴 %d/%d · %s · 📜 %s/%s" % (s.get("crit", 0), n_items, ("%d %%" % round(pct)) if pct is not None else "? %",
                                            fmt_dec(s.get("bp_have", 0), self.cfg["lang"]).rstrip("0").rstrip(",.") or "0",
                                            fmt_dec(s.get("bp_need", 0), self.cfg["lang"]).rstrip("0").rstrip(",.") or "0")
        head = "🛡 %s%s" % (s.get("name", "Set"), (" · " + s["char"]) if s.get("char") else "")
        return head, summ, " · ".join(parts)

    def page_gear(self, body):
        T = self.t
        sd = self.sync_data()
        top = Flow(body, C["bg"], gap=8); top.pack(fill="x", pady=(0, px(8)))
        top.add(Btn(top, "↻ " + T("sync_now"), lambda: (self.sync_fetch(True), self.flash("↻ " + T("sync_busy"))), small=True))
        tt = sd.get("t")
        top.add(tk.Label(top, text=(T("sync_at", t=datetime.fromtimestamp(tt / 1000).strftime("%d.%m. %H:%M")) if tt else T("sync_never")),
                         bg=C["bg"], fg=C["dim"], font=(FONT, 8)))
        sets = sd.get("sets") or []
        if self.cfg.get("token"):
            self.gear_scan_card(body, sets)
        if not sets:
            tk.Label(body, text=T("gear_none"), bg=C["bg"], fg=C["muted"], font=(FONT, 10), wraplength=px(660), justify="left").pack(anchor="w", pady=px(10))
            return
        shown = set(self.cfg.get("gear_ov") or [])
        ed = self.__dict__.setdefault("_gear_open", set())
        for s in sets:
            head, summ, parts = self.gear_line(s)
            o, c = card(body, head); o.pack(fill="x", pady=(0, px(10)))
            r = Flow(c, C["card"], gap=10, vgap=4); r.pack(fill="x")
            pct = s.get("pct")
            bar = tk.Canvas(r, width=px(160), height=px(10), bg=C["card"], highlightthickness=0)
            rrect(bar, 0, 0, px(160), px(10), px(5), fill=C["card2"], outline="")
            if pct:
                rrect(bar, 0, 0, max(px(10), px(160) * min(1, pct / 100)), px(10), px(5), fill=C["good"] if pct >= 99.9 else C["gold"], outline="")
            r.add(bar)
            r.add(tk.Label(r, text=summ, bg=C["card"], fg=C["text"], font=(FONT, 10, "bold")))
            vo = tk.BooleanVar(value=s.get("id") in shown)

            def tg(sid=s.get("id"), vo=vo):
                g = set(self.cfg.get("gear_ov") or [])
                g.add(sid) if vo.get() else g.discard(sid)
                self.cfg["gear_ov"] = list(g); save_cfg(self.cfg); self._sig_reset()
            r.add(Toggle(r, T("gear_ov"), vo, tg), px(10))
            sid = s.get("id")
            pn = self.gear_pending().get(sid)
            r.add(Btn(r, ("▾ " if sid in ed else "✏ ") + T("ge_edit") + (" •" if pn and not pn.get("sent") else ""),
                      lambda sid=sid: ((ed.discard if sid in ed else ed.add)(sid), self.render()), "gold" if sid in ed else "ghost", small=True), px(10))
            if sid in ed:
                self.gear_editor(c, s)
            else:
                tk.Label(c, text=parts or "–", bg=C["card"], fg=C["muted"], font=(FONT, 9), wraplength=px(680), justify="left").pack(anchor="w", pady=(px(6), 0))
        tk.Label(body, text=T("gear_info"), bg=C["bg"], fg=C["dim"], font=(FONT, 8), wraplength=px(680), justify="left").pack(anchor="w", pady=(px(4), 0))

    def page_cal(self, body):
        T = self.t
        sd = self.sync_data()
        top = Flow(body, C["bg"], gap=8); top.pack(fill="x", pady=(0, px(8)))
        top.add(Btn(top, "↻ " + T("sync_now"), lambda: (self.sync_fetch(True), self.flash("↻ " + T("sync_busy"))), small=True))
        tt = sd.get("t")
        top.add(tk.Label(top, text=(T("sync_at", t=datetime.fromtimestamp(tt / 1000).strftime("%d.%m. %H:%M")) if tt else T("sync_never")),
                         bg=C["bg"], fg=C["dim"], font=(FONT, 8)))
        o, c = card(body, "📅 " + T("cal_title")); o.pack(fill="x")
        evs = sd.get("cal") or []
        bpev = {(e.get("type"), e.get("date")): e for e in sd.get("bpev") or []}
        if not evs:
            tk.Label(c, text=T("cal_none"), bg=C["card"], fg=C["muted"], font=(FONT, 9), wraplength=px(660), justify="left").pack(anchor="w")
        icons = {"egg": "🥚", "hammer": "🔨", "mtg": "💎"}
        today = date.today()
        for e in evs[:40]:
            try:
                d = datetime.strptime(e.get("date", ""), "%Y-%m-%d").date()
            except ValueError:
                continue
            off = (d - today).days
            row = tk.Frame(c, bg=C["card2"] if off <= 7 else C["card"], padx=px(10), pady=px(4)); row.pack(fill="x", pady=px(1))
            tk.Label(row, text=d.strftime("%a %d.%m."), bg=row["bg"], fg=C["gold"] if off <= 2 else C["text"], font=(FONT, 9, "bold"), width=11, anchor="w").pack(side="left")
            tk.Label(row, text="%s %s" % (icons.get(e.get("k"), "🎪"), e.get("name", e.get("k", ""))), bg=row["bg"], fg=C["text"], font=(FONT, 10, "bold")).pack(side="left")
            info = []
            if e.get("rot"):
                info.append(e["rot"])
            if e.get("planned"):
                info.append(T("cal_planned", n=e["planned"]))
            be = bpev.get((e.get("k"), e.get("date")))
            if be and be.get("frag"):
                info.append("📜 ≈ %d %s%s" % (be["frag"], T("cal_frag"), (" · " + be["item"]) if be.get("item") else ""))
            tk.Label(row, text="  " + "  ·  ".join(info), bg=row["bg"], fg=C["muted"], font=(FONT, 9)).pack(side="left")
            tk.Label(row, text=T("cal_today") if off == 0 else T("cal_in", n=off), bg=row["bg"], fg=C["dim"], font=(FONT, 8)).pack(side="right")

            pk = "cal_%s_%s" % (e.get("k"), d.isoformat())
            on_ = any(x.get("p") == pk for x in self.timers_run())

            def to_cd(e=e, d=d, pk=pk, on_=on_):
                """v1.8.5: sofort Countdown bis zum Event-Start im Timer-Overlay (nochmal klicken = weg); kurz vorher Ton + Pop-up."""
                run = self.timers_run()
                if on_:
                    run = [x for x in run if x.get("p") != pk]
                    self.flash("⏰ " + T("cal_cd_off"))
                else:
                    end = datetime.combine(d, datetime.min.time()).timestamp()
                    if end <= time.time():
                        end = time.time() + 60
                    run.append({"p": pk, "n": e.get("name", ""), "i": icons.get(e.get("k"), "🎪"), "end": end, "len": max(1, end - time.time()), "done": 0, "cal": 1})
                    self.reminders().append({"id": "rc_" + pk, "n": e.get("name", ""), "wd": [], "date": d.isoformat(), "time": "00:00", "pre": 60, "on": True, "ov": False})
                    self.flash("⏰ " + T("cal_cd_on"))
                if on_:
                    self.cfg["reminders"] = [x for x in self.reminders() if x.get("id") != "rc_" + pk]
                self.cfg["timers_run"] = run; save_cfg(self.cfg)
                try:
                    self.apply_windows(); self.tm_draw_all(True)
                except Exception:
                    pass
                self.render()
            Btn(row, "⏰ " + (T("cal_cd_stop") if on_ else T("cal_cd")), to_cd, "gold" if on_ else "ghost", small=True).pack(side="right", padx=(0, px(6)))
        self.rem_card(body)

    # ---------- v1.8.8: Overlay kurz ausblenden (bei jedem Scan / Ausschnitt) ----------
    def ov_hide(self):
        hid = []
        try:
            for w in self.root.winfo_children():
                if isinstance(w, tk.Toplevel) and w.winfo_ismapped() and w.overrideredirect():
                    try:
                        w.withdraw(); hid.append(w)
                    except tk.TclError:
                        pass
            self.root.update_idletasks()
        except tk.TclError:
            pass
        return hid

    def ov_show(self, hid):
        for w in hid or []:
            try:
                w.deiconify()
                w.attributes("-topmost", True)
            except tk.TclError:
                pass

    def capture_hidden(self, cb):
        """Overlays weg -> 0,15 s warten -> RoK-Fenster aufnehmen (im Hintergrund) -> nach ~0,25 s Overlays wieder da -> cb(im, title)."""
        hid = self.ov_hide()

        def grab():
            res = (None, "scan_fail")
            try:
                SCAN_EXTRA_TITLE["t"] = self.cfg.get("scan_title") or ""
                res = scan_capture()
            except Exception as ex:
                log("capture: %s" % ex)
            self.root.after(0, lambda: (self.root.after(250, lambda: self.ov_show(hid)), cb(*res)))
        self.root.after(150, lambda: threading.Thread(target=grab, daemon=True).start())

    # ---------- v1.8.8: Ausschnitt waehlen (wie das Snipping-Tool) ----------
    def snip(self, im, view, cb):
        """Bild des RoK-Fensters zeigen, Rechteck ziehen. cb(rel_box) oder cb(None) bei Abbruch. Wird je Ansicht gemerkt."""
        T = self.t
        from PIL import ImageTk
        top = tk.Toplevel(self.root); top.configure(bg=C["bg"]); top.title("✂ " + T("ai_snip_title"))
        top.attributes("-topmost", True)
        sw, sh = self.root.winfo_screenwidth(), self.root.winfo_screenheight()
        sc = min((sw * 0.86) / im.width, (sh * 0.78) / im.height, 1.0)
        dw, dh = max(1, int(im.width * sc)), max(1, int(im.height * sc))
        ph = ImageTk.PhotoImage(im.resize((dw, dh)))
        tk.Label(top, text=T("ai_snip_info"), bg=C["bg"], fg=C["text"], font=(FONT, 10, "bold")).pack(anchor="w", padx=px(12), pady=(px(10), px(4)))
        cv = tk.Canvas(top, width=dw, height=dh, bg="black", highlightthickness=0, cursor="crosshair"); cv.pack(padx=px(12))
        cv.create_image(0, 0, image=ph, anchor="nw"); cv._ph = ph
        old = (self.cfg.get("scan_snip") or {}).get(view)
        st = {"box": [old[0] * dw, old[1] * dh, old[2] * dw, old[3] * dh] if old else None, "a": None}
        rid = cv.create_rectangle(0, 0, 0, 0, outline=C["gold"], width=3)
        shade = [cv.create_rectangle(0, 0, 0, 0, fill="black", stipple="gray50", outline="") for _ in range(4)]

        def draw():
            b = st["box"]
            if not b:
                cv.coords(rid, 0, 0, 0, 0)
                for s_ in shade:
                    cv.coords(s_, 0, 0, 0, 0)
                return
            x0, y0, x1, y1 = min(b[0], b[2]), min(b[1], b[3]), max(b[0], b[2]), max(b[1], b[3])
            cv.coords(rid, x0, y0, x1, y1)
            for s_, c_ in zip(shade, ((0, 0, dw, y0), (0, y1, dw, dh), (0, y0, x0, y1), (x1, y0, dw, y1))):
                cv.coords(s_, *c_)
            cv.tag_raise(rid)

        def down(e):
            st["a"] = (e.x, e.y); st["box"] = [e.x, e.y, e.x, e.y]; draw()

        def move(e):
            if st["a"]:
                st["box"] = [st["a"][0], st["a"][1], max(0, min(dw, e.x)), max(0, min(dh, e.y))]; draw()
        cv.bind("<ButtonPress-1>", down); cv.bind("<B1-Motion>", move); cv.bind("<ButtonRelease-1>", lambda e=None: (move(e), st.__setitem__("a", None)))
        draw()
        vr = tk.BooleanVar(value=True)
        br = tk.Frame(top, bg=C["bg"]); br.pack(fill="x", padx=px(12), pady=px(10))

        def ok(full=False):
            b = st["box"]
            if full or not b or abs(b[2] - b[0]) < 12 or abs(b[3] - b[1]) < 12:
                rel = None if not full else [0.0, 0.0, 1.0, 1.0]
                if rel is None:
                    self.flash("✂ " + T("ai_snip_need")); return
            else:
                rel = [min(b[0], b[2]) / dw, min(b[1], b[3]) / dh, max(b[0], b[2]) / dw, max(b[1], b[3]) / dh]
            if vr.get():
                self.cfg.setdefault("scan_snip", {})[view] = [round(x, 4) for x in rel]; save_cfg(self.cfg)
            top.destroy(); cb(rel)
        Btn(br, "✔ " + T("ai_snip_ok"), ok, "gold", small=True).pack(side="left")
        Btn(br, "⬜ " + T("ai_snip_full"), lambda: ok(True), "ghost", small=True).pack(side="left", padx=px(6))
        Btn(br, "✕ " + T("sc_close"), lambda: (top.destroy(), cb(None)), "ghost", small=True).pack(side="left", padx=px(6))
        Toggle(br, T("ai_snip_keep"), vr, lambda: None).pack(side="left", padx=px(14))
        top.bind("<Return>", lambda e=None: ok()); top.bind("<Escape>", lambda e=None: (top.destroy(), cb(None)))
        top.update_idletasks()
        top.geometry("+%d+%d" % (max(0, (sw - top.winfo_width()) // 2), max(0, (sh - top.winfo_height()) // 3)))
        top.focus_force()

    # ---------- v1.8.8: Scannen mit KI (Bild -> Website -> Claude, Bild wird nicht gespeichert) ----------
    AI_VIEWS = [("items", "🎒", "ai_v_items"), ("speedups", "⏩", "ai_v_speedups"), ("resources", "🌾", "ai_v_res"), ("ap", "🧪", "ai_v_ap"),
                ("vip", "👑", "ai_v_vip"), ("gems", "💎", "ai_v_gems"), ("gear", "🛡", "ai_v_gear")]

    def scan_ai(self, view, resnip=False):
        if getattr(self, "_scan_busy", False):
            return
        if not self.cfg.get("token"):
            self.flash("⚠ " + self.t("ai_login")); return
        self._scan_busy = True
        ses = self.scan_sess()
        ses["msg"] = "⏳ " + self.t("sc_busy")
        if self.page in ("scan", "gear"):
            self.render()

        def fail(msg):
            ses["msg"] = msg + "  · " + datetime.now().strftime("%H:%M:%S")
            self._scan_busy = False
            self.flash(msg)
            if self.page in ("scan", "gear"):
                self.render()

        def got(im, title):
            if im is None:
                fail("⚠ " + self.t(title)); return
            ses["win"] = title
            rel = (self.cfg.get("scan_snip") or {}).get(view)
            if rel and not resnip:
                send(im, rel)
            else:
                self.snip(im, view, lambda r: send(im, r) if r else fail("✕ " + self.t("ai_snip_cancel")))

        def send(im, rel):
            try:
                W, H = im.size
                box = (int(rel[0] * W), int(rel[1] * H), max(int(rel[0] * W) + 8, int(rel[2] * W)), max(int(rel[1] * H) + 8, int(rel[3] * H)))
                cut = im.crop(box).convert("RGB")
                mx = 1568
                if max(cut.size) > mx:
                    f_ = mx / float(max(cut.size)); cut = cut.resize((max(1, int(cut.width * f_)), max(1, int(cut.height * f_))))
                bio = io.BytesIO(); cut.save(bio, "JPEG", quality=86)
                b64 = base64.b64encode(bio.getvalue()).decode("ascii")
            except Exception as ex:
                fail("⚠ " + str(ex)); return
            finally:
                im = None                                        # Bild sofort verwerfen
            ses["msg"] = "🤖 " + self.t("ai_busy")
            if self.page in ("scan", "gear"):
                self.render()
            names = []
            for it in (self.sync_data() or {}).get("bpitems") or []:
                names.append(str(it[1]))

            def work():
                try:
                    r = self.api(None, {"mode": view, "images": [{"media_type": "image/jpeg", "data": b64}], "names": names[:300]}, path="/api/scan")
                    js = scan_ai_json(r.get("text") or "")
                    if not js:
                        raise RuntimeError(self.t("ai_bad"))
                    n = self.scan_ai_merge(view, js)
                    msg = "✅ " + self.t("ai_ok", n=n) + ((" · " + str(js.get("notes"))[:80]) if js.get("notes") else "")
                except Exception as ex:
                    log("scan_ai: %s" % ex); msg = "⚠ " + str(ex)
                self.root.after(0, lambda: fail(msg))
            threading.Thread(target=work, daemon=True).start()
        self.capture_hidden(got)

    def scan_ai_merge(self, view, js):
        """KI-Antwort in die Scan-Sitzung uebernehmen (v1.8.9: gleiche Felder wie der Website-Scanner). Gibt die Zahl der Werte zurueck."""
        ses = self.scan_sess()
        v, n = ses["v"], 0
        num = lambda x: x if isinstance(x, (int, float)) and not isinstance(x, bool) else None
        if view == "gear":
            self._gear_scan = {"slots": js.get("slots") or {}, "t": time.time(), "conf": js.get("confidence"), "notes": js.get("notes")}
            return len([k for k, x in (js.get("slots") or {}).items() if x])
        if view == "items":
            ai = ses.setdefault("ai", {})
            for it in js.get("items") or []:
                if not isinstance(it, dict) or num(it.get("count")) is None:
                    continue
                k = "%s|%s|%s|%s" % (it.get("cat"), str(it.get("name") or "").strip().lower(), it.get("size"), it.get("kind"))
                ai[k] = {"name": str(it.get("name") or "?")[:60], "cat": str(it.get("cat") or "other"), "size": num(it.get("size")),
                         "n": int(it["count"]), "kind": it.get("kind"), "item": it.get("item_id")}
                n += 1
            for k_, x in (js.get("values") or {}).items():
                if num(x) is not None and k_ in ("ap_bar", "gems", "vip_lvl", "vip_pts"):
                    v[k_] = int(num(x)); n += 1
        elif view == "speedups":
            for a, b in (("healing", "spd_heal"), ("training", "spd_train"), ("universal", "spd_uni"), ("building", "spd_build"), ("research", "spd_research")):
                x = num((js.get("speedups") or {}).get(a))
                if x is not None:
                    v[b] = int(x); n += 1
        elif view == "ap":
            a = js.get("ap") or {}
            for s_ in AP_SIZES_SC:
                x = num(a.get("ap_%d" % s_))
                if x is not None:
                    v["ap_%d" % s_] = int(x); n += 1
        elif view in ("resources", "vip", "gems"):
            for r_ in ("food", "wood", "stone", "gold"):
                o = (js.get("resources") or {}).get(r_) or {}
                if num(o.get("rucksack")) is not None:
                    v["item_" + r_] = int(o["rucksack"]); n += 1
                hand = num(o.get("aufHand"))
                if hand is None and num(o.get("gesamt")) is not None and num(o.get("rucksack")) is not None:
                    hand = o["gesamt"] - o["rucksack"]
                if hand is not None:
                    v["city_" + r_] = int(hand); n += 1
            vp = js.get("vip") or {}
            its = [x for x in vp.get("items") or [] if isinstance(x, dict) and num(x.get("points_each")) and num(x.get("quantity")) is not None]
            if its:
                ses["vip_list"] = [{"name": str(x.get("name") or "")[:40], "points_each": int(x["points_each"]), "quantity": int(x["quantity"])} for x in its]; n += len(its)
            if num(vp.get("current_level")) is not None:
                v["vip_lvl"] = int(vp["current_level"]); n += 1
            if num(vp.get("current_points")) is not None:
                v["vip_pts"] = int(vp["current_points"]); n += 1
            for k_ in ("progress_in_level", "level_requirement"):
                if num(vp.get(k_)) is not None:
                    ses.setdefault("vip_raw", {})[k_] = int(vp[k_])
            hand, bag = num(js.get("gems_hand")), num(js.get("gems_bag"))
            if hand is not None or bag is not None:
                if hand is not None:
                    v["gems"] = int(hand)
                if bag is not None:
                    v["gem_items"] = int(bag)
                n += 1
            elif num(js.get("gems")) is not None:
                v["gems"] = int(js["gems"]); n += 1
        ses["ok"] -= set(v)
        return n

    # ---------- v1.8.8: Gear in der App bearbeiten (Tier, Refine, Blaupausen) + Gear-Scan ----------
    GEAR_POS = {"helm": (1, 0), "chest": (1, 1), "weapon": (0, 2), "gloves": (2, 2), "legs": (1, 3), "acc1": (0, 4), "acc2": (2, 4), "boots": (1, 5)}

    def gear_pending(self):
        return self.cfg.setdefault("gear_pending", {})

    def gear_apply_pending(self):
        """Offene App-Aenderungen auf die Website-Daten legen (Overlay zeigt sie sofort). Neuere Website-Aenderung gewinnt."""
        sd = self.sync_data() or {}
        pend = self.gear_pending()
        for sid in list(pend):
            p = pend[sid]
            s = next((x for x in sd.get("sets") or [] if x.get("id") == sid), None)
            if s is None:
                continue
            if p.get("sent") and (s.get("upd") or 0) >= p.get("t", 0) * 1000 - 5000:
                pend.pop(sid, None); continue                    # Website hat die Aenderung uebernommen
            if not p.get("sent") and (s.get("upd") or 0) > p.get("t", 0) * 1000:
                pend.pop(sid, None); continue                    # auf der Website spaeter geaendert -> die gewinnt
            for x in s.get("slots") or []:
                e = (p.get("slots") or {}).get(x.get("s"))
                if e:
                    if "tier" in e:
                        x["t"] = e["tier"]
                    if "refine" in e:
                        x["r"] = e["refine"]; x["crit"] = e["refine"] >= 100
                if x.get("id") and str(x["id"]) in (p.get("bp") or {}):
                    x["bp"] = p["bp"][str(x["id"])]
            s["crit"] = len([x for x in s.get("slots") or [] if x.get("crit") and x.get("n")])

    def gear_edit(self, sid, slot, **kw):
        p = self.gear_pending().setdefault(sid, {"slots": {}, "bp": {}, "t": time.time()})
        p["sent"] = False; p["t"] = time.time()
        if "bp_item" in kw:
            p.setdefault("bp", {})[str(kw["bp_item"])] = kw["bp"]
        else:
            p.setdefault("slots", {}).setdefault(slot, {}).update(kw)
        save_cfg(self.cfg); self.gear_apply_pending(); self._sig_reset(); self.render()

    def gear_send(self, sid):
        p = self.gear_pending().get(sid)
        if not p:
            return
        data = {"set": sid, "t": int(p["t"] * 1000), "slots": p.get("slots") or {}, "bp": p.get("bp") or {}}

        def done(d, e):
            if e:
                self.flash("⚠ " + str(e)); return
            p["sent"] = True; save_cfg(self.cfg)
            self.flash("✅ " + self.t("ge_sent")); self.render()
        self.run_bg(lambda: self.api("app_edit", {"kind": "gear", "data": data}), done)

    def gear_editor(self, parent, s):
        T = self.t
        sl = self.SLOT_DE if self.cfg.get("lang") == "de" else self.SLOT_EN
        p = self.gear_pending().get(s.get("id")) or {}
        g = tk.Frame(parent, bg=C["card"]); g.pack(fill="x", pady=(px(8), 0))
        for i in range(3):
            g.grid_columnconfigure(i, weight=1, uniform="ge")
        for x in s.get("slots") or []:
            k = x.get("s")
            col, row = self.GEAR_POS.get(k, (1, 6))
            ch = k in (p.get("slots") or {}) or (x.get("id") and str(x.get("id")) in (p.get("bp") or {}))
            f = tk.Frame(g, bg=C["card2"], padx=px(8), pady=px(5), highlightthickness=1, highlightbackground=C["gold"] if ch else C["line"])
            f.grid(row=row, column=col, sticky="nsew", padx=px(3), pady=px(3))
            tk.Label(f, text=sl.get(k, k), bg=C["card2"], fg=C["muted"], font=(FONT, 8, "bold")).pack(anchor="w")
            tk.Label(f, text=(x.get("n") or "–")[:24], bg=C["card2"], fg=C["text"] if x.get("n") else C["dim"], font=(FONT, 9, "bold"), anchor="w").pack(anchor="w", fill="x")
            if not x.get("n"):
                continue
            r1 = tk.Frame(f, bg=C["card2"]); r1.pack(anchor="w", pady=(px(3), 0))
            t_ = int(x.get("t") or 0)
            Btn(r1, "▼", lambda k=k, t_=t_: self.gear_edit(s["id"], k, tier=max(0, t_ - 1)), "ghost", small=True).pack(side="left")
            tk.Label(r1, text=" %s " % (self.ROMAN.get(t_, t_) if t_ else "–"), bg=C["card2"], fg=C["gold"], font=(FONT, 10, "bold"), width=5).pack(side="left")
            Btn(r1, "▲", lambda k=k, t_=t_: self.gear_edit(s["id"], k, tier=min(5, t_ + 1)), "ghost", small=True).pack(side="left")
            r2 = tk.Frame(f, bg=C["card2"]); r2.pack(anchor="w", pady=(px(3), 0))
            r_ = int(x.get("r") or 0)
            for v in (0, 25, 50, 75, 100):
                lab = "🔴" if v == 100 else str(v)
                c_ = Chip(r2, lab, r_ == v, lambda k=k, v=v: self.gear_edit(s["id"], k, refine=v))
                c_.pack(side="left", padx=(0, px(2)))
            if x.get("id"):
                r3 = tk.Frame(f, bg=C["card2"]); r3.pack(anchor="w", pady=(px(3), 0))
                tk.Label(r3, text="📜", bg=C["card2"], fg=C["muted"], font=(FONT, 9)).pack(side="left")
                vb = tk.StringVar(value=fmt_dec(x.get("bp") or 0, "en").rstrip("0").rstrip(".") if x.get("bp") else "0")
                e = entry(r3, vb, 5, center=True); e.pack(side="left", padx=(px(4), 0))

                def setbp(_e=None, it=x.get("id"), vb=vb, old=x.get("bp") or 0):
                    try:
                        nv = max(0, int(float(vb.get().replace(",", "."))))
                    except ValueError:
                        return
                    if nv != int(old or 0):
                        self.gear_edit(s["id"], None, bp_item=it, bp=nv)
                e.bind("<Return>", setbp); e.bind("<FocusOut>", setbp)
        b = Flow(parent, C["card"], gap=8, vgap=4); b.pack(fill="x", pady=(px(8), 0))
        if p and not p.get("sent"):
            b.add(Btn(b, "⬆ " + T("ge_send"), lambda: self.gear_send(s["id"]), "gold", small=True))
            b.add(Btn(b, "↺ " + T("ge_undo"), lambda: (self.gear_pending().pop(s["id"], None), save_cfg(self.cfg), self.sync_fetch(True), self.render()), "ghost", small=True))
            b.add(tk.Label(b, text=T("ge_pending"), bg=C["card"], fg="#fbbf24", font=(FONT, 8)))
        elif p.get("sent"):
            b.add(tk.Label(b, text="⏳ " + T("ge_wait"), bg=C["card"], fg=C["dim"], font=(FONT, 8)))
        b.add(tk.Label(b, text=T("ge_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8)))

    def gear_scan_card(self, body, sets):
        T = self.t
        gs = getattr(self, "_gear_scan", None)
        o, c = card(body, "📸 " + T("ge_scan_title")); o.pack(fill="x", pady=(0, px(10)))
        tk.Label(c, text=T("ge_scan_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(640), justify="left").pack(anchor="w")
        r = Flow(c, C["card"], gap=8, vgap=4); r.pack(fill="x", pady=(px(6), 0))
        r.add(Btn(r, "🛡 " + T("ge_scan_btn"), lambda: self.scan_ai("gear"), "gold", small=True))
        r.add(Btn(r, "✂ " + T("ai_resnip"), lambda: self.scan_ai("gear", True), "ghost", small=True))
        msg = self.scan_sess().get("msg")
        if msg:
            r.add(tk.Label(r, text=msg, bg=C["card"], fg=C["text"], font=(FONT, 8)))
        if not gs:
            return
        sl = self.SLOT_DE if self.cfg.get("lang") == "de" else self.SLOT_EN
        names = {str(i[0]): i[1] for i in (self.sync_data() or {}).get("bpitems") or []}
        rar = {"legendary": "#f59e0b", "epic": "#c084fc", "elite": "#60a5fa", "advanced": "#4ade80", "normal": C["muted"]}
        g = tk.Frame(c, bg=C["card"]); g.pack(fill="x", pady=(px(8), 0))
        for i in range(3):
            g.grid_columnconfigure(i, weight=1, uniform="gs")
        for k, (col, row) in self.GEAR_POS.items():
            x = (gs.get("slots") or {}).get(k)
            f = tk.Frame(g, bg=C["card2"], padx=px(8), pady=px(4)); f.grid(row=row, column=col, sticky="nsew", padx=px(3), pady=px(3))
            tk.Label(f, text=sl.get(k, k), bg=C["card2"], fg=C["muted"], font=(FONT, 8, "bold")).pack(anchor="w")
            if not x:
                tk.Label(f, text="–", bg=C["card2"], fg=C["dim"], font=(FONT, 9)).pack(anchor="w"); continue
            nm = x.get("name") or names.get(str(x.get("item_id"))) or ("❓ " + (x.get("description") or T("ai_unknown")))
            tk.Label(f, text=str(nm)[:26], bg=C["card2"], fg=rar.get(x.get("rarity"), C["text"]), font=(FONT, 9, "bold")).pack(anchor="w")
            t_ = int(x.get("tier") or 0); rf = int(x.get("refine") or 0)
            tk.Label(f, text="%s · %s" % (self.ROMAN.get(t_, t_) if t_ else "–", "🔴" if (x.get("refine_full") or rf >= 100) else "%d %%" % rf),
                     bg=C["card2"], fg=C["gold"], font=(FONT, 9)).pack(anchor="w")
        if not sets:
            return
        tk.Label(c, text=T("ge_scan_to"), bg=C["card"], fg=C["muted"], font=(FONT, 9, "bold")).pack(anchor="w", pady=(px(8), px(2)))
        tgt = getattr(self, "_gear_scan_set", None) or sets[0].get("id")
        ch = Flow(c, C["card"], gap=6, vgap=4); ch.pack(fill="x")
        for s in sets:
            ch.add(Chip(ch, s.get("name", "Set")[:24], s.get("id") == tgt, lambda sid=s.get("id"): (setattr(self, "_gear_scan_set", sid), self.render())))
        b = Flow(c, C["card"], gap=8, vgap=4); b.pack(fill="x", pady=(px(8), 0))

        def apply_():
            slots = {}
            for k, x in (gs.get("slots") or {}).items():
                if not x or not x.get("item_id"):
                    continue
                slots[k] = {"item": x.get("item_id"), "tier": int(x.get("tier") or 0), "refine": 100 if x.get("refine_full") else int(x.get("refine") or 0),
                            "rarity": x.get("rarity"), "refType": x.get("refine_type")}
            if not slots:
                self.flash("⚠ " + T("ge_scan_none")); return

            def done(d, e):
                if e:
                    self.flash("⚠ " + str(e)); return
                self._gear_scan = None
                self.flash("✅ " + T("ge_scan_sent")); self.render()
            self.run_bg(lambda: self.api("app_edit", {"kind": "gear_scan", "data": {"set": tgt, "t": int(time.time() * 1000), "slots": slots}}), done)
        b.add(Btn(b, "⬆ " + T("ge_scan_apply"), apply_, "gold", small=True))
        b.add(Btn(b, "🗑 " + T("sc_discard"), lambda: (setattr(self, "_gear_scan", None), self.render()), "ghost", small=True))
        if gs.get("notes"):
            b.add(tk.Label(b, text="ℹ " + str(gs["notes"])[:120], bg=C["card"], fg=C["dim"], font=(FONT, 8)))

    # ---------- v1.8.7: 📸 Scannen ----------
    SCAN_CATS = [("ap", "🧪", "sc_c_ap", "sc_u_ap"), ("spd_heal", "❤", "sc_c_heal", "sc_u_min"), ("spd_train", "⚔", "sc_c_train", "sc_u_min"),
                 ("spd_uni", "⏩", "sc_c_uni", "sc_u_min"), ("res_food", "🌾", "sc_c_food", "sc_u_amt"), ("res_wood", "🪵", "sc_c_wood", "sc_u_amt"),
                 ("res_stone", "🪨", "sc_c_stone", "sc_u_amt"), ("res_gold", "🪙", "sc_c_gold", "sc_u_amt"), ("bp", "📜", "sc_c_bp", None),
                 ("bp_chest", "🎁", "sc_c_chest", None), ("mat", "🧱", "sc_c_mat", None), ("tp", "🌀", "sc_c_tp", None),
                 ("other", "📦", "sc_c_other", None), ("ignore", "🚫", "sc_c_ignore", None)]
    SCAN_VIEWS = [("gems", "💎", [("gems", "sc_f_gems", "n")]),
                  ("ap", "⚡", [("ap_bar", "sc_f_apbar", "pair")]),
                  ("res", "🌾", [("city_food", "sc_f_cfood", "n"), ("city_wood", "sc_f_cwood", "n"), ("city_stone", "sc_f_cstone", "n"), ("city_gold", "sc_f_cgold", "n"),
                                 ("item_food", "sc_f_ifood", "n"), ("item_wood", "sc_f_iwood", "n"), ("item_stone", "sc_f_istone", "n"), ("item_gold", "sc_f_igold", "n")]),
                  ("vip", "👑", [("vip_lvl", "sc_f_viplvl", "n"), ("vip_pts", "sc_f_vippts", "pair"), ("vip_gems", "sc_f_gems", "n")])]
    SCAN_SLOTS = [("", "sc_s_all"), ("helm", "sc_s_helm"), ("chest", "sc_s_chest"), ("weapon", "sc_s_weapon"), ("gloves", "sc_s_gloves"),
                  ("legs", "sc_s_legs"), ("boots", "sc_s_boots"), ("accessory", "sc_s_acc")]

    def scan_cat(self):
        if getattr(self, "_scan_catalog", None) is None:
            try:
                self._scan_catalog = json.load(open(os.path.join(DATA, "scan_catalog.json"), encoding="utf-8"))
            except Exception:
                self._scan_catalog = {"items": []}
        return self._scan_catalog

    def scan_cat_save(self):
        try:
            p = os.path.join(DATA, "scan_catalog.json")
            json.dump(self.scan_cat(), open(p + ".tmp", "w", encoding="utf-8"))
            os.replace(p + ".tmp", p)
        except Exception as ex:
            log("scan catalog: %s" % ex)

    def scan_gid(self):
        """Fuer welchen Account wird gescannt? Pilot-Modus > gewaehlter Account > Main."""
        if self.cfg.get("pilot_on") and self.cfg.get("pilot_gid"):
            return str(self.cfg["pilot_gid"])
        f = str(self.cfg["overlay"].get("focus", "auto"))
        if f.isdigit():
            return f
        a = self.scanner.active[0] if self.scanner.active else None
        return str(a) if a else self.main_gid()

    def scan_sess(self):
        s = getattr(self, "_scan_sess", None)
        if s is None or s.get("gid") != self.scan_gid():
            s = self._scan_sess = {"cells": [], "v": {}, "gid": self.scan_gid(), "t": time.time(), "ok": set(), "msg": ""}
        return s

    def scan_match(self, sig):
        """-> (eintrag, abstand, gruppe gleich aussehender Eintraege)."""
        items = self.scan_cat().get("items") or []
        best = []
        for e in items:
            d = min((scan_dist(sig, s) for s in e.get("sigs") or []), default=999)
            best.append((d, e))
        best.sort(key=lambda x: x[0])
        if not best or best[0][0] > 7.5:
            return None, (best[0][0] if best else 999), []
        d0 = best[0][0]
        grp = [e for d, e in best if d <= d0 + 1.5 and d < 7.5]
        return best[0][1], d0, grp

    def scan_grid(self, im):
        """Raster-Ansicht auslesen und zur Sitzung hinzufuegen. Rueckgabe: (anzahl felder, neue, unsichere)."""
        cells, S, m = scan_find_cells(im)
        if len(cells) < 2:
            return 0, 0, 0
        ses = self.scan_sess()
        page = []
        for c in cells:
            cell = scan_norm_cell(im, c["box"])
            n, conf = scan_read_count(cell)
            sig = scan_sig(cell)
            cov = scan_cell_covered(m, c["box"], S)
            e, d, grp = self.scan_match(sig)
            page.append({"sig": sig, "thumb": scan_thumb_b64(cell), "n": n, "conf": conf, "eid": e["id"] if e else None,
                         "grp": [g["id"] for g in grp], "d": d, "cov": cov, "pos": (c["r"], c["c"])})
        # gleich aussehende Eintraege (z. B. zwei identische Truhen) nach Reihenfolge im Lager zuordnen
        byg = {}
        for p in page:
            if len(p["grp"]) > 1:
                byg.setdefault(tuple(sorted(p["grp"])), []).append(p)
        items = {e["id"]: e for e in self.scan_cat().get("items") or []}
        for g, ps in byg.items():
            ents = sorted((items[i] for i in g if i in items), key=lambda e: e.get("ord", 0))
            for i, p in enumerate(ps):
                p["eid"] = ents[i]["id"] if i < len(ents) else ents[-1]["id"]
                p["amb"] = len(ps) != len(ents)
        new = amb = 0
        before = list(ses["cells"])                          # Felder frueherer Seiten (beim Scrollen doppelt sichtbar)
        for p in page:
            if p["n"] is None:
                p["st"] = "nocount"                         # z. B. angelegtes Gear (ohne Zahl) -> nicht zaehlen
                continue
            if p["eid"] is None:
                p["st"] = "cov" if p["cov"] else "new"
                # schon als unbekannt in der Sitzung? (gleiches Bild beim Scrollen)
                if any(q["eid"] is None and q.get("n") == p["n"] and scan_dist(q["sig"], p["sig"]) < 3 for q in before):
                    continue
                new += 1
            else:
                p["st"] = "amb" if p.get("amb") else "ok"
                amb += 1 if p.get("amb") else 0
                ses["cells"] = [q for q in ses["cells"] if q.get("eid") != p["eid"]]   # gleiche Sache auf der naechsten Seite -> neuester Wert
            ses["cells"].append(p)
        return len(cells), new, amb

    def scan_text(self, im, views=None):
        """Angelernte Bereiche mit der Windows-Texterkennung lesen. Rueckgabe: {feld: wert} (nur erkannte)."""
        reg = self.cfg.get("scan_regions") or {}
        W, H = im.size
        jobs = []
        for vk, _ic, fields in self.SCAN_VIEWS:
            if views and vk not in views:
                continue
            for fk, _lab, typ in fields:
                r = (reg.get(vk) or {}).get(fk)
                if r:
                    box = (int(r[0] * W), int(r[1] * H), int(r[2] * W), int(r[3] * H))
                    if box[2] - box[0] > 4 and box[3] - box[1] > 4:
                        jobs.append((vk, fk, typ, im.crop(box)))
        if not jobs:
            return {}, 0
        res = scan_ocr([j[3] for j in jobs])
        out = {}
        for (vk, fk, typ, _im), lines in zip(jobs, res):
            if not lines:
                continue
            txt = " ".join(lines)
            if typ == "pair":
                a, b = scan_parse_pair(txt)
                if a is None:
                    continue
                if fk == "ap_bar":
                    out["ap_bar"] = a
                    if b:
                        out["ap_max"] = b
                elif fk == "vip_pts":
                    out["vip_pts"] = a
                    if b:
                        out["vip_need"] = b; out["vip_next"] = max(0, b - a)
            else:
                v = scan_parse_num(txt.replace("VIP", "").replace("vip", ""))
                if fk == "vip_lvl" and v is not None and not 0 <= v <= 30:
                    v = None
                if v is not None:
                    out["gems" if fk == "vip_gems" else fk] = v
        return out, len(jobs)

    def scan_now(self, view="auto"):
        """Knopf/Hotkey: Bild vom RoK-Fenster holen und auslesen (im Hintergrund)."""
        if getattr(self, "_scan_busy", False):
            return
        self._scan_busy = True
        ses = self.scan_sess()
        ses["msg"] = "⏳ " + self.t("sc_busy")
        if self.page == "scan":
            self.render()

        def work():
            msg, ok = "", False
            try:
                SCAN_EXTRA_TITLE["t"] = self.cfg.get("scan_title") or ""
                im, title = scan_capture()
                self.root.after(250, lambda: self.ov_show(hid))
                if im is not None:
                    ses["win"] = title
                if im is None:
                    msg = "⚠ " + self.t(title); return
                try:
                    n = new = amb = 0
                    if view in ("auto", "grid"):
                        n, new, amb = self.scan_grid(im)
                    if n:
                        msg = "✅ " + self.t("sc_grid_ok", n=n) + ((" · ❓ " + self.t("sc_new", n=new)) if new else "") + ((" · ⚠ " + self.t("sc_amb", n=amb)) if amb else "")
                        ok = True
                    elif view != "grid":
                        vals, jobs = self.scan_text(im, None if view == "auto" else [view])
                        if vals:
                            ses["v"].update(vals); ses["ok"] -= set(vals)
                            msg = "✅ " + self.t("sc_text_ok", n=len(vals)); ok = True
                        elif not jobs:
                            msg = "✏ " + self.t("sc_need_regions")
                            if view != "auto":
                                self.root.after(0, lambda: self.scan_teach_regions(view, im))
                        else:
                            msg = "⚠ " + self.t("sc_text_none")
                    else:
                        msg = "⚠ " + self.t("sc_grid_none")
                finally:
                    im = None                                # Bild sofort verwerfen (nie gespeichert)
            except Exception as ex:
                log("scan: %s" % ex); msg = "⚠ " + str(ex)
            finally:
                ses["msg"] = msg + "  · " + datetime.now().strftime("%H:%M:%S")
                self._scan_busy = False
                self.root.after(0, lambda: (self.flash(msg), self.render() if self.page == "scan" else None))
        hid = self.ov_hide()                                 # v1.8.8: Overlays kurz weg, damit sie nicht im Bild sind
        self.root.after(150, lambda: threading.Thread(target=work, daemon=True).start())

    def scan_totals(self):
        """Sitzung -> Werte fuer die Website. v1.8.9: dazu raw = KI-Format je Modus, das die Website genauso verarbeitet wie ein Bild-Upload."""
        ses = self.scan_sess()
        v = dict(ses["v"])
        bp, chests, other, sums, cnt, vipl = [], [], [], {}, {}, []
        for a in (ses.get("ai") or {}).values():          # KI-Erkennung „Lager / Gegenstaende“
            cat, n, sz = a.get("cat") or "other", int(a.get("n") or 0), float(a.get("size") or 0)
            if a.get("name", "").lower() in ("unbekannt", "unknown"):
                other.append({"name": "❓ " + a["name"], "cat": "unknown", "n": n}); continue
            if cat.startswith("spd_"):
                k = {"spd_universal": "spd_uni", "spd_training": "spd_train", "spd_healing": "spd_heal", "spd_building": "spd_build", "spd_research": "spd_research"}.get(cat)
                if k and sz:
                    sums[k] = sums.get(k, 0) + n * sz
            elif cat.startswith("res_") and sz:
                k = cat.replace("res_", "item_"); sums[k] = sums.get(k, 0) + n * sz
            elif cat == "ap" and int(sz) in AP_SIZES_SC:
                cnt["ap_%d" % int(sz)] = cnt.get("ap_%d" % int(sz), 0) + n
            elif cat == "vip" and sz:
                vipl.append({"name": a.get("name") or "VIP %d" % sz, "points_each": int(sz), "quantity": n})
            elif cat == "gems" and sz:
                sums["gem_items"] = sums.get("gem_items", 0) + n * sz
            elif cat == "bp":
                bp.append({"item": a.get("item") or "", "name": a.get("name") or "", "t": "fr" if a.get("kind") == "fr" else "bp", "n": n})
            elif cat == "bp_chest":
                chests.append({"name": a.get("name") or "", "kind": "fr" if a.get("kind") == "fr" else "bp", "slot": "", "item": a.get("item") or "", "n": n})
            else:
                other.append({"name": a.get("name") or "", "cat": cat, "n": n, "size": a.get("size")})
        for k, x in list(sums.items()) + list(cnt.items()):
            if k not in v:                                  # direkt gelesene Werte (Uebersicht/Korrektur) haben Vorrang
                v[k] = int(round(x))
        vipl = ses.get("vip_list") or vipl
        if any(("ap_%d" % s_) in v for s_ in AP_SIZES_SC):
            v["ap_items"] = sum(int(v.get("ap_%d" % s_) or 0) * s_ for s_ in AP_SIZES_SC)
        if "ap_bar" in v or "ap_items" in v:
            v["ap_total"] = int(v.get("ap_bar") or 0) + int(v.get("ap_items") or 0)
        if vipl:
            v["vip_items"] = sum(x["points_each"] * x["quantity"] for x in vipl)
        if "vip_pts" in v or "vip_items" in v:
            v["vip_after"] = int(v.get("vip_pts") or 0) + int(v.get("vip_items") or 0)
        # raw: dasselbe Format wie die KI-Antwort beim Website-Scanner (api/scan.js) -> Website rechnet selbst, wie bei einem Bild-Upload
        raw = {}
        if all(("city_" + r_) in v for r_ in ("food", "wood", "stone", "gold")):      # nur komplette Ressourcen-Ansicht (sonst falsche Summen)
            raw["resources"] = {"type": "resources", "confidence": "App", "resources": {r_: {"rucksack": v.get("item_" + r_), "aufHand": v.get("city_" + r_),
                                "gesamt": (int(v.get("item_" + r_) or 0) + int(v.get("city_" + r_) or 0)) if (("item_" + r_) in v or ("city_" + r_) in v) else None}
                                for r_ in ("food", "wood", "stone", "gold")}}
        if any(k in v for k in ("spd_heal", "spd_train", "spd_uni", "spd_build", "spd_research")):
            raw["speedups"] = {"type": "speedups", "confidence": "App", "speedups": {"building": v.get("spd_build"), "research": v.get("spd_research"),
                               "training": v.get("spd_train"), "healing": v.get("spd_heal"), "universal": v.get("spd_uni")}}
        if any(("ap_%d" % s_) in v for s_ in AP_SIZES_SC):
            raw["ap"] = {"type": "ap", "confidence": "App", "ap": {"ap_%d" % s_: v.get("ap_%d" % s_) for s_ in AP_SIZES_SC}}
        if "gems" in v or "gem_items" in v:
            raw["gems"] = {"type": "gems", "confidence": "App", "gems": int(v.get("gems") or 0) + int(v.get("gem_items") or 0),
                           "gems_hand": v.get("gems"), "gems_bag": v.get("gem_items")}
        if "vip_pts" in v or vipl:
            vr = ses.get("vip_raw") or {}
            raw["vip"] = {"type": "vip", "confidence": "App", "vip": {"current_points": v.get("vip_pts"), "current_level": v.get("vip_lvl"),
                          "progress_in_level": vr.get("progress_in_level"), "level_requirement": vr.get("level_requirement"),
                          "items": [{"name": x["name"], "points_each": x["points_each"], "quantity": x["quantity"]} for x in vipl]}}
        return {"v": v, "bp": bp, "chests": chests, "items": other, "raw": raw, "vip_list": vipl}

    def scan_check(self, tot):
        """Plausibilitaet: Wert 10x groesser (oder viel kleiner) als beim letzten Senden -> nachfragen."""
        last = ((self.cfg.get("scan_last") or {}).get(str(self.scan_gid())) or {}).get("v") or {}
        ok = self.scan_sess()["ok"]
        bad = []
        for k, x in tot["v"].items():
            l = last.get(k)
            if k in ok or not isinstance(l, (int, float)) or not l or x is None:
                continue
            if x > 10 * l or (l > 1000 and x * 10 < l):
                bad.append((k, l, x))
        return bad

    def scan_send(self):
        tot = self.scan_totals()
        if not tot["v"] and not tot["bp"] and not tot["chests"] and not tot["items"]:
            self.flash(self.t("sc_nothing")); return
        gid = self.scan_gid()
        data = dict(tot, src="app", ver=APP_VERSION, acc=self.acc_name(gid) if gid else "")
        self.scan_sess()["msg"] = "⏳ " + self.t("sc_sending")
        self.render()

        def work():
            try:
                r = self.api("scan_put", {"governor_id": gid, "data": data})
                self.cfg.setdefault("scan_last", {})[str(gid)] = {"v": tot["v"], "t": time.time()}
                if "ap_total" in tot["v"]:
                    SCAN_AP[str(gid)] = (tot["v"]["ap_total"], time.time())
                    self.cfg.setdefault("scan_ap", {})[str(gid)] = [tot["v"]["ap_total"], time.time()]
                    self._sig = None
                save_cfg(self.cfg)
                self._scan_sess = None
                self.scan_sess()["msg"] = "✅ " + self.t("sc_sent") + "  · " + datetime.now().strftime("%H:%M:%S")
                _ = r
                self.scan_fetch()
            except Exception as ex:
                self.scan_sess()["msg"] = "⚠ " + str(ex)
            self.root.after(0, lambda: self.render() if self.page == "scan" else None)
        threading.Thread(target=work, daemon=True).start()

    def scan_fetch(self):
        """Neueste Scans von der Website holen (zur Kontrolle direkt in der App + „Dein AP“)."""
        gid = self.scan_gid()
        try:
            r = self.api("scan_get", {"governor_id": gid})
            rows = r.get("rows") or []
            cur, at = {}, {}
            for row in rows:
                for k, x in ((row.get("data") or {}).get("v") or {}).items():
                    if x is not None and k not in cur:
                        cur[k] = x; at[k] = row.get("created_at")
            bp = next(((row.get("data") or {}).get("bp") for row in rows if (row.get("data") or {}).get("bp")), [])
            ch = next(((row.get("data") or {}).get("chests") for row in rows if (row.get("data") or {}).get("chests")), [])
            self._scan_web = {"gid": gid, "cur": cur, "at": at, "bp": bp, "chests": ch, "n": len(rows), "t": time.time()}
            if "ap_total" in cur:
                try:
                    ts = datetime.fromisoformat(str(at["ap_total"]).replace("Z", "+00:00")).timestamp()
                except Exception:
                    ts = time.time()
                SCAN_AP[str(gid)] = (cur["ap_total"], ts)
                self._sig = None                             # Overlay-Werte neu rechnen („Dein AP“)
        except Exception as ex:
            log("scan_get: %s" % ex)
            self._scan_web = {"gid": gid, "err": str(ex), "t": time.time()}

    def scan_fmt(self, k, x):
        lang = self.cfg["lang"]
        if k.startswith("spd_"):
            m = int(x or 0)
            return "%s T %d h" % (fmt_num(m // 1440, lang), (m % 1440) // 60) if m >= 1440 else "%d h %d min" % (m // 60, m % 60)
        return "{:,}".format(int(round(x or 0))).replace(",", "." if lang == "de" else ",")

    SCAN_SHOW = [("gems", "💎", "sc_f_gems"), ("ap_total", "🧪", "sc_k_aptotal"), ("ap_bar", "⚡", "sc_k_apbar"), ("ap_items", "🧪", "sc_k_apitems"),
                 ("spd_heal", "❤", "sc_c_heal"), ("spd_train", "⚔", "sc_c_train"), ("spd_uni", "⏩", "sc_c_uni"),
                 ("spd_build", "🔨", "sc_c_build"), ("spd_research", "🔬", "sc_c_research"),
                 ("vip_lvl", "👑", "sc_f_viplvl"), ("vip_pts", "👑", "sc_k_vippts"), ("vip_next", "👑", "sc_k_vipnext"),
                 ("vip_items", "👑", "sc_k_vipitems"), ("gem_items", "💎", "sc_k_gemitems"),
                 ("city_food", "🌾", "sc_f_cfood"), ("city_wood", "🪵", "sc_f_cwood"), ("city_stone", "🪨", "sc_f_cstone"), ("city_gold", "🪙", "sc_f_cgold"),
                 ("item_food", "🌾", "sc_f_ifood"), ("item_wood", "🪵", "sc_f_iwood"), ("item_stone", "🪨", "sc_f_istone"), ("item_gold", "🪙", "sc_f_igold")]

    def sc_tile(self, grid, col, k, icon, lab, val, edit=True, fmt=None, sub=None):
        """Wert-Kachel: Zahl gross; Klick = Feld zum Nachjustieren (Enter / woanders hinklicken speichert)."""
        T = self.t
        f = tk.Frame(grid, bg=C["card2"], padx=px(8), pady=px(5))
        f.grid(row=col // 3, column=col % 3, sticky="ew", padx=px(3), pady=px(3))
        tk.Label(f, text="%s %s" % (icon, T(lab)), bg=C["card2"], fg=C["muted"], font=(FONT, 8)).pack(anchor="w")
        txt = (fmt or (lambda x: fmt_num_full(x, self.cfg["lang"])))(val) if val is not None else "–"
        l_ = tk.Label(f, text=txt + ("  ✏" if edit else ""), bg=C["card2"], fg=C["gold"] if val is not None else C["dim"], font=(FONT, 12, "bold"),
                      cursor="hand2" if edit else "")
        l_.pack(anchor="w")
        if sub:
            tk.Label(f, text=sub, bg=C["card2"], fg=C["dim"], font=(FONT, 8)).pack(anchor="w")
        if not edit:
            return

        def open_(e=None):
            l_.pack_forget()
            var = tk.StringVar(value=fmt_num_full(val, self.cfg["lang"]) if val is not None else "")
            en = entry(f, var, 14); en.pack(anchor="w")

            def done(_e=None):
                t_ = var.get().strip()
                ses = self.scan_sess()
                if not t_:
                    ses["v"].pop(k, None)
                else:
                    x = scan_parse_num(t_)
                    if x is None:
                        return
                    ses["v"][k] = int(x); ses["ok"].add(k)
                self.root.after(10, self.render)
            en.bind("<Return>", done); en.bind("<FocusOut>", done)
            try:
                en.focus_set()
            except Exception:
                pass
        l_.bind("<Button-1>", open_)

    def sc_cell_edit(self, lb, k, x):
        """Tabellen-Zelle (Ressourcen) zum Nachjustieren oeffnen."""
        p = lb.master
        info = lb.grid_info()
        lb.grid_forget()
        var = tk.StringVar(value=fmt_num_full(x, self.cfg["lang"]) if x is not None else "")
        en = entry(p, var, 14); en.grid(row=info["row"], column=info["column"], sticky="ew", padx=px(4))

        def done(_e=None):
            t_ = var.get().strip()
            ses = self.scan_sess()
            if not t_:
                ses["v"].pop(k, None)
            else:
                y = scan_parse_num(t_)
                if y is None:
                    return
                ses["v"][k] = int(y); ses["ok"].add(k)
            self.root.after(10, self.render)
        en.bind("<Return>", done); en.bind("<FocusOut>", done)
        try:
            en.focus_set()
        except Exception:
            pass

    def page_scan(self, body):
        T, lang = self.t, self.cfg["lang"]
        ses = self.scan_sess()
        gid = self.scan_gid()
        # --- Knopfleiste (nur KI – gleiche Auswertung wie der Scanner auf der Website)
        o, c = card(body, "📸 " + T("tab_scan")); o.pack(fill="x")
        who = tk.Frame(c, bg=C["card"]); who.pack(fill="x")
        pil = self.cfg.get("pilot_on") and self.cfg.get("pilot_gid")
        tk.Label(who, text=T("sc_for") + " " + (("🎮 " if pil else "⭐ ") + (self.acc_name(gid) or "?") + (" (%s)" % gid if gid else "")),
                 bg=C["card"], fg="#c4b5fd" if pil else C["gold"], font=(FONT, 10, "bold")).pack(side="left")
        tk.Label(c, text=T("ai_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(600), justify="left").pack(anchor="w", pady=(px(6), px(8)))
        ra = Flow(c, C["card"], gap=8, vgap=6); ra.pack(fill="x")
        for vk, ic, lab in self.AI_VIEWS:
            if vk == "gear":
                continue
            ra.add(Btn(ra, ic + " " + T(lab), lambda vk=vk: (self.cfg.__setitem__("scan_last_view", vk), self.scan_ai(vk)), "gold" if vk == "items" else "ghost", small=True))
        ra2 = Flow(c, C["card"], gap=6, vgap=4); ra2.pack(fill="x", pady=(px(8), 0))
        snips = self.cfg.get("scan_snip") or {}
        ra2.add(tk.Label(ra2, text="✂ " + T("ai_resnip") + ":", bg=C["card"], fg=C["dim"], font=(FONT, 8)))
        for vk, ic, lab in self.AI_VIEWS:
            if vk != "gear":
                ra2.add(Chip(ra2, ic + (" ✔" if vk in snips else ""), False, lambda vk=vk: self.scan_ai(vk, True)))
        hk = hotkey_combos(self, "hk_scan")
        ra2.add(tk.Label(ra2, text="⌨ " + T("sc_hotkey") + ": " + (" / ".join(hk) if hk else "–"), bg=C["card"], fg=C["dim"], font=(FONT, 8)), px(12))
        r3 = Flow(c, C["card"], gap=6, vgap=4); r3.pack(fill="x", pady=(px(8), 0))
        r3.add(tk.Label(r3, text="🪟 " + T("sc_win") + ": " + (ses.get("win") or "–"), bg=C["card"], fg=C["dim"], font=(FONT, 8)))
        r3.add(tk.Label(r3, text=T("sc_win_own"), bg=C["card"], fg=C["dim"], font=(FONT, 8)), px(12))
        vt = tk.StringVar(value=self.cfg.get("scan_title") or "")
        et = entry(r3, vt, 16); r3.add(et)
        et.bind("<Return>", lambda _e=None: (self.cfg.__setitem__("scan_title", vt.get().strip()), save_cfg(self.cfg)))
        if ses.get("msg"):
            tk.Label(c, text=ses["msg"], bg=C["card"], fg=C["text"], font=(FONT, 9, "bold"), wraplength=px(600), justify="left").pack(anchor="w", pady=(px(8), 0))
        # --- Ergebnis (noch nicht gesendet)
        tot = self.scan_totals()
        v = tot["v"]
        o, c = card(body, "🧾 " + T("sc_result")); o.pack(fill="x", pady=(px(10), 0))
        tk.Label(c, text=T("sc_edit_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(600), justify="left").pack(anchor="w", pady=(0, px(4)))
        days = lambda k: (lambda x: self.scan_fmt(k, x))

        def section(title, tiles):
            tk.Label(c, text=title, bg=C["card"], fg=C["gold"], font=(FONT, 10, "bold")).pack(anchor="w", pady=(px(8), px(2)))
            g = tk.Frame(c, bg=C["card"]); g.pack(fill="x")
            for i in range(3):
                g.grid_columnconfigure(i, weight=1, uniform="sct")
            for i, t_ in enumerate(tiles):
                self.sc_tile(g, i, *t_)
        if "gems" in v or "gem_items" in v:
            section("💎 " + T("sc_v_gems"), [("gems", "💎", "sc_k_gemshand", v.get("gems")), ("gem_items", "💎", "sc_k_gemitems", v.get("gem_items")),
                                            ("_gt", "💎", "sc_k_gemstot", int(v.get("gems") or 0) + int(v.get("gem_items") or 0), False)])
        if any(k in v for k in ("ap_bar", "ap_items")):
            section("🧪 AP", [("ap_total", "🧪", "sc_k_aptotal", v.get("ap_total"), False), ("ap_bar", "⚡", "sc_k_apbar", v.get("ap_bar")),
                              ("ap_items", "🧪", "sc_k_apitems", v.get("ap_items"), False)] +
                    [("ap_%d" % s_, "🧴", "sc_k_ap%d" % s_, v.get("ap_%d" % s_)) for s_ in AP_SIZES_SC if ("ap_%d" % s_) in v])
        if any(k in v for k in ("spd_heal", "spd_train", "spd_uni", "spd_build", "spd_research")):
            section("⏩ Speed-ups", [(k, ic, lab, v.get(k), True, days(k), T("sc_min_hint")) for k, ic, lab in
                                    (("spd_uni", "⏩", "sc_c_uni"), ("spd_heal", "❤", "sc_c_heal"), ("spd_train", "⚔", "sc_c_train"),
                                     ("spd_build", "🔨", "sc_c_build"), ("spd_research", "🔬", "sc_c_research")) if k in v])
        # VIP: Feld fuer die aktuellen Punkte immer da
        section("👑 VIP", [("vip_pts", "👑", "sc_k_vipcur", v.get("vip_pts")), ("vip_lvl", "👑", "sc_f_viplvl", v.get("vip_lvl"), True, lambda x: str(int(x))),
                           ("vip_items", "👑", "sc_k_vipitems", v.get("vip_items"), False), ("vip_after", "👑", "sc_k_vipafter", v.get("vip_after"), False)])
        if tot.get("vip_list"):
            tk.Label(c, text="   ".join("%s × %s" % (fmt_num_full(x["points_each"], lang), fmt_num_full(x["quantity"], lang)) for x in tot["vip_list"]),
                     bg=C["card"], fg=C["muted"], font=(FONT, 8), wraplength=px(600), justify="left").pack(anchor="w", pady=(px(2), 0))
        # Ressourcen als Tabelle: Stadt | Rucksack | Gesamt
        if any(("city_" + r_) in v or ("item_" + r_) in v for r_ in ("food", "wood", "stone", "gold")):
            tk.Label(c, text="🌾 " + T("sc_v_res"), bg=C["card"], fg=C["gold"], font=(FONT, 10, "bold")).pack(anchor="w", pady=(px(10), px(2)))
            tb = tk.Frame(c, bg=C["card2"], padx=px(8), pady=px(6)); tb.pack(fill="x")
            for i in range(4):
                tb.grid_columnconfigure(i, weight=1 if i else 0, uniform=None if not i else "rt")
            for j, h in enumerate(("", T("sc_res_city"), T("sc_res_bag"), T("sc_res_tot"))):
                tk.Label(tb, text=h, bg=C["card2"], fg=C["muted"], font=(FONT, 8, "bold"), anchor="e" if j else "w").grid(row=0, column=j, sticky="ew", padx=px(6))
            for i, (r_, ic, lab) in enumerate((("food", "🌾", "sc_r_food"), ("wood", "🪵", "sc_r_wood"), ("stone", "🪨", "sc_r_stone"), ("gold", "🪙", "sc_r_gold"))):
                tk.Label(tb, text="%s %s" % (ic, T(lab)), bg=C["card2"], fg=C["text"], font=(FONT, 10, "bold"), anchor="w").grid(row=i + 1, column=0, sticky="w", padx=px(6), pady=px(3))
                a_, b_ = v.get("city_" + r_), v.get("item_" + r_)
                for j, (k, x) in enumerate((("city_" + r_, a_), ("item_" + r_, b_), (None, (a_ or 0) + (b_ or 0) if (a_ is not None or b_ is not None) else None))):
                    lb = tk.Label(tb, text=fmt_num(x, lang) if x is not None else "–", bg=C["card2"], fg=C["gold"] if k is None else C["text"],
                                  font=(FONT, 10, "bold" if k is None else "normal"), anchor="e", cursor="hand2" if k else "")
                    lb.grid(row=i + 1, column=j + 1, sticky="ew", padx=px(6), pady=px(3))
                    if k:
                        lb.bind("<Button-1>", lambda e, k=k, x=x, lb=lb: self.sc_cell_edit(lb, k, x))
        lists = [("📜 " + T("sc_c_bp"), ["%s%s · %s" % (b["name"] or "?", " (" + T("sc_frag") + ")" if b["t"] == "fr" else "", b["n"]) for b in tot["bp"]]),
                 ("🎁 " + T("sc_c_chest"), ["%s · %s" % (x["name"] or "?", x["n"]) for x in tot["chests"]]),
                 ("📦 " + T("sc_other"), ["%s%s · %s" % (x["name"] or "?", (" (%s)" % fmt_num(x["size"], lang)) if x.get("size") else "", x["n"]) for x in tot["items"]])]
        for title, L in lists:
            if L:
                tk.Label(c, text=title + ": " + "  ·  ".join(L), bg=C["card"], fg=C["text"], font=(FONT, 9), wraplength=px(600), justify="left").pack(anchor="w", pady=(px(6), 0))
        bad = self.scan_check(tot)
        for k, l, x in bad:
            rb = tk.Frame(c, bg=C["card"]); rb.pack(fill="x", pady=(px(6), 0))
            lab = next((T(lb) for kk, _i, lb in self.SCAN_SHOW if kk == k), k)
            tk.Label(rb, text="⚠ " + T("sc_plaus", w=lab, a=self.scan_fmt(k, l), b=self.scan_fmt(k, x)), bg=C["card"], fg=C["bad"], font=(FONT, 9, "bold"),
                     wraplength=px(480), justify="left").pack(side="left")
            Btn(rb, "✔ " + T("sc_plaus_ok"), lambda k=k: (self.scan_sess()["ok"].add(k), self.render()), "ghost", small=True).pack(side="left", padx=px(6))
        rs = Flow(c, C["card"], gap=8, vgap=6); rs.pack(fill="x", pady=(px(10), 0))
        if self.cfg.get("token"):
            rs.add(Btn(rs, "⬆ " + T("sc_send"), self.scan_send if not bad else (lambda: self.flash("⚠ " + T("sc_plaus_first"))), "gold" if not bad else "ghost", small=True))
        rs.add(Btn(rs, "🗑 " + T("sc_discard"), lambda: (setattr(self, "_scan_sess", None), self.render()), "ghost", small=True))
        rs.add(tk.Label(rs, text=T("sc_send_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8)))
        # --- Zuletzt auf der Website
        w = getattr(self, "_scan_web", None)
        if self.cfg.get("token") and (w is None or w.get("gid") != gid or time.time() - w.get("t", 0) > 300):
            if not getattr(self, "_scan_fetching", False):
                self._scan_fetching = True

                def f_():
                    self.scan_fetch(); self._scan_fetching = False
                    self.root.after(0, lambda: self.render() if self.page == "scan" else None)
                threading.Thread(target=f_, daemon=True).start()
        o, c = card(body, "✅ " + T("sc_web")); o.pack(fill="x", pady=(px(10), 0))
        if not w or w.get("gid") != gid:
            tk.Label(c, text="⏳", bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(anchor="w")
        elif w.get("err"):
            tk.Label(c, text="⚠ " + w["err"], bg=C["card"], fg=C["bad"], font=(FONT, 9), wraplength=px(600), justify="left").pack(anchor="w")
        elif not w.get("cur"):
            tk.Label(c, text=T("sc_web_none"), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(anchor="w")
        else:
            grid = tk.Frame(c, bg=C["card"]); grid.pack(fill="x")
            col = 0
            for k, ic, lab in self.SCAN_SHOW:
                if k not in w["cur"]:
                    continue
                f = tk.Frame(grid, bg=C["card2"], padx=px(8), pady=px(4))
                f.grid(row=col // 3, column=col % 3, sticky="ew", padx=px(3), pady=px(3)); col += 1
                tk.Label(f, text="%s %s" % (ic, T(lab)), bg=C["card2"], fg=C["muted"], font=(FONT, 8)).pack(anchor="w")
                tk.Label(f, text=self.scan_fmt(k, w["cur"][k]), bg=C["card2"], fg=C["text"], font=(FONT, 11, "bold")).pack(anchor="w")
                try:
                    ts = datetime.fromisoformat(str(w["at"][k]).replace("Z", "+00:00")).astimezone()
                    tk.Label(f, text=ts.strftime("%d.%m. %H:%M"), bg=C["card2"], fg=C["dim"], font=(FONT, 7)).pack(anchor="w")
                except Exception:
                    pass
            for i in range(3):
                grid.grid_columnconfigure(i, weight=1)
            if w.get("bp"):
                tk.Label(c, text="📜 " + "  ·  ".join("%s %s" % (b.get("name") or "?", b.get("n")) for b in w["bp"][:40]), bg=C["card"], fg=C["muted"],
                         font=(FONT, 8), wraplength=px(600), justify="left").pack(anchor="w", pady=(px(6), 0))
            Btn(c, "📊 " + T("sc_open_web"), lambda: __import__("webbrowser").open(self.cfg["api_base"].rstrip("/") + "/"), "ghost", small=True).pack(anchor="w", pady=(px(8), 0))

    # ----- Anlernen: unbekannte Symbole benennen -----
    def scan_teach_catalog(self):
        T = self.t
        ses = self.scan_sess()
        todo = [p for p in ses["cells"] if p.get("st") in ("new", "cov", "amb")]
        top = tk.Toplevel(self.root); top.title("🧠 " + T("sc_teach")); top.configure(bg=C["bg"]); top.geometry("%dx%d" % (px(820), px(620)))
        try:
            top.transient(self.root)
        except tk.TclError:
            pass
        sc = Scroll(top, C["bg"]); sc.pack(fill="both", expand=True)
        body = tk.Frame(sc.inner, bg=C["bg"]); body.pack(fill="both", expand=True, padx=px(14), pady=px(12))
        tk.Label(body, text=T("sc_teach_info"), bg=C["bg"], fg=C["dim"], font=(FONT, 9), wraplength=px(760), justify="left").pack(anchor="w", pady=(0, px(10)))
        top._imgs = []
        items = {e["id"]: e for e in self.scan_cat().get("items") or []}
        bpitems = (self.sync_data() or {}).get("bpitems") or []
        bp_opts = [("", "– " + T("sc_bp_noitem") + " –")] + [(i[0], "%s · %s" % (T("sc_s_" + ({"accessory": "acc"}.get(i[2], i[2]))) if i[2] else "?", i[1])) for i in sorted(bpitems, key=lambda x: (x[2], x[1]))]
        rows = []
        shown = todo or [p for p in ses["cells"] if p.get("eid")]
        if not shown:
            tk.Label(body, text=T("sc_teach_none"), bg=C["bg"], fg=C["muted"], font=(FONT, 10)).pack(anchor="w")
        for p in shown:
            e0 = items.get(p.get("eid")) or {}
            o, c = card(body, None); o.pack(fill="x", pady=(0, px(8)))
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x")
            try:
                im = tk.PhotoImage(data=p["thumb"]); top._imgs.append(im)
                tk.Label(r, image=im, bg=C["card"]).pack(side="left", padx=(0, px(10)))
            except tk.TclError:
                tk.Label(r, text="▦", bg=C["card"], fg=C["muted"], font=(FONT, 20)).pack(side="left", padx=(0, px(10)))
            info = tk.Frame(r, bg=C["card"]); info.pack(side="left", fill="x", expand=True)
            st = {"new": "❓ " + T("sc_st_new"), "cov": "🙈 " + T("sc_st_cov"), "amb": "⚠ " + T("sc_st_amb"), "ok": "✅"}.get(p.get("st"), "")
            tk.Label(info, text="× %s   %s" % (p.get("n") if p.get("n") is not None else "?", st), bg=C["card"], fg=C["text"], font=(FONT, 10, "bold")).pack(anchor="w")
            if p.get("st") == "cov":                          # verdeckt (Meldung im Bild) -> nicht mit falschem Bild anlernen
                tk.Label(info, text=T("sc_cov_hint"), bg=C["card"], fg="#fbbf24", font=(FONT, 9), wraplength=px(560), justify="left").pack(anchor="w")
                continue
            v = {"cat": tk.StringVar(value=e0.get("cat") or "other"), "name": tk.StringVar(value=e0.get("name") or ""), "val": tk.StringVar(value=str(e0.get("val") or "")),
                 "kind": tk.StringVar(value=e0.get("kind") or "bp"), "slot": tk.StringVar(value=e0.get("slot") or ""), "item": tk.StringVar(value=e0.get("item") or "")}
            ctrl = tk.Frame(info, bg=C["card"]); ctrl.pack(fill="x")

            def fill(ctrl=ctrl, v=v):
                for w_ in ctrl.winfo_children():
                    w_.destroy()
                f1 = Flow(ctrl, C["card"], gap=6, vgap=4); f1.pack(fill="x", pady=(px(4), 0))
                cats = [(k, "%s %s" % (ic, T(lb))) for k, ic, lb, _vl in self.SCAN_CATS]
                f1.add(DropDown(f1, dict(cats).get(v["cat"].get(), "?"), cats, v["cat"].get(), lambda k: (v["cat"].set(k), fill()), rows=14))
                f1.add(tk.Label(f1, text=T("sc_name"), bg=C["card"], fg=C["muted"], font=(FONT, 8)))
                f1.add(entry(f1, v["name"], 22))
                f2 = Flow(ctrl, C["card"], gap=6, vgap=4); f2.pack(fill="x", pady=(px(4), 0))
                vl = dict((k, vlb) for k, _i, _l, vlb in self.SCAN_CATS).get(v["cat"].get())
                if vl:
                    f2.add(tk.Label(f2, text=T(vl), bg=C["card"], fg=C["muted"], font=(FONT, 8)))
                    f2.add(entry(f2, v["val"], 10))
                if v["cat"].get() in ("bp", "bp_chest"):
                    kinds = [("bp", T("sc_whole")), ("fr", T("sc_frag"))]
                    f2.add(DropDown(f2, dict(kinds).get(v["kind"].get(), "?"), kinds, v["kind"].get(), lambda k: (v["kind"].set(k), fill())))
                    if v["cat"].get() == "bp_chest":
                        slots = [(k, T(lb)) for k, lb in self.SCAN_SLOTS]
                        f2.add(DropDown(f2, dict(slots).get(v["slot"].get(), "?"), slots, v["slot"].get(), lambda k: (v["slot"].set(k), fill())))
                    cur = dict(bp_opts).get(v["item"].get(), bp_opts[0][1])
                    f2.add(DropDown(f2, cur[:34], bp_opts, v["item"].get(),
                                    lambda k: (v["item"].set(k), v["name"].set(v["name"].get() or dict(bp_opts).get(k, "").split(" · ")[-1]), fill()), rows=14))
                    if not bpitems:
                        f2.add(tk.Label(f2, text=T("sc_bp_sync"), bg=C["card"], fg=C["dim"], font=(FONT, 8)))
            fill()
            rows.append((p, v))
        top._rows = rows
        bar = tk.Frame(top, bg=C["bg"]); bar.pack(fill="x", padx=px(14), pady=px(10))

        def save():
            cat_ = self.scan_cat(); L = cat_.setdefault("items", [])
            n_ok = 0
            for p, v in rows:
                if p.get("st") == "cov" or (not v["name"].get().strip() and v["cat"].get() not in ("ignore",)):
                    continue
                try:
                    val = float(str(v["val"].get()).replace(",", ".")) if v["val"].get().strip() else 0
                except ValueError:
                    val = 0
                e = next((x for x in L if x["id"] == p.get("eid")), None) if p.get("st") in ("amb", "ok") else None
                if e is None:
                    # gleich aussehende Eintraege bekommen eine Reihenfolge (wie im Lager)
                    same = [x for x in L if min((scan_dist(p["sig"], s) for s in x.get("sigs") or []), default=999) < 3]
                    e = {"id": "s%d" % int(time.time() * 1000 + len(L)), "sigs": [p["sig"]], "ord": len(same)}
                    L.append(e)
                elif all(scan_dist(p["sig"], s) > 2 for s in e.get("sigs") or []):
                    e.setdefault("sigs", []).append(p["sig"]); e["sigs"] = e["sigs"][-4:]
                e.update({"cat": v["cat"].get(), "name": v["name"].get().strip(), "val": val, "kind": v["kind"].get(), "slot": v["slot"].get(), "item": v["item"].get()})
                p["eid"], p["st"] = e["id"], "ok"
                n_ok += 1
            self.scan_cat_save()
            self.flash("🧠 " + T("sc_learned", n=n_ok))
            top.destroy(); self.render()
        Btn(bar, "💾 " + T("sc_save_learn"), save, "gold").pack(side="left")
        Btn(bar, "✕ " + T("sc_close"), top.destroy, "ghost").pack(side="left", padx=px(8))

    # ----- Bereiche fuer Text-Ansichten anlernen (Gems, AP, Ressourcen, VIP) -----
    def scan_teach_regions(self, view, im):
        T = self.t
        if im is None:
            im, err = scan_capture()
            if im is None:
                self.flash("⚠ " + T(err)); return
        top = tk.Toplevel(self.root); top.title("✏ " + T("sc_regions")); top.configure(bg=C["bg"])
        W, H = im.size
        k = min(px(900) / W, px(560) / H, 1.0)
        sw, sh = int(W * k), int(H * k)
        from PIL import Image
        buf = _io.BytesIO(); im.resize((sw, sh), Image.BILINEAR).save(buf, "PNG")
        import base64
        ph = tk.PhotoImage(data=base64.b64encode(buf.getvalue()).decode("ascii")); top._ph = ph
        im = None                                             # Bild nur fuer dieses Fenster im Speicher
        left = tk.Frame(top, bg=C["bg"]); left.pack(side="left", fill="y", padx=px(10), pady=px(10))
        cv = tk.Canvas(top, width=sw, height=sh, bg="#000", highlightthickness=0, cursor="crosshair"); cv.pack(side="left", padx=px(10), pady=px(10))
        cv.create_image(0, 0, image=ph, anchor="nw")
        regs = self.cfg.setdefault("scan_regions", {})
        state = {"view": view or "gems", "field": None, "rect": None, "x0": 0, "y0": 0}

        def fields():
            return next((f for vk, _i, f in self.SCAN_VIEWS if vk == state["view"]), [])

        def draw():
            cv.delete("r")
            for fk, lab, _t in fields():
                r = (regs.get(state["view"]) or {}).get(fk)
                if r:
                    col = C["gold"] if fk == state["field"] else C["good"]
                    cv.create_rectangle(r[0] * sw, r[1] * sh, r[2] * sw, r[3] * sh, outline=col, width=2, tags="r")
                    cv.create_text(r[0] * sw + 3, r[1] * sh - 2, text=T(lab), anchor="sw", fill=col, font=(FONT, 8, "bold"), tags="r")
            for w_ in left.winfo_children():
                w_.destroy()
            tk.Label(left, text=T("sc_reg_info"), bg=C["bg"], fg=C["dim"], font=(FONT, 8), wraplength=px(220), justify="left").pack(anchor="w", pady=(0, px(8)))
            vr = Flow(left, C["bg"], gap=4, vgap=4); vr.pack(fill="x", pady=(0, px(8)))
            for vk, ic, _f in self.SCAN_VIEWS:
                vr.add(Chip(vr, ic + " " + T("sc_v_" + vk), state["view"] == vk, lambda vk=vk: (state.update(view=vk, field=None), draw())))
            for fk, lab, _t in fields():
                have = bool((regs.get(state["view"]) or {}).get(fk))
                Chip(left, ("✅ " if have else "▫ ") + T(lab), state["field"] == fk, lambda fk=fk: (state.update(field=fk), draw())).pack(anchor="w", pady=px(2))
            Btn(left, "💾 " + T("sc_reg_done"), lambda: (save_cfg(self.cfg), top.destroy(), self.flash("✏ " + T("sc_reg_saved"))), "gold", small=True).pack(anchor="w", pady=(px(12), 0))

        def down(e):
            if not state["field"]:
                self.flash(T("sc_reg_pick")); return
            state.update(x0=e.x, y0=e.y)
            state["rect"] = cv.create_rectangle(e.x, e.y, e.x, e.y, outline=C["gold"], width=2)

        def move(e):
            if state["rect"]:
                cv.coords(state["rect"], state["x0"], state["y0"], e.x, e.y)

        def up(e):
            if not state["rect"]:
                return
            x0, x1 = sorted((state["x0"], e.x)); y0, y1 = sorted((state["y0"], e.y))
            cv.delete(state["rect"]); state["rect"] = None
            if x1 - x0 < 6 or y1 - y0 < 4:
                return
            regs.setdefault(state["view"], {})[state["field"]] = [round(x0 / sw, 4), round(y0 / sh, 4), round(x1 / sw, 4), round(y1 / sh, 4)]
            fl = [f[0] for f in fields()]
            i = fl.index(state["field"]) if state["field"] in fl else -1
            state["field"] = fl[i + 1] if 0 <= i < len(fl) - 1 else None    # gleich zum naechsten Feld
            draw()
        cv.bind("<ButtonPress-1>", down); cv.bind("<B1-Motion>", move); cv.bind("<ButtonRelease-1>", up)
        state["field"] = fields()[0][0] if fields() else None
        draw()

    # ----- Pilot-Modus (Startseite) -----
    def pilot_set(self, on=None, gid=None):
        if gid is not None:
            self.cfg["pilot_gid"] = str(gid)
        if on is not None:
            self.cfg["pilot_on"] = bool(on) and bool(self.cfg.get("pilot_gid"))
        save_cfg(self.cfg); self._sig = None; self._web_due = 0
        try:
            self.overlay._drawn = None
        except Exception:
            pass
        self._side_acc_key = None; self.side_acc_draw()
        self.render()

    def pilot_name(self):
        if self.cfg.get("pilot_on") and self.cfg.get("pilot_gid"):
            return self.acc_name(str(self.cfg["pilot_gid"]))
        return None

    def pilot_bar(self, parent, bg):
        T = self.t
        bar = tk.Frame(parent, bg=bg)
        v = tk.BooleanVar(value=bool(self.cfg.get("pilot_on")))
        Toggle(bar, "🎮 " + T("pilot_mode"), v, lambda: self.pilot_set(on=v.get())).pack(side="left")
        mg = self.main_gid()
        items = [(vv, t) for vv, t in self.acc_items() if str(vv).isdigit() and str(vv) != str(mg)]
        cur = str(self.cfg.get("pilot_gid") or "")
        lab = next((t for vv, t in items if str(vv) == cur), T("pilot_pick"))
        DropDown(bar, lab[:28], items or [("", T("pilot_none"))], cur, lambda g: self.pilot_set(gid=g, on=True) if g else None).pack(side="left", padx=px(8))
        if self.pilot_name():
            tk.Label(bar, text="%s → %s" % (T("pilot_piloting"), self.pilot_name()), bg=bg, fg="#c4b5fd", font=(FONT, 10, "bold")).pack(side="left", padx=px(6))
        return bar

    # ---------- v1.8.6: AoO-Replays ----------
    def aoo_when(self, m):
        t0, t1 = (m.get("t0") or 0) / 1000.0, (m.get("t1") or 0) / 1000.0
        if not t0:
            return datetime.fromtimestamp(m.get("mt") or 0).strftime("%d.%m.%Y %H:%M")
        d = datetime.fromtimestamp(t0)
        s = "%s %s %s" % (self.t("wd_%d" % d.weekday()), d.strftime("%d.%m.%Y"), d.strftime("%H:%M"))
        if t1:
            s += "–" + datetime.fromtimestamp(t1).strftime("%H:%M")
        return s

    def aoo_vs(self, m, short=False):
        al = m.get("al") or []
        if not al:
            return "#" + m["id"]
        if short:
            return " vs ".join(a.get("tag") or "?" for a in al[:2])
        return "  vs  ".join("[%s] %s" % (a.get("tag") or "?", a.get("name") or "") for a in al[:2])

    def aoo_mm(self, s):
        return "%d:%02d" % (int(s) // 60, int(s) % 60)

    def aoo_open(self, ids):
        """Website im Browser oeffnen – sie holt sich die Dateien ueber die Bruecke und liest sie selbst aus."""
        if not ids:
            return
        if not self.aoobridge.start():
            self.flash("⚠ " + self.t("aoo_bridge_err")); return
        import webbrowser
        webbrowser.open(self.aoobridge.url(ids))
        self.flash("🌐 " + self.t("aoo_opened"))
        self.aoorec.have_t = time.time() - 50                       # gleich danach nachschauen, ob es angekommen ist

    def aoo_new_found(self, m):
        if not self.cfg.get("aoo_note", True):
            return
        try:
            self.toast.show_msg("🏛", self.t("aoo_new"), "%s · %s" % (self.aoo_vs(m, True), self.aoo_when(m)), "#c4b5fd", "boss")
        except Exception as ex:
            log("aoo note: %s" % ex)

    def aoo_ui_loop(self):
        self.root.after(1500, self.aoo_ui_loop)
        try:
            if self.aool:
                self._ov_rects = [(w.winfo_rootx(), w.winfo_rooty(), w.winfo_rootx() + w.winfo_width(), w.winfo_rooty() + w.winfo_height())
                                  for w in [self.root] + self.root.winfo_children() if isinstance(w, (tk.Tk, tk.Toplevel)) and w.winfo_ismapped()
                                  and (w is self.root or (w.overrideredirect() and w.winfo_width() < self.root.winfo_screenwidth() * 0.8))]
            self.aool_auto()                                 # v1.9.0: angeschautes Match -> Match-Overlay
        except Exception as ex:
            log("aool_auto: %s" % ex)
        v = self.aoorec.ver
        if v != getattr(self, "_aoo_drawn", None):
            self._aoo_drawn = v
            if self.page == "aoo" and not self._typing():
                ms = list(self.aoorec.matches)
                struct = tuple((m["id"], bool(m.get("live")), bool(m.get("done")), bool(m.get("al")), m["id"] in (self.aoorec.have or {})) for m in ms)
                if struct == getattr(self, "_aoo_struct", None):    # v1.9.1: nichts Neues -> kein Neuaufbau (war jede Minute ~0,3 s Ruckeln)
                    if getattr(self, "_aoo_livew", None):
                        self.aoo_live_upd(ms)               # nur Fortschritt geaendert -> Karte oben direkt aktualisieren
                else:
                    self._aoo_struct = struct
                    self.render()

    def _typing(self):
        try:
            return isinstance(self.root.focus_get(), (tk.Entry, tk.Text))
        except Exception:
            return False

    def aoo_ov_line(self):
        """Overlay: beim Anschauen eines Replays Fortschritt + Luecken."""
        if not self.cfg.get("aoo_live_ov", True):
            return []
        m = next((x for x in self.aoorec.matches if x.get("live")), None)
        if not m:
            return []
        T = self.t
        txt = "🏛 %s · %s/%d %s" % (self.aoo_vs(m, True), fmt_dec(m["mins"], self.cfg["lang"]).rstrip("0").rstrip(",.") or "0",
                                    m["exp"] * AOO_PART_S // 60, T("aoo_min"))
        if m.get("done"):
            return [(txt, "✅", C["good"])]
        return [(txt, "⚠ %d %s" % (len(m["miss"]), T("aoo_gaps")) if m["miss"] else T("aoo_loading"), "#fbbf24")]

    # ---------- v1.9.0: AoO-Match-Overlay ----------
    def aool_load(self, mid, quiet=False):
        """Match entschluesseln (im Hintergrund) und im Match-Overlay zeigen."""
        m = next((x for x in self.aoorec.matches if x["id"] == mid), None)
        if not m:
            return
        if getattr(self, "_aool_busy", False):
            return
        self._aool_busy = True
        if not quiet:
            self.flash("🏛 " + self.t("al_loading"))

        def work():
            R = None
            try:
                R = aoo_live_load(m["dir"], mid, bool(m.get("live")))
            except Exception as ex:
                log("aool build: %s" % ex)

            def done():
                self._aool_busy = False
                if not R:
                    self.flash("⚠ " + self.t("al_fail")); return
                old = self.aool if self.aool and self.aool.get("id") == mid else None
                self.aool = {"id": mid, "R": R, "mt": m.get("mt"), "speed": (old or {}).get("speed", 1),
                             "sync": (old or {}).get("sync"), "paused": (old or {}).get("paused", False), "ocr": (old or {}).get("ocr")}
                if not old:
                    self.clk_reset()                         # neues Match -> Uhr neu suchen
                self.cfg["overlay"]["aool_last"] = mid; save_cfg(self.cfg)
                self.aool_wins()
                if self.page == "aoo":
                    self._aoo_struct = None; self.render()
            self.root.after(0, done)
        threading.Thread(target=work, daemon=True).start()

    def aool_wins(self):
        """Match-Overlay + Live-Feed nach den Schaltern zeigen und neu zeichnen."""
        ov, on = self.cfg["overlay"], bool(self.aool) and self.ov_on() and not getattr(self, "compact", False)
        self.aoolwin.show(on and ov.get("aool_win", True)); self.aoofwin.show(on and ov.get("aoof_win", True))
        self.aoolwin.draw(True); self.aoofwin.draw(True)

    def aool_opt(self, key, val):
        self.set_opt(key, val)
        self.aool_wins()
        if key == "aool_ocr":
            self.clk_reset()
        if self.page == "aoo":
            self._aoo_struct = None; self.render()

    def aool_zone(self, R, z):
        """Gebaeude-Nr. -> (Name, Seite 0/1/-1). -1 = freies Feld, -2 = Startbasis."""
        if z == -2:
            return self.t("af_home"), -1
        if not isinstance(z, int) or not 0 <= z < len(R["bd"]):
            return self.t("af_field"), -1
        cfg = R["bd"][z][0]
        return (self.t("af_ark") if cfg == 48 else AOO_BLD.get(cfg, ("?",))[0]), (R.get("bs") or {z: -1})[z]

    def aool_close(self):
        self.aool = None
        self.aoolwin.show(False); self.aoofwin.show(False)
        if self.page == "aoo":
            self._aoo_struct = None; self.render()

    def aool_mode(self):
        L = self.aool or {}
        if not L.get("sync"):
            return "end"
        if L.get("paused"):
            return "pause"
        return "ocr" if L.get("ocr") and time.time() - L["ocr"] < 20 else "sync"

    def aool_t(self):
        """Aktuelle Replay-Zeit (Zehntelsekunden ab Dateistart)."""
        L = self.aool
        if not L or not L.get("R"):
            return 0
        dur = L["R"]["dur"]
        s = L.get("sync")
        if not s:
            return dur
        t = s[1] if L.get("paused") else s[1] + (time.time() - s[0]) * 10 * float(L.get("speed", 1))
        return int(max(0, min(dur, t)))

    def aool_sync(self, secs_left, src="hand", tc=None):
        """Replay-Uhr im Spiel (zaehlt rueckwaerts, z. B. 48:25 = 2905 s) -> Overlay laeuft ab hier mit. tc = wann das Bild gemacht wurde."""
        L = self.aool
        if not L:
            return
        now = time.time(); tc = tc or now
        t = int(round((3600 - secs_left) * 10)) + AOO_CLOCK_OFF
        if src == "ocr":
            prev = L.get("ocr_prev")
            L["ocr_prev"], L["ocr"] = (tc, t), now
            keep = False
            if prev and tc - prev[0] > 1.5:
                if abs(t - prev[1]) <= 1:
                    L["paused"] = True                       # Uhr steht -> Pause im Spiel
                elif t > prev[1]:
                    was = L.get("paused"); L["paused"] = False
                    rate = (t - prev[1]) / 10.0 / (tc - prev[0])
                    sp = min((1, 2, 4, 8), key=lambda x: abs(x - rate))
                    if abs(sp - rate) < max(0.4, sp * 0.3):
                        if L.get("ocr_sp") == sp or not L.get("sync"):
                            L["speed"] = sp                  # erst wenn zweimal gleich gemessen
                        L["ocr_sp"] = sp
                    if not was and L.get("sync"):
                        soll = L["sync"][1] + (tc - L["sync"][0]) * 10 * float(L.get("speed", 1))
                        keep = abs(soll - t) <= 11 * max(1.0, float(L.get("speed", 1)) / 2)     # Uhr zeigt nur ganze Sekunden -> nicht zittern
            if keep:
                return
            L["sync"] = (tc, t)
        else:
            L["paused"] = False
            L["sync"], L["ocr_prev"] = (tc, t), None
        self.aoolwin.draw(True); self.aoofwin.draw(True)

    def aool_speed(self, sp):
        L = self.aool
        if not L:
            return
        if L.get("sync"):
            L["sync"] = (time.time(), self.aool_t())
        L["speed"] = sp
        self.aoolwin.draw(True); self.aoofwin.draw(True)
        if self.page == "aoo":
            self._aoo_struct = None; self.render()

    def aool_toggle_pause(self):
        L = self.aool
        if not L:
            return
        if not L.get("sync"):
            L["sync"] = (time.time(), 0)
        L["sync"] = (time.time(), self.aool_t())
        L["paused"] = not L.get("paused")
        self.aoolwin.draw(True); self.aoofwin.draw(True)
        if self.page == "aoo":
            self._aoo_struct = None; self.render()

    def aool_end(self):
        if self.aool:
            self.aool["sync"] = None; self.aool["paused"] = False; self.aool["ocr"] = self.aool["ocr_prev"] = None
            self.aoolwin.draw(True); self.aoofwin.draw(True)
            if self.page == "aoo":
                self._aoo_struct = None; self.render()

    def aool_evtext(self, e, R):
        T, k = self.t, e[1]
        al = R["al"]
        tg = lambda i: "[%s]" % al[i]["tag"] if isinstance(i, int) and 0 <= i < len(al) else "?"
        col = lambda i: AooLiveWin.COL[i] if i in (0, 1) else C["muted"]
        bn = lambda bi: self.aool_zone(R, bi)[0]
        if k == "fight":
            sd = self.aool_zone(R, e[2])[1]
            return "💥 " + T("al_e_fight", b=bn(e[2]) + (" (%s)" % al[sd]["tag"] if 0 <= sd < len(al) else ""), n=e[3], m=e[4]), C["gold"]
        if k in ("flag0", "flag1"):
            return "🚩 " + T("al_e_" + k), "#fde68a"
        if k == "ph":
            return "📯 " + T("al_e_ph", n=e[2]), "#fde68a"
        if k in ("fb", "occ", "chg"):
            return T("al_e_" + k, a=tg(e[2]), b=bn(e[3])), col(e[2])
        if k == "ark1":
            return T("al_e_ark1", n=(e[3] or "?")[:16], a=tg(e[2])), "#fde68a"
        if k == "ark2":
            return T("al_e_ark2", a=tg(e[2])), "#fde68a"
        if k == "sk":
            sk = AOO_SKILL.get(e[3], ("Skill %s" % e[3], "Skill %s" % e[3]))[0 if self.cfg["lang"] == "de" else 1]
            return "✨ %s%s: %s" % (tg(e[2]), (" " + e[4][:14]) if e[4] else "", sk), col(e[2])
        if k == "boss":
            return "👹 " + T("al_e_boss"), "#c4b5fd"
        if k == "bossk":
            return "👹 " + T("al_e_bossk", a=tg(e[2]), w=e[3]), col(e[2])
        if k == "tp":
            return "🌀 %s %s" % (e[3][:16], T("al_e_tp")), col(e[2])
        return str(k), C["muted"]

    def clk_reset(self, box=False):
        """Uhr von vorn suchen (box=True: auch den gemerkten Platz vergessen)."""
        if box:
            self.cfg["overlay"].pop("aool_clk", None); save_cfg(self.cfg)
        self._clk = {"state": "search", "txt": "", "t": 0, "tries": 0, "lock": None, "saved": not box, "find": ClockFinder(), "miss": 0}

    def clk_watched(self):
        """Wird das geladene Match gerade (seit hoechstens 75 Min.) angeschaut? „Nochmal suchen“ gilt immer als ja."""
        if self._clk.get("force"):
            return True
        m = next((x for x in self.aoorec.matches if self.aool and x["id"] == self.aool["id"]), None)
        return bool(m and time.time() - max(m.get("smt") or 0, m.get("mt") or 0) < 4500)

    def clk_pick(self):
        """Uhr-Bereich im Spielbild mit der Maus markieren."""
        def got(im, why):
            if im is None:
                self.flash("⚠ " + self.t(why if why in ("scan_nowin", "scan_covered", "scan_fail") else "scan_fail")); return

            def done(rel):
                if rel:
                    self.cfg.setdefault("scan_snip", {})["aool_clock"] = [round(x, 4) for x in rel]
                    self.cfg["overlay"]["aool_ocr"] = True; save_cfg(self.cfg)
                    self.clk_reset()
                if self.page == "aoo":
                    self._aoo_struct = None; self.render()
            self.snip(im, "aool_clock", done)
        self.capture_hidden(got)

    def clk_unpick(self):
        (self.cfg.get("scan_snip") or {}).pop("aool_clock", None); save_cfg(self.cfg)
        self.clk_reset(True)
        if self.page == "aoo":
            self._aoo_struct = None; self.render()

    def clk_status(self):
        """(text, farbe) – was die Uhr-Erkennung gerade macht."""
        T, K = self.t, self._clk
        if not self.cfg["overlay"].get("aool_ocr", True):
            return T("ck_off"), C["dim"]
        st, ago = K.get("state"), int(max(0, time.time() - (K.get("t") or time.time())))
        if st == "lock":
            return "✔ " + T("ck_lock", c=K.get("txt") or "–", s=ago), C["good"]
        if st == "score":
            return "✔ " + T("ck_score", c=K.get("txt") or "–", s=ago), C["good"]
        if st in ("scan_nowin", "scan_covered"):
            return "⚠ " + T("ck_" + st), "#fbbf24"
        if st == "noocr":
            return "⚠ " + T("ck_noocr"), C["bad"]
        if st == "stop":
            return "⚠ " + T("ck_stop"), "#fbbf24"
        if st == "wait":
            return "⏳ " + T("ck_wait"), C["dim"]
        return "🔎 " + T("ck_search", n=K.get("tries", 0)), C["gold"]

    def clk_step(self, ocr):
        """Ein Durchgang der Uhr-Erkennung (Hintergrund). Rueckgabe: Sekunden bis zum naechsten."""
        L, K = self.aool, self._clk
        if not L or not L.get("R") or not self.cfg["overlay"].get("aool_ocr", True) or not (self.aoolwin.win or self.aoofwin.win):
            K["state"] = "off"
            return 2.0
        if K.get("state") == "stop":
            return 2.0
        if getattr(self, "_scan_busy", False):
            return 2.0
        if "find" not in K:
            self.clk_reset(); K = self._clk
        SCAN_EXTRA_TITLE["t"] = self.cfg.get("scan_title") or ""
        im, tc, why = clock_capture(self._ov_rects)
        if im is None:
            K["state"] = why
            return 4.0
        if K["state"] in ("scan_nowin", "scan_covered", "off", "wait"):
            K["state"] = "lock" if K.get("lock") else "search"
        R, W, H = L["R"], im.width, im.height
        fix = (self.cfg.get("scan_snip") or {}).get("aool_clock")
        lk = K.get("lock")
        if not lk and fix:
            lk = K["lock"] = {"box": list(fix), "el": None, "fix": True, "new": True}
        elif not lk and K.get("saved") and self.clk_watched():      # Platz vom letzten Mal zuerst probieren
            K["saved"] = False
            sv = self.cfg["overlay"].get("aool_clk")
            if sv:
                lk = K["lock"] = {"box": list(sv["box"]), "el": sv.get("el"), "new": True}
        if lk:
            b = lk["box"]; w_, h_ = b[2] - b[0], b[3] - b[1]
            g = (0.04, 0.10) if lk.get("fix") else (0.7, 0.7)
            bx = (max(0.0, b[0] - w_ * g[0]), max(0.0, b[1] - h_ * g[1]), min(1.0, b[2] + w_ * g[0]), min(1.0, b[3] + h_ * g[1]))
            tw = max(420, min(1600, int((bx[2] - bx[0]) * W * 3)))
            h1, _n, _x, _ok = clock_read(ocr, im, [bx], False, target_w=tw)
            h2, _n, _x, _ok = clock_read(ocr, im, [bx], True, target_w=tw)
            if ocr.noocr:
                K["state"] = "noocr"; return 30.0
            hits = h1 or h2
            if h1 and h2 and not {h[0] for h in h1} & {h[0] for h in h2}:      # 48:25 oder 43:25? -> was zur laufenden Zeit passt, sonst diesmal auslassen
                near = [h for h in h1 + h2 if L.get("ocr") and time.time() - L["ocr"] < 30 and
                        abs((3600 - (3600 - h[0] if lk.get("el") else h[0])) * 10 + AOO_CLOCK_OFF - self.aool_t()) < 60 + 60 * float(L.get("speed", 1))]
                hits = near[:1]
            elif h1 and h2:
                hits = [h for h in h1 if h[0] in {q[0] for q in h2}]
            if hits:
                hx = lambda h: abs((h[2][0] + h[2][2]) / 2 - (b[0] + b[2]) / 2) + abs((h[2][1] + h[2][3]) / 2 - (b[1] + b[3]) / 2)
                secs, kind = min(hits, key=lambda h: (h[1] != "el", hx(h)))[:2]
                hist = lk.setdefault("h", []); hist.append((tc, secs)); del hist[:-4]
                if kind == "el":
                    lk["el"] = True
                elif lk.get("el") is None or (lk.get("fix") and len(hist) >= 3):
                    d = [y1[1] - y0[1] for y0, y1 in zip(hist, hist[1:])]
                    if d and all(0 < v < 90 for v in d) and len(d) >= 2:
                        lk["el"] = True                      # zaehlt hoch -> vergangene Zeit
                    elif d and all(-90 < v < 0 for v in d):
                        lk["el"] = False
                K["miss"] = 0; lk["new"] = False
                lk["n"] = lk.get("n", 0) + 1
                if lk["n"] % 5 == 2:                         # ab und zu mit dem Punktestand gegenpruefen (falsch gelesene Ziffer / falscher Countdown)
                    y0 = max(0.0, (b[1] + b[3]) / 2 - 0.12); row = [(x0, y0, x1, min(1.0, y0 + 0.24)) for x0, x1 in ((0.0, 0.4), (0.3, 0.7), (0.6, 1.0))]
                    _h, nums, _x, _ok = clock_read(ocr, im, row)
                    t_s = self.clk_score(R, nums)
                    left = 3600 - secs if lk.get("el") else secs
                    if t_s is not None and abs((3600 - left) - t_s) > 12:
                        lk["bad"] = lk.get("bad", 0) + 1
                        log("aool uhr: Uhr %02d:%02d passt nicht zum Punktestand (%02d:%02d)" % (*divmod(int(left), 60), *divmod(int(3600 - t_s), 60)))
                        self.clk_got(3600 - t_s, False, tc, "score")
                        if lk["bad"] >= 2 and not lk.get("fix"):       # falscher Countdown -> neu suchen
                            K["lock"], K["state"], K["tries"], K["find"] = None, "score", 0, ClockFinder()
                        return 3.0
                    if t_s is not None:
                        lk["bad"] = 0
                self.clk_got(secs, bool(lk.get("el")), tc, "lock")
                return 3.0
            K["miss"] = K.get("miss", 0) + 1
            if K["miss"] >= (4 if lk.get("new") else 10) and not lk.get("fix"):
                K["lock"], K["miss"], K["state"], K["tries"] = None, 0, "search", 0
                return 1.0
            if K["miss"] >= 60:
                K["state"] = "stop"; log("aool uhr: im gewaehlten Bereich ist keine Uhr lesbar")
            elif K["miss"] >= 4:
                K["state"] = "wait"
            return 3.0 if K["miss"] < 10 else 8.0
        # Suche im ganzen Fenster
        n = K["tries"] = K.get("tries", 0) + 1
        tiles = clock_tiles(W, H, n - 1)
        hits, nums, txts, ok = clock_read(ocr, im, tiles, bw=n % 2 == 1)
        if ocr.noocr:
            K["state"] = "noocr"; return 30.0
        t_s = self.clk_score(R, nums)
        g = K["find"].feed(tc, hits, t_s)
        if g and t_s is None and not self.clk_watched():     # Match nur geladen, aber nicht angeschaut -> irgendein Countdown in der Stadt ist NICHT die Replay-Uhr
            g = None
        if g:
            secs, el, box = g
            K["lock"] = {"box": [round(v, 4) for v in box], "el": el, "h": [(tc, secs)]}
            K["miss"] = 0
            self.cfg["overlay"]["aool_clk"] = {"box": K["lock"]["box"], "el": el}
            log("aool uhr: gefunden bei %s (%s) im Bild %dx%d, Versuch %d" % (K["lock"]["box"], "vergangen" if el else "Restzeit", W, H, n))
            self.root.after(0, lambda: save_cfg(self.cfg))
            self.clk_got(secs, el, tc, "lock")
            return 2.5
        if t_s is not None:                                  # keine Uhr lesbar, aber der Punktestand passt genau zu einem Zeitpunkt
            self.clk_got(3600 - t_s, False, tc, "score")
            K["tries"] = min(K["tries"], 20)
            return 3.0
        if K.get("state") == "score" and time.time() - (K.get("t") or 0) > 25:
            K["state"] = "search"
        if n in (3, 20):
            zz = re.findall(r"[\dOoIl|]{1,4}(?:\s?[:;.,/]\s?[\dOoIl|]{1,3})+", "  ".join(txts))
            log("aool uhr: Versuch %d, Bild %dx%d, Text %s, gelesen: %s" % (n, W, H, "ja" if ok else "nein", " ¦ ".join(zz[:25]) or "keine Zeiten"))
        if n >= 60:
            K["state"] = "stop"; log("aool uhr: nach %d Versuchen nichts gefunden" % n)
        return 2.5 if n < 25 else 7.0

    def clk_score(self, R, nums):
        """Stehen beide Punktestaende im Bild? Jedes Zahlenpaar kommt im Match nur einmal vor -> Spielzeit in Sekunden (sonst None)."""
        if len(nums) < 2:
            return None
        mp = R.get("_sm")
        if mp is None:
            mp = {}
            for i, (t, a, b) in enumerate(R["sc"]):
                if a >= 100 and b >= 100 and a != b:
                    nx = next((q[0] for q in R["sc"][i + 1:i + 4] if q[0] > t), t)
                    if nx > t:                               # nur Staende, die auch wirklich stehen bleiben (beide Teams gebucht)
                        mp[(a, b)] = (t + min(nx - t, 60) / 2.0 - AOO_CLOCK_OFF) / 10.0
            R["_sm"] = mp
        ns = list(dict.fromkeys(nums))[:60]
        f = {mp[(a, b)] for a in ns for b in ns if a != b and (a, b) in mp}
        return f.pop() if len(f) == 1 else None

    def clk_got(self, secs, el, tc, how):
        """Uhrzeit gelesen -> pruefen (Spruenge erst beim zweiten Mal glauben) und Overlay stellen."""
        L, K = self.aool, self._clk
        left = 3600 - secs if el else secs
        t = (3600 - left) * 10 + AOO_CLOCK_OFF
        if L and L.get("ocr") and L.get("sync") and time.time() - L["ocr"] < 20:
            if abs(t - self.aool_t()) > 40 + 60 * float(L.get("speed", 1)):
                pd, K["pend"] = K.get("pend"), (tc, t)
                if not pd or not -0.05 <= (t - pd[1]) / max(1.0, (tc - pd[0]) * 10) <= 10:
                    return
        K["pend"] = None
        K["state"], K["t"], K["txt"] = how, time.time(), "%02d:%02d" % (int(left) // 60, int(left) % 60)
        self.root.after(0, lambda: self.aool_sync(left, "ocr", tc))

    def aool_ocr_loop(self):
        """v1.9.1: Replay-Uhr selbst finden und mitlaufen (nur Bild vom RoK-Fenster, Texterkennung von Windows, nichts wird gespeichert oder gesendet)."""
        ocr, last = ClockOcr(), ""
        while True:
            try:
                w = self.clk_step(ocr)
            except Exception as ex:
                w = 6.0
                log("aool uhr: %s %s" % (type(ex).__name__, ex))
            st = self._clk.get("state")
            if st != last and not (st == "off" and last in ("", "off")):
                log("aool uhr: %s" % st)
            last = st
            if ocr.p and time.time() - ocr.used > 60:
                ocr.close()                                  # Hilfs-Prozess beenden, wenn er nicht gebraucht wird
            time.sleep(w)

    def aool_auto(self):
        """Gerade angeschautes Match automatisch ins Match-Overlay (beim ersten Anschauen oder wenn das Spiel Dateien schreibt)."""
        if not self.cfg["overlay"].get("aool_auto", True):
            return
        w = [m for m in self.aoorec.matches if m.get("live") or m.get("watch")]
        if not w:
            return
        m = max(w, key=lambda x: x.get("smt") or x.get("mt") or 0)
        L = self.aool
        if L and L.get("id") == m["id"]:
            if self._clk.get("state") == "stop" and m.get("smt", 0) > getattr(self, "_clk_smt", 0) + 60:
                self.clk_reset()                             # Match wird nochmal angeschaut -> Uhr wieder suchen
            self._clk_smt = m.get("smt", 0)
            if m.get("live") and (m.get("mt") or 0) > (L.get("mt") or 0) + 25 and not getattr(self, "_aool_busy", False):
                self.aool_load(m["id"], quiet=True)          # Replay laedt noch -> alle ~30 s neu einlesen
            return
        self.aool_load(m["id"], quiet=True)

    def aool_line(self):
        L, T, lang = self.aool, self.t, self.cfg["lang"]
        t = self.aool_t(); S = aoo_live_at(L["R"], t); rem = max(0, 3600 - (t - AOO_CLOCK_OFF) / 10.0)
        return "%s  ·  %02d:%02d  ·  %s : %s" % ({"end": "🏁 " + T("al_m_end"), "sync": "⏱ " + T("al_m_sync"), "ocr": "👁 " + T("al_m_ocr"),
                                                  "pause": "⏸ " + T("al_m_pause")}[self.aool_mode()], int(rem) // 60, int(rem) % 60,
                                                 fmt_num_full(S["score"][0], lang), fmt_num_full(S["score"][1], lang))

    def aool_card_upd(self):
        """Jede Sekunde: Zeit, Punkte und Uhr-Status in der Karte (ohne Neuaufbau der Seite)."""
        w = getattr(self, "_aool_lbl", None)
        if self.page != "aoo" or not w:
            return
        try:
            tx = self.aool_line()
            if w[0].cget("text") != tx:
                w[0].configure(text=tx)
            tx, col = self.clk_status()
            if w[1].cget("text") != tx or str(w[1].cget("fg")) != col:
                w[1].configure(text=tx, fg=col)
        except tk.TclError:
            self._aool_lbl = None

    def aool_card(self, body):
        """Steuerung von Match-Overlay + Live-Feed oben auf der AoO-Replay-Seite."""
        T, ov = self.t, self.cfg["overlay"]
        L = self.aool
        self._aool_lbl = None
        o, c = card(body, "📺 " + T("al_title")); o.pack(fill="x", pady=(0, px(10)))
        if not L:
            tk.Label(c, text=T("al_info"), bg=C["card"], fg=C["dim"], font=(FONT, 9), wraplength=px(600), justify="left").pack(anchor="w")
        else:
            R = L["R"]
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x")
            tk.Label(r, text="🏛 " + "  vs  ".join("[%s] %s" % (a["tag"], a["name"][:20]) for a in R["al"]), bg=C["card"], fg=C["text"],
                     font=(FONT, 11, "bold")).pack(side="left")
            Btn(r, "✕", self.aool_close, "ghost", small=True).pack(side="right")
            l1 = tk.Label(c, text=self.aool_line(), bg=C["card"], fg=C["gold"], font=(FONT, 10, "bold")); l1.pack(anchor="w", pady=(px(4), 0))
            tx, col = self.clk_status()
            l2 = tk.Label(c, text=tx, bg=C["card"], fg=col, font=(FONT, 9), wraplength=px(600), justify="left"); l2.pack(anchor="w", pady=(px(2), 0))
            self._aool_lbl = (l1, l2)
            r1 = Flow(c, C["card"], gap=6, vgap=4); r1.pack(fill="x", pady=(px(8), 0))
            if ov.get("aool_ocr", True):
                r1.add(Btn(r1, "🔎 " + T("ck_again"), lambda: (self.clk_reset(True), self._clk.update(force=True), self.aool_card_upd()), small=True))
            r1.add(Btn(r1, "✂ " + T("ck_pick"), self.clk_pick, small=True))
            if (self.cfg.get("scan_snip") or {}).get("aool_clock"):
                r1.add(Btn(r1, "✕ " + T("ck_unpick"), self.clk_unpick, "ghost", small=True))
            r2 = Flow(c, C["card"], gap=6, vgap=4); r2.pack(fill="x", pady=(px(8), 0))
            r2.add(tk.Label(r2, text=T("al_clock"), bg=C["card"], fg=C["muted"], font=(FONT, 9)))
            vv = tk.StringVar(value="")
            e = entry(r2, vv, 7, center=True); r2.add(e)

            def go(_e=None):
                mm = re.match(r"^\s*(\d{1,2})\s*[:.,]\s*(\d{1,2})\s*$", vv.get())
                if not mm or int(mm.group(2)) > 59 or int(mm.group(1)) * 60 + int(mm.group(2)) > 3600:
                    self.flash("⚠ " + T("al_clock_bad")); return
                self.aool_sync(int(mm.group(1)) * 60 + int(mm.group(2)))
                self._aoo_struct = None; self.render()
            e.bind("<Return>", go)
            r2.add(Btn(r2, "⏱ " + T("al_sync"), go, "gold", small=True))
            for sp in (1, 2, 4, 8):
                r2.add(Chip(r2, "%d×" % sp, L.get("speed", 1) == sp, lambda sp=sp: self.aool_speed(sp)))
            r2.add(Btn(r2, "⏸" if not L.get("paused") else "▶", self.aool_toggle_pause, "ghost", small=True))
            r2.add(Btn(r2, "🏁 " + T("al_end"), self.aool_end, "ghost", small=True))
            if R.get("fin"):
                fa = sorted(R["fin"]["al"], key=lambda a: a["i"])
                tk.Label(c, text=T("al_fin", a=" : ".join(fmt_num_full(a["tot"], self.cfg["lang"]) for a in fa), m=R["fin"].get("mvp_name") or "–"),
                         bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(600), justify="left").pack(anchor="w", pady=(px(4), 0))
        r3 = Flow(c, C["card"], gap=10, vgap=4); r3.pack(fill="x", pady=(px(8), 0))
        for k, lab, d in (("aool_win", "al_o_win", True), ("aoof_win", "af_o_win", True), ("aoof_tp", "af_o_tp", True), ("aool_auto", "al_o_auto", True), ("aool_ocr", "al_o_ocr", True)):
            v = tk.BooleanVar(value=ov.get(k, d))
            r3.add(Toggle(r3, T(lab), v, lambda k=k, v=v: self.aool_opt(k, v.get())))
        if L:
            self.slider_row(c, T("al_size"), "aool_size", 8, 18, 10, "pt", after=lambda: self.aoolwin.draw(True))
            self.slider_row(c, T("af_size"), "aoof_size", 8, 18, 10, "pt", after=lambda: self.aoofwin.draw(True))
            self.slider_row(c, T("af_n"), "aoof_n", 3, 16, 8, "", after=lambda: self.aoofwin.draw(True))
        tk.Label(c, text=T("al_ocr_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(600), justify="left").pack(anchor="w", pady=(px(4), 0))

    def pagetop_aoo(self, bar):
        """v1.8.8: feste Leiste oben (scrollt nicht mit)."""
        T, R = self.t, self.aoorec
        ms, dirs, have = list(R.matches), R.dirs(), R.have or {}
        top = Flow(bar, C["bg"], gap=8, vgap=6); top.pack(fill="x")
        new = [m["id"] for m in ms if m["id"] not in have]
        if new and self.cfg.get("token"):
            top.add(Btn(top, "⬆ " + T("aoo_up_new", n=len(new)), lambda: self.aoo_open(new), "gold", small=True))
        top.add(Btn(top, "↻ " + T("aoo_rescan"), lambda: (threading.Thread(target=lambda: (R.scan(), R.fetch_have()), daemon=True).start(),
                                                          self.flash("↻ " + T("aoo_reading"))), small=True))
        if dirs and hasattr(os, "startfile"):
            top.add(Btn(top, "📂 " + T("aoo_folder"), lambda: os.startfile(dirs[0]), small=True))
        top.add(Btn(top, "⚙ " + T("aoo_opts"), lambda: (setattr(self, "_aoo_opts", not getattr(self, "_aoo_opts", False)), self.render()),
                    "gold" if getattr(self, "_aoo_opts", False) else "ghost", small=True))
        n_ok = sum(1 for m in ms if m.get("done"))
        top.add(tk.Label(top, text=T("aoo_count", n=len(ms), d=n_ok, s=len(ms) - len(new)), bg=C["bg"], fg=C["dim"], font=(FONT, 9)))

    def aoo_status(self, m):
        tot = m["exp"] * AOO_PART_S // 60
        if m.get("done"):
            return "✅ " + self.t("aoo_full", t=tot), C["good"]
        return "⚠ " + self.t("aoo_part", m=fmt_dec(m["mins"], self.cfg["lang"]).rstrip("0").rstrip(",.") or "0", t=tot), "#fbbf24"

    def aoo_bar(self, parent, m, h, bg):
        bar = tk.Canvas(parent, height=px(h), bg=bg, highlightthickness=0)

        def drawbar(e=None, bar=bar):
            mm = bar._m
            bar.delete("all"); w = max(10, bar.winfo_width()); tt = mm["exp"] * AOO_PART_S
            rrect(bar, 0, 0, w, px(h), px(h) // 2, fill=C["card2"], outline="")
            have_ = set(mm["parts"])
            for n in range(1, mm["exp"] + 1):
                if n in have_:
                    x0, x1 = (n - 1) * AOO_PART_S / tt * w, n * AOO_PART_S / tt * w
                    bar.create_rectangle(x0, 0, x1 + 0.6, px(h), fill=C["good"] if mm.get("done") else C["gold"], outline="")
        bar._m, bar._draw = m, drawbar
        bar.bind("<Configure>", drawbar)
        return bar

    def aoo_live_upd(self, ms):
        w = getattr(self, "_aoo_livew", None) or {}
        m = next((x for x in ms if x.get("live")), None)
        if not m or w.get("id") != m["id"]:
            self._aoo_struct = None; self.render(); return
        try:
            w["bar"]._m = m; w["bar"]._draw()
            txt, col = self.aoo_status(m)
            w["st"].configure(text=txt, fg=col)
            w["eta"].configure(text=self.aoo_eta_txt(m))
            w["gap"].configure(text=self.aoo_gap_txt(m))
        except tk.TclError:
            pass

    def aoo_eta_txt(self, m):
        if m.get("done"):
            return ""
        if m.get("eta"):
            return "⏳ " + self.t("aoo_eta", t=self.aoo_mm(max(0, m["eta"])))
        return "⏳ " + self.t("aoo_loading")

    def aoo_gap_txt(self, m):
        if not m["miss"]:
            return ""
        return self.t("aoo_missing") + " " + ", ".join("%s–%s" % (self.aoo_mm(a), self.aoo_mm(b)) for a, b in m["miss"][:6]) + (" …" if len(m["miss"]) > 6 else "")

    def aoo_names(self, m, sc=None):
        al = m.get("al") or []
        if not al:
            return "#" + m["id"] + " · " + self.t("aoo_nohead_wait" if m.get("hs") == "wait" else "aoo_nohead")
        sc = sc if sc is not None else (m.get("score") or {})
        win = None
        if len(al) >= 2 and m.get("done"):
            a, b = sc.get(str(al[0]["id"]), 0), sc.get(str(al[1]["id"]), 0)
            win = al[0]["id"] if a > b else (al[1]["id"] if b > a else None)
        return "  vs  ".join("%s[%s] %s" % ("🏆 " if a["id"] == win else "", a.get("tag") or "?", (a.get("name") or "")[:22]) for a in al[:2])

    def page_aoo(self, body):
        T, lang = self.t, self.cfg["lang"]
        R = self.aoorec
        ms = list(R.matches)
        dirs = R.dirs()
        have = R.have or {}
        opn = self.__dict__.setdefault("_aoo_open", set())
        self._aoo_livew = None
        self.aool_card(body)
        if getattr(self, "_aoo_opts", False):
            o, c = card(body, "⚙ " + T("aoo_opts")); o.pack(fill="x", pady=(0, px(10)))
            for k, lab in (("aoo_live_ov", "aoo_opt_live"), ("aoo_note", "aoo_opt_note"), ("aoo_on", "aoo_opt_on")):
                v = tk.BooleanVar(value=self.cfg.get(k, True))
                Toggle(c, T(lab), v, lambda k=k, v=v: (self.cfg.__setitem__(k, v.get()), save_cfg(self.cfg))).pack(anchor="w", pady=(0, px(4)))
            tk.Label(c, text=T("aoo_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(600), justify="left").pack(anchor="w", pady=(px(4), 0))
            tk.Label(c, text=T("aoo_bridge_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(600), justify="left").pack(anchor="w", pady=(px(4), 0))
        if not dirs:
            tk.Label(body, text=T("aoo_nodir"), bg=C["bg"], fg=C["muted"], font=(FONT, 10), wraplength=px(600), justify="left").pack(anchor="w", pady=px(8))
        elif not ms:
            tk.Label(body, text=T("aoo_none"), bg=C["bg"], fg=C["muted"], font=(FONT, 10), wraplength=px(600), justify="left").pack(anchor="w", pady=px(8))
        if not self.cfg.get("token"):
            tk.Label(body, text=T("aoo_login"), bg=C["bg"], fg="#fbbf24", font=(FONT, 9), wraplength=px(600), justify="left").pack(anchor="w", pady=(0, px(8)))
        # 1) gerade angeschaut (live) -> grosse Karte ganz oben
        lv = next((m for m in ms if m.get("live")), None)
        if lv:
            o, c = card(body, None); o.pack(fill="x", pady=(0, px(12)))
            try:
                o.configure(highlightbackground=C["bad"], highlightthickness=2)
            except tk.TclError:
                pass
            h = tk.Frame(c, bg=C["card"]); h.pack(fill="x")
            tk.Label(h, text="🔴 " + T("aoo_watching"), bg=C["card"], fg=C["bad"], font=(FONT, 10, "bold")).pack(side="left")
            tk.Label(h, text=self.aoo_when(lv), bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(side="right")
            tk.Label(c, text=self.aoo_names(lv), bg=C["card"], fg=C["text"], font=(FONT, 13, "bold"), wraplength=px(600), justify="left").pack(anchor="w", pady=(px(6), 0))
            bar = self.aoo_bar(c, lv, 18, C["card"]); bar.pack(fill="x", pady=(px(8), px(4)))
            r = tk.Frame(c, bg=C["card"]); r.pack(fill="x")
            txt, col = self.aoo_status(lv)
            st = tk.Label(r, text=txt, bg=C["card"], fg=col, font=(FONT, 11, "bold")); st.pack(side="left")
            eta = tk.Label(r, text=self.aoo_eta_txt(lv), bg=C["card"], fg=C["gold"], font=(FONT, 11, "bold")); eta.pack(side="right")
            gap = tk.Label(c, text=self.aoo_gap_txt(lv), bg=C["card"], fg=C["muted"], font=(FONT, 9), wraplength=px(600), justify="left"); gap.pack(anchor="w")
            tk.Label(c, text=T("aoo_watch_hint"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(600), justify="left").pack(anchor="w", pady=(px(4), 0))
            self._aoo_livew = {"id": lv["id"], "bar": bar, "st": st, "eta": eta, "gap": gap}
        # 2) alle Matches als eine Zeile, aufklappbar
        for m in ms:
            if lv and m["id"] == lv["id"]:
                continue
            hv = have.get(m["id"])
            isopen = m["id"] in opn
            o = tk.Frame(body, bg=C["card"], highlightbackground=C["line"], highlightthickness=1); o.pack(fill="x", pady=(0, px(4)))
            row = tk.Frame(o, bg=C["card"], cursor="hand2"); row.pack(fill="x", padx=px(10), pady=px(6))
            arrow = tk.Label(row, text="▾" if isopen else "▸", bg=C["card"], fg=C["muted"], font=(FONT, 10, "bold"), width=2); arrow.pack(side="left")
            d = datetime.fromtimestamp(((m.get("t0") or 0) / 1000.0) or m.get("mt") or 0)
            tk.Label(row, text=d.strftime("%d.%m. %H:%M"), bg=C["card"], fg=C["muted"], font=(FONT, 9), width=12, anchor="w").pack(side="left")
            if self.cfg.get("token"):
                Btn(row, ("⬆ " + T("aoo_up")) if not hv else "↻", lambda m=m: self.aoo_open([m["id"]]), "gold" if not hv else "ghost", small=True).pack(side="right")
            Btn(row, "📺", lambda m=m: self.aool_load(m["id"]), "gold" if (self.aool or {}).get("id") == m["id"] else "ghost", small=True).pack(side="right", padx=(0, px(4)))
            tk.Label(row, text=("✅" if hv else "🆕"), bg=C["card"], fg=C["good"] if hv else "#93c5fd", font=(FONT, 10)).pack(side="right", padx=(px(6), px(6)))
            stc = C["good"] if m.get("done") else "#fbbf24"
            tk.Label(row, text=("✔" if m.get("done") else "%d/%d′" % (int(m["mins"]), m["exp"] * AOO_PART_S // 60)), bg=C["card"], fg=stc, font=(FONT, 9, "bold")).pack(side="right", padx=(px(6), 0))
            nm = tk.Label(row, text=self.aoo_names(m), bg=C["card"], fg=C["text"] if m.get("al") else C["muted"], font=(FONT, 10, "bold"), anchor="w")
            nm.pack(side="left", fill="x", expand=True)

            def tog(e=None, k=m["id"]):
                (opn.discard if k in opn else opn.add)(k); self._aoo_struct = None; self.render()
            for w in (row, arrow, nm):
                w.bind("<Button-1>", tog)
            if not isopen:
                continue
            c = tk.Frame(o, bg=C["card"]); c.pack(fill="x", padx=px(14), pady=(0, px(8)))
            al, sc = m.get("al") or [], m.get("score") or {}
            if al:
                tk.Label(c, text="   ·   ".join("[%s] K%s · %s" % (a.get("tag") or "?", a.get("kd") or "?", fmt_num(sc.get(str(a["id"]), 0), lang)) for a in al[:2]),
                         bg=C["card"], fg=C["muted"], font=(FONT, 9)).pack(anchor="w")
            tk.Label(c, text="🏛 " + self.aoo_when(m), bg=C["card"], fg=C["dim"], font=(FONT, 9)).pack(anchor="w")
            self.aoo_bar(c, m, 10, C["card"]).pack(fill="x", pady=(px(6), px(2)))
            txt, col = self.aoo_status(m)
            tk.Label(c, text=txt, bg=C["card"], fg=col, font=(FONT, 9, "bold")).pack(anchor="w")
            if m["miss"]:
                tk.Label(c, text=self.aoo_gap_txt(m), bg=C["card"], fg=C["muted"], font=(FONT, 9), wraplength=px(600), justify="left").pack(anchor="w")
            if not al:
                tk.Label(c, text=T("aoo_nohead_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(600), justify="left").pack(anchor="w")
            br = Flow(c, C["card"], gap=8, vgap=4); br.pack(fill="x", pady=(px(6), 0))
            if hasattr(os, "startfile"):
                br.add(Btn(br, "📂", lambda m=m: os.startfile(m["dir"]), small=True))
            br.add(tk.Label(br, text="%s · %d %s · %.1f MB" % ("#" + m["id"], len(m["parts"]), T("aoo_files"), m["bytes"] / 1e6),
                            bg=C["card"], fg=C["dim"], font=(FONT, 8)))
            if not m.get("done") and not hv:
                br.add(tk.Label(br, text=T("aoo_part_hint"), bg=C["card"], fg=C["dim"], font=(FONT, 8)))

    def ov_extra_lines(self, now):
        """Zusatz-Zeilen im Overlay: Notizen, Gear-Sets (Website), naechste Erinnerung."""
        T, out = self.t, []
        try:
            out += self.aoo_ov_line()
        except Exception as ex:
            log("aoo ov: %s" % ex)
        if self.mod_on("notes"):
            for n in self.notes():
                if self.note_show(n) != "ov":
                    continue
                its = n.get("items") or []
                open_ = [i for i in its if not i.get("done")]
                out.append(("📝 " + (n.get("title") or "").upper(), "%d/%d" % (len(its) - len(open_), len(its)), "#fde68a"))
                for i, it in enumerate(open_[:4]):
                    out.append(("   %d. %s" % (its.index(it) + 1, it.get("t", "")[:38]), "", C["text"]))
        if self.mod_on("gear"):
            ids = set(self.cfg.get("gear_ov") or [])
            for s in self.sync_data().get("sets") or []:
                if s.get("id") in ids:
                    head, summ, parts = self.gear_line(s)
                    out.append((head, summ, "#fca5a5"))
                    if parts:
                        out.append(("   " + parts[:60], "", C["muted"]))
        return out

    def ov_lines(self, now):
        """Zusatz-Zeilen im Overlay: War Frenzy (mit Restzeit) und Pilot-Bilanz."""
        T, ac, out = self.t, self.cfg["alerts"], []
        if self.mod_on("frenzy") and ac.get("frenzy_show", True):
            iv = getattr(self, "_frenzy_iv", None) or []
            day = datetime.combine(date.today(), datetime.min.time()).timestamp()
            left, run, today = frenzy_state(iv, now, day)
            lim = float(ac.get("frenzy_h", 16)) * 3600
            if left > 0:
                col = C["bad"] if today >= lim else "#fb923c"
                out.append(("🔥 %s %s · %s" % (T("fr_on").upper(), self.fmt_left(left), fmt_hm(run)),
                            "Σ %s / %dh" % (fmt_hm(today), lim / 3600), col))
            elif ac.get("frenzy_today", False) and today > 0:
                out.append(("🔥 " + T("fr_off").upper(), "Σ %s / %dh" % (fmt_hm(today), lim / 3600), C["bad"] if today >= lim else C["muted"]))
        pl = getattr(self, "_pilot", None)
        if pl and self.mod_on("pilot"):
            lang = self.cfg["lang"]
            out.append(("🎮 %s" % T("pl_line", n=pl[0]).upper(), "⚔ %s · ★ %s" % (fmt_num(pl[1], lang), fmt_num(pl[2], lang)), "#c4b5fd"))
        try:
            out += self.ov_extra_lines(now)
        except Exception as e:
            log("ov_extra: %s" % e)
        return out

    def frenzy_check(self):
        """Warnung, wenn War Frenzy heute die Grenze (z. B. 16 Std.) erreicht – einmal pro Tag."""
        ac = self.cfg["alerts"]
        if not self.mod_on("frenzy") or not ac.get("frenzy_warn", True):
            return
        iv = getattr(self, "_frenzy_iv", None) or []
        if not iv:
            return
        now = time.time()
        day = datetime.combine(date.today(), datetime.min.time()).timestamp()
        left, _run, today = frenzy_state(iv, now, day)
        lim = float(ac.get("frenzy_h", 16)) * 3600
        pre = 60 * int(ac.get("frenzy_pre", 30) or 0)
        for lvl, th in (("lim", lim), ("pre", lim - pre)):
            if (lvl == "pre" and not pre) or today < th:
                continue
            k = "%s_%s" % (date.today().isoformat(), lvl)
            if k in self._fr_warned:
                continue
            self._fr_warned.add(k)
            if lvl == "lim":
                self._fr_warned.add("%s_pre" % date.today().isoformat())   # Grenze schon erreicht -> keine Vorwarnung mehr
            ttl = self.t("fr_warn_lim" if lvl == "lim" else "fr_warn_pre", t=fmt_hm(today), l=int(lim / 3600))
            self.overlay.add_alert({"icon": "🔥", "title": ttl.upper(), "sub": "", "tone": "bad", "blink": True, "until": now + 300})
            self.alert_sound("frenzy")
            self.popup("frenzy", "🔥", ttl, self.t("fr_warn_s"))

    # ---------- Flagge / Festung brennt ----------
    def last_pvp_xy(self):
        bs = [b for b in self.scanner.battle_list() if b.get("xy") and any(f[0] for f in b["fights"])]
        b = max(bs, key=lambda b: b["t"], default=None)
        return tuple(b["xy"]) if b and time.time() - b["t"] < 3600 else None

    def burn_start(self, kind, xy=None):
        """Gegnerische Flagge (20 Min.) / Festung brennt -> Countdown mit Koordinaten (automatisch: aus dem Bericht, sonst letzter PvP-Kampf)."""
        secs = self.burn_secs(kind)
        xy = xy or self.last_pvp_xy()
        nm = self.t("burn_" + kind + "_n") + (" X:%d Y:%d" % xy if xy else "")
        run = self.timers_run()
        run.append({"p": "%s_%d" % (kind, int(time.time())), "n": nm, "i": "🔥" if kind == "flag" else "🏯", "end": time.time() + secs,
                    "len": secs, "done": 0, "xy": list(xy) if xy else None, "burn": 1})
        self.cfg["timers_run"] = run; save_cfg(self.cfg)
        self.flash("%s %s · %s" % ("🔥" if kind == "flag" else "🏯", nm, self.fmt_left(secs)))
        self.overlay._drawn = None; self.overlay.draw()
        self.apply_windows(); self.tm_draw_all(True)
        if self.page in ("tm", "lead"):
            self.render()

    def edge_alarm(self, kind):
        """Roter Bildschirmrand, wenn ein Timer ablaeuft – pro Art (tm, gem, burn, lead) an/aus."""
        ac = self.cfg["alerts"]
        if ac.get("edge_" + kind, True):
            self.edge.flash(int(ac.get("edge_secs", 5)), int(ac.get("edge_px", 10)))

    def burn_secs(self, kind):
        """Brenn-Dauer in Sekunden (alte Einstellung in Minuten wird uebernommen)."""
        s_ = self.cfg.get("burn_%s_s" % kind)
        if not s_:
            s_ = int(float(self.cfg.get("burn_" + kind, 20) or 20) * 60)
        return max(1, int(s_))

    def burn_menu(self, m):
        T = self.t
        m.add_separator()
        m.add_command(label="🔥 %s (%s)" % (T("burn_flag_n"), fmt_dur(self.burn_secs("flag"))), command=lambda: self.burn_start("flag"))
        m.add_command(label="🏯 %s (%s)" % (T("burn_fort_n"), fmt_dur(self.burn_secs("fort"))), command=lambda: self.burn_start("fort"))
        for r in self.timers_run():
            if r.get("xy"):
                m.add_command(label="📋 %s X %d Y %d" % (r["i"], r["xy"][0], r["xy"][1]),
                              command=lambda r=r: (self.root.clipboard_clear(), self.root.clipboard_append("X:%d Y:%d" % tuple(r["xy"])),
                                                   self.flash("📋 X:%d Y:%d" % tuple(r["xy"]))))

    # ---------- Timer (z. B. Edelsteine sammeln): Taste/Knopf druecken -> Countdown im Overlay ----------
    def timer_presets(self):
        t = self.cfg.get("timers")
        if not isinstance(t, list) or not t:
            t = [dict(x) for x in TIMER_DEFAULT]; self.cfg["timers"] = t
        while len(t) < 7:                                    # v1.2: 7 Timer
            t.append(dict(TIMER_DEFAULT[len(t)]))
        for i, p in enumerate(t):                            # v1.4: Edelstein-Mine im normalen Timer -> eigener Gems-Timer
            if p.get("node"):
                g = self.cfg.setdefault("gem_timers", [dict(x) for x in GEM_DEFAULT])
                mins = int((self.cfg.get("gem_times") or {}).get(str(p["node"]), p.get("m", 90)))
                g[0] = {"n": "Gems L%d" % p["node"], "i": "💎", "m": mins}
                t[i] = dict(TIMER_DEFAULT[i]) if i else {"n": "Farm", "i": "🌾", "m": 90}
                save_cfg(self.cfg)
        for p in t:                                          # v1.7: Zeit in Sekunden
            if "s" not in p:
                p["s"] = int(float(p.get("m", 10) or 10) * 60)
        return t

    def timers_run(self):
        if getattr(self, "demo", False):                     # Testmodus: Beispiel-Timer (echte laufen im Hintergrund weiter)
            return self.__dict__.setdefault("_demo_timers", [])
        return self.cfg.setdefault("timers_run", [])

    def gem_presets(self):
        """7 Gems-Timer – jeder mit eigener Zeit (haengt vom Kommandanten ab)."""
        t = self.cfg.get("gem_timers")
        if not isinstance(t, list) or not t:
            t = [dict(x) for x in GEM_DEFAULT]; self.cfg["gem_timers"] = t
        while len(t) < 7:
            t.append(json.loads(json.dumps(GEM_DEFAULT[len(t)])))
        for p in t:                                          # v1.7: je Minen-Level 1–4 eine eigene Zeit (Sekunden)
            if not isinstance(p.get("lv"), dict):
                s0 = int(float(p.get("m", 90) or 90) * 60)
                p["lv"] = {"1": s0, "2": s0, "3": s0, "4": s0}
                p.setdefault("last", "1")
        return t

    def preset_of(self, key):
        if isinstance(key, str) and key.startswith("g") and key[1:].isdigit():
            return self.gem_presets()[int(key[1:])]
        return self.timer_presets()[int(key)]

    def timer_secs(self, key, lv=None):
        p = self.preset_of(key)
        if isinstance(key, str):                             # Gems-Marsch: Zeit des (zuletzt) gewaehlten Minen-Levels
            lv = str(lv or p.get("last") or "1")
            return max(1, int((p.get("lv") or {}).get(lv) or 3600))
        return max(1, int(p.get("s") or float(p.get("m", 10) or 10) * 60))

    def timer_start(self, i, lv=None):
        """Startet (oder startet neu) Timer i (0–6) oder Gems-Marsch "g0"–"g6" (lv = Minen-Level 1–4, sonst das zuletzt gewaehlte)."""
        p = self.preset_of(i)
        gem = isinstance(i, str)
        if gem and lv:
            p["last"] = str(lv)
        secs = self.timer_secs(i)
        nm = p["n"] + ((" L" + str(p.get("last") or "1")) if gem else "")
        run = [r for r in self.timers_run() if r.get("p") != i]
        run.append({"p": i, "n": nm, "i": p.get("i", "💎" if gem else "⏱"), "end": time.time() + secs, "len": secs, "done": 0,
                    "gem": 1 if gem else 0})
        self.cfg["timers_run"] = run; save_cfg(self.cfg)
        self.flash("%s %s · %s" % (p.get("i", "⏱"), nm, self.fmt_left(secs)))
        self.overlay._drawn = None; self.overlay.draw()
        self.apply_windows(); self.tm_draw_all(True)

    def timer_toggle(self, i):
        """Taste: laeuft der Timer -> stoppen, sonst starten."""
        r = next((x for x in self.timers_run() if x.get("p") == i), None)
        if r and not r.get("done"):
            self.timer_stop(i); self.flash("■ %s %s" % (r["i"], r["n"]))
        else:
            self.timer_start(i)

    def tm_color(self, left, fin, now=None):
        """Timer-Farbe: gruen, ab 1 Min. orange, ab 10 s rot (einstellbar). Fertig = blinkt."""
        now = now or time.time()
        if fin:
            return C["good"] if int(now * 2) % 2 == 0 else C["text"]
        ov = self.cfg["overlay"]
        if not ov.get("tm_colors", True):
            return C["gold"]
        if left <= int(ov.get("tm_red", 10)):
            return C["bad"]
        if left <= int(ov.get("tm_orange", 60)):
            return "#fb923c"
        return C["good"]

    def timer_menu(self, m):
        """Rechtsklick-Menue: Timer, Gems-Timer, Flagge/Festung."""
        T = self.t
        for i, p in enumerate(self.timer_presets()):
            m.add_command(label="▶ %s %s (%s)" % (p.get("i", "⏱"), p["n"], self.fmt_left(self.timer_secs(i))), command=lambda i=i: self.timer_start(i))
        m.add_separator()
        mg = tk.Menu(m, tearoff=0, bg=C["card"], fg=C["text"], activebackground=C["gold2"], activeforeground="#1a1205")
        for i, p in enumerate(self.gem_presets()):               # Gems-Maersche: Untermenue mit L1–L4
            sm = tk.Menu(mg, tearoff=0, bg=C["card"], fg=C["text"], activebackground=C["gold2"], activeforeground="#1a1205")
            for lv in "1234":
                sm.add_command(label="L%s  (%s)" % (lv, self.fmt_left(self.timer_secs("g%d" % i, lv))),
                               command=lambda i=i, lv=lv: self.timer_start("g%d" % i, lv))
            mg.add_cascade(label="💎 %s  (L%s)" % (p["n"], p.get("last") or "1"), menu=sm)
        m.add_cascade(label="💎 " + T("gt_title"), menu=mg)
        self.burn_menu(m)

    def tm_slot(self, r):
        p = r.get("p")
        if isinstance(p, int):
            return "t%d" % p
        return str(p).split("_")[0]

    def tm_windows(self):
        return [self.tmwin] + list(getattr(self, "tm_split", {}).values())

    def tm_draw_all(self, force=False):
        for w in self.tm_windows():
            w.draw(force)

    def timer_stop(self, i=None):
        self.cfg["timers_run"] = [r for r in self.timers_run() if i is not None and r.get("p") != i]
        save_cfg(self.cfg); self.overlay._drawn = None; self.overlay.draw()
        self.apply_windows()
        if self.page in ("home", "tm"):
            self.render()

    @staticmethod
    def fmt_left(sec):
        sec = max(0, int(sec))
        if sec >= 86400:                                     # v1.8.5: lange Countdowns (Kalender) als „5 T 14 h“
            return "%d T %d h" % (sec // 86400, (sec % 86400) // 3600)
        return ("%d:%02d:%02d" % (sec // 3600, (sec % 3600) // 60, sec % 60)) if sec >= 3600 else ("%d:%02d" % (sec // 60, sec % 60))

    def timer_lines(self, full=False):
        """Fuer das Overlay: [(icon, name, text, fertig[, rest-anteil, nr, rest-sek])] – fertige bleiben 60 s blinkend stehen.
        Gems-Timer je nach Einstellung gemischt, oben oder unten drunter."""
        now, out = time.time(), []
        gp = self.cfg["overlay"].get("tm_gems_pos", "below")
        order = {"mix": lambda r: (0, r["end"]), "top": lambda r: (0 if r.get("gem") else 1, r["end"]),
                 "below": lambda r: (1 if r.get("gem") else 0, r["end"])}.get(gp, lambda r: (0, r["end"]))
        hide = set(self.cfg["overlay"].get("tm_hide") or [])     # z. B. Gems-Maersche nicht anzeigen
        for r in sorted(self.timers_run(), key=order):
            if ("burn" if r.get("burn") else ("gem" if r.get("gem") else "tm")) in hide:
                continue
            left = r["end"] - now
            row = (r["i"], r["n"], self.fmt_left(left) if left > 0 else self.t("tm_done"), left <= 0)
            if full:
                row += (max(0.0, min(1.0, left / float(r.get("len") or 1))) if left > 0 else 1.0, r.get("p"), left)
            out.append(row)
        return out

    def timer_tick(self):
        """Jede Sekunde: Overlay-Countdown + bei 0 Ton und Pop-up."""
        try:
            self.frenzy_check()
        except Exception as e:
            log("frenzy: %s" % e)
        try:
            run, now, changed = self.timers_run(), time.time(), False
            for r in run:
                if r["end"] <= now and not r.get("done"):
                    r["done"] = now; changed = True
                    self.edge_alarm("burn" if r.get("burn") else ("gem" if r.get("gem") else "tm"))
                    if r.get("burn"):                        # Flagge/Festung: Feuer aus
                        self.alert_sound("burn")
                        self.popup("burn", r["i"], self.t("burn_fin", n=r["n"]), self.t("burn_fin_s"), C["good"])
                        self.overlay.add_alert({"icon": r["i"], "title": self.t("burn_fin", n=r["n"]).upper(), "sub": "", "tone": "good", "blink": True})
                        continue
                    self.alert_sound("timer")
                    self.popup("timer", r["i"], self.t("tm_fin", n=r["n"]), self.t("tm_fin_s"), C["good"])
                    self.overlay.add_alert({"icon": r["i"], "title": self.t("tm_fin", n=r["n"]).upper(), "sub": "", "tone": "good", "blink": True})
            keep = [r for r in run if not r.get("done") or now - r["done"] < 60]
            if len(keep) != len(run):
                self.cfg["timers_run"] = keep; changed = True
                if not keep:
                    self.apply_windows()
            if changed:
                save_cfg(self.cfg)
            if run:
                self.overlay.draw(); self.tm_draw_all()
                if self.page == "tm" and hasattr(self, "_tm_labels"):
                    for i, lb in self._tm_labels.items():
                        r = next((x for x in self.timers_run() if x["p"] == i), None)
                        try:
                            lb.configure(text=(self.fmt_left(r["end"] - now) if r["end"] > now else self.t("tm_done")) if r else "–")
                        except tk.TclError:
                            pass
        except Exception as e:
            log("timer: %s" % e)
        self.root.after(1000, self.timer_tick)

    def timer_card(self, body, edit=True):
        """Timer: ▶ starten / ■ stoppen. edit=True (Reiter Timer): Zeichen, Name, Minuten einstellen."""
        T = self.t
        c = Card(body, "⏱ " + T("tm_title")); c.pack(fill="x", pady=(px(12) if not edit else 0, 0))
        if edit:
            tk.Label(c.body, text=T("tm_info"), bg=C["card"], fg=C["dim"], font=(FONT, 8), wraplength=px(660), justify="left").pack(anchor="w", pady=(0, px(6)))
        self._tm_labels = {}
        self._tm_owner = self.page
        if not edit:                                         # Startseite: nur Knoepfe
            r = tk.Frame(c.body, bg=C["card"]); r.pack(anchor="w")
            keys = list(range(len(self.timer_presets()))) + ["g%d" % i for i in range(len(self.gem_presets()))]
            for n_, k in enumerate(keys):
                p = self.preset_of(k)
                Chip(r, "▶ %s %s" % (p.get("i", "💎" if isinstance(k, str) else "⏱"), p["n"]), any(x["p"] == k for x in self.timers_run()),
                     lambda k=k: (self.timer_toggle(k), self.render())).grid(row=n_ // 4, column=n_ % 4, sticky="w", padx=(0, px(4)), pady=px(2))
            if self.timers_run():
                Btn(c.body, "■ " + T("tm_stop_all"), lambda: self.timer_stop(None), "ghost", small=True).pack(anchor="w", pady=(px(6), 0))
            return
        if not self.fold_head(c.body, "tm:norm", T("tm_g_norm", n=len(self.timer_presets())), C["card"], small=True):
            return
        for i in range(len(self.timer_presets())):
            self.timer_row(c.body, i)
        self.timer_add_row(c.body, False)

    def timer_add_row(self, parent, gem):
        """＋ eigenen Timer hinzufuegen (bis TM_MAX) · 🗑 den zuletzt hinzugefuegten wieder entfernen (die ersten 7 bleiben)."""
        T = self.t
        lst = self.gem_presets() if gem else self.timer_presets()
        r = tk.Frame(parent, bg=C["card"]); r.pack(anchor="w", pady=(px(6), 0))

        def add():
            if len(lst) >= TM_MAX:
                return
            lst.append(json.loads(json.dumps(GEM_DEFAULT[0])) if gem else {"n": "Timer %d" % (len(lst) + 1), "i": "⏱", "m": 10, "s": 600})
            if gem:
                lst[-1]["n"] = "Gems %d" % len(lst)
            save_cfg(self.cfg); self.render()

        def rem():
            if len(lst) > 7:
                k = ("g%d" % (len(lst) - 1)) if gem else len(lst) - 1
                self.timer_stop(k) if any(x["p"] == k for x in self.timers_run()) else None
                lst.pop(); save_cfg(self.cfg); self.render()
        Btn(r, "＋ " + T("tm_add_g" if gem else "tm_add"), add, "ghost", small=True).pack(side="left")
        if len(lst) > 7:
            Btn(r, "🗑 " + T("tm_del_last"), rem, "ghost", small=True).pack(side="left", padx=(px(6), 0))
        tk.Label(r, text="  %d / %d" % (len(lst), TM_MAX), bg=C["card"], fg=C["dim"], font=(FONT, 8)).pack(side="left")

    def timer_row(self, parent, key):
        """Normaler Timer: Zeichen, Name, Zeit, ▶ ■, Restzeit, Taste.
        Gems-Marsch: Zeichen, Name, ■, Restzeit, Taste – darunter L1–L4 mit je eigener Zeit (Klick auf L… startet)."""
        T, gem = self.t, isinstance(key, str)
        p = self.preset_of(key)
        box = tk.Frame(parent, bg=C["card"]); box.pack(fill="x", pady=px(3))
        r = tk.Frame(box, bg=C["card"]); r.pack(fill="x")
        vi, vn = tk.StringVar(value=p.get("i", "💎" if gem else "⏱")), tk.StringVar(value=p["n"])
        ei = entry(r, vi, 3, center=True); ei.pack(side="left")
        en = entry(r, vn, 14); en.pack(side="left", padx=(px(4), 0))
        lvv = {}
        if not gem:
            vt = tk.StringVar(value=fmt_dur(self.timer_secs(key)))
            et = entry(r, vt, 7, center=True); et.pack(side="left", padx=(px(4), 0))

        def save(_e=None):
            pp = self.preset_of(key)
            pp["i"] = (vi.get().strip() or ("💎" if gem else "⏱"))[:2]; pp["n"] = vn.get().strip()[:18] or ("Gems" if gem else "Timer")
            if gem:
                for lv, v in lvv.items():
                    sec = parse_dur(v.get())
                    if sec:
                        pp["lv"][lv] = sec
                    v.set(fmt_dur(pp["lv"].get(lv, 3600)))   # zeigt, was uebernommen wurde (z. B. 85:30)
            else:
                sec = parse_dur(vt.get())
                if sec:
                    pp["s"] = sec; pp["m"] = sec / 60.0
                vt.set(fmt_dur(self.timer_secs(key)))
            save_cfg(self.cfg)
        for e_ in (ei, en) + (() if gem else (et,)):
            e_.bind("<Return>", save); e_.bind("<FocusOut>", save)
        if not gem:
            Btn(r, "▶", lambda: (save(), self.timer_start(key), self.render()), small=True).pack(side="left", padx=(px(8), 0))
        Btn(r, "■", lambda: self.timer_stop(key), "ghost", small=True).pack(side="left", padx=(px(4) if not gem else px(8), 0))
        run = next((x for x in self.timers_run() if x["p"] == key), None)
        lb = tk.Label(r, text=(self.fmt_left(run["end"] - time.time()) if run["end"] > time.time() else T("tm_done")) if run else "–",
                      bg=C["card"], fg=C["gold"] if run else C["dim"], font=(FONT, 11, "bold"), width=8)
        lb.pack(side="left", padx=(px(8), 0)); self._tm_labels[key] = lb
        hk = "hk_g%s" % key[1:] if gem else "hk_t%d" % key
        tk.Label(r, text="⌨ " + (hotkey_combos(self, hk) or ["–"])[0], bg=C["card"], fg=C["dim"], font=(FONT, 8)).pack(side="left", padx=(px(6), 0))
        if gem:                                              # L1–L4: Zeit eintragen, Klick auf den Knopf startet
            r2 = tk.Frame(box, bg=C["card"]); r2.pack(anchor="w", padx=(px(36), 0), pady=(px(2), 0))
            for lv in "1234":
                cell = tk.Frame(r2, bg=C["card"]); cell.pack(side="left", padx=(0, px(10)))
                Chip(cell, "▶ L" + lv, str(p.get("last") or "1") == lv, lambda lv=lv: (save(), self.timer_start(key, lv), self.render())).pack(side="left")
                lvv[lv] = tk.StringVar(value=fmt_dur((p.get("lv") or {}).get(lv, 3600)))
                el = entry(cell, lvv[lv], 7, center=True); el.pack(side="left", padx=(px(3), 0))
                el.bind("<Return>", save); el.bind("<FocusOut>", save)

    def kbuff_active(self):
        """Laufende Kingdom-Buffs (aus der Mail „Kingdom Buff Activated“) – [(Name, bis)]."""
        if not self.cfg["alerts"].get("kbuff_show", True) or not self.mod_on("kbuff"):
            return []
        now, ids = time.time(), getattr(self, "_ids_cur", None)
        with self.scanner.lock:
            evs = list(self.scanner.events.values())
        best = {}
        for e in evs:
            u = min(e.get("until", 0), e.get("t", 0) + 4 * 3600) if e.get("kind") == "kbuff" else 0     # hoechstens 4 Std.
            if u > now and (ids is None or e.get("pid") in ids or not e.get("pid")):
                n = e.get("name") or "Kingdom Buff"
                best[n] = max(best.get(n, 0), u)
        man = self.cfg["alerts"].get("kbuff_manual") or {}
        for n, u in man.items():
            if u > now:
                best[n] = max(best.get(n, 0), u)
        return sorted(best.items(), key=lambda x: x[1])

    def kb_left(self, until):
        s_ = max(0, int(until - time.time()))
        return "%d:%02d h" % (s_ // 3600, (s_ % 3600) // 60)

    def ov_on(self):
        return self.cfg["overlay"].get("all_on", True) and (not self.cfg.get("rok_only") or getattr(self, "_rok_up", True))

    def check_rok(self):
        """Alle 5 s: laeuft Rise of Kingdoms? -> Overlay + App zeigen bzw. verstecken."""
        if not self.cfg.get("rok_only"):
            if not getattr(self, "_rok_up", True):
                self._rok_up = True; self.apply_windows()
            return
        up = rok_running(self.cfg.get("game_folders", []))
        if up == getattr(self, "_rok_up", None):
            return
        self._rok_up = up
        self.apply_windows()
        if up and getattr(self, "_hidden_for_rok", False):
            self._hidden_for_rok = False
            if self.cfg.get("start_min"):
                self.root.deiconify(); self.root.iconify()
            else:
                self.root.deiconify()
        elif not up and self.cfg.get("rok_hide_app", True):
            self._hidden_for_rok = True; self.root.withdraw()

    def apply_windows(self):
        on, ov = self.ov_on(), self.cfg["overlay"]
        self.overlay.show(on and ov.get("show", True))
        cp = getattr(self, "compact", False)                  # Kompakt-Modus (Taste): nur Timer + Marsch-Leiste
        cpk = ov.get("compact_keep") or ["tm", "march"]
        self.overlay.show(on and ov.get("show", True) and (not cp or "ov" in cpk))
        self.feed.show(on and ov.get("feed", True) and (not cp or "feed" in cpk)); self.march.show(on and ov.get("march", False) and (not cp or "march" in cpk))
        self.gearwin.show(on and ov.get("gear_win", False) and self.mod_on("gear") and (not cp or "gear" in cpk))
        self.noteswin.show(on and ov.get("notes_win", True) and any(self.note_show(n) == "win" for n in self.notes()) and (not cp or "notesw" in cpk))
        self.aoolwin.show(on and ov.get("aool_win", True) and bool(self.aool) and not cp)
        self.aoofwin.show(on and ov.get("aoof_win", True) and bool(self.aool) and not cp)
        tm_on = on and ov.get("tm_win", True) and (not cp or "tm" in cpk)
        split = ov.get("tm_split", False)                    # jeder Timer im eigenen Fenster (einzeln verschiebbar)
        self.tmwin.show(tm_on and not split and bool(self.timers_run()))
        sp = self.__dict__.setdefault("tm_split", {})
        keys = [r["p"] for r in self.timers_run()] if tm_on and split else []
        for k in list(sp):
            if k not in keys:
                sp.pop(k).show(False)
        for r in self.timers_run():
            if r["p"] in keys and r["p"] not in sp:
                w = TimerWin(self, "tm_" + self.tm_slot(r)); w.only = r["p"]; sp[r["p"]] = w
                w.show(True)
        if not on:
            self.banner.hide(); self.border.hide()

    # ---------- Modus: Fight (KvK) / Offseason – je Modus ein eigenes, festes Overlay ----------
    SHARED_OV = ("focus", "all_on", "source", "calc_every", "clickthrough", "streak_gap", "trade_fmt", "trade_kind", "count_pilot", "aoo_count")

    def mumu_loop(self):
        """Hintergrund: alle X Minuten die MuMu-Farmen spiegeln (nur wenn eingeschaltet und MuMu laeuft)."""
        time.sleep(20)
        while True:
            mc = self.cfg.get("mumu") or {}
            if mc.get("on") and (time.time() - self.mumu_st.get("t", 0) >= 60 * int(mc.get("every", 5)) or self.mumu_st.pop("now", False)):
                self.mumu_st["busy"] = True
                try:
                    mumu_sync(self.cfg, self.mumu_st)
                except Exception as e:
                    log("MuMu: %s" % e); self.mumu_st["msg"] = "err"
                self.mumu_st["busy"] = False; self.mumu_st["t"] = time.time()
            time.sleep(5)

    def mode(self):
        return self.cfg.get("mode", "fight")

    def default_profile(self, m, ov):
        p = copy.deepcopy(ov)
        if m == "ark":                                       # v1.8.8: Ark of Osiris – nur das laufende Match
            p.update(metrics=["m_kp", "m_dead", "m_severe", "m_loss_trade", "m_pvp"], range="r_ark", mod_off=["markers", "exp", "frenzy"])
            return p
        if m == "off":                                       # Offseason: Barbaren-Werte statt KP
            p.update(metrics=["m_barb", "m_ap_used", "m_ap_waste", "m_chain_avg", "m_forts"], march_kind="pve", march_slots=[None] * 7,
                     feed_pve=True, goal_kp=0, goal_acc=0, range="r_today", mod_off=["markers", "exp"])
        return p

    def set_mode(self, m, auto=False):
        cur = self.mode()
        if m == cur or m not in ("fight", "off", "ark"):
            return
        if m == "ark" and auto:
            self.cfg["ark_prev"] = cur                       # nach dem Match hierhin zurueck
        self._ark_auto_in = bool(auto and m == "ark")
        ov = self.cfg["overlay"]
        profs = self.cfg.setdefault("profiles", {})
        profs[cur] = copy.deepcopy({k: v for k, v in ov.items() if k not in self.SHARED_OV})
        new = copy.deepcopy(profs.get(m) or self.default_profile(m, ov))
        for k in self.SHARED_OV:
            if k in ov:
                new[k] = ov[k]
        self.cfg["overlay"], self.cfg["mode"] = new, m
        save_cfg(self.cfg)
        self._sig = None; self._web_due = 0
        for w, key, pos in ((self.overlay.win, "alpha", (new.get("x", 60), new.get("y", 60))),
                            (self.feed.win, "alpha_feed", self.feed.pos()), (self.march.win, "alpha_march", self.march.pos())):
            if w:
                try:
                    w.geometry("+%d+%d" % (int(pos[0]), int(pos[1])))
                    w.attributes("-alpha", float(new.get(key, new.get("alpha", 0.85))))
                except tk.TclError:
                    pass
        self.overlay._drawn = None
        self.apply_windows()
        self.overlay.draw(); self.feed.draw(True); self.march.draw(True)
        if auto:
            self.flash(self.t("mode_auto_sw", m=self.t("mode_" + m)))
        if self.page in ("home", "ov"):
            self.render()

    def ark_filter(self, bs, ids):
        """Ark-Modus: nur Ark-Berichte; bei Zeitraum „aktuelles Match“ nur das neueste Match (RoomId)."""
        ab = [b for b in bs if b.get("aoo") and (ids is None or b["pid"] in ids)]
        last = max(ab, key=lambda b: b["t"]) if ab else None
        self._ark_room = last.get("aoo") if last else None
        self._ark_last_t = last["t"] if last else 0
        if self.cfg["overlay"].get("range", "r_ark") == "r_ark":
            return [b for b in ab if b.get("aoo") == self._ark_room]
        return ab

    def ark_sum(self, room, ids):
        bs = [b for b in self.cur_battles() if b.get("aoo") == room and (ids is None or b["pid"] in ids)]
        t = {"kp": 0, "dead": 0, "sev": 0, "edead": 0, "esev": 0, "ekp": 0, "n": 0}
        for b in bs:
            for f in b["fights"]:
                if len(f) > 20 and f[20] == "sum":
                    continue
                t["kp"] += f[1]; t["ekp"] += f[2]; t["dead"] += f[3]; t["sev"] += f[4]; t["edead"] += f[6]; t["esev"] += f[7]; t["n"] += 1
        return t

    def ark_check(self, now):
        """v1.8.8: Ark-Match vorbei (10 Min. kein Ark-Bericht) -> Zusammenfassung + zurueck in den vorherigen Modus."""
        if self.mode() != "ark" or not self.cfg.get("ark_auto", True):
            return
        lt = getattr(self, "_ark_last_t", 0)
        room = getattr(self, "_ark_room", None)
        if not lt or not room or now - lt < 600 or getattr(self, "_ark_done", None) == room:
            return
        self._ark_done = room
        T, lang = self.t, self.cfg["lang"]
        s_ = self.ark_sum(room, getattr(self, "_ids_cur", None))
        tr = fmt_trade(trade_of({"en": s_["edead"] + s_["esev"], "own": s_["dead"] + s_["sev"], "kp": s_["kp"], "ekp": s_["ekp"]}))
        sub = T("ark_sum", kp=fmt_num(s_["kp"], lang), d=fmt_num(s_["dead"], lang), s=fmt_num(s_["sev"], lang), t=tr, n=s_["n"])
        try:
            self.toast.show_msg("🏛", T("ark_over"), sub, "#c4b5fd", "boss")
        except Exception as ex:
            log("ark sum: %s" % ex)
        if getattr(self, "_ark_auto_in", False) or self.cfg.get("mode_auto"):
            self.set_mode(self.cfg.get("ark_prev") or "fight", True)

    def auto_mode(self, bs, ids):
        """Automatisch umschalten: 5 Barbaren-Angriffe hintereinander -> Offseason · Kampf mit Kill Points -> Fight."""
        if self.cfg.get("ark_auto", True) and self.mode() != "ark":     # v1.8.8: neuer Ark-Bericht (letzte 10 Min.) -> Ark-Modus
            ab = [b for b in bs if b.get("aoo") and (ids is None or b["pid"] in ids) and b["t"] >= time.time() - 600]
            if ab:
                room = max(ab, key=lambda b: b["t"]).get("aoo")
                if room != getattr(self, "_ark_done", None):
                    self.set_mode("ark", True)
                    return
        if self.mode() == "ark":
            return
        if not self.cfg.get("mode_auto"):
            return
        own = [g for g in reports(bs, ids, False) if g["t"] >= time.time() - 6 * 3600]
        own.sort(key=lambda g: (g["t"], g["mt"]), reverse=True)
        if not own:
            return
        top = own[0]
        if any(f[0] and f[1] > 0 for f in top["fights"]):
            self.set_mode("fight", True)
            return
        last5 = own[:5]
        if len(last5) == 5 and all(any(not f[0] and _is_barb(f) for f in g["fights"]) and not any(f[0] for f in g["fights"]) for g in last5):
            self.set_mode("off", True)

    def is_locked(self, w):
        """Position sperren – je Fenster einzeln (ov, march, feed, tm); alte Einstellung „alle sperren“ gilt weiter als Standard."""
        ov = self.cfg["overlay"]
        return bool(ov.get("lock_" + w, ov.get("locked", False)))

    def set_master(self, on):
        """Hauptschalter: ALLE Overlay-Fenster + Pop-ups an/aus (die einzelnen Einstellungen bleiben gespeichert)."""
        ov = self.cfg["overlay"]
        ov["all_on"] = on; save_cfg(self.cfg)
        self.apply_windows()
        if self.page == "home":
            self.render()

    def set_opt(self, key, val):
        self._sig = None
        self.cfg["overlay"][key] = val
        save_cfg(self.cfg)
        self.ov_touch(key)
        if key == "show":
            self.overlay.show(val and self.ov_on())
            if self.page == "ov":
                self.render()
        elif key == "alpha" and self.overlay.win:
            self.overlay.win.attributes("-alpha", val)
        elif key == "size":
            self.overlay.draw()

    def set_alpha_of(self, key, a, save):
        """Deckkraft eines einzelnen Fensters (live beim Schieben, gespeichert beim Loslassen)."""
        self.cfg["overlay"][key] = a
        w = {"alpha": self.overlay.win, "alpha_march": self.march.win, "alpha_feed": self.feed.win, "alpha_tm": self.tmwin.win,
             "alpha_gear": self.gearwin.win, "alpha_notesw": self.noteswin.win}.get(key)
        ws = [w] + ([x.win for x in getattr(self, "tm_split", {}).values()] if key == "alpha_tm" else [])
        for w in ws:
            if w:
                try:
                    w.attributes("-alpha", a)
                except tk.TclError:
                    pass
        if save:
            self.ov_touch(key)
            save_cfg(self.cfg)
            if key == "alpha_toast":
                self.test_alert("battle")

    def set_alpha(self, a):
        self.set_opt("alpha", a)
        for k, ch in getattr(self, "alpha_chips", {}).items():
            try:
                ch.set(k == a)
            except tk.TclError:
                pass

    def set_source(self, sv):
        self.cfg["overlay"]["source"] = sv; save_cfg(self.cfg); self._sig = None; self._web_due = 0
        for k, ch in getattr(self, "src_chips", {}).items():
            try:
                ch.set(k == sv)
            except tk.TclError:
                pass

    def set_style(self, st):
        self.cfg["overlay"]["style"] = st; save_cfg(self.cfg)
        for k, ch in getattr(self, "style_chips", {}).items():
            try:
                ch.set(k == st)
            except tk.TclError:
                pass
        self.overlay._drawn = None; self.overlay.draw()

    def set_mk_mode(self, mm):
        self.cfg["overlay"]["mk_mode"] = mm; save_cfg(self.cfg)
        for k, ch in getattr(self, "mm_chips", {}).items():
            try:
                ch.set(k == mm)
            except tk.TclError:
                pass
        self.overlay._drawn = None; self.overlay.draw()

    def set_ball_n(self, n):
        self.cfg["overlay"]["ball_n"] = n; save_cfg(self.cfg)
        for k, ch in getattr(self, "balln_chips", {}).items():
            try:
                ch.set(k == n)
            except tk.TclError:
                pass
        self.overlay._drawn = None; self.overlay.draw()

    def set_cfg(self, key, val):
        self.cfg[key] = val; save_cfg(self.cfg)

    def toggle_metric(self, k):
        ms = self.cfg["overlay"]["metrics"]
        if k in ms:
            ms.remove(k)
        else:
            ms.append(k)
        self.cfg["overlay"]["metrics"] = [m for m in ms if m in METRICS]     # eigene Reihenfolge bleibt, neue kommen ans Ende
        save_cfg(self.cfg)
        if self.page == "ov" and getattr(self, "ov_sub", "") == "vals":
            self.render()
        if getattr(self, "metric_chips", None) and self.page == "ov":
            try:
                self.metric_chips[k].set(k in ms)
            except tk.TclError:
                pass
        self.overlay.draw()

    def set_range(self, rk):
        self._sig = None
        self.cfg["overlay"]["range"] = rk; save_cfg(self.cfg)
        if self.page in ("ov", "home"):
            for k, ch in self.range_chips.items():
                try:
                    ch.set(k == rk)
                except tk.TclError:
                    pass
        self.overlay.draw()

    def set_since(self):
        s = self.v_since.get().strip()
        if s and parse_since(s) is None:
            return
        self.cfg["overlay"]["since"] = s; save_cfg(self.cfg)
        if s:
            self.set_range("r_since")

    def reset_session(self):
        self._sig = None
        self.session_start = time.time()
        self.set_range("r_session")

    def add_folder(self):
        p = filedialog.askdirectory(title=self.t("folders"))
        if p:
            p = os.path.normpath(p)
            if os.path.basename(p).lower() == "mailcache":
                p = os.path.dirname(os.path.dirname(p))
            elif os.path.basename(p).lower() == "save":
                p = os.path.dirname(p)
            if p not in self.cfg["game_folders"]:
                self.cfg["game_folders"].append(p); save_cfg(self.cfg); self.render()

    def remove_folder(self, g):
        if g in self.cfg["game_folders"]:
            self.cfg["game_folders"].remove(g); save_cfg(self.cfg); self.render()

    def detect(self):
        for p in detect_folders():
            if p not in self.cfg["game_folders"]:
                self.cfg["game_folders"].append(p)
        save_cfg(self.cfg); self.render()

    def autostart(self):
        try:
            sdir = os.path.join(os.environ["APPDATA"], r"Microsoft\Windows\Start Menu\Programs\Startup")
            exe = sys.executable.replace("python.exe", "pythonw.exe")
            target = '"%s"' % sys.executable if FROZEN else '"%s" "%s"' % (exe, os.path.abspath(__file__))
            with open(os.path.join(sdir, "WizFanClubApp.cmd"), "w", encoding="utf-8") as f:
                f.write('@echo off\ncd /d "%s"\nstart "" %s\n' % (HERE, target))
            messagebox.showinfo("Wiz fan Club", "✔ " + self.t("autostart"))
        except Exception as e:
            messagebox.showerror(self.t("err"), str(e))

    def set_lang(self, code):
        self.cfg["lang"] = code; save_cfg(self.cfg)
        self.build_ui(); self.overlay.draw()

    def flash(self, msg):
        self._flash = (msg, time.time())

    def show_main(self):
        self.root.deiconify(); self.root.lift()

    # ---------- Takt ----------
    def tick(self):
        t0 = time.time()
        try:
            self._tick()
        finally:
            slow_log("Auswertung (tick)", t0, 0.15)
            self.gc_step()

    def gc_step(self):
        """Speicher aufraeumen – im Fenster-Faden: jede 5. Sekunde klein, alle 2 Minuten ganz."""
        n = self._gcn = getattr(self, "_gcn", 0) + 1
        if n % 5 == 0:
            t0 = time.time()
            gc.collect(2 if n % 120 == 0 else 1)
            slow_log("Speicher aufraeumen", t0, 0.15)

    def _tick(self):
        try:
            ov = self.cfg["overlay"]
            now = time.time()
            rng = ov.get("range", "r_session")
            since = range_since_ts(rng, ov.get("since"), self.session_start, now)
            fgid = self.focus_id()
            acc_since = (self.cfg.get("acc_since") or {}).get(str(fgid)) if fgid else None
            if acc_since and acc_since > since:                      # z. B. Pilot erst ab heute 14:30
                since = acc_since
            if fgid:                                                # ein Account (automatisch der gerade gespielte, oder gewaehlt)
                ids = {fgid}
                self._ids_cur = ids
            else:
                links = [x for x in self.cfg.get("links", []) if x.get("status", "ok") == "ok"
                         and (x.get("kind") != "pilot" or ov.get("count_pilot"))]
                ids = {int(x["governor_id"]) for x in links} if self.cfg.get("links") else None    # None = alle Accounts
            if getattr(self, "demo", False):                       # Testmodus: Beispieldaten, alle Zeitraeume ab 2 Std.
                ids, since = None, min(since, time.time() - 7200)
            self._ids_cur = ids
            self._since_cur = since
            with self.scanner.lock:
                nm, self.scanner.new_markers = self.scanner.new_markers, []
                ver = self.scanner.ver
            TRADE_FMT["v"], TRADE_FMT["lang"] = ov.get("trade_fmt", "pct"), self.cfg.get("lang", "de")
            TRADE_FMT["kind"] = ov.get("trade_kind", "loss")
            STREAK_GAP["v"] = int(ov.get("streak_gap", 1800) or 1800)
            AP_COST.update(self.cfg.get("ap_cost") or {})
            self.fort_ctx()
            GEMS_SRC["v"], GEMS_SRC["speed"] = self.cfg.get("gems_src", "both"), self.cfg.get("speed_mode", "sep")
            nk = getattr(self, "new_karuak", None)
            if nk:
                self.new_karuak = []
                self.karuak_alert(nk)
            SOUND_MASTER["on"] = bool(self.cfg["alerts"].get("sound_on", True)); SOUND_MASTER["vol"] = int(self.cfg["alerts"].get("master_vol", 100))
            every = max(1, int(ov.get("calc_every", 5)))
            self.scanner.calc_every = every
            if ver != getattr(self, "_ver_used", None) and now - getattr(self, "_calc_at", 0) >= every:
                self._ver_used = ver                                   # im grossen Kampf hoechstens alle X s neu rechnen
            sig = (getattr(self, "_ver_used", 0), rng, int(since // 60), ov.get("pvp_only", True), self.mode(),
                   tuple(sorted(ids)) if ids is not None else None, self.cfg.get("lang"), int(now // 30))
            sig_changed = sig != getattr(self, "_sig", None)
            if sig_changed:
                self._sig = sig
                self._calc_at = now
                bs = self.cur_battles()
                if self.mode() == "ark":                       # v1.8.8: nur Ark (laufendes Match)
                    bs = self.ark_filter(bs, ids)
                    if rng == "r_ark":
                        since = 0
                self._local = compute(bs, ids, rng, since, ov.get("pvp_only", True), self.cfg.get("lang", "de"))
                if ov.get("source", "web") == "web" and getattr(self, "_web_stats", None) and self.cfg.get("token") and self.mode() != "ark":
                    self._vals = web_vals(self._web_stats, self._local, self.cfg.get("lang", "de"))   # bis neue Website-Zahlen da sind
                else:
                    self._vals = self._local
            web = ov.get("source", "web") == "web" and self.cfg.get("token") and not getattr(self, "demo", False) and self.mode() != "ark"
            if self.mode() == "ark":
                self._vals = self._local
                try:
                    self.ark_check(now)
                except Exception as ex:
                    log("ark_check: %s" % ex)
            if getattr(self, "demo", False):
                self._vals = self._local
            q = "stats&since=%d&pvp=%d&pilot=%d&only=%s" % (int(since) // 60 * 60, 1 if ov.get("pvp_only", True) else 0,
                                                             1 if ov.get("count_pilot") else 0, fgid or "")
            if web and getattr(self, "_web_q", None) == q and getattr(self, "_web_stats", None) and self._vals.get("_src") != "web":
                self._vals = web_vals(self._web_stats, self._local, self.cfg.get("lang", "de"))     # letzte Website-Zahlen behalten
            if web and getattr(self, "_web_q", None) != q:
                self._web_due = 0                                   # Zeitraum/Filter geaendert -> sofort fragen
            # Website-Abfrage angepasst (schont Vercel/Supabase bei vielen Nutzern): Kampf in den letzten 5 Min. -> alle 15 s,
            # sonst alle 60 s; Overlay aus oder 30 Min. nichts passiert -> Pause (nur bei geaendertem Zeitraum einmal fragen)
            idle = now - max(self.scanner.last_new or 0, getattr(self, "started", now), getattr(self, "_user_act", 0))
            vis = self.ov_on() and ov.get("show", True)
            gap = None if (not vis or idle > 1800) else (15 if idle < 300 else 60)
            self.web_gap = gap
            if web and gap is None and getattr(self, "_web_q", None) == q:
                pass
            elif web and now >= getattr(self, "_web_due", 0) and not getattr(self, "_web_busy", False):
                self._web_due = now + (gap or 60)
                self._web_busy = True
                lang = self.cfg.get("lang", "de")

                def got(d, err, q=q):
                    self._web_busy = False
                    if not err and d and d.get("empty"):                 # z. B. neuer Pilot-Account noch nicht bestaetigt -> PC-Zahlen
                        self._web_q, self._web_stats = q, None
                        self._vals = getattr(self, "_local", {})
                        return
                    if err or not d or not d.get("stats"):
                        self._web_err = str(err) if err else ""
                        if getattr(self, "_web_q", None) != q:
                            self._web_q = q                              # nicht jede Sekunde neu versuchen, letzte Zahlen bleiben stehen
                        return
                    self._web_err, self._web_q, self._web_stats = "", q, d["stats"]
                    self._vals = web_vals(d["stats"], getattr(self, "_local", {}), lang)
                self.run_bg(lambda: self.api(q), got)
            if ov.get("source", "web") != "web" and getattr(self, "_vals", {}).get("_src") == "web":
                self._vals = getattr(self, "_local", {})
            self._ticks = getattr(self, "_ticks", 0)
            for mk in sorted(nm, key=lambda m: m["t"]):
                self.alarm(mk)
            with self.scanner.lock:
                ne, self.scanner.new_events = self.scanner.new_events, []
            for ev in sorted(ne, key=lambda e: e["t"]):
                self.event_alarm(ev)
            if self._ticks % 60 == 0:
                self.scanner.prune_markers()                       # Marker aelter als 1 h verschwinden
            if nm:
                self.refresh_markers(True); self.overlay.draw()
            if sig_changed or (self._ticks % 5 == 0 and getattr(recent_cards, "pending", False)) or self._ticks % 30 == 0:
                self.update_modules(ids, since, sig_changed)          # neu, wenn Berichte fertig werden – sonst alle 30 s
            self.overlay.update(self._vals)
            self.feed.draw(); self.march.draw()
            self.aoolwin.draw(); self.aoofwin.draw()
            if self.aool:
                self.aool_card_upd()
            if self._ticks % 3 == 0:
                self.gearwin.draw(); self.noteswin.draw()
            if self._ticks % 2 == 0:
                self.feed.keep_top(); self.march.keep_top(); self.gearwin.keep_top(); self.noteswin.keep_top(); self.aoolwin.keep_top(); self.aoofwin.keep_top()
                for w_ in self.tm_windows():
                    w_.keep_top()
            if self._ticks % 5 == 0:
                self.check_rok()
            msg, ts = self._flash
            st = msg if msg and now - ts < 8 else self.scanner.status
            if now < getattr(self, "_mention_until", 0):                # genannt: roter, blinkender Hinweis in der App
                st = "📣 " + self.t("mention_title") + "\n" + getattr(self, "_mention_text", "")[:40]
                self.status.configure(fg=C["bad"] if int(now * 2) % 2 else "#fb923c")
            elif self.status.cget("fg") != C["dim"]:
                self.status.configure(fg=C["dim"])
            if self.status.cget("text") != st:
                self.status.configure(text=st)
            self._ticks = getattr(self, "_ticks", 0) + 1
            self.upd_draw()
            if self.page == "home":
                self.update_home()
            if self._ticks % 5 == 0 and self.page == "mk":
                self.refresh_markers()
            if self._ticks % 5 == 0 and self.page == "acc":           # nur neu zeichnen, wenn ein neuer Account auftaucht
                if tuple(sorted(self.scanner.owners)) != getattr(self, "_owners_keys", None):
                    self.render()
        except Exception:
            log("tick:\n" + traceback.format_exc())
        self.root.after(1000, self.tick)

    def quit(self):
        self.overlay._save_pos(); save_cfg(self.cfg); self.scanner.save()
        self.root.destroy()


FONT, MONO, TITLE = "Segoe UI", "Consolas", "Georgia"

START_LINK = next((a for a in sys.argv[1:] if a.lower().startswith(PROTO + ":")), "")

if __name__ == "__main__":
    if FROZEN and upd_finish(sys.argv[1:]):      # Update: neue Version liegt jetzt am richtigen Platz und ist gestartet
        sys.exit(0)
    if hand_over(START_LINK):        # App laeuft schon -> Link dorthin, diese Kopie endet
        sys.exit(0)
    try:
        App().root.mainloop()
    except Exception:
        log("FEHLER:\n" + traceback.format_exc())
        raise
