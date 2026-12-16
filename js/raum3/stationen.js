(() => {
// Raum 3: Versuchsbühne. Gesperrte Geräte werden trotzdem eingesetzt.
// Je Station: Ausgangslage mit Protokollauszug, Teil 1 (vorhersagen, dann Versuch), Teil 2 (Bedingung ändern, dann Versuch).
// Feldtypen: zahl (wert, einheit, tol = relative Toleranz), wahl (optionen, richtig = Index), bereich (wert 'AC-1'..'AC-4'), text (Freitext, nur Mindestlänge).
// Zahlen wie in DGUV v3/DIN_0701_0702_Gefahren.html: 230 V, Körperwiderstand 1 kΩ, Einwirkdauer 10 s.

const ALLGEMEIN = 'Rechne mit 230 V Netzspannung und einem Körperwiderstand von 1 kΩ (1000 Ω). Fließt Strom durch einen Körper, rechne mit einer Einwirkdauer von 10 s.';

const prot = (zeilen) => `<table class="r3-prot"><tr><th>Messung</th><th>Messwert</th><th>Ergebnis</th></tr>${zeilen.map(z => `<tr><td>${z[0]}</td><td>${z[1]}</td><td>${z[2]}</td></tr>`).join('')}</table>`;

const STATIONEN = [
  {
    id: 'stufenlinse', titel: 'Versuch: Stufenlinse an der Traverse',
    lage: `<p>Eine Stufenlinse 1 kW (Schutzklasse I, Metallgehäuse) ist bei der Wiederholungsprüfung durchgefallen.</p>
      ${prot([['Schutzleiterwiderstand', 'keine Verbindung', 'n.i.O., gesperrt']])}
      <p>Der Schutzleiter ist im Stecker abgerissen. Die Stufenlinse wird trotzdem an eine Traverse gehängt. Beim Aufbau scheuert die Anschlussleitung durch, der Außenleiter berührt jetzt das Metallgehäuse. Die Lampe leuchtet ganz normal weiter.</p>
      <p>Hand 3 steht auf der Leiter, fasst mit einer Hand das Gehäuse an und hält sich mit der anderen an der geerdeten Traverse fest.</p>`,
    teile: [
      {
        felder: [
          { id: 'u', typ: 'zahl', text: 'Spannung zwischen Gehäuse und Erde', einheit: 'V', wert: 230 },
          { id: 'i', typ: 'zahl', text: 'Strom durch den Körper von Hand 3', einheit: 'mA', wert: 230 },
          { id: 'b', typ: 'bereich', text: 'Bereich im Zeit-Strom-Diagramm', wert: 'AC-4' },
          { id: 'ls', typ: 'wahl', text: 'Was macht der Leitungsschutzschalter B16?', optionen: ['Er schaltet sofort ab.', 'Er schaltet nicht ab, der Strom ist dafür viel zu klein.', 'Er schaltet nach wenigen Sekunden ab.'], richtig: 1 },
        ],
        hinweis: 'I = U / R<br>1 A = 1000 mA',
        versuch: 'stufenlinse1',
        beobachtung: 'Hand 3 bekommt einen Stromschlag und stürzt von der Leiter. Ohne Schutzleiter fließt der Fehlerstrom nur über den Körper. Dieser Strom ist lebensgefährlich, für den Leitungsschutzschalter aber viel zu klein. Das Gehäuse bleibt unter Spannung, bis jemand den Fehler bemerkt.',
      },
      {
        aufgabe: 'Jetzt ist der Schutzleiter in Ordnung, sein Widerstand beträgt 0,2 Ω. Der Widerstand der übrigen Fehlerschleife (Netz und Außenleiter bis zum Gerät) beträgt 1,3 Ω. Ein Leitungsschutzschalter B16 schaltet sofort ab, wenn mindestens 80 A fließen.',
        felder: [
          { id: 'if', typ: 'zahl', text: 'Fehlerstrom über den Schutzleiter', einheit: 'A', wert: 153.3 },
          { id: 'ls2', typ: 'wahl', text: 'Was macht der Leitungsschutzschalter?', optionen: ['Er schaltet nicht ab.', 'Er schaltet nach einigen Minuten ab.', 'Er schaltet sofort ab.'], richtig: 2 },
          { id: 'frei', typ: 'text', text: 'Erläutere, warum ein unterbrochener Schutzleiter so gefährlich ist, obwohl das Gerät ganz normal funktioniert.' },
        ],
        hinweis: 'R = R<sub>Schleife</sub> + R<sub>PE</sub><br>I = U / R',
        versuch: 'stufenlinse2',
        beobachtung: 'Sobald der Außenleiter das Gehäuse berührt, fließt ein großer Fehlerstrom über den Schutzleiter. Der Leitungsschutzschalter schaltet sofort ab. Die Lampe geht aus, Hand 3 passiert nichts.',
      },
    ],
  },
  {
    id: 'trommel', titel: 'Versuch: Nebelmaschine an der Kabeltrommel',
    lage: `<p>Eine Kabeltrommel hat eine korrodierte Schutzleiterklemme.</p>
      ${prot([['Schutzleiterwiderstand', '6 Ω', 'n.i.O., gesperrt']])}
      <p>Weil ein Durchgangsprüfer am Schutzleiter „Durchgang“ anzeigt, wird sie trotzdem für einen Auftritt in einer alten Stadthalle mitgenommen. Die Steckdosen dort sind nur mit Leitungsschutzschaltern B16 abgesichert, einen FI gibt es nicht.</p>
      <p>An der Trommel hängt eine Nebelmaschine (Schutzklasse I, Metallgehäuse). In ihr löst sich ein Draht vom Heizblock und berührt das Gehäuse. Der Fehlerstrom fließt jetzt über den Außenleiter zum Gehäuse und über den Schutzleiter zurück.</p>`,
    teile: [
      {
        aufgabe: 'Der Widerstand der übrigen Fehlerschleife (Netz und Außenleiter bis zum Gerät) beträgt 1,3 Ω. Eine intakte Kabeltrommel hätte einen Schutzleiterwiderstand von 0,4 Ω. Ein Leitungsschutzschalter B16 schaltet sofort ab, wenn mindestens 80 A fließen. Bei kleineren Strömen schaltet er erst nach Sekunden oder Minuten ab.',
        felder: [
          { id: 'i1', typ: 'zahl', text: 'Fehlerstrom mit einer intakten Trommel', einheit: 'A', wert: 135.3 },
          { id: 'i2', typ: 'zahl', text: 'Fehlerstrom mit der korrodierten Trommel', einheit: 'A', wert: 31.5 },
          { id: 'ls', typ: 'wahl', text: 'Was macht der Leitungsschutzschalter mit der korrodierten Trommel?', optionen: ['Er schaltet sofort ab.', 'Er schaltet erst nach Sekunden oder Minuten ab.', 'Er schaltet nie ab.'], richtig: 1 },
          { id: 'u', typ: 'zahl', text: 'Spannung zwischen dem Gehäuse der Nebelmaschine und Erde, solange der Fehlerstrom fließt', einheit: 'V', wert: 189 },
        ],
        hinweis: 'R = R<sub>Schleife</sub> + R<sub>PE</sub><br>I = U / R<br>Am Schutzleiter der Trommel fällt U = R<sub>PE</sub> · I ab.',
        versuch: 'trommel1',
        beobachtung: 'Der Leitungsschutzschalter schaltet nicht sofort ab. Am Gehäuse liegen lange fast 190 V an. Hand 4 fasst die Nebelmaschine an und bekommt einen Stromschlag. Gleichzeitig wird die korrodierte Klemme in der Trommel heiß und qualmt. Erst nach einer ganzen Weile schaltet der Leitungsschutzschalter ab.',
      },
      {
        aufgabe: 'Jetzt ist der Stromkreis zusätzlich mit einem FI mit 30 mA Bemessungsfehlerstrom geschützt. Die Trommel ist immer noch korrodiert.',
        felder: [
          { id: 'fi', typ: 'wahl', text: 'Was macht der FI?', optionen: ['Er löst nicht aus, weil der Fehlerstrom nicht durch einen Menschen fließt.', 'Er löst erst aus, wenn der Leitungsschutzschalter abgeschaltet hat.', 'Er löst sofort aus, weil der Fehlerstrom über den Schutzleiter und nicht über den Neutralleiter zurückfließt.'], richtig: 2 },
          { id: 'frei', typ: 'text', text: 'Erläutere, warum ein zu hoher Schutzleiterwiderstand gefährlich ist, obwohl der Schutzleiter angeschlossen ist.' },
        ],
        hinweis: 'Der FI vergleicht den Strom, der über den Außenleiter hinfließt, mit dem Strom, der über den Neutralleiter zurückkommt.',
        versuch: 'trommel2',
        beobachtung: 'Der Fehlerstrom fließt über den Schutzleiter zurück und fehlt deshalb im Neutralleiter. Der FI bemerkt den Unterschied und löst sofort aus, bevor jemand das Gehäuse anfassen kann. Hand 4 passiert nichts.',
      },
    ],
  },
  {
    id: 'lautsprecher', titel: 'Versuch: Lautsprecher am Bühnenrand',
    lage: `<p>Ein Aktivlautsprecher der Schutzklasse II steht auf einem Open Air am Bühnenrand. Das Gehäuse ist aus Kunststoff. Auf der Rückseite sitzt das Verstärkermodul, eine Aluminiumplatte mit Kühlrippen, die man von außen anfassen kann. Sie hat keinen Schutzleiter, von den netzspannungsführenden Teilen trennt sie nur die Isolierung.</p>
      ${prot([['Isolationswiderstand', '1,6 MΩ', 'n.i.O., gesperrt']])}
      <p>Der Lautsprecher wird trotzdem aufgebaut. Hand 5 dreht ihn und fasst dabei die Aluminiumplatte an.</p>`,
    teile: [
      {
        aufgabe: 'Es ist trocken. Den Körperwiderstand kannst du hier weglassen, weil er im Vergleich zum Isolationswiderstand sehr klein ist.',
        felder: [
          { id: 'i', typ: 'zahl', text: 'Strom durch den Körper von Hand 5', einheit: 'mA', wert: 0.144 },
          { id: 'b', typ: 'bereich', text: 'Bereich im Zeit-Strom-Diagramm', wert: 'AC-1' },
        ],
        hinweis: 'I = U / R<br>1 MΩ = 1 000 000 Ω<br>1 A = 1000 mA',
        versuch: 'lautsprecher1',
        beobachtung: 'Hand 5 merkt nichts, der Strom liegt weit unter der Wahrnehmbarkeit. Trotzdem ist der Lautsprecher zu Recht gesperrt: Seine Isolierung ist schon schlechter, als sie sein darf. Bei Schutzklasse II ist sie der einzige Schutz.',
      },
      {
        aufgabe: 'Während eines Regengusses läuft Wasser durch die Lüftungsschlitze auf das Netzteil. Danach beträgt der Isolationswiderstand nur noch 0,01 MΩ. Hand 5 dreht den Lautsprecher wieder und steht dabei auf dem nassen Bühnenboden. Der Stromkreis hat einen FI mit 30 mA Bemessungsfehlerstrom. Ein solcher FI muss spätestens bei 30 mA auslösen, darf aber schon ab 15 mA auslösen.',
        felder: [
          { id: 'i', typ: 'zahl', text: 'Strom durch den Körper von Hand 5', einheit: 'mA', wert: 20.9 },
          { id: 'b', typ: 'bereich', text: 'Bereich im Zeit-Strom-Diagramm', wert: 'AC-3' },
          { id: 'fi', typ: 'wahl', text: 'Was macht der FI?', optionen: ['Er löst sicher sofort aus.', 'Er kann gar nicht auslösen, weil das Gerät keinen Schutzleiter hat.', 'Er kann auslösen, muss es aber nicht.'], richtig: 2 },
          { id: 'frei', typ: 'text', text: 'Erläutere, warum ein zu kleiner Isolationswiderstand bei Schutzklasse II besonders gefährlich ist.' },
        ],
        hinweis: 'R = R<sub>ISO</sub> + R<sub>Körper</sub><br>I = U / R',
        versuch: 'lautsprecher2',
        beobachtung: 'Hand 5 verkrampft und kann die Aluminiumplatte nicht mehr loslassen. Bei 21 mA darf der FI auslösen, er muss aber nicht. Starte den Versuch ruhig mehrmals.',
      },
    ],
  },
  {
    id: 'scheinwerfer', titel: 'Versuch: Scheinwerfer im Regen',
    lage: `<p>Ein PAR-Scheinwerfer (Schutzklasse I, Metallgehäuse) ist bei der Prüfung durchgefallen.</p>
      ${prot([['Schutzleiterwiderstand', '0,15 Ω', 'i.O.'], ['Isolationswiderstand', '0,4 MΩ', 'n.i.O., gesperrt']])}
      <p>Er wird trotzdem auf einem Open Air eingesetzt. Im Regen läuft Wasser hinein, der Isolationswiderstand sinkt auf 0,002 MΩ. Der Stromkreis hat einen FI mit 30 mA Bemessungsfehlerstrom.</p>`,
    teile: [
      {
        felder: [
          { id: 'i', typ: 'zahl', text: 'Strom, der über die Isolierung zum Gehäuse fließt', einheit: 'mA', wert: 115 },
          { id: 'weg', typ: 'wahl', text: 'Welchen Weg nimmt dieser Strom?', optionen: ['Über den Neutralleiter zurück zum Netz.', 'Über den Schutzleiter zur Erde.', 'Über die Person, die das Gehäuse anfasst.'], richtig: 1 },
          { id: 'fi', typ: 'wahl', text: 'Was macht der FI?', optionen: ['Er löst nicht aus, weil der Strom über den Schutzleiter fließt.', 'Er kann auslösen, muss es aber nicht.', 'Er löst sicher aus.'], richtig: 2 },
        ],
        hinweis: 'I = U / R<br>1 MΩ = 1 000 000 Ω',
        versuch: 'scheinwerfer1',
        beobachtung: 'Der FI löst aus. Der Scheinwerfer und alles andere an diesem Stromkreis ist dunkel, mitten in der Show. Verletzt wird niemand, weil der Schutzleiter den Strom ableitet und der FI abschaltet. Der gesperrte Scheinwerfer hat die Veranstaltung trotzdem gestört.',
      },
      {
        aufgabe: 'Der Scheinwerfer hängt jetzt in einem Altbau ohne FI. Zusätzlich ist der Schutzleiter im Stecker abgerissen. Hand 6 fasst das Gehäuse an und steht dabei auf dem Boden.',
        felder: [
          { id: 'i', typ: 'zahl', text: 'Strom durch den Körper von Hand 6', einheit: 'mA', wert: 76.7 },
          { id: 'b', typ: 'bereich', text: 'Bereich im Zeit-Strom-Diagramm', wert: 'AC-4' },
          { id: 'frei', typ: 'text', text: 'Erläutere, warum bei Schutzklasse I erst zwei Fehler zusammen lebensgefährlich werden und warum ein Gerät mit einem dieser Fehler trotzdem nicht benutzt werden darf.' },
        ],
        hinweis: 'R = R<sub>ISO</sub> + R<sub>Körper</sub><br>I = U / R',
        versuch: 'scheinwerfer2',
        beobachtung: 'Ohne Schutzleiter fließt der Strom über Hand 6. Er liegt im Bereich AC-4, es droht Herzkammerflimmern. Nichts schaltet ab. Erst der Isolationsfehler und der fehlende Schutzleiter zusammen machen den Scheinwerfer lebensgefährlich.',
      },
    ],
  },
  {
    id: 'movingheads', titel: 'Versuch: Moving Heads an der Traverse',
    lage: `<p>An einer Traverse hängen 8 LED-Moving-Heads (Schutzklasse I). Die Stromversorgung wird von Gerät zu Gerät durchgeschleift, alle hängen an einem Stromkreis mit einem FI mit 30 mA Bemessungsfehlerstrom.</p>
      <p>Über die Entstörkondensatoren der Netzteile fließt im Betrieb ständig ein kleiner Strom in den Schutzleiter. Er kommt nicht über den Neutralleiter zurück, der FI zählt ihn also mit.</p>
      ${prot([['Schutzleiterstrom, 7 Moving Heads', 'je 1,1 mA', 'i.O.'], ['Schutzleiterstrom, 1 Moving Head mit defektem Netzteilfilter', '4,6 mA', 'n.i.O., gesperrt']])}
      <p>Weil ein Gerät fehlte, wurde der gesperrte Moving Head trotzdem mitgenommen.</p>`,
    teile: [
      {
        aufgabe: 'Als Praxisregel gilt nach DIN VDE 0100-530: Die Summe der Schutzleiterströme hinter einem FI soll höchstens 30 % seines Bemessungsfehlerstroms betragen. Ein FI mit 30 mA darf schon ab 15 mA auslösen.',
        felder: [
          { id: 'sum', typ: 'zahl', text: 'Summe der Schutzleiterströme an der Traverse', einheit: 'mA', wert: 12.3 },
          { id: 'max', typ: 'zahl', text: 'Höchstens erlaubte Summe nach der Praxisregel', einheit: 'mA', wert: 9 },
          { id: 'n', typ: 'zahl', text: 'Wie viele intakte Moving Heads dürfen nach der Praxisregel höchstens an diesem FI hängen?', einheit: 'Stück', wert: 8, tol: 0 },
          { id: 'regen', typ: 'wahl', text: 'Während der Show kommt durch Feuchtigkeit ein zusätzlicher Fehlerstrom von 3 mA dazu. Was passiert?', optionen: ['Nichts, bis 30 mA ist alles sicher.', 'Der Leitungsschutzschalter löst aus.', 'Der FI darf jetzt auslösen, weil die Summe über 15 mA liegt.'], richtig: 2 },
        ],
        hinweis: '30 % von 30 mA = 0,3 · 30 mA',
        versuch: 'movingheads1',
        beobachtung: 'Mit dem gesperrten Moving Head ist der FI schon stark vorbelastet. Der kleine zusätzliche Fehlerstrom reicht, damit er auslöst. Die ganze Traverse ist dunkel, mitten in der Show.',
      },
      {
        aufgabe: 'Zwischen dem vierten und dem fünften Moving Head ist der Schutzleiter in der Durchschleifverbindung unterbrochen. Dahinter hängen drei intakte Geräte und am Ende der gesperrte Moving Head. Hand 2 steht auf der Leiter und fasst das Gehäuse des letzten Geräts an.',
        felder: [
          { id: 'i', typ: 'zahl', text: 'Strom, der über Hand 2 fließt', einheit: 'mA', wert: 7.9 },
          { id: 'b', typ: 'bereich', text: 'Bereich im Zeit-Strom-Diagramm', wert: 'AC-2' },
          { id: 'fi', typ: 'wahl', text: 'Was macht der FI?', optionen: ['Er löst sicher aus.', 'Er löst nicht aus, der Strom liegt unter 15 mA.', 'Er löst aus, weil der Schutzleiter unterbrochen ist.'], richtig: 1 },
          { id: 'frei', typ: 'text', text: 'Erläutere, welche Gefahr für Hand 2 entsteht, obwohl der Strom unter der Loslassgrenze liegt.' },
        ],
        hinweis: 'Die Schutzleiterströme aller Geräte hinter der Unterbrechung suchen sich jetzt einen anderen Weg zur Erde.',
        versuch: 'movingheads2',
        beobachtung: 'Die Schutzleiterströme der hinteren Geräte fließen über Hand 2. Der Strom ist nicht lebensgefährlich, aber Hand 2 erschrickt, zuckt zusammen und stürzt von der Leiter.',
      },
    ],
  },
  {
    id: 'lichtpult', titel: 'Versuch: Lichtpult auf dem Podest',
    lage: `<p>Ein Lichtpult der Schutzklasse II hat eine berührbare Frontplatte aus Metall ohne Schutzleiter. Es steht auf einem Bühnenpodest ohne Geländer.</p>
      ${prot([['Berührungsstrom', '0,9 mA', 'n.i.O., gesperrt']])}
      <p>Das Pult wird trotzdem eingesetzt. Hand 8 steht am Rand des Podests und legt die Hand auf die Frontplatte.</p>`,
    teile: [
      {
        felder: [
          { id: 'b', typ: 'bereich', text: 'Bereich im Zeit-Strom-Diagramm', wert: 'AC-2' },
          { id: 'riso', typ: 'zahl', text: 'Welcher Isolationswiderstand ergibt sich ungefähr aus dem Berührungsstrom? Den Körperwiderstand kannst du dabei weglassen.', einheit: 'MΩ', wert: 0.256 },
          { id: 'gefahr', typ: 'wahl', text: 'Worin liegt hier die größte Gefahr?', optionen: ['Im Herzkammerflimmern.', 'In der Schreckreaktion, die zu einem Sturz vom Podest führen kann.', 'Es gibt keine Gefahr, der Strom ist zu klein.'], richtig: 1 },
        ],
        hinweis: 'R = U / I<br>1 MΩ = 1 000 000 Ω',
        versuch: 'lichtpult1',
        beobachtung: 'Hand 8 spürt ein Kribbeln, erschrickt und macht einen Schritt zurück. Dabei stürzt sie vom Podest. Der Strom selbst ist nicht gefährlich, die Folgen der Schreckreaktion schon.',
      },
      {
        aufgabe: 'Die Isolierung wird mit der Zeit schlechter. Bei der nächsten Veranstaltung beträgt der Isolationswiderstand nur noch 0,018 MΩ. Hand 8 fasst die Frontplatte wieder an. Der Stromkreis hat einen FI mit 30 mA Bemessungsfehlerstrom, der ab 15 mA auslösen darf.',
        felder: [
          { id: 'i', typ: 'zahl', text: 'Strom durch den Körper von Hand 8', einheit: 'mA', wert: 12.1 },
          { id: 'b', typ: 'bereich', text: 'Bereich im Zeit-Strom-Diagramm', wert: 'AC-3' },
          { id: 'fi', typ: 'wahl', text: 'Was macht der FI?', optionen: ['Er löst sicher aus.', 'Er kann auslösen, muss es aber nicht.', 'Er löst nicht aus, der Strom liegt unter 15 mA.'], richtig: 2 },
          { id: 'frei', typ: 'text', text: 'Erläutere, warum ein steigender Berührungsstrom ein Warnsignal ist.' },
        ],
        hinweis: 'R = R<sub>ISO</sub> + R<sub>Körper</sub><br>I = U / R',
        versuch: 'lichtpult2',
        beobachtung: 'Hand 8 verkrampft und kann nicht mehr loslassen. Der FI löst nicht aus, weil der Strom unter 15 mA liegt. Erst als Hand 1 den Stromkreis abschaltet, kommt Hand 8 frei.',
      },
    ],
  },
];

window.LF2.r3 = window.LF2.r3 || {};
Object.assign(window.LF2.r3, { STATIONEN, ALLGEMEIN });
})();
