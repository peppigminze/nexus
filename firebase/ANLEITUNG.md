# peppigminze-Konto – Firebase einrichten

Alle peppigminze-Apps teilen sich **ein** Firebase-Projekt: **`silvanos-1e7a0`**. Es ist dasselbe Projekt, das GAINFORGE (früher SILVAN.OS) benutzt. Ein Konto gilt für alle Apps. Seit 18.12.2026 läuft auch GAINFORGE über `pm-cloud.js`.

Du musst vier Dinge in der Konsole erledigen. Das dauert etwa 10 Minuten.

---

## 1. Neue Regeln einfügen (Pflicht)

1. Öffne <https://console.firebase.google.com/project/silvanos-1e7a0/firestore/rules>.
2. Ersetz den ganzen Inhalt durch **`firestore.rules`** aus diesem Ordner.
3. Klick auf **Veröffentlichen**.

Was sich ändert:

| Bereich | Wer darf was |
|---|---|
| `users/{uid}/…` (GAINFORGE bis v3.6) | **nur noch lesen**, nur du selbst, Unterlisten `workouts`, `weights`, `calendar`. GAINFORGE kopiert von hier beim ersten Login nach `apps/gainforge/users/{uid}/…`. Nichts wird gelöscht. |
| `profiles/{uid}` | dein peppigminze-Profil (Benutzername, Anzeigename), nur du selbst |
| `handles/{name}` | Benutzernamen, eindeutig über alle Apps. Prüfen, ob ein Name frei ist, darf jeder; eine Liste aller Namen gibt es nicht |
| `apps/{app}/users/{uid}/…` | private Daten jeder App, z. B. `apps/nexus/users/{uid}/nets/…`, nur du selbst |
| `apps/{app}/public/{uid}` | Bestenlisten: alle lesen (höchstens 100 auf einmal), jedes Konto hat einen Eintrag. Name = Benutzername, Serverzeit, nur erlaubte Punkte-Felder als ganze Zahl bis zur Obergrenze der App, Bestwerte können nur steigen, höchstens alle 5 s |
| `friends/{a_b}` | Freundschaften, gelten für alle Apps (Baustein `pm-friends.js`). Lesen, ablehnen und beenden dürfen nur die zwei Beteiligten, bestätigen nur die angefragte Person |
| `apps/rochade/matches/{id}` | Online-Partien in Rochade, nur zwischen bestätigten Freunden. Geprüft werden Zugreihenfolge, Farbe, Ergebnis und Uhr, nicht die Schachregeln |
| `apps/push-up/public/{uid}`, `apps/push-up/stats/{uid}` | Liegestütz-Jahr: freiwillige Rangliste für alle, Tagesstand nur für bestätigte Freunde. Eigene Prüfung, weil Zahlen hier auch sinken dürfen |
| `admins/{uid}` | Admins, nur von Hand in der Konsole |
| alles andere | gesperrt |

Getestet im Firestore-Emulator: **84 von 84 Fällen** bestanden (Stand 22.12.2026) (`firebase/test`, Start mit `npm install && npm test`, braucht Java). 17 davon schlugen mit den alten Regeln fehl. Seit 18.12.2026 prüft der Test auch, dass `users/{uid}` nur noch lesbar ist und der Umzug nach `apps/gainforge/users/{uid}` im Batch durchgeht.

> Das Profil liegt absichtlich **nicht** in `users/{uid}`. Dieser alte Bereich gehört GAINFORGE bis v3.6 und ist eingefroren.

## 2. NEXUS als Adresse freischalten (Pflicht)

1. Öffne **Authentication → Einstellungen → Autorisierte Domains**.
2. Klick auf **Domain hinzufügen**:
   ```
   peppigminze.github.io
   ```
   `gainforge.peppigminze.com` und `localhost` sind vermutlich schon drin. Falls NEXUS eine eigene Subdomain bekommt, kommt später noch `nexus.peppigminze.com` dazu.

Für jede App auf einer eigenen Subdomain kommt deren Adresse dazu, z. B. `pushup.peppigminze.com` (Liegestütz-Jahr).

## 3. Dich als Admin eintragen (empfohlen)

