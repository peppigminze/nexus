/* NEXUS-Identität für die peppigminze-Leiste (pm-kit.js).
   Farben = die fünf Sektorfarben des NEXUS-Netzes, einzeln eingesetzt. Mint bleibt peppigminze.com vorbehalten. */
(function () {
'use strict';
const TONES = ['#ff2bd6', '#9d5cff', '#00f0ff', '#a8ff1a', '#ff8a1f'];
window.NX_TONES = TONES;
window.NX_THEME = {
  bg: '#02040a',
  surface: '#0b1122',
  text: '#e6eeff',
  muted: '#93a3c8',
  accent: '#ff2bd6',
  onAccent: '#02040a',
  line: 'rgba(147, 163, 200, 0.18)',
  lineStrong: 'rgba(255, 43, 214, 0.5)',
  font: '"Sora Variable", Sora, ui-sans-serif, system-ui, sans-serif',
  mono: '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  head: '"Sora Variable", Sora, ui-sans-serif, system-ui, sans-serif',
  radius: 10
};

window.NX_INFO_HUB = {
  title: 'So benutzt du NEXUS',
  intro: 'NEXUS zeigt dein Leben als 3D-Netz: Projekte, Ideen und Pläne werden zu leuchtenden Knoten. Jedes Konto hat eigene Netze, zwischen denen du wechselst.',
  sections: [
    { h: 'Ziel', p: 'Bau ein Netz, das zeigt, woran du arbeitest und wie alles zusammenhängt.' },
    { h: 'Aufbau', keys: [['Kern', 'Du in der Mitte'], ['Sektor', 'Grosser Bereich, z. B. Gaming'], ['Projekt', 'Gehört zu einem Sektor'], ['Satellit', 'Hängt an einem Projekt'], ['Verbindung', 'Quer über Sektoren']] },
    { h: 'Bedienung', keys: [['Neues Netz', 'Leer, Starter oder Vorlage'], ['Importieren', '.nexus.json oder Sicherung'], ['Öffnen', 'Netz in der 3D-Karte'], ['Strg / ⌘ · S', 'Im Editor speichern']] },
    { h: 'Tipps', list: ['Konten liegen nur in diesem Browser. Für ein anderes Gerät exportierst du das Netz und importierst es dort.', 'Mit GitHub-Benutzer und Repo-Namen zeigt die Karte echte Commits.'] }
  ]
};

window.NX_INFO_MAP = {
  title: 'So benutzt du NEXUS',
  intro: 'Jeder Knoten ist ein Projekt, eine Idee oder ein Plan. Fliege durch dein Netz und folge den Verbindungen.',
  sections: [
    { h: 'Ziel', p: 'Erkunde dein Netz, bis jeder Knoten einmal fokussiert war.' },
    { h: 'Steuerung', keys: [['Ziehen', 'Ansicht drehen'], ['Scrollen / Pinch', 'Zoomen'], ['Klick auf Knoten', 'Fokussieren'], ['Knoten ziehen', 'Auslenken'], ['Klick ins Leere', 'Puls senden'], ['Doppelklick Sektor', 'Sektor-Fokus']] },
    { h: 'Tastatur', keys: [['Pfeile / Tab', 'Entlang der Links'], ['Leertaste', 'Puls'], ['F', 'Sektor-Fokus'], ['/', 'Suche'], ['M', 'Ton an oder aus'], ['H', 'Anleitung'], ['Esc', 'Zurück']] },
    { h: 'Bearbeiten', keys: [['E oder Stift-Knopf', 'Bearbeitungsmodus'], ['Baustein ziehen', 'Sektor, Projekt oder Satellit anlegen'], ['Knoten auf Knoten', 'Verbinden oder lösen'], ['Projekt auf Sektor', 'Verschieben'], ['Strg / ⌘ · Z', 'Rückgängig'], ['Entf', 'Auswahl löschen']] },
    { h: 'Terminal', keys: [['` / §', 'Öffnen und schliessen'], ['ask · Frage', 'Netz durchsuchen'], ['nets · net Name', 'Netz wechseln'], ['help', 'Alle Befehle']] },
    { h: 'Tipps', list: ['Oben links geht es mit «Netze» zurück zur Übersicht, daneben wechselst du das Netz.', 'Die Uhr startet die Chronik: Sie zeigt, wann was dazukam.'] }
  ]
};
})();
