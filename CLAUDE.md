# CLAUDE.md: LF2 Prüfhalle (Lernspiel FvT LF2)

Projektbeschreibung für Claude (bzw. jedes KI-Werkzeug), das an diesem Repo mitarbeitet. Bitte vor der ersten Änderung vollständig lesen.

## Worum es geht

Browser-Lernspiel im Roblox-Stil für Auszubildende "Fachkraft für Veranstaltungstechnik" (BBS1 Mainz), 1. Ausbildungsjahr, Lernfeld 2:
"Veranstaltungs- und produktionstechnische Geräte und Bauelemente sowie Arbeitsmittel prüfen und warten".

Die Schülerinnen und Schüler (SuS) steuern eine Klötzchenfigur in der dritten Person. Sie starten im Startraum und gehen über einen Flur in drei weitere Räume. In jedem Raum lösen sie eine Aufgabe aus dem Lernfeld. Insgesamt gibt es vier Räume inklusive Startraum.

Veröffentlicht über GitHub Pages: https://proegi.github.io/LF2-Pruefhalle/

## Wer macht was

- Kollege: Startraum und Raum 1 (`js/raeume/startraum.js`, `js/raeume/raum1.js`)
- Lehrkraft (Repo-Inhaber): Raum 2 "Prüfhalle" und Raum 3 (`js/raeume/raum2.js` mit `js/raum2/`, `js/raeume/raum3.js`)

Fremde Räume nicht verändern. Wenn für den eigenen Raum etwas am Spielkern fehlt, im Pull Request beschreiben.

## Wichtigste Regeln

1. Eigener Branch. Arbeite nie direkt auf `main`. Lege einen eigenen Branch an (z. B. `kollege/raum1`), committe dort und stelle einen Pull Request. `main` ist das, was auf GitHub Pages live läuft.
2. Minimalistisches, aber erkennbares 3D. Wir arbeiten vorerst bewusst schlicht: Quader und einfache Grundkörper, flache Farben, kein Texturen-Aufwand, keine Postprocessing-Effekte, keine Addons. Gegenstände müssen trotzdem erkennbar sein (ein Scheinwerfer muss als Scheinwerfer, eine Kabeltrommel als Kabeltrommel durchgehen). Die aufwendige grafische Überarbeitung mit three.js (Licht, Schatten, Materialien, Effekte) kommt erst später und wird ausdrücklich angesagt. Bis dahin nicht vorgreifen.
3. Ein Raum, eigene Dateien. Jeder Raum steckt in `js/raeume/<raum>.js`, größere Räume lagern Teile in einen eigenen Ordner aus (z. B. `js/raum2/`). So können mehrere Leute parallel an verschiedenen Räumen arbeiten, ohne sich in die Quere zu kommen. Änderungen an `js/main.js` oder `js/welt.js` (Spielkern, Grundriss) nur, wenn wirklich nötig, und im Pull Request begründen.

## Technik

- three.js 0.170.0 über Import-Map von unpkg (nur Kernmodul, siehe `index.html`). Derzeit nur einfache Grundkörper (`BoxGeometry`, `CylinderGeometry`, `ConeGeometry`), `MeshLambertMaterial`, `CanvasTexture` für Schilder und Bilder.
- three.js wird in `index.html` als Modul geladen und als `window.THREE` bereitgestellt. Die Spieldateien sind klassische Skripte (keine ES-Module, kein `import`/`export`), damit `index.html` auch per Doppelklick ohne Webserver startet. Jede Datei ist in `(() => { ... })();` gekapselt und meldet sich über `window.LF2` an. Neue Dateien in die Liste `DATEIEN` in `index.html` eintragen.
- Kein Build-Schritt, keine npm-Abhängigkeiten.
- Spielstand in `localStorage` mit Präfix `lf2spiel_`.

## Aufbau