1. Melde dich einmal in NEXUS an. Mit deinem GAINFORGE-Login wählst du dabei einmalig einen Benutzernamen, z. B. `silvan`.
2. Kopier unter **Authentication → Nutzer** die **Nutzer-UID** deines Kontos.
3. Geh auf **Firestore → Daten → Sammlung starten**. Die Sammlungs-ID ist `admins`, die Dokument-ID **deine UID**, und als Feld setzt du `role` (String) = `owner`.

Dann bekommt dein Konto das Claude-Chat-Netz automatisch. Ausserdem kannst du alle Daten lesen, zum Beispiel zur Kontrolle, aber nichts Fremdes verändern. Mit dem Benutzernamen `silvan` oder `peppigminze` klappt das Claude-Chat-Netz auch ohne Admin-Eintrag.

## 4. E-Mails auf Deutsch (empfohlen)

Unter **Authentication → Templates** stellst du die Vorlagensprache auf **Deutsch** und den Absendernamen auf **peppigminze**. Diese Mails kommen bei Passwort-Reset und E-Mail-Bestätigung.

## Optional: API-Schlüssel einschränken

Der `apiKey` steht in jeder App sichtbar im Code und ist kein Geheimnis, die Sicherheit kommt von den Regeln. Trotzdem kannst du ihn auf deine Seiten begrenzen:

1. Öffne <https://console.cloud.google.com/apis/credentials?project=silvanos-1e7a0>.
2. Wähl **Browser key (auto created by Firebase)**, dann bei der Anwendungseinschränkung **Websites**.
3. Trag ein:
   ```
   https://peppigminze.com/*
   https://*.peppigminze.com/*
   https://peppigminze.github.io/*
   https://silvanos-1e7a0.firebaseapp.com/*
   http://localhost/*
   http://127.0.0.1/*
   ```

---

## Für jede weitere App: `pm-cloud.js`

Kopier die Datei `pm-cloud.js` unverändert in die App, wie `pm-kit.js`:

```html
<script src="pm-cloud.js"></script>
<script>
  const cloud = await PMCloud.init({ app: 'meine-app' });     // App-ID: a–z, 0–9, Strich
  cloud.onUser(u => { /* u = { uid, email } oder null */ });
  await cloud.signIn(email, passwort);
  await cloud.signUp(email, passwort, { handle: 'name', displayName: 'Name' });
  const profil = await cloud.profile();                       // null → cloud.claimHandle(name, anzeigename)
  await cloud.data.set('spielstand', 'slot1', { level: 3 });  // apps/meine-app/users/{uid}/spielstand/slot1
  const alles = await cloud.data.list('spielstand');
  await cloud.board.submit({ score: 1234 });                // Bestenliste apps/meine-app/public/{uid}, nur Bestwerte
  const top = await cloud.board.top('score', 20);              // höchstens 100
</script>
```

Für die Bestenliste braucht das Konto einen Benutzernamen; der Name im Eintrag ist immer dieser. Neue Punkte-Felder oder eine andere Obergrenze pro App kommen in `firestore.rules` (`scoreKeys`, `maxScore`). Die Fehlermeldungen kommen auf Deutsch (Schweiz). Das Firebase-SDK lädt erst beim Aufruf von `init`.

**Freunde:** `pm-friends.js` (1.0.0, liegt im Hub unter `shared/`) nach `pm-cloud.js` laden, dann `const fr = await PMFriends.init({ cloud })` mit `fr.list()`, `fr.watch(cb)`, `fr.ask(name)`, `fr.accept(id)`, `fr.remove(id)`, `fr.removeAll()`. Soll eine App Freunden etwas zeigen, prüft sie in `firestore.rules` `areFriends(uid1, uid2)`.

**GAINFORGE** ist am 18.12.2026 auf `pm-cloud.js` umgezogen (App-ID `gainforge`, Daten unter `apps/gainforge/users/{uid}/…`). Der Umzug passiert pro Konto beim ersten Login automatisch und verlustfrei. `users/{uid}` bleibt als Sicherung liegen und kann frühestens gelöscht werden, wenn alle Konten umgezogen sind (in der Konsole: Wurzel-Dokument `apps/gainforge/users/{uid}/state/main` mit Feld `_migratedFrom` vorhanden).

## Schick mir nie

Einen Dienstkonto-Schlüssel (`…-firebase-adminsdk-….json`) und keine Passwörter. Das braucht keine der Apps.
