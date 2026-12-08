# CLAUDE.md: LF2 Prüfhalle (Lernspiel FvT LF2)

Projektbeschreibung für Claude (bzw. jedes KI-Werkzeug), das an diesem Repo mitarbeitet. Bitte vor der ersten Änderung vollständig lesen.

## Worum es geht

Browser-Lernspiel im Roblox-Stil für Auszubildende "Fachkraft für Veranstaltungstechnik" (BBS1 Mainz), 1. Ausbildungsjahr, Lernfeld 2:
"Veranstaltungs- und produktionstechnische Geräte und Bauelemente sowie Arbeitsmittel prüfen und warten".

Die Schülerinnen und Schüler (SuS) steuern eine Klötzchenfigur in der dritten Person. Sie starten im Startraum und gehen über einen Flur in drei weitere Räume. In jedem Raum lösen sie eine Aufgabe aus dem Lernfeld. Insgesamt gibt es vier Räume inklusive Startraum.

Veröffentlicht über GitHub Pages: https://proegi.github.io/LF2-Pruefhalle/

## Wichtigste Regeln

1. Eigener Branch. Arbeite nie direkt auf `main`. Lege einen eigenen Branch an (z. B. `kollege/raum2`), committe dort und stelle einen Pull Request. `main` ist das, was auf GitHub Pages live läuft.
2. Minimalistisches, aber erkennbares 3D. Wir arbeiten vorerst bewusst schlicht: Quader und einfache Grundkörper, flache Farben, kein Texturen-Aufwand, keine Postprocessing-Effekte, keine Addons. Gegenstände müssen trotzdem erkennbar sein (ein Scheinwerfer muss als Scheinwerfer, eine Kabeltrommel als Kabeltrommel durchgehen). Die aufwendige grafische Überarbeitung mit three.js (Licht, Schatten, Materialien, Effekte) kommt erst später und wird ausdrücklich angesagt. Bis dahin nicht vorgreifen.
3. Ein Raum, eine Datei. Jeder Raum steckt in `js/raeume/<raum>.js`. So können mehrere Leute parallel an verschiedenen Räumen arbeiten, ohne sich in die Quere zu kommen. Änderungen an `js/main.js` oder `js/welt.js` (Spielkern, Grundriss) nur, wenn wirklich nötig, und im Pull Request begründen.

## Technik

- three.js 0.170.0 über Import-Map von unpkg (nur Kernmodul, siehe `index.html`). Derzeit nur `BoxGeometry`, `MeshLambertMaterial`, `CanvasTexture` für Schilder.
- three.js wird in `index.html` als Modul geladen und als `window.THREE` bereitgestellt. Die Spieldateien sind klassische Skripte (keine ES-Module, kein `import`/`export`), damit `index.html` auch per Doppelklick ohne Webserver startet. Jede Datei ist in `(() => { ... })();` gekapselt und meldet sich über `window.LF2` an. Neue Dateien in die Liste `DATEIEN` in `index.html` eintragen.
- Kein Build-Schritt, keine npm-Abhängigkeiten.
- Spielstand in `localStorage` mit Präfix `lf2spiel_`.

## Aufbau

```
index.html            Seite, HUD, Aufgabenfenster, Import-Map
js/main.js            Spielkern: Figur, Steuerung, Kamera, Kollision, Stationen, Fortschritt
js/welt.js            Grundriss: Böden, Wände, Türen, Türschilder (RAEUME, FLUR)
js/raeume/startraum.js
js/raeume/raum1.js
js/raeume/raum2.js
js/raeume/raum3.js
```

Grundriss (Meter, Draufsicht, Norden oben, z wird nach Süden größer):

```
 x: -18        -6         6         18
     +---------+---------+---------+   z = -14
     | Raum 1  | Raum 2  | Raum 3  |
     +---[ ]---+---[ ]---+---[ ]---+   z = -2
     |             Flur            |
     +---------+---[ ]---+---------+   z = 2
               |Startraum|
               +---------+             z = 12
```