```
index.html            Seite, HUD, Aufgabenfenster, Import-Map
js/main.js            Spielkern: Figur, Steuerung, Kamera, Kollision, Stationen, Fortschritt
js/einstellungen.js   Esc öffnet die Einstellungen (Mausempfindlichkeit, gespeichert unter lf2spiel_maus, main.js rechnet mit window.LF2.mausEmpfindlichkeit)
js/handy.js           Handy- und Tabletsteuerung (Joystick, Benutzen, Springen, Protokoll, Diagramm), Knöpfe schicken dieselben Tastenereignisse wie die Tastatur, der Joystick gibt Richtung und Stärke über `LF2.stick` an main.js
js/welt.js            Grundriss: Böden, Wände, Türen, Türschilder (RAEUME, FLUR)
js/raeume/startraum.js  Kollege
js/raeume/raum1.js      Kollege
js/raeume/raum2.js      Prüfhalle: Aufbau, Förderband, Pult, Katapult, Wichtel, Sirenen, Ablauf
js/raum2/geraete.js     Prüfhalle: Gerätedaten und 3D-Modelle der Prüflinge
js/raum2/messung.js     Prüfhalle: Messlogik und Bedienfeld des Prüfgeräts
js/raum2/protokoll.js   Prüfhalle: Prüfprotokoll mit Druckansicht
js/raum2/ansicht.js     Prüfhalle: Geräteansicht (drehen, Prüfspitze, Stecker per Drag and Drop, "Wie messe ich?")
js/raum2/verkabelung.js Prüfhalle: Prüfgerät, Doppelsteckdose (links Prüfling, rechts Netzkabel des Prüfgeräts), Prüfspitze und Kabel (Ansicht und Prüfplatz)
js/raum2/zertifikat.js  Prüfhalle: Zertifikat mit Verlauf (Fehlentscheidungen, zurückgegebene Protokolle, rein informativ)
js/raum2/diagramm.js    Prüfhalle: Ablaufdiagramm DIN VDE 0701/0702 (nach Amprobe, selbst gezeichnet) für Metaplanwände und "Wie messe ich?"
js/raum2/klebestation.js Prüfhalle: Klebestation, Prüfplakette mit Edding beschriften (Systemdatum, DGUV Vorschrift 3 Tabelle 1 B), Regeln und Fenster
js/raum2/glossar.js      Prüfhalle: Glossar der Fachbegriffe (Taste G, Buchoptik, Suche, Register, Messungen mit aufklappbarer Durchführung). Neue Fachbegriffe in `EINTRAEGE` ergänzen
bilder/dguv3_tabelle_1b.png  Ausschnitt aus der DGUV Vorschrift 3 (Tabelle 1 B), wird an der Klebestation aufgeklappt
js/raeume/raum3.js      Raum 3 "Versuchsbühne": gemeinsame Bausteine (Rolltor, Wichtel, Startknopf, Podest, Auftrag) und Station Schutzleiterwiderstand (Lehrkraft)
js/raum3/fenster.js     Raum 3: gemeinsames Aufgabenfenster (`LF2.r3.fenster.baue(def)`): Gestaltung, Seiten, Spielstand, Zähler, Messung im Ablaufdiagramm, Debug. Aufbau von `def` steht oben in der Datei
js/raum3/schutzleiter.js Raum 3: Inhalte der Station Schutzleiterwiderstand
js/raum3/koerperstrom.js Raum 3: aufgehobene Seite Grenzwert (Körperstrom, Diagramme) im Podest links neben dem Eingang
js/raum3/abzweigung.js  Raum 3: letzte Seite der Station Isolationswiderstand (Startrelais, Geräte einordnen)
js/raum3/isolation.js   Raum 3: Inhalte der Station Isolationswiderstand
js/raum3/brand.js       Raum 3: Szene der Station Isolationswiderstand (Feuer, Stecker ziehen, CO2-Löscher)
js/raum3/ableitstrom.js Raum 3: Inhalte der Station Schutzleiterstrom und Differenzstrom
js/raum3/blackout.js    Raum 3: Szene der Station Schutzleiterstrom und Differenzstrom (Moving Heads, RCD, Dunkelheit)
```

