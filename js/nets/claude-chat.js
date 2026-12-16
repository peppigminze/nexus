/* Claude-Chat-Netz — Vorlage, wird Owner-Konten automatisch angelegt. Format: nexus-net v1 */
window.NX_TEMPLATES = window.NX_TEMPLATES || {};
window.NX_TEMPLATES["claude-chat"] = {
 "format": "nexus-net",
 "version": 1,
 "id": "claude-chat",
 "name": "Claude-Chat-Netz",
 "description": "Silvans Projekt-Graph aus dem Claude-Chat: Gaming, Tools, Schule, Arbeit und Zukunft.",
 "root": {
  "name": "SILVAN",
  "sub": "Zentrale Instanz",
  "status": "ONLINE",
  "desc": "Knotenpunkt aller Projekte, Module und Pläne. Informatik-Lehre mit BM im zweiten Lehrjahr – hier läuft alles zusammen.",
  "tags": [
   "Informatik-Lehre",
   "Berufsmaturität",
   "Frauenfeld · TG"
  ]
 },
 "sectors": [
  {
   "key": "gaming",
   "name": "Gaming",
   "label": "GAMING",
   "color": "#3dffb5",
   "sub": "Sektor · Game-Dev",
   "status": "AKTIV",
   "icon": "gaming",
   "desc": "Eigene Spiele vom Browser-Horror bis zur Roblox-Extraction – Mechanik, Sound, Story und Backend aus einer Hand.",
   "tags": [
    "Canvas 2D",
    "Luau",
    "PWA",
    "Game-Design"
   ]
  },
  {
   "key": "tools",
   "name": "Tools",
   "label": "TOOLS",
   "color": "#3cd7ff",
   "sub": "Sektor · Eigene Werkzeuge",
   "status": "AKTIV",
   "icon": "tools",
   "desc": "Werkzeuge fürs eigene Leben: Dashboards, Vertragsverwaltung und ein persönlicher KI-Assistent.",
   "tags": [
    "Automatisierung",
    "PWA",
    "Local-first"
   ]
  },
  {
   "key": "schule",
   "name": "Schule",
   "label": "SCHULE",
   "color": "#b18cff",
   "sub": "Sektor · Berufsschule",
   "status": "PRÜFUNGEN",
   "icon": "schule",
   "desc": "Berufsschule und Module der Informatik-Lehre – Infrastruktur, Netzwerke, Datenbanken, Automation.",
   "tags": [
    "Lehre",
    "BM",
    "Module"
   ]
  },
  {
   "key": "arbeit",
   "name": "Arbeit",
   "label": "ARBEIT",
   "color": "#ffc857",
   "sub": "Sektor · Lehrbetrieb",
   "status": "AKTIV",
   "icon": "arbeit",
   "desc": "Praxis im Betrieb: Dokumentation und Digitalisierung von HR-Prozessen.",
   "tags": [
    "DMS",
    "HR-Prozesse",
    "Dokumentation"
   ]
  },
  {
   "key": "zukunft",
   "name": "Zukunft",
   "label": "ZUKUNFT",
   "color": "#ff6b8b",
   "sub": "Sektor · Roadmap",
   "status": "LANGFRISTIG",
   "icon": "zukunft",
   "desc": "Die langfristige Richtung: Security, Selbstständigkeit und finanzielle Unabhängigkeit.",
   "tags": [
    "Security",
    "Business",
    "Investieren"
   ]
  }
 ],
 "nodes": [
  {
   "id": "blackout",
   "sector": "gaming",
   "name": "BLACKOUT",
   "sub": "Horror-PWA-Game",
   "status": "IN ARBEIT",
   "icon": "blackout",
   "desc": "Horror-Game im Browser als PWA. Ein Hunter jagt dich durch die Dunkelheit – mit eskalierendem Verhalten, Story-Fragmenten, Codex und einer Ending-Cinematic im Glitch-Look.",
   "tags": [
    "PWA",
    "Canvas",
    "Firebase Leaderboard",
    "Service Worker",
    "Stereo-Sound",
    "Lore-System"
   ],
   "repo": "blackout"
  },
  {
   "id": "nachtschicht",
   "sector": "gaming",
   "name": "NACHTSCHICHT",
   "sub": "Idle-Heist-Clicker",
   "status": "LIVE",
   "icon": "nachtschicht",
   "desc": "Idle-Clicker mit Heist-Thema: Crew anheuern, passives Einkommen aufbauen und per Prestige stärker neu starten.",
   "tags": [
    "PWA",
    "Idle-Loop",
    "Prestige",
    "Themes"
   ],
   "repo": "nachtschicht"
  },
  {
   "id": "steal",
   "sector": "gaming",
   "name": "STEAL & ESCAPE",
   "sub": "Roblox-Extraction-Game",
   "status": "M5 · HUD",
   "icon": "steal",
   "desc": "Extraction-Game in Roblox: Loot sammeln, kämpfen, entkommen. Serverseitige Services für Spielerdaten, Inventar, Economy und Combat.",
   "tags": [
    "Luau",
    "DataStore",
    "Roblox Studio",
    "Server-Services"
   ],
   "repo": ""
  },
  {
   "id": "silvanos",
   "sector": "tools",
   "name": "SILVAN.OS",
   "sub": "Life-Dashboard",
   "status": "AKTIV",
   "icon": "silvanos",
   "desc": "Persönliches Dashboard als PWA: Gym-Tracking mit Fortschritts-Charts, Modul-Checklisten, Sparziele und Projekt-Meilensteine, synchronisiert über GitHub Gist.",
   "tags": [
    "PWA",
    "Chart.js",
    "Gist-Sync",
    "GitHub Pages"
   ],
   "repo": "silvanos"
  },
  {
   "id": "cypher",
   "sector": "tools",
   "name": "CYPHER",
   "sub": "Persönlicher KI-Assistent",
   "status": "BUILD",
   "icon": "cypher",
   "desc": "KI-Assistent im JARVIS-Stil: Spracheingabe und Sprachausgabe, Tool-Calling, PC-Steuerung und Zugriff vom Handy aus.",
   "tags": [
    "Whisper STT",
    "Piper TTS",
    "Tool-Calling",
    "Tailscale"
   ],
   "repo": "Cypher"
  },
  {
   "id": "fristwerk",
   "sector": "tools",
   "name": "FRISTWERK",
   "sub": "Abo- & Vertrags-Manager",
   "status": "FERTIG",
   "icon": "fristwerk",
   "desc": "Behält Abos, Verträge und Garantien im Griff: Fristen-Radar, Cashflow-Übersicht und Kündigungsbrief-Generator. Alle Daten bleiben lokal.",
   "tags": [
    "Fristen-Radar",
    "Cashflow",
    "ICS / CSV Export",
    "Offline"
   ],
   "repo": ""
  },
  {
   "id": "schulmodule",
   "sector": "schule",
   "name": "SCHULMODULE",
   "sub": "Kernmodule der Lehre",
   "status": "PRÜFUNGEN",
   "icon": "schulmodule",
   "desc": "Die technischen Kernmodule – von Directory Services über Container und Datenbanken bis Infrastructure as Code.",
   "tags": [
    "Active Directory",
    "Networking",
    "Docker",
    "SQL",
    "Terraform"
   ],
   "repo": ""
  },
  {
   "id": "arbeit",
   "sector": "arbeit",
   "name": "ARBEIT",
   "sub": "Schlatter Group · leucom",
   "status": "AKTIV",
   "icon": "arbeit2",
   "desc": "HR-Digitalisierung im Dokumentenmanagement: Eintritts- und Austrittsprozesse, Formulare und interne Dokumentation in Accantum.",
   "tags": [
    "Schlatter Group",
    "leucom",
    "Accantum DMS",
    "On-/Offboarding"
   ],
   "repo": ""
  },
  {
   "id": "zukunft",
   "sector": "zukunft",
   "name": "ZUKUNFTSPLAN",
   "sub": "Security · Freiheit",
   "status": "ROADMAP",
   "icon": "zukunft2",
   "desc": "Security-Consulting für Schweizer KMU als eigenes Business, gestützt auf Zertifikate und einen stetigen ETF-Sparplan. Ziel: finanzielle Unabhängigkeit.",
   "tags": [
    "Security Consulting",
    "Zertifikate",
    "ETF-Sparplan",
    "Selbstständigkeit"
   ],
   "repo": ""
  },
  {
   "id": "bo-sound",
   "parent": "blackout",
   "name": "SOUND-SYSTEM",
   "sub": "Stereo-Panning, Tension-Kopplung",
   "status": "",
   "desc": "Positionsabhängiger Stereo-Sound, der mit der Spannung im Spiel mitwächst – du hörst den Hunter, bevor du ihn siehst.",
   "tags": [
    "WebAudio",
    "Stereo-Panning",
    "Tension"
   ]
  },
  {
   "id": "bo-hunter",
   "parent": "blackout",
   "name": "HUNTER-KI",
   "sub": "Ping-Lunge-Eskalation",
   "status": "",
   "desc": "Gegner-Logik mit Eskalationsstufen: orten, pingen, zuschlagen. Je länger du überlebst, desto aggressiver.",
   "tags": [
    "State Machine",
    "Eskalation",
    "Pathing"
   ]
  },
  {
   "id": "bo-lore",
   "parent": "blackout",
   "name": "STORY / LORE",
   "sub": "Fragmente + Codex",
   "status": "",
   "desc": "Story-Fragmente mit Typewriter-Overlay, gesammelt im Codex, bis zur Ending-Cinematic im TV-Glitch-Look.",
   "tags": [
    "Typewriter",
    "Codex",
    "Cinematic"
   ]
  },
  {
   "id": "bo-fb",
   "parent": "blackout",
   "name": "LEADERBOARD",
   "sub": "Firebase Firestore",
   "status": "",
   "desc": "Globale Bestenliste über Firestore – Scores überleben jeden Reload.",
   "tags": [
    "Firestore",
    "Scores",
    "Cloud"
   ]
  },
  {
   "id": "bo-sw",
   "parent": "blackout",
   "name": "SERVICE WORKER",
   "sub": "Network-first Cache",
   "status": "",
   "desc": "Offline-Fähigkeit der PWA. Umgestellt von cache-first auf network-first, damit Updates sofort ankommen.",
   "tags": [
    "PWA",
    "Cache",
    "Offline"
   ]
  },
  {
   "id": "ns-crew",
   "parent": "nachtschicht",
   "name": "CREW & PRESTIGE",
   "sub": "Idle-Economy",
   "status": "",
   "desc": "Crew-Mitglieder erzeugen passives Einkommen, Prestige setzt zurück und multipliziert.",
   "tags": [
    "Idle-Loop",
    "Prestige",
    "Balancing"
   ]
  },
  {
   "id": "se-data",
   "parent": "steal",
   "name": "PLAYERDATA",
   "sub": "DataStore-Service",
   "status": "",
   "desc": "Serverseitige Spielerdaten im DataStore – der Name bleibt nach dem Launch fix.",
   "tags": [
    "DataStore",
    "Luau",
    "Persistenz"
   ]
  },
  {
   "id": "se-combat",
   "parent": "steal",
   "name": "COMBAT & ECONOMY",
   "sub": "Loot · Extraction",
   "status": "",
   "desc": "Kampf-, Loot- und Economy-Services: sammeln, kämpfen, extrahieren, verkaufen.",
   "tags": [
    "CombatService",
    "EconomyService",
    "Loot"
   ]
  },
  {
   "id": "os-gym",
   "parent": "silvanos",
   "name": "GYM-TRACKER",
   "sub": "Progress-Charts",
   "status": "",
   "desc": "Übungen, Gewichte und Wiederholungen pro Einheit mit Fortschritts-Charts.",
   "tags": [
    "Chart.js",
    "Logging",
    "Progress"
   ]
  },
  {
   "id": "os-sync",
   "parent": "silvanos",
   "name": "CLOUD-SYNC",
   "sub": "GitHub Gist",
   "status": "",
   "desc": "Synchronisiert alle Dashboard-Daten über ein GitHub Gist zwischen Geräten.",
   "tags": [
    "Gist API",
    "Sync",
    "JSON"
   ]
  },
  {
   "id": "cy-voice",
   "parent": "cypher",
   "name": "VOICE",
   "sub": "Whisper + Piper",
   "status": "",
   "desc": "Sprache rein, Sprache raus: lokale Spracherkennung und Sprachsynthese.",
   "tags": [
    "Whisper STT",
    "Piper TTS",
    "Audio"
   ]
  },
  {
   "id": "cy-tools",
   "parent": "cypher",
   "name": "TOOL-CALLING",
   "sub": "Aktionen ausführen",
   "status": "",
   "desc": "Der Assistent ruft Werkzeuge auf und steuert den PC statt nur zu antworten.",
   "tags": [
    "Tool-Calling",
    "PC-Control",
    "Agent"
   ]
  },
  {
   "id": "cy-remote",
   "parent": "cypher",
   "name": "REMOTE",
   "sub": "Tailscale",
   "status": "",
   "desc": "Zugriff vom Handy über ein privates Mesh-VPN.",
   "tags": [
    "Tailscale",
    "VPN",
    "Mobile"
   ]
  },
  {
   "id": "fw-radar",
   "parent": "fristwerk",
   "name": "FRISTEN-RADAR",
   "sub": "Kündigungsfristen",
   "status": "",
   "desc": "Zeigt, welche Verträge bald verlängert werden – mit Kündigungsbrief-Generator.",
   "tags": [
    "Deadlines",
    "ICS Export",
    "Briefe"
   ]
  },
  {
   "id": "fw-cash",
   "parent": "fristwerk",
   "name": "CASHFLOW",
   "sub": "Kosten-Übersicht",
   "status": "",
   "desc": "Monatliche Fixkosten, Kategorien und Spar-Simulator.",
   "tags": [
    "Charts",
    "Simulator",
    "CSV"
   ]
  },
  {
   "id": "m159",
   "parent": "schulmodule",
   "name": "M159",
   "sub": "Directory Services",
   "status": "",
   "desc": "Active Directory: DC-Promotion, LDAP, LDIF und Bulk-User-Anlage per PowerShell aus CSV.",
   "tags": [
    "Active Directory",
    "LDAP",
    "PowerShell"
   ]
  },
  {
   "id": "m129",
   "parent": "schulmodule",
   "name": "M129",
   "sub": "Netzwerk-Grundlagen",
   "status": "",
   "desc": "OSI-Modell, TCP/UDP, Encapsulation, Adressierung.",
   "tags": [
    "OSI",
    "TCP/IP",
    "Subnetting"
   ]
  },
  {
   "id": "m188",
   "parent": "schulmodule",
   "name": "M188",
   "sub": "Windows Server",
   "status": "",
   "desc": "DNS, DHCP, NTFS-Berechtigungen und Monitoring.",
   "tags": [
    "DNS",
    "DHCP",
    "NTFS"
   ]
  },
  {
   "id": "m106",
   "parent": "schulmodule",
   "name": "M106",
   "sub": "Datenbanken / SQL",
   "status": "",
   "desc": "Relationales Schema, Normalisierung, MySQL, LOAD DATA.",
   "tags": [
    "MySQL",
    "Normalisierung",
    "SQL"
   ]
  },
  {
   "id": "m169",
   "parent": "schulmodule",
   "name": "M169",
   "sub": "Docker-Monitoring",
   "status": "",
   "desc": "Compose-Stack mit Prometheus, Grafana, Uptime Kuma und nginx.",
   "tags": [
    "Docker Compose",
    "Prometheus",
    "Grafana"
   ]
  },
  {
   "id": "m346",
   "parent": "schulmodule",
   "name": "M346",
   "sub": "Infrastructure as Code",
   "status": "",
   "desc": "Terraform und Ansible auf libvirt/KVM – Multi-VM Webserver + DB.",
   "tags": [
    "Terraform",
    "Ansible",
    "KVM"
   ]
  },
  {
   "id": "ar-schlatter",
   "parent": "arbeit",
   "name": "SCHLATTER GROUP",
   "sub": "Doku + Formulare",
   "status": "",
   "desc": "Interne Dokumentation und neu gestaltete Eintrittsformulare für alle Abteilungen.",
   "tags": [
    "Onboarding",
    "Formulare",
    "Doku-Guides"
   ]
  },
  {
   "id": "ar-leucom",
   "parent": "arbeit",
   "name": "LEUCOM",
   "sub": "On-/Offboarding",
   "status": "",
   "desc": "Digitalisierung der Ein- und Austrittsprozesse mit Admin-Zugriff aufs DMS.",
   "tags": [
    "Offboarding",
    "Workflows",
    "Admin"
   ]
  },
  {
   "id": "ar-dms",
   "parent": "arbeit",
   "name": "ACCANTUM DMS",
   "sub": "Dokumenten-Management",
   "status": "",
   "desc": "Das gemeinsame System hinter beiden Betrieben: Ablage, Workflows, Markdown-Doku.",
   "tags": [
    "DMS",
    "Workflows",
    "Markdown"
   ]
  },
  {
   "id": "zk-sec",
   "parent": "zukunft",
   "name": "SECURITY CONSULTING",
   "sub": "Audits für KMU",
   "status": "",
   "desc": "Eigene Firma für Security-Audits und Beratung bei Schweizer KMU.",
   "tags": [
    "Audits",
    "KMU",
    "Einzelfirma"
   ]
  },
  {
   "id": "zk-cert",
   "parent": "zukunft",
   "name": "ZERTIFIKATE",
   "sub": "Security+ · THM · HTB",
   "status": "",
   "desc": "Praxis und Nachweise: CompTIA Security+, TryHackMe, Hack The Box.",
   "tags": [
    "Security+",
    "TryHackMe",
    "HTB"
   ]
  },
  {
   "id": "zk-etf",
   "parent": "zukunft",
   "name": "ETF-SPARPLAN",
   "sub": "MSCI World",
   "status": "",
   "desc": "Dauerauftrag ab 18 als stilles Sicherheitsnetz im Hintergrund.",
   "tags": [
    "MSCI World",
    "Dauerauftrag",
    "Zinseszins"
   ]
  },
  {
   "id": "zk-fh",
   "parent": "zukunft",
   "name": "FH-STUDIUM",
   "sub": "Wirtschaftsinformatik",
   "status": "",
   "desc": "Berufsbegleitendes Studium nach Lehre und BM.",
   "tags": [
    "ZHAW / FHNW",
    "Teilzeit",
    "Wirtschaftsinformatik"
   ]
  }
 ],
 "links": [
  [
   "blackout",
   "nachtschicht"
  ],
  [
   "blackout",
   "steal"
  ],
  [
   "blackout",
   "silvanos"
  ],
  [
   "silvanos",
   "fristwerk"
  ],
  [
   "silvanos",
   "schulmodule"
  ],
  [
   "silvanos",
   "zukunft"
  ],
  [
   "fristwerk",
   "zukunft"
  ],
  [
   "cypher",
   "silvanos"
  ],
  [
   "cypher",
   "zukunft"
  ],
  [
   "schulmodule",
   "arbeit"
  ],
  [
   "schulmodule",
   "zukunft"
  ],
  [
   "arbeit",
   "zukunft"
  ],
  [
   "bo-fb",
   "os-sync"
  ],
  [
   "bo-fb",
   "se-data"
  ],
  [
   "bo-sw",
   "silvanos"
  ],
  [
   "bo-sw",
   "nachtschicht"
  ],
  [
   "bo-hunter",
   "cy-tools"
  ],
  [
   "bo-hunter",
   "se-combat"
  ],
  [
   "bo-sound",
   "cy-voice"
  ],
  [
   "bo-lore",
   "steal"
  ],
  [
   "se-data",
   "m106"
  ],
  [
   "se-combat",
   "ns-crew"
  ],
  [
   "ns-crew",
   "fw-cash"
  ],
  [
   "os-gym",
   "os-sync"
  ],
  [
   "os-sync",
   "m169"
  ],
  [
   "silvanos",
   "zk-etf"
  ],
  [
   "silvanos",
   "m159"
  ],
  [
   "fw-cash",
   "zk-etf"
  ],
  [
   "fw-cash",
   "m106"
  ],
  [
   "fw-radar",
   "cy-tools"
  ],
  [
   "fw-radar",
   "ar-dms"
  ],
  [
   "cy-remote",
   "m129"
  ],
  [
   "cy-remote",
   "zk-sec"
  ],
  [
   "cy-tools",
   "ar-dms"
  ],
  [
   "cy-voice",
   "m169"
  ],
  [
   "m159",
   "ar-leucom"
  ],
  [
   "m159",
   "zk-sec"
  ],
  [
   "m159",
   "m188"
  ],
  [
   "m129",
   "zk-sec"
  ],
  [
   "m129",
   "m188"
  ],
  [
   "m188",
   "zk-cert"
  ],
  [
   "m169",
   "m346"
  ],
  [
   "m346",
   "zk-cert"
  ],
  [
   "m106",
   "ar-dms"
  ],
  [
   "ar-schlatter",
   "ar-leucom"
  ],
  [
   "ar-dms",
   "ar-schlatter"
  ],
  [
   "ar-leucom",
   "zk-sec"
  ],
  [
   "zk-cert",
   "zk-sec"
  ],
  [
   "zk-fh",
   "zk-sec"
  ],
  [
   "zk-fh",
   "schulmodule"
  ],
  [
   "zk-fh",
   "cat-schule"
  ],
  [
   "cypher",
   "m346"
  ],
  [
   "nachtschicht",
   "fw-cash"
  ]
 ],
 "github": {
  "user": "peppigminze",
  "snapshot": {
   "at": "2026-09-23",
   "repos": {
    "blackout": [
     [
      "2026-09-18T11:00:00Z",
      "Fix: Mobile-Scrollen im Charakter/Cosmetics-Screen kaputt durch globa…"
     ],
     [
      "2026-09-18T10:50:07Z",
      "Firebase-Projekt-Config eingetragen (Leaderboard jetzt aktiv)"
     ],
     [
      "2026-09-18T10:12:19Z",
      "Online-Leaderboard via Firebase Firestore (Bonus-Feature)"
     ],
     [
      "2026-09-18T09:54:31Z",
      "Fix: Force-Update-Mechanismus fuer Website/PWA repariert"
     ],
     [
      "2026-09-18T09:46:19Z",
      "Cleanup: 'Wie spielt man?' entfernt + Fragment-Spawn meidet jetzt Hin…"
     ],
     [
      "2026-09-18T08:00:10Z",
      "Tutorial mit Story-Einbindung statt reinem Hilfetext (Schritt 7/7)"
     ],
     [
      "2026-09-18T07:38:21Z",
      "Abspann massiv aufgewertet: Glitch-Text, TV-Static, Echoringe, Kamera…"
     ],
     [
      "2026-09-18T07:32:03Z",
      "Abspann: passenderer Sound, personalisierte Kennung-3-Zeile, sanftere…"
     ],
     [
      "2026-09-18T07:26:44Z",
      "Hunter-Eskalation: Ping waehrend Blackout loest aggressiven Sprint au…"
     ],
     [
      "2026-09-18T07:14:46Z",
      "Deko: organische Blutlachen/Kratzer statt einfacher Primitive (Schrit…"
     ],
     [
      "2026-09-18T07:10:15Z",
      "Story: Bodentext-Fragmente + Lese-Overlay + Codex-Screen (Schritt 3/7)"
     ],
     [
      "2026-09-18T06:58:19Z",
      "Sound: Ambient-Drone mit Tension-Kopplung + Stereo-Panning (Schritt 2/"
     ],
     [
      "2026-09-18T06:51:40Z",
      "Refactor: HTML/CSS/JS in separate Dateien aufgeteilt (Architektur, Sc…"
     ],
     [
      "2026-09-17T14:45:56Z",
      "Patch v1.6: Result-Screen-Button, Welt-1-Lernlevel ohne Modifier, sta…"
     ],
     [
      "2026-09-17T13:57:36Z",
      "Patch v1.6: Admin-Ending-Fix, Archiv-Balancing, Mini-Boss-Minions, To…"
     ],
     [
      "2026-09-17T13:46:00Z",
      "v1.6: Phase 3 Finale — Das Archiv, Mr.-X-Bosskampf, Abspann-Sequenz, …"
     ],
     [
      "2026-09-17T13:32:04Z",
      "v1.5: Story-Schicht — Mr. X als eskalierender Verfolger, 9 Lore-Fragm…"
     ],
     [
      "2026-09-17T13:19:54Z",
      "v1.4: Fluch-System, Welt-1-Balancing, Mini-Bosse in Vorleveln"
     ],
     [
      "2026-09-17T12:54:10Z",
      "Patch v1.3: Screecher-Pulse gedämpft (kein Blackout-Cheese mehr), Cos…"
     ],
     [
      "2026-09-17T07:05:58Z",
      "Version bump v1.3"
     ]
    ],
    "nachtschicht": [
     [
      "2026-09-04T10:55:42Z",
      "Tutorial, tools, cosmetics, crew tab, rate display fix"
     ],
     [
      "2026-09-04T10:36:16Z",
      "Nachtschicht: idle heist PWA"
     ]
    ],
    "silvanos": [
     [
      "2026-09-04T23:11:26Z",
      "Merge pull request #6 from peppigminze/fix/service-worker-auto-reload"
     ],
     [
      "2026-09-04T23:09:48Z",
      "Auto-reload once when a new service worker takes over"
     ],
     [
      "2026-09-04T22:54:42Z",
      "Merge pull request #5 from peppigminze/feature/color-theme-picker"
     ],
     [
      "2026-09-04T22:52:49Z",
      "Add a color theme picker with presets and custom combos"
     ],
     [
      "2026-09-04T22:20:40Z",
      "Merge pull request #4 from peppigminze/feature/fitness-nutrition-and-…"
     ],
     [
      "2026-09-04T22:17:49Z",
      "Add weekly training sessions, chart ranges, and real nutrition math"
     ],
     [
      "2026-09-04T21:55:06Z",
      "Merge pull request #3 from peppigminze/fix/service-worker-stale-cache"
     ],
     [
      "2026-09-04T21:53:59Z",
      "Fix stale app shell after deploy via service worker"
     ],
     [
      "2026-09-04T21:43:28Z",
      "Merge pull request #2 from peppigminze/feature/multi-account-login"
     ],
     [
      "2026-09-04T21:40:10Z",
      "Add multi-account login screen"
     ],
     [
      "2026-09-04T21:09:41Z",
      "Merge pull request #1 from peppigminze/fix/add-missing-pwa-icons"
     ],
     [
      "2026-09-04T21:05:02Z",
      "Add missing PWA icons"
     ],
     [
      "2026-09-04T15:31:02Z",
      "Add files via upload"
     ]
    ],
    "Cypher": [
     [
      "2026-09-10T16:51:14Z",
      "Rebrand to Cypher, add local tool-calling/voice pipeline, stabilize"
     ],
     [
      "2026-09-08T17:38:47Z",
      "Add voice interface and redesign UI with futuristic HUD aesthetic"
     ],
     [
      "2026-09-08T17:13:23Z",
      "Feinschliff: message-completed/failed notifications (spec section 31)"
     ],
     [
      "2026-09-08T17:07:52Z",
      "Feinschliff: minimal web fetch tool with SSRF protection (spec sectio…"
     ],
     [
      "2026-09-08T16:59:37Z",
      "Feinschliff: local git tools (spec section 27)"
     ],
     [
      "2026-09-08T16:52:38Z",
      "Feinschliff: project context (spec section 28)"
     ],
     [
      "2026-09-08T16:40:25Z",
      "Feinschliff: visible tool activity in chat (spec section 29)"
     ],
     [
      "2026-09-08T16:31:16Z",
      "Feinschliff: local/cloud processing indicator in chat (spec section 21"
     ],
     [
      "2026-09-08T16:20:11Z",
      "Frontend testing infrastructure (project spec section 36)"
     ],
     [
      "2026-09-08T16:00:15Z",
      "Add ARCHITECTURE.md (project spec section 38)"
     ],
     [
      "2026-09-08T15:57:21Z",
      "Phase 13: security-hardening pass (project spec section 37)"
     ],
     [
      "2026-09-08T15:50:18Z",
      "Phase 13: Windows autostart via logon Scheduled Task"
     ],
     [
      "2026-09-08T15:40:32Z",
      "Phase 8/10: PWA Settings page + Wake-on-LAN configuration and docs"
     ],
     [
      "2026-09-07T17:45:10Z",
      "Small addition: standalone Wake-on-LAN script (project spec section 23"
     ],
     [
      "2026-09-07T17:41:58Z",
      "Phase 9: optional cloud LLM fallback (disabled by default, LOCAL FIRST"
     ],
     [
      "2026-09-07T17:34:38Z",
      "Phase 6/7: message retries with backoff instead of failing permanently"
     ],
     [
      "2026-09-07T17:24:17Z",
      "Phase 5: real PC control - files, terminal, applications, system info"
     ],
     [
      "2026-09-07T16:31:14Z",
      "Phase 4: reminders with recurrence + a real, restart-safe scheduler"
     ],
     [
      "2026-09-07T16:17:58Z",
      "Phase 3: typed long-term memory (fact/preference/project) + migration…"
     ],
     [
      "2026-09-07T16:05:18Z",
      "Phase 2: multi-step Agent Core + confirmation flow for dangerous tools"
     ]
    ]
   }
  }
 }
};
