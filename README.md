# NEXUS

Dein Leben als 3D-Netz: Projekte, Ideen und Pläne als leuchtende Knoten. Du kannst eigene Netze bauen, importieren und zwischen ihnen wechseln. NEXUS folgt dem peppigminze Design-Paket: Es hat die gemeinsame Leiste (`pm-kit.js`), selbst gehostete Schriften und das Anleitungs-Fenster. Die eigene Identität sind die Regenbogenfarben des Netzes.

Die App ist rein statisch und braucht keinen Build-Schritt und keinen Server.

## Starten

- **Lokal:** `python3 -m http.server` im Ordner starten und dann `http://localhost:8000` öffnen.
- **Online:** GitHub Pages (Branch `main`, Ordner `/`).

> Die Seite muss über `http(s)://` laufen. Über `file://` geht die Anmeldung nicht, weil der Browser das Passwort-Hashing (WebCrypto) dort sperrt.

## Was drin ist

| Datei | Zweck |
|---|---|
| `index.html` | Anmeldung, Übersicht deiner Netze, Editor, Import und Export |
| `map.html` | Die 3D-Karte (Three.js). Lädt das aktive Netz des angemeldeten Kontos |
| `js/core.js` | Konten, Sitzung, Speicher pro Konto, Cloud-Abgleich und das Netz-Format mit Validierung |
| `pm-cloud.js` | peppigminze-Konto und gemeinsame Datenbank (Firebase), für alle Apps gleich |
| `firebase/` | Firestore-Regeln und Anleitung zur Einrichtung |
| `js/hub.js` | Logik der Startseite und des Editors |
| `js/nets/claude-chat.js` | Das ursprüngliche **Claude-Chat-Netz** als Vorlage |
| `js/icons.js` | Icon-Bibliothek für Sektoren und Knoten |
| `pm-kit.js` | peppigminze-Leiste (PMKit 1.0.0), byte-gleich mit dem Design-Paket. Nicht einzeln ändern |
| `js/theme.js` | NEXUS-Theme für die Leiste und Texte der Anleitung |
| `css/nexus.css` | Tokens und Bausteine der Startseite im NEXUS-Regenbogen |
| `css/fonts.css`, `fonts/`, `lizenzen/` | Sora und JetBrains Mono, selbst gehostet (SIL OFL) |

## Design

Laut Design-Paket gehört Mint allein peppigminze.com, jede App hat ihre eigene Farbe. NEXUS nimmt die fünf Sektorfarben des Netzes. Jede Fläche bekommt genau **eine** davon, Verläufe gibt es keine:

| Farbe | Wert | Rolle in der Oberfläche | Sektor im Netz |
|---|---|---|---|
| Magenta | `#ff2bd6` | Hauptaktion, Akzent der Leiste, Schriftzug | Gaming |
| Cyan | `#00f0ff` | Öffnen, Importieren, Info, Hinweise | Tools |
| Lime | `#a8ff1a` | Aktiv, Speichern, Verbinden | Schule |
| Violett | `#9d5cff` | Bearbeiten, Konto, Satelliten | Zukunft |
| Orange | `#ff8a1f` | Warnung, Löschen, ungespeichert | Arbeit |

Dazu kommen der Kern `#cfeeff`, der Hintergrund `#02040a` und die Fläche `#0b1122`. Netz-Karten auf der Übersicht wechseln der Reihe nach durch die fünf Farben. Neue Sektoren bekommen sie in derselben Reihenfolge.

Eintrag für `Apps.md` im Design-Paket:

```js
// NEXUS · App · Regenbogen auf Nachtschwarz · Einbau: Kopfzeile (container, plain), Karte und Startseite
theme: { bg: '#02040a', surface: '#0b1122', text: '#e6eeff', muted: '#93a3c8', accent: '#ff2bd6', onAccent: '#02040a',
  line: 'rgba(147, 163, 200, 0.18)', lineStrong: 'rgba(255, 43, 214, 0.5)', radius: 10 }
```

## Konten

Es gibt zwei Arten:

- **peppigminze-Konto (Standard):** Die Anmeldung läuft mit E-Mail und Passwort über Firebase (`pm-cloud.js`, Projekt `silvanos-1e7a0`). Es ist dasselbe Konto wie in GAINFORGE und SILVAN.OS. Die Netze liegen in Firestore unter `apps/nexus/users/{uid}/nets/{id}` und sind auf jedem Gerät da. Lokal bleibt ein Zwischenspeicher: Die Karte lädt sofort und funktioniert auch offline, Änderungen werden nachgeschickt. Konten aus GAINFORGE wählen beim ersten Login einmal einen Benutzernamen.
- **Nur dieses Gerät:** Das lokale Konto im Browser von vorher (PBKDF2-gehasht). Nimmst du später ein peppigminze-Konto, übernimmst du die Netze mit „Netze aus lokalem Konto übernehmen“.