Raum 3 (Versuchsbühne): Die SuS erleben, welche Folgen ein Messfehler hat. Die Stationen entstehen einzeln nach Ansage der Lehrkraft. Jede Station startet mit einem blinkenden Knopf: Das Rolltor in der Westwand geht auf (dahinter liegt die Müllhalde der Prüfhalle), zwei Veranstaltungswichtel bringen ein ausgesondertes Gerät an die Station (`bringe([[geraet, ziel], ...])` und `rolltor` in `js/raeume/raum3.js`, Wichtelmodell aus `LF2.r2.wichtelbau`).

Station Schutzleiterwiderstand (vorn links): Ein Scheinwerfer mit unerkanntem Körperschluss und korrodiertem Schutzleiter kommt auf ein Case mit Gummifüßen, darüber schwebt der Auftrag "Leuchte den Scheinwerfer ein". Bei E fasst die Figur das Gehäuse an, der Strom fließt durch den Körper über den Hallenboden zur Erde (keine Traverse, kein Stuhl, Nutzerwunsch), der RCD löst aus, das Licht geht aus. Das Podest zum Auswerten und Neustarten erscheint erst nach dem ersten Einleuchten (`war`). Das Fenster (`js/raum3/schutzleiter.js`) hat die Seiten Lückentext (Dropdowns, oben ein Piktogramm mit dem Körperschluss), Messung (im Ablaufdiagramm anklicken, Messungen eingeklappt, nach einem Fehler 15 s gesperrt, bei richtig eine Binde mit Erklärung), Schaubild (Strom schalten, RCD im Bild wieder reindrücken, Gehäuse anfassen; die Aufgaben sind ausgegraut, bis die Seite durchgespielt ist, `gespielt`; Zahlenwerte erst nach der Lösung; darunter den Grenzwert ablesen und Freitext). Die frühere Seite Grenzwert liegt aufgehoben im Podest links neben dem Eingang (`js/raum3/koerperstrom.js`, Verwendung noch offen, erst nach gelöster Station zu öffnen: Körperstrom, danach ein Diagramm mit Regler, das zeigt, wann Leitungsschutzschalter B16 und RCD auslösen, darunter das nachgezeichnete Zeit-Strom-Diagramm AC-1 bis AC-4 mit einem Regler von 0 V bis 230 V bei 1 kΩ). Der Schutzleiter ist korrodiert, nicht abgerissen, damit nicht der Eindruck entsteht, nur ein Abriss sei gefährlich. Deshalb fließt über ihn in Piktogramm und Schaubild ein winziger Strom (einzelne Punkte, Beschriftung "< 30 mA", nach der Lösung 2 mA Differenz). Alle Leiter laufen durch ein Kabel. Der Grenzwert wird vor der Lösung nicht genannt.

