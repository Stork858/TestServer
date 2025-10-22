# Goose's Menü 🦢
## Verison 1.1 - 08.05.2025
---
## ⚙️ First Setup

- **server.toml**:  
  - chat & freerom aus resources = [] entfernen
  - gooses-dev-menu in resources = [] hinzufügen

---

## 🧩 Funktionen

### 🚗 Fahrzeugfunktionen
- Fahrzeug spawnen über Texteingabe
- Türen öffnen/schließen einzeln
- Sitzplatz wechseln
- Fahrzeug reparieren per Klick

### 🕓 Zeitsteuerung
- Zeitanzeige im Menü
- Zeit lässt sich mit ◀️/▶️ in Stundenschritten ändern
- Die eingestellte Zeit bleibt lokal gespeichert

### 🌦️ Wettersteuerung
- Wetteranzeige im Menü
- Wettertyp mit ◀️/▶️ änderbar
- Unterstützt alle GTA-Standardwettertypen

### 🔫 Waffenmenü
- Ein Klick → alle Waffen werden vergeben

### 😶‍🌫️ NoClip-Anzeige
- Mit `F3` wird NoClip aktiviert/deaktiviert
- Oben links erscheint bei aktivem NoClip ein Overlay:  
  _"😶‍🌫️ NoClip aktiv"_

### Hotkeys
- mit `F9` werden alle Waffen vergeben
- mit `F10` Fahrzeug reparieren

---

## 🕹️ Bedienung

| Tastendruck | Funktion |
|-------------|----------|
| **`F4`**    | Menü öffnen/schließen (mit Maus) |
| **`F2`**    | Maus/Cursor ein- oder ausblenden |
| **`F3`**    | NoClip an/aus (Overlay sichtbar) |
| **`F9`**    | werden alle Waffen vergeben      |
| **`F10`**   | Fahrzeug reparieren              |

### 🚀 NoClip-Steuerung

| Taste         | Aktion                    |
|---------------|----------------------------|
| `W` (32)      | Vorwärts                  |
| `S` (33)      | Rückwärts                 |
| `A` (34)      | Links (seitlich)          |
| `D` (35)      | Rechts (seitlich)         |
| `Leertaste`   | Nach oben schweben        |
| `Strg` (36)   | Nach unten schweben       |
| `Shift` (21)  | Schneller bewegen         |

---

## ⚙️ Technische Details

- **Technologie**:  
  HTML / CSS (Blur & Flexbox Design)  
  JavaScript (WebView + AltV Bridge)  
  alt-client & alt-server APIs

- **Struktur**:
  - `index.html`: Hauptmenü (Blur-UI, modular aufgebaut)
  - `script.js`: WebView-Frontend-Logik (emit zu Client)
  - `client.js`: Empfängt Events, steuert natives Verhalten (Fahrzeug, Zeit, Wetter, Overlay)
  - `server.js`: Nur für globale Funktionen wie Fahrzeug-Spawn oder Waffenvergabe

- **Kommunikation**:  
  WebView ⇆ client.js per `webView.on()` und `webView.emit()`  
  client.js ⇆ server.js per `alt.emitServer()` und `alt.onClient()`

- **Lokale Speicherung (Runtime)**:  
  Zeit & Wetterstatus werden clientseitig gespeichert und beim nächsten Öffnen des Menüs automatisch zurückgesetzt

- **Design**:
  - Flexible `fit-content`-Breite
  - Blur-Hintergründe & Farbverläufe
  - Responsiv für Inhalte mit variabler Textlänge


Viel Spaß mit **Goose’s Menü**! 🧠💻