Die Einrichtung in der Firebase-Konsole steht in [`firebase/ANLEITUNG.md`](firebase/ANLEITUNG.md), die Regeln in [`firebase/firestore.rules`](firebase/firestore.rules). Das Claude-Chat-Netz bekommen Konten mit Admin-Eintrag oder mit dem Benutzernamen `silvan` bzw. `peppigminze`.

Lokale Tests gegen die Firebase-Emulatoren: `index.html?emu` auf `127.0.0.1` (Auth auf Port 9099, Firestore auf Port 8089).

## Netze

- **Erstellen:** Leer, Starter oder (für Owner-Konten) Claude-Chat-Netz.
- **Bearbeiten:** Es gibt einen Formular-Editor für Sektoren, Projekte, Satelliten und Querverbindungen mit Farben und Icons. Wer lieber direkt schreibt, kann den JSON-Modus nutzen. `Ctrl+S` speichert.
- **Bearbeiten in der Karte:** Der Knopf «Bearbeiten» oben rechts (oder `E`) öffnet den Bearbeitungsmodus direkt in der 3D-Ansicht. Sektor, Projekt und Satellit zieht man aus der Palette auf die Karte. Knoten auf Knoten ziehen verbindet oder löst eine Querverbindung, ein Projekt auf einen Sektor ziehen verschiebt es (mit Shift wird immer verbunden). Ein Klick auf einen Knoten öffnet das Formular für Name, Text, Status, Farbe, Sektor und Tags. `Strg+Z` macht rückgängig, `Entf` löscht (zweistufig). Nach jeder Änderung lädt die Karte neu, Kamera, Auswahl und Knotenpositionen bleiben dabei gleich (`sessionStorage` `nexus.ed.<netz-id>`).
- **Import und Export:** `.nexus.json` pro Netz oder eine Konto-Sicherung mit allen Netzen.
- **Wechseln:** Über das Dropdown oben in der Karte oder im Terminal mit `nets` und `net <name>`. Der Knopf «Netze» ganz links führt zurück zur Übersicht.
- **GitHub-Live-Daten:** Trag den GitHub-Benutzer im Netz und den Repo-Namen beim Projekt ein. Die Karte holt dann die echten Commits.

### Format (`nexus-net` v1)

```json
{
  "format": "nexus-net", "version": 1,
  "name": "Mein Netz", "description": "",
  "root":    { "name": "ICH", "sub": "Zentrale Instanz", "status": "ONLINE", "desc": "", "tags": [] },
  "sectors": [ { "key": "gaming", "name": "Gaming", "color": "#3dffb5", "icon": "gaming", "status": "AKTIV" } ],
  "nodes": [
    { "id": "blackout", "sector": "gaming", "name": "BLACKOUT", "sub": "Horror-PWA", "repo": "blackout", "tags": ["PWA"] },
    { "id": "bo-sound", "parent": "blackout", "name": "SOUND" }
  ],
  "links":  [ ["blackout", "bo-sound"] ],
  "github": { "user": "peppigminze" }
}
```

Projekte gehören zu einem `sector`. Satelliten hängen über `parent` an einem Projekt. `links` sind Querverbindungen. Dort sind auch `core` und `cat-<sektor>` erlaubt.

### Easter Egg

Klick aufs NEXUS-Logo, oben auf der Startseite oder in der Karte. Die Akzentfarbe wechselt dann reihum durch Magenta, Cyan, Lime, Orange und Violett. Das betrifft Hauptknöpfe, Schriftzug, Logo, die peppigminze-Leiste und in der Karte die Bedienelemente. Danach gibt es 4 s Abklingzeit, ein Ring am Logo zeigt sie an. Die Wahl wird gemerkt. Code: `js/egg.js`.

## Leistung

- Das Layout wird mit skalarer Mathematik berechnet. Ab 80 Knoten laufen weniger Durchläufe (mindestens 280).
- Die Abstossung zwischen allen Knotenpaaren läuft pro Bild nur, solange sich etwas bewegt (ab 90 Knoten).
- Ab 120 Knoten fallen die Deko-Ringe der Satelliten weg, und Verbindungen haben 16 statt 30 Segmente.
- Der Editor baut die Felder eines Elements erst beim Aufklappen. Verbindungen legst du über ein einzelnes Formular an.
- Der Ladebildschirm erscheint einmal pro Sitzung. Danach öffnen Netz-Wechsel sofort. Eine Taste oder ein Klick überspringt ihn.
- `map.html?debug` stellt `window.NX_DEBUG` bereit (Renderer, Szene, Knoten) für eigene Messungen.

## Karte: Steuerung

Mit der Maus ziehen dreht die Ansicht, scrollen zoomt, ein Klick fokussiert. Mit `/` suchst du, mit `H` öffnest du die Hilfe. `` ` `` oder `§` öffnet das Terminal (`help` zeigt alle Befehle). `ask <frage>` durchsucht das Netz lokal. Läuft die Seite in Claude, antwortet stattdessen die KI.