Station Isolationswiderstand (rechts daneben, wird später noch verschoben): Die Wichtel bringen gleichzeitig eine Endstufe (SK I, an einer alten Steckdose ohne RCD) und den Aktivlautsprecher aus der Prüfhalle (SK II, am Verteiler mit RCD). Beide fangen beim Einschalten Feuer, nacheinander in freier Reihenfolge. Die SuS ziehen den Netzstecker und löschen mit dem CO₂-Löscher, zu frühes Löschen lässt das Feuer wiederkommen. Nach dem zweiten gelöschten Brand öffnet sich das Fenster: Lückentext, Messung (SK I und SK II anklicken), Schaubild SK I (mit einbaubarem RCD), Schaubild SK II, Vergleich (Strom und Leistung bei 2 MΩ, 1 MΩ und 800 Ω an 230 V, mit eigenem Prüfknopf, die Formel erscheint erst nach einem Fehler, nach der richtigen Tabelle ein Quiz mit Piktogrammen zu den 66 W, das nirgends mitzählt, dann RCD, Schutzklassen mit Symbolen, Freitext) und Abzweigung (Weg 1 im Ablaufdiagramm am Beispiel eines Startrelais, Entscheidungsbaum, Geräte per Drag and drop einordnen, mit und ohne Startrelais je zur Hälfte, mehr Geräte aus der Veranstaltungstechnik als aus dem Alltag). Bei SK II wandert beim Messen eine Prüfspitze ans Gitter, bei SK I wird wie in der Prüfhalle ohne Prüfspitze über den Schutzkontakt gemessen. Solange ein Gerät brennt, steht am anderen kein Auftrag. Fachlich wichtig: Knapp unter dem Grenzwert brennt nichts, Richtwert für Brandgefahr sind etwa 60 W an der Schadstelle. Bei SK I löst ein RCD vorher aus, bei SK II entsteht der Brand durch Kriechstrom zwischen Außenleiter und Neutralleiter. Spielstand `lf2spiel_r3_isolation`, Konsole `LF2.r3.test.brand`, `LF2.r3.isolation.loesen(seite)` mit Seite 0 bis 5.

Station Schutzleiterstrom und Differenzstrom (ganz rechts): Die Wichtel bringen vier Moving Heads auf ein Podium, die SuS schalten sie nacheinander ein, beim letzten löst der gemeinsame RCD aus und es wird dunkel. Dann schalten sie am Verteiler den RCD wieder ein und wiederholen den Versuch in anderer Reihenfolge: Das zuletzt eingeschaltete Gerät kommt jetzt zuerst, der Rest ist frei. Wieder löst der RCD erst beim letzten aus, also ist kein einzelnes Gerät schuld (kein Körperschluss). Danach öffnet sich das Fenster. Geschichte: In jedem Gerät fließen über den Kondensator im Netzfilter 6 mA ab (Grenzwert unter 3,5 mA, zusammen 24 mA). Geprüft wurde an der geerdeten Traverse, dort flossen 4 mA am Messgerät vorbei und das Protokoll zeigte 2 mA. Die Messung wurde also durchgeführt, aber mit falschem Aufbau. Seiten: Lückentext (mit abgeschaltetem RCD als Bild), Messung (die falsch durchgeführte Messung anklicken), Messverfahren (roter Warnhinweis, das Gerät beim Messen nicht anzufassen, mit kurzem Lückentext, dann Schutzleiterstrom und Differenzstrom kennenlernen), Messaufbau (Traverse oder Gummimatte, keine Dropdowns, nur die Freitexte `frei` und `frei2`, die Texte im Bild verraten den Grund nicht), Vergleich (beide Verfahren an beiden Orten, Messwerte selbst eintragen, der Knopf "Messwert prüfen und nächste Messung durchführen" startet bei richtigem Wert gleich die nächste Messung) und Anwenden (Geräte über dem Grenzwert werden aussortiert, gerechnet wird deshalb mit Geräten knapp am Grenzwert). Fachlich wichtig: Isoliert stehen muss das Gerät nur bei der direkten Messung im Schutzleiter, der Differenzstrom erfasst jeden Weg. Jede Erklärung zum Schutzleiterstrom (auch Glossar, "Wie messe ich?", Ablaufdiagramm) nennt die isolierte Aufstellung. Spielstand `lf2spiel_r3_ableitstrom`, Konsole `LF2.r3.test.blackout`, `LF2.r3.ableitstrom.loesen(seite)` mit Seite 0 bis 5.