Türen sind 3 m breit und 3 m hoch, Wände 4 m hoch.

## Schnittstelle für Räume

Jede Raumdatei registriert sich mit `window.LF2.raeume.<raumId> = { aufbauen };` und baut den Raum in `aufbauen(ctx)` auf. `ctx` enthält:

- `ctx.raum`: Bereich `{ x1, x2, z1, z2, tuer }` in Weltkoordinaten, `ctx.mitte`: `{ x, z }`
- `ctx.box(w, h, d, farbe, x, y, z, { kollision })`: Quader, `y` ist die Unterkante. Standardmäßig mit Kollision (man kann draufspringen).
- `ctx.schild(text, farbe, breite, hoehe)`: Schild mit Text (Plane, Vorderseite zeigt nach +z, ggf. `rotation.y` setzen)
- `ctx.station({ x, z, titel, farbe, aktion, reichweite })`: Sockel mit schwebendem Würfel. In der Nähe erscheint "E: titel", Taste E ruft `aktion()` auf.
- `ctx.zeigePanel(htmlOderElement, beimSchliessen)` / `ctx.schliessePanel()`: Aufgabenfenster (Steuerung ist währenddessen gesperrt)
- `ctx.fortschritt`: `lesen(k)`, `schreiben(k, v)`, `istErledigt(raumId)`, `erledigt(raumId)` (zählt im HUD)
- `ctx.gruppe`: `THREE.Group` des Raums, `ctx.THREE`: three.js

Ein Raum gilt als geschafft, wenn er `ctx.fortschritt.erledigt('<raumId>')` aufruft.

## Inhalte aus dem Lernfeld

Welcher Raum welches Thema bekommt, legt die Lehrkraft fest. Bisher im Unterricht behandelt:

- Schutzarten (IP-Code, Typenschilder lesen, Mindestschutzart je Einsatzort)
- Schutzklassen I, II, III (am Gerät und Stecker erkennen, Geräte zuordnen)
- DGUV Vorschrift 3: Elektrofachkraft, Prüfpflichten, Prüffristen ortsveränderlicher Betriebsmittel
- DIN VDE 0701/0702: Prüfablauf, Messungen (Schutzleiterwiderstand, Isolationswiderstand, Ersatzableitstrom, Berührungsstrom)
- Gefahren des elektrischen Stroms (Körperwiderstand, Wirkungsbereiche, Fehlerfälle wie fehlender Schutzleiter)

Weitere Inhalte laut Rahmenlehrplan: Grundgrößen der Elektrotechnik, Messen von Spannung, Strom, Widerstand, Sicherheitsregeln, Sicht- und Funktionsprüfung mechanischer Arbeitsmittel, Instandsetzung und Entsorgung.

## Sprache und Stil in schülerseitigen Texten

- Deutsch, SuS werden mit "du" angesprochen, Aufträge im Singular
- Keine Gedankenstriche als Satzzeichen, kein Fettdruck, kein Komma vor "und"
- Keine Zeitangaben und keine festen Anzahlen in Aufgabenstellungen ("Ordne die Geräte zu" statt "Ordne die fünf Geräte zu")
- Keine Namen oder andere Personendaten abfragen
- Aufgaben als Situation aus dem Berufsalltag (Kunde, Lager, Veranstaltung), Auswählen und Begründen statt reines Abfragen
- Auswertung erst auf Klick (Prüfen-Button), Prüfen markiert immer alle Felder, nicht nur das erste falsche
- Richtige Antworten in Auswahllisten nicht immer an derselben Position
- Quellen ausgeschrieben: "DGUV Vorschrift 3", "DGUV Information 215-314", "DIN VDE 0701/0702"
- Fachlich korrekt bleiben, im Zweifel nachfragen statt erfinden
