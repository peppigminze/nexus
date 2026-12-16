# NEXUS

Dein Leben als 3D-Netz: Projekte, Ideen und Pläne als leuchtende Knoten. Du kannst eigene Netze bauen, importieren und zwischen ihnen wechseln. Das Design ist dasselbe wie auf [peppigminze.com](https://peppigminze.com).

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
| `js/core.js` | Konten, Sitzung, Speicher pro Konto und das Netz-Format mit Validierung |
| `js/hub.js` | Logik der Startseite und des Editors |
| `js/nets/claude-chat.js` | Das ursprüngliche **Claude-Chat-Netz** als Vorlage |
| `js/icons.js` | Icon-Bibliothek für Sektoren und Knoten |
| `css/pm.css` | Design-Tokens von peppigminze.com (Sora, JetBrains Mono, Mint `#3dffb5`) |

## Konten

- Die Konten liegen im **localStorage dieses Browsers**. Passwörter werden mit PBKDF2 (SHA-256, 150 000 Runden) gehasht.
- Jedes Konto hat seine eigenen Netze. Auch der Zustand der Karte (Besuche, Lesezeichen, Effektstufe) wird pro Konto und pro Netz gespeichert.
- Konten mit dem Namen `silvan` oder `peppigminze` bekommen beim Erstellen automatisch das **Claude-Chat-Netz**. Die Liste steht in `js/core.js` unter `ownerAccounts`.
- Andere Konten starten mit einem kleinen Starter-Netz.
- **Wichtig:** Die Anmeldung trennt Konten auf einem Gerät. Gegen jemanden mit Zugriff auf deinen Browser schützt sie nicht. Es gibt keinen Server und darum keinen Abgleich zwischen Geräten. Um ein Netz auf ein anderes Gerät zu bringen, exportierst du es und importierst es dort.

## Netze

- **Erstellen:** Leer, Starter oder (für Owner-Konten) Claude-Chat-Netz.
- **Bearbeiten:** Es gibt einen Formular-Editor für Sektoren, Projekte, Satelliten und Querverbindungen mit Farben und Icons. Wer lieber direkt schreibt, kann den JSON-Modus nutzen. `Ctrl+S` speichert.
- **Import und Export:** `.nexus.json` pro Netz oder eine Konto-Sicherung mit allen Netzen.
- **Wechseln:** Über das Dropdown oben in der Karte oder im Terminal mit `nets` und `net <name>`.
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

## Karte: Steuerung

Mit der Maus ziehen dreht die Ansicht, scrollen zoomt, ein Klick fokussiert. Mit `/` suchst du, mit `H` öffnest du die Hilfe. `` ` `` oder `§` öffnet das Terminal (`help` zeigt alle Befehle). `ask <frage>` durchsucht das Netz lokal. Läuft die Seite in Claude, antwortet stattdessen die KI.