Vorgaben für die Fenster in Raum 3: Außenleiter, Neutralleiter und Schutzleiter werden pro Station genau einmal im Schaubild abgefragt, nicht auf jeder Seite (Isolationswiderstand: SK I, Schutzleiterstrom: Messverfahren). Auswahlmöglichkeiten sollen für Fachkräfte plausibel sein, knackig, aber nicht unfair (z. B. RCD und Leitungsschutzschalter unterscheiden). Überschriften sachlich, sie nennen das Thema. Freitextfragen zielen auf die Messung selbst (was wird gemessen, wie, worauf achten). Das Ablaufdiagramm kommt aus `LF2.r2.diagramm.ohneTafel()`, weil hier keine Erklärtafel hängt.

Tabellen zum Ankreuzen in Raum 3: `einordnen` in `js/raum3/fenster.js` (`html` und `start`).

Gestaltung der Fenster in Raum 3: flach und modern im Stil der späten 2010er, blaue Kopfleiste mit Reitern, weiße Fläche, eckige Felder. Keine abgerundeten Kästen, keine Balken am linken Rand. Handlungsaufforderungen stehen fett und bei längeren Texten in einer eigenen Zeile (`<b class="tu">`), das ist die Ausnahme von der Regel ohne Fettdruck. Debug: dreimal kurz in die obere linke Ecke des Fensters klicken löst nur die aktuelle Seite, neue Stationen bekommen denselben Debug. Der Spielstand merkt sich gelöste Seiten einzeln (`geloest` ist eine Liste). Das Thema der Station (`titel`) erscheint erst in der Kopfleiste, wenn die Messung richtig angeklickt ist, vorher darf es auch in Überschriften und Texten nicht verraten werden. "Seite leeren" löscht die Eingaben der Seite, "Versuch neu starten" setzt die Station ganz zurück (Spielstand, Gerät, Podest), beides nach einer Rückfrage. Nur die Zähler der Statistik bleiben. Spielstand: `lf2spiel_r3_schutzleiter`. Für das spätere Zertifikat sammelt `lf2spiel_r3_statistik` je Station Stromschläge, Versuche je Seite, Debug und den Freitext (`antwort`), der auf dem Zertifikat stehen soll. Angezeigt wird das noch nirgends. `erledigt('raum3')` wird erst gesetzt, wenn alle Stationen gebaut sind. Konsole: `LF2.r3.test.starte()`, `LF2.r3.test.einleuchten()`, `LF2.r3.schutzleiter.loesen(seite)` mit Seite 0 bis 2.

Drucken in Raum 3: "Alle Seiten drucken" in der Fußzeile druckt alle freigeschalteten Reiter auf A4 (`drucke` und `@media print` in `js/raum3/fenster.js`), gesperrte fehlen, damit nichts verraten wird. Seiten mit Schaubild stellen es mit `druck(h, fertig)` ein.

Kopieren in Raum 3: zurzeit erlaubt (`KOPIERBAR = true` in `js/raum3/fenster.js`). Sobald die High-Poly- bzw. Canva-Fassung gebaut wird, dort wieder auf `false` stellen (Vorgabe der Lehrkraft).

Grundriss (Meter, Draufsicht, Norden oben, z wird nach Süden größer):

```
 x: -36                    0                    36
                          +--------------------+   z = -31
           +--------------+                    |   z = -26 (Nordwand Prüfhalle)
           |  Prüfhalle   |       Raum 3       |   Prüfhalle: x -27 bis -2.5, z -24 bis -3
           |  (Raum 2)    |                    |
     +---------------[ ]--+--[ ]---------------+   z = -3   Türen bei x = -6 und x = 6
     |                   Flur                  |
     +----[ ]-----+----[ ]----+----------------+   z = 3    Türen bei x = -23 und x = 0
     |            | Startraum |                     Startraum bis z = 21
     |   Raum 1   +-----------+                     Raum 1 bis z = 27
     +------------+                                 Raum 1: x -36 bis -10, Startraum: x -10 bis 10
```

Türen sind 3 m breit und 3 m hoch, Wände 5 m hoch. Fenster und Klappen stehen in `OEFFNUNGEN` in `js/welt.js`.

