# Störungsdienst

Lernspiel zur Elektrotechnik für Handy und Computer. Eine Anlage streikt, und du findest den Fehler mit Schaltschrank, Schaltplan, SPS-Anzeige und Multimeter.

- **Anlagen:** Förderband, Hubtor (Wendeschütze, Motorbremse, Endschalter) und Pumpstation (Stern-Dreieck-Anlauf, Füllstand 4–20 mA). Jede hat einen eigenen Schrankaufbau.
- **Aufträge:** 52 Störungen in vier Stufen (in der Stufe „Meister“ stecken immer zwei Fehler gleichzeitig), zufällige Störungen und ein geführter Rundgang. Die Messwerte werden aus der Schaltung berechnet.
- **Bauen:** Schaltungen selbst verdrahten, von der Klingel über die Selbsthaltung bis zur Wendeschaltung. Einschalten, automatisch prüfen lassen, ins Innere der Geräte schauen und versteckte Fehler suchen. Dazu drei freie Aufbauten.
- **SPS:** fünf Programmieraufgaben mit automatischer Prüfung.
- **Gesetze:** 44 Themen mit Schiebereglern, Kurven und Rechenaufgaben.

## Spielen und installieren

Online: https://florianhess77.github.io/Inbetriebnehmer/

**Android:** Die Adresse in Chrome öffnen und oben auf **Installieren** tippen. Fehlt der Knopf, im Chrome-Menü **⋮** den Eintrag **App installieren** oder **Zum Startbildschirm hinzufügen** wählen.

**iPhone:** Die Adresse in Safari öffnen, auf **Teilen** tippen und **Zum Home-Bildschirm** wählen.

Danach startet das Spiel über sein eigenes Symbol und läuft auch ohne Internet. Neue Versionen lädt es beim nächsten Start mit Internet selbst.

**Am Computer ohne Installation:** Repo herunterladen und `index.html` öffnen.

## Veröffentlichung

Jeder Push auf `main` stellt das Spiel über GitHub Actions auf GitHub Pages bereit. Einmalig nötig: Settings → Pages → Source auf **GitHub Actions** stellen.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `index.html` | Seitenaufbau |
| `style.css` | Gestaltung und Handyansicht |
| `sim.js` | Schaltungsberechnung und erste Anlage: Förderband |
| `tor.js` | Zweite Anlage: Hubtor |
| `pumpe.js` | Dritte Anlage: Pumpstation |
| `grafik.js` | Farbverläufe, Gerätefronten und Maschinenbilder |
| `data.js` | Arbeitsaufträge und Gesetze |
| `app.js` | Oberfläche, Messgerät, Rundgang, SPS-Aufgaben und Labor |
| `install.js`, `sw.js`, `manifest.webmanifest` | Installation als App und Offline-Betrieb |
| `fonts/` | Schriften Barlow und Barlow Semi Condensed (SIL Open Font License) |

Das Spiel ist zum Üben gedacht und ersetzt keine Ausbildung an echten Anlagen.

Vor jedem Hochladen: `node tests/version.js` schreibt die Prüfsummen in `index.html` und `sw.js`. So laden Handys eine neue Version nur vollständig, nie gemischt mit der alten.

Physik prüfen: `node tests/physik.js` rechnet Knotensummen, Leistungsbilanz, Handrechnungen, die Messwerte der Aufträge und alle Gesetze auf einem zweiten Weg nach.

Baukasten prüfen: `node tests/bau.js` baut jede Aufgabe nach Plan, lässt jede Ader einmal weg und testet Kurzschlüsse und falsche Anschlüsse.