## Schnittstelle für Räume

Jede Raumdatei registriert sich mit `window.LF2.raeume.<raumId> = { aufbauen };` und baut den Raum in `aufbauen(ctx)` auf. `ctx` enthält:

- `ctx.raum`: Bereich `{ x1, x2, z1, z2, tuer }` in Weltkoordinaten, `ctx.mitte`: `{ x, z }`
- `ctx.box(w, h, d, farbe, x, y, z, { kollision })`: Quader, `y` ist die Unterkante. Standardmäßig mit Kollision (man kann draufspringen).
- `ctx.schild(text, farbe, breite, hoehe)`: Schild mit Text (Plane, Vorderseite zeigt nach +z, ggf. `rotation.y` setzen)
- `ctx.station({ x, z, titel, farbe, aktion, reichweite })`: Sockel mit schwebendem Würfel. In der Nähe erscheint "E: titel", Taste E ruft `aktion()` auf.
- `ctx.zeigePanel(htmlOderElement, beimSchliessen)` / `ctx.schliessePanel()`: Aufgabenfenster (Steuerung ist währenddessen gesperrt)
- `ctx.fortschritt`: `lesen(k)`, `schreiben(k, v)`, `istErledigt(raumId)`, `erledigt(raumId)` (zählt im HUD)
- `ctx.gruppe`: `THREE.Group` des Raums, `ctx.THREE`: three.js
- `ctx.interaktion({ x, z, titel, aktion, reichweite, aktiv, hinweis })`: unsichtbarer Interaktionspunkt für eigene Modelle (`titel` darf eine Funktion sein, `aktiv()` schaltet ihn zeitweise ab, `hinweis` ersetzt den Text "E: titel")
- `ctx.sperre(x1, z1, x2, z2)`: unsichtbare Wand für die Spielfigur
- `ctx.taste(code, f)`: eigene Taste (z. B. `'KeyQ'`), `ctx.jedesBild(f(dt))`: Animation pro Bild
- `ctx.spieler` (Position), `ctx.haende.links/rechts` (Arme der Figur, `userData.halten` hält den Arm fest), `ctx.ortVon(x, z)`, `ctx.panelOffen()`
- `ctx.zeigePanel(inhalt, beimSchliessen, { breit: true })` für ein breites Fenster
- `ctx.zeigeEbene(element, beimSchliessen)` / `ctx.schliesseEbene()` / `ctx.ebeneOffen()`: zweites Fenster über dem Panel (Prüfhalle: Protokoll während der Messung)
- `ctx.taste(code, f, { immer: true })`: Taste wirkt auch bei offenem Fenster (Prüfhalle: Tab für das Protokoll)
- `ctx.figur` (`kopf`, `gesicht`), `ctx.steuerung(an)`: Figur für Zwischensequenzen, Steuerung sperren und freigeben
- Steuerung: Shift = rennen. Die Maus dreht die Kamera ohne Klick (Pointer Lock beim Klick ins Bild oder beim Loslaufen, Esc gibt sie frei, Fenster geben sie automatisch frei). Finger und Stift drehen per Ziehen. Auf Touchgeräten erscheinen Joystick und Knöpfe aus `js/handy.js` (ab der ersten Berührung oder bei Touch als Hauptzeiger), die Tastenlegende verschwindet dann. Der Knopf Benutzen ersetzt die Taste E: Vor benutzbaren Dingen leuchtet er orange und der Hinweis heißt "Benutzen: ..." statt "E: ..." (`hinweisText` in `js/main.js`, eigene `hinweis`-Texte deshalb mit "E: " oder "Drücke E " beginnen). Neue Tasten für Räume dort als Knopf ergänzen, falls sie auf dem Handy nötig sind.
- Oben links steht nur die Tastenlegende (`#steuerung`). Ort, Erledigt-Stand (`#hud`) und die Prüfhallen-Anzeige "Geprüfte Geräte" sind ausgeblendet.
- Schilder in der Welt nur, wenn die Lehrkraft sie ausdrücklich wünscht. Das Türschild der Prüfhalle lautet "DIN VDE 0701/0702" (`tuerschild` in `RAEUME`).

Prüfhalle: Tab öffnet und schließt das Protokoll (in der Geräteansicht auch per Knopf, fürs Tablet). Den Netzstecker steckt man nur per Ziehen ein (Maus oder Finger). Erklärungen und Hilfetexte (z. B. zur Bedienung) nur dort einbauen, wo der Nutzer es ausdrücklich sagt. Taste G öffnet das Glossar (auch über anderen Fenstern, auf dem Handy der Knopf Glossar). Ein Schild an der Anlieferung (früherer Platz des Terminals, leicht zur Raummitte gedreht) weist darauf hin. Das erste Gerät ist bei allen der Moving Head (Tutorial), der Rest kommt in zufälliger Reihenfolge. In der Geräteansicht steht neben "Prüfspitze abnehmen" der Knopf "Netzstecker ausstecken". Die Hilfe beim ersten Messen (`js/raum2/ansicht.js`, Block "Hilfe") führt aus einer Schrittliste je Gerät durch Stecker, Prüfspitze, Protokollkopf, Ablaufdiagramm (Bereich der Schutzklasse blinkt), jede Messung samt Protokollzeile und Abschluss. Sie lässt sich mit Zurück und Weiter steuern und ausblenden, der weiße Knopf unter dem Bild startet sie neu. Am Terminal (Nordwand, rechts neben dem Katapult) lassen sich schon geprüfte Geräte noch einmal prüfen (zählt nicht doppelt). Durchgefallene Geräte fliegen durch das Fenster (Rollladen geht nur beim Wurf auf) in den Brennofen. Die LED-Bande an der Nordwand zeigt den Stand. Bild 1 bis 3 hängen an der Südwand, Bild 4 und Bild 5 (Plakette kleben) an der Westwand. Raum-Eckwerte stehen als WEST/OST/NORD oben in raum2.js. Rot bei einem defekten Gerät zählt nur, wenn der Mangel im Protokoll steht (`pruefeMangel`), sonst kommt wie bei Grün mit falschem Protokoll die Veranstaltungswichtel-Hand 1 mit dem Klemmbrett. Die Wichtel heißen "Hand 1" bis "Hand 10" (Namensschild in der Nähe), nach einer Explosion rücken die nächsten Nummern nach. Q zeigt das Ablaufdiagramm groß (auch über der Geräteansicht), die Metaplanwände stehen hinter dem Förderband. Versteckt an der Nordwand hinter der Metaplanwand mit dem Ablaufdiagramm setzt ein Debug-Knopf die Prüfhalle nach zwei Rückfragen zurück (nur Schlüssel `lf2spiel_r2_*` und `erledigt_raum2`). Sind alle Geräte geprüft, druckt der Drucker neben der Tür ein Zertifikat (als PDF speicherbar) mit dem Verlauf als Rückmeldung für die Lehrkraft; gezählt wird in `r2_statistik`. Versteckter Debug (kein sichtbarer Knopf): dreimal kurz hintereinander auf den farbigen Rand über dem Fenster klicken, etwa 5 mm vom linken Ende (`debugRandEinbauen` in `js/raum2/protokoll.js`, wirkt auf Fenster mit `data-debug`). Im Protokoll füllt das alles richtig aus und gibt das Pult frei, an der Klebestation markiert es Monat und Jahr richtig (aufkleben muss man selbst). Beim Speichern mit offenen Feldern kommt ein Hinweis mit gelber Markierung (kein Zwang; steht irgendwo n.i.O., werden die übrigen Prüfschritte nicht verlangt). Bei fehlerfreien Geräten zählt Grün nur, wenn das Protokoll vollständig und richtig ist (Musterlösung je Gerät in `loesung` in `js/raum2/geraete.js`, Prüfung in `js/raum2/protokoll.js`). Neue Geräte brauchen deshalb immer einen `loesung`-Eintrag. Die Messungen wählt man im Protokoll pro Zeile selbst (Reihenfolge = Zeilennummer); `loesung.folge` legt Ablauf und Reihenfolge laut Diagramm fest. Unnötige Messungen meldet Hand 1 schon beim PDF-Speichern (`unnoetig`), das Pult bleibt dann zu. Die Erklärungen zum Ablaufdiagramm stehen bei Q und in "Wie messe ich?" als kopierbarer Text (`erklaerungHtml`).

Hinweise und Reihenfolge (Prüfhalle): Die Geräte kommen je Spielstand in zufälliger Reihenfolge (`r2_reihenfolge`, alte Spielstände behalten die feste Reihenfolge). Nach Fehlabgaben (falsches Protokoll oder falsche Entscheidung, gezählt je Gerät) gibt Hand 1 gestaffelt Hinweise (`hinweisStufe` in `js/raeume/raum2.js`): Geräte 1 bis 3 genauer Grund mit Lösung, Geräte 4 und 5 grober Hinweis und ab der 3. Fehlabgabe die Lösung, ab Gerät 6 nichts, ab der 3. Fehlabgabe grober Hinweis, ab der 5. die Lösung. Verratene Lösungen ab Gerät 4 stehen im Zertifikat (`statistik.verraten`). Texte dazu: `fehlerTexte` in `js/raum2/protokoll.js`. Bei Schutzklasse I gelten nach der Isolationsmessung Schutzleiterstrom und Ersatzableitstrom beide, auch zusammen (`unnoetig`). Messzeilen zählen nur mit Messwert, ein zweiter Klick auf i.O./n.i.O. nimmt die Auswahl zurück. Beim allerersten Gerät mit Messgerät führt eine blinkende Schrittanleitung durch die Bedienung (`r2_guide_fertig`, `js/raum2/ansicht.js`).

Klebestation: Wird ein fehlerfreies Gerät richtig als grün entschieden, fährt es zur Klebestation hinter dem Pult (Tisch bei x -15,2). Dort legen die SuS das Prüfintervall fest, indem sie auf der Plakette Monat und Jahr der nächsten Prüfung mit dem Edding markieren (Mauszeiger wird zum Edding). Das heutige Datum kommt aus der Systemzeit. Oben links steht eine Info zum Prüfling mit Einsatzort und Fehlerquote (2-Prozent-Regel). Die Tabelle 1 B lässt sich als Bild aufklappen. Als richtig gilt die zulässige Frist (Höchstwert) oder bis zu 1 Monat kürzer, nie länger. Wer deutlich kürzer wählt, bekommt von Hand 1 erklärt, dass frühere Prüfungen den Betrieb unnötig belasten. Bei falscher Frist verweist Hand 1 beim ersten Fehlversuch nur auf die Tabelle 1 B mit Stichwörtern (Spalte, „Richtwert“ bzw. „Fehlerquote < 2 Prozent“ und „Maximalwerte“, Bereich), ab dem zweiten Fehlversuch je Gerät erklärt sie den Fehler und nennt den richtigen Wert (`hinweis` und `loesungText` in `js/raum2/klebestation.js`). Jedes Gerät, das bestehen kann, braucht in `js/raum2/geraete.js` einen `plakette`-Eintrag (Bereich, Einsatzort, geprüft/auffällig; Fehlerquote nie genau 2 Prozent). Am Eingang steht ein Aufsteller, der auf die Gemälde hinweist.

Für Tests in der Browserkonsole: `LF2.spiel.spieler` (Position setzen), `LF2.spiel.kamera(yaw, pitch, abstand)`, `LF2.spiel.benutze()`.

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
