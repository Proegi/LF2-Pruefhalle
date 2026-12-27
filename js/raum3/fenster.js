(() => {
// Raum 3: gemeinsames Aufgabenfenster der Stationen. baue(def) liefert { stand, unfall, oeffne, loesen, drucke }.
// Gestaltung: flache Oberfläche im Stil der späten 2010er (blaue Kopfleiste mit Reitern, weiße Fläche, eckige Felder).
//
// def = {
//   id        Spielstand unter lf2spiel_r3_<id>, Zähler fürs spätere Zertifikat unter lf2spiel_r3_statistik[<id>]
//   titel     Thema in der Kopfleiste, erscheint erst nach der gelösten Messung (sonst verrät es die Antwort)
//   version, migriere(alt, neu)   alter Spielstand mit anderer Version, Rückgabe = neuer Stand
//   zaehler   Startwerte der Zähler (debug und antwort = Freitext kommen dazu), unfallZaehler = Name des Zählers für den Unfall
//   felder    { <id>: { o: Optionen, r: Index der richtigen } oder { wert, tol (absolut), e: Einheit } }
//   seiten    [{ titel, kurz, zaehler, felder: [ids], html(h), start(h, fertig), muster(stand), gespielt: [Plätze in stand().gespielt] }]
//             messung: { richtig: [Nummern in KAESTEN], text, binde } statt html = Messung im Ablaufdiagramm anklicken
// }
// Aufgaben erst nach dem Durchspielen freigeben: <fieldset data-aufg="0"> ... und h.freigeben([true, false, ...]).
// Freitext: h.freitext(frage, id), ungeprüft. id = frei (Standard), frei2, ..., landet als antwort, antwort2, ... in der Statistik.
// seiten[].frei: [ids] = diese Freitexte müssen ausgefüllt sein, damit die Seite als gelöst gilt (der Inhalt bleibt ungeprüft).
// Zwischenstände einer Seite: stand().extra (frei belegbar). seiten[].geprueft(h, { id: ok | falsch | leer }) läuft bei jedem Prüfen,
// seiten[].leeren(stand) bei "Seite leeren", h.pruefe(ids) prüft und markiert einzelne Felder (eigener Prüfknopf in der Seite).
// Diagramm nach der Lösung: <div data-fazit></div>, dorthin wird gescrollt.
// Debug: dreimal kurz in die obere linke Ecke des Fensters klicken löst nur die aktuelle Seite.
// Seite leeren: Eingaben der Seite weg, sie gilt wieder als ungelöst. Versuch neu starten: Spielstand der Station weg, neustart() räumt die Szene auf.

// Druck: def.datei = Dateiname (sonst titel), seiten[].druck(h, fertig) stellt Schaubilder für den Ausdruck ein (läuft nach html(h)).

// Texte im Fenster kopierbar. Für die High-Poly- bzw. Canva-Fassung wieder auf false stellen (Nutzerwunsch).
const KOPIERBAR = true;
const SPERRE = 15;                        // Sekunden nach einer falschen Messung
const lesen = (k, std) => { try { return JSON.parse(localStorage.getItem('lf2spiel_' + k)) ?? std; } catch { return std; } };
const schreiben = (k, v) => { try { localStorage.setItem('lf2spiel_' + k, JSON.stringify(v)); } catch {} };
const zahl = (s) => { const t = String(s).replace(/\s/g, '').replace(',', '.'); return /^\d*\.?\d+$/.test(t) ? parseFloat(t) : NaN; };
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// Felder im Ablaufdiagramm (Mitte x, y, Breite, Höhe im Bild 2400 x 2050 aus js/raum2/diagramm.js)
const BILD = [2400, 2050];
const KAESTEN = [
  ['Schutzklasse I, Schutzleiterwiderstand', 520, 640, 580, 150], ['Schutzklasse I, Isolationswiderstand', 520, 950, 580, 150],
  ['Schutzklasse I, Schutzleiter- oder Differenzstrom', 290, 1330, 440, 220], ['Schutzklasse I, Ersatzableitstrom', 760, 1330, 440, 220],
  ['Schutzklasse I, Berührungsstrom', 520, 1790, 500, 150], ['Schutzklasse II, Isolationswiderstand', 1480, 950, 500, 150],
  ['Schutzklasse II, Berührungs- oder Differenzstrom', 1230, 1370, 440, 220], ['Schutzklasse II, Ersatzableitstrom', 1730, 1370, 420, 150],
  ['Schutzklasse III, Isolationswiderstand', 2150, 950, 440, 150],
];
const MESSUNGEN = [
  ['Schutzleiterwiderstand', 'Der Prüfling steckt im Prüfgerät, die Prüfspitze liegt an blankem Metall des Gehäuses. Das Prüfgerät schickt 200 mA durch die Schutzleiterverbindung.', 'Wie gut Schutzkontakt und Gehäuse miteinander verbunden sind.'],
  ['Isolationswiderstand', 'Der Prüfling steckt im Prüfgerät und ist eingeschaltet. Außenleiter und Neutralleiter liegen gemeinsam an 500 V Gleichspannung.', 'Wie gut die spannungsführenden Teile gegen Schutzleiter oder berührbares Metall isoliert sind.'],
  ['Schutzleiterstrom', 'Der Prüfling läuft mit Netzspannung an der Netzsteckdose. Er muss isoliert aufgestellt sein und darf nichts Geerdetes berühren.', 'Wie viel Strom im Betrieb über den Schutzleiter abfließt.'],
  ['Differenzstrom', 'Der Prüfling läuft mit Netzspannung an der Netzsteckdose. Das Prüfgerät vergleicht den Strom im Außenleiter mit dem Strom im Neutralleiter.', 'Wie viel Strom auf anderen Wegen als über den Neutralleiter zurückfließt.'],
  ['Ersatzableitstrom', 'Der Prüfling steckt im Prüfgerät und ist eingeschaltet. Statt der Netzspannung liegt eine ungefährliche Prüfspannung an.', 'Wie viel Strom über die Isolierung abfließt.'],
  ['Berührungsstrom', 'Der Prüfling läuft mit Netzspannung. Die Prüfspitze liegt an berührbarem Metall, das keine Schutzleiterverbindung hat.', 'Wie viel Strom durch einen Menschen fließen würde, der dieses Teil anfasst.'],
];

const T = '#212b36', ROT = '#d32f2f';
const CSS = `
#panel.sl-auf .karte{box-sizing:border-box;position:relative;display:flex;flex-direction:column;max-width:1360px;width:calc(100% - 32px);height:94vh;max-height:94vh;overflow:hidden;padding:0;border:0;border-radius:0;box-shadow:0 14px 44px rgba(0,0,0,.4);color:${T}}
#panel.sl-auf #panelInhalt{flex:1;min-height:0}
#panel.sl-auf button.zu{position:absolute;top:14px;right:20px;z-index:4;float:none;background:transparent;padding:10px 12px}
#panel.sl-auf button.zu:hover{background:#ffffff26}
.sl{position:relative;display:flex;flex-direction:column;height:100%;overflow:hidden;font-size:17px;line-height:1.55}
.sl.gesperrt{-webkit-user-select:none;user-select:none}
.sl header{background:#004993;color:#fff;flex:none}
.sl header p{margin:0;padding:20px 40px 12px;font-size:22px;font-weight:600}
.sl nav{display:flex;padding:0 28px;overflow-x:auto}
#panel .sl button{border-radius:0;font-family:inherit;font-size:16px;font-weight:600;padding:12px 24px;transition:background .15s}
#panel .sl button:hover:not(:disabled){background:#00366e}
#panel .sl nav button{background:transparent;color:#ffffffc4;padding:12px 18px 11px;border-bottom:4px solid transparent;white-space:nowrap}
#panel .sl nav button.da{color:#fff;border-bottom-color:#f39100}
#panel .sl nav button:disabled{color:#ffffff66;opacity:1}
#panel .sl button:disabled{opacity:.4;cursor:default}
#panel .sl :is(button,select,input,textarea,summary):focus-visible,.sl [data-t="rcd"]:focus-visible,#panel.sl-auf button.zu:focus-visible{outline:3px solid #f39100;outline-offset:2px}
.sl main{flex:1;min-height:0;overflow:auto;padding:34px 40px 40px}
#panel .sl h2{color:${T};font-size:36px;line-height:1.15;font-weight:300;margin:0 0 24px;text-wrap:balance}
.sl h3{font-size:21px;font-weight:600;margin:0 0 6px;line-height:1.3}
.sl b.tu{display:block;margin-top:4px}
.sl select,.sl input[type=text],.sl textarea{font:inherit;color:${T};background:#eef1f4;border:0;border-bottom:2px solid #7b8794;border-radius:0;padding:5px 8px;max-width:100%}
.sl select:hover,.sl input[type=text]:hover{background:#e3e8ed}
.sl input[type=text]{width:5.5em;text-align:right}
.sl .ok{background:#dff3e2!important;border-bottom-color:#2e7d32!important}
.sl .falsch{background:#fde0e0!important;border-bottom-color:${ROT}!important}
.sl .leer{background:#ffefc2!important;border-bottom-color:#f39100!important}
.sl select option{background:#fff}
.sl .text{font-size:19px;line-height:2.05;max-width:52em}
.sl .text p{margin:0 0 1em}
.sl footer{flex:none;display:flex;gap:16px;align-items:center;flex-wrap:wrap;padding:14px 40px;background:#fff;box-shadow:0 -2px 10px rgba(0,0,0,.13);z-index:1}
#panel .sl footer .neu{background:transparent;color:#004993}
.sl footer [data-status]{margin-right:auto}
#panel .sl footer .neu:hover:not(:disabled){background:#e6eef7}
.sl .suche{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:40px;align-items:start}
.sl .plan{position:relative;box-shadow:0 1px 5px rgba(0,0,0,.3)}
.sl .plan img{display:block;width:100%}
#panel .sl .plan button{position:absolute;padding:0;background:transparent;opacity:1}
#panel .sl .plan button:hover:not(:disabled){background:#00499326;outline:3px solid #004993}
#panel .sl .plan button.treffer{outline:5px solid #2e7d32;background:#2e7d3222}
.sl .plan.zu button{cursor:wait}
.sl .plan.zu img{opacity:.25}
.sl .plan .uhr{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-size:21px;padding:20px}
.sl .plan.zu .uhr{display:flex}
.sl .plan .uhr [data-uhr]{font-size:min(20vw,150px);font-weight:300;line-height:1.1;color:${ROT}}
.sl summary{cursor:pointer}
.sl .mess{border-bottom:1px solid #cfd6dd}
.sl .mess details{border-top:1px solid #cfd6dd}
.sl .mess summary{font-size:18px;font-weight:600;padding:13px 0;list-style:none;display:flex;justify-content:space-between}
.sl .mess summary::-webkit-details-marker{display:none}
.sl .mess summary::after{content:'+';font-size:26px;font-weight:300;line-height:1}
.sl .mess details[open] summary::after{content:'−'}
.sl .mess summary:hover{color:#004993}
.sl .mess p{margin:0 0 12px}
.sl header p.neu{animation:slthema 1.6s ease-out}
@keyframes slthema{from{opacity:0}}
.sl .rueckfrage{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;background:#212b36b3;padding:20px}
.sl .rueckfrage>div{background:#fff;padding:30px 36px;max-width:34em;box-shadow:0 10px 34px rgba(0,0,0,.45)}
.sl .rueckfrage p{margin:0 0 22px}
.sl .rueckfrage .tun{margin:0}
.sl .piktogramm{float:right;width:min(400px,42%);margin:6px 0 16px 36px}
.sl .binde{position:absolute;z-index:3;left:-5%;right:-5%;top:32%;transform:rotate(-4deg);background:#2e7d32;color:#fff;padding:28px 12%;font-size:19px;box-shadow:0 10px 34px rgba(0,0,0,.45);animation:slbinde .45s cubic-bezier(.2,.8,.2,1)}
.sl .binde strong{display:block;font-size:42px;font-weight:300;line-height:1.1}
.sl .binde p{margin:8px 0 14px;max-width:50em}
#panel .sl .binde button{background:#fff;color:#1b5e20}
#panel .sl .binde button:hover{background:#dff3e2}
@keyframes slbinde{from{transform:translateX(-105%) rotate(-4deg)}}
.sl .paar{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:48px}
.sl svg{display:block;width:100%;height:auto}
.sl .tun{display:flex;gap:12px;flex-wrap:wrap;margin:12px 0}
.sl .sagt{min-height:6.4em;margin:0 0 8px}
.sl fieldset{border:0;margin:0;padding:0;min-width:0;transition:opacity .4s}
.sl fieldset:disabled{opacity:.3;filter:grayscale(1)}
.sl .zeile{display:grid;grid-template-columns:30px minmax(0,1fr);gap:12px;align-items:center;margin:10px 0}
.sl .nr{width:30px;height:30px;border-radius:50%;background:${T};color:#fff;font-weight:600;text-align:center;line-height:30px;font-size:16px}
.sl .zeile label{display:flex;gap:4px 10px;align-items:center;flex-wrap:wrap}
#panel .sl button.blinkt{animation:slblink 1.1s ease-in-out infinite}
@keyframes slblink{50%{background:#f39100;box-shadow:0 0 0 6px #f3910055}}
.sl .drueck{cursor:pointer}
.sl .drueck [data-t="hebel"]{animation:slhebel 1.1s ease-in-out infinite}
@keyframes slhebel{50%{fill:#f39100}}
.sl .strom{fill:none;stroke:#fff;stroke-width:4;stroke-dasharray:7 13;animation:slfluss .5s linear infinite}
.sl .fehler{fill:none;stroke:${ROT};stroke-width:12;stroke-linejoin:round}
.sl .strom.schnell{stroke-width:5;animation-duration:.28s}
.sl .rest{fill:none;stroke:#fff;stroke-width:10;stroke-linecap:round;stroke-dasharray:.1 47.9;animation:slrest 2.6s linear infinite}
.sl .rest.kern{stroke:${ROT};stroke-width:6}
@keyframes slrest{to{stroke-dashoffset:-48}}
@keyframes slfluss{to{stroke-dashoffset:-20}}
.sl [data-t="arm"]{transform-origin:757px 168px;transform:rotate(-82deg);transition:transform .55s cubic-bezier(.4,0,.3,1)}
.sl .greift [data-t="arm"]{transform:none}
.sl [data-t="mensch"]{transform-origin:780px 470px;transition:transform .45s cubic-bezier(.2,.7,.3,1.3)}
.sl .schlag [data-t="mensch"]{animation:slzitter .09s linear infinite}
.sl .weg [data-t="mensch"]{transform:translateX(34px) rotate(13deg)}
.sl [data-t="funken"]{display:none}
.sl .schlag [data-t="funken"]{display:block;animation:slfunken .16s steps(2) infinite}
@keyframes slzitter{0%{transform:translate(-3px,1px)}50%{transform:translate(3px,-2px)}}
@keyframes slfunken{50%{opacity:.2}}
.sl .frei{margin-top:28px;display:grid;gap:10px;font-size:18px}
.sl .frei textarea{width:100%;box-sizing:border-box;min-height:130px;resize:vertical}
.sl .rechnung>div{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:14px 50px;align-items:end;padding:0 0 34px}
.sl .rechnung p{margin:0 0 6px;max-width:40em}
.sl .erg{font-size:22px;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}
.sl .erg small{width:100%;font-size:16px}
.sl .faelle{border-collapse:collapse;margin:6px 0 10px}
.sl .faelle td{padding:7px 28px 7px 0;border-bottom:1px solid #cfd6dd}
.sl .werte{display:flex;gap:14px 46px;flex-wrap:wrap;margin:22px 0 4px}
.sl .werte span{display:block;font-size:15px}
.sl .werte strong{font-size:31px;font-weight:300;line-height:1.2}
.sl .kurve{overflow-x:auto}
.sl .kurve>div{min-width:760px}
.sl input[type=range]{display:block;box-sizing:border-box;margin:0;height:30px;accent-color:#004993;cursor:ew-resize}
.sl [data-t="feuer"]{display:none}
.sl .brennt [data-t="feuer"]{display:block}
.sl [data-t="feuer"] path{transform-box:fill-box;transform-origin:50% 100%;animation:slflamme .42s ease-in-out infinite alternate}
.sl [data-t="feuer"] path:nth-child(2n){animation-duration:.31s}
@keyframes slflamme{from{transform:scale(.88,.82) skewX(-5deg)}to{transform:scale(1.06,1.12) skewX(5deg)}}
.sl .misst{fill:none;stroke:#00e5b0;stroke-width:8;stroke-dasharray:1 15;stroke-linecap:round;animation:slfluss .9s linear infinite}
.sl .puls{animation:slpuls 1.1s ease-in-out infinite}
@keyframes slpuls{50%{stroke-width:10}}
.sl .klassen{border-collapse:collapse;margin:0 0 10px;width:100%}
.sl .klassen th,.sl .klassen td{text-align:left;padding:9px 18px 9px 0;border-bottom:1px solid #cfd6dd;font-weight:400}
.sl .klassen th{font-weight:600}
.sl .klassen .sk{display:flex;align-items:center;gap:14px}
.sl .klassen .sk svg{width:42px;flex:none}
.sl [hidden]{display:none!important}
.sl .bild{fill:none;stroke:${T};stroke-width:3;stroke-linejoin:round;stroke-linecap:round}
.sl .quellen{display:flex;flex-wrap:wrap;gap:12px;margin:14px 0}
#panel .sl .quellen button{width:142px;padding:14px 8px 12px;background:#eef1f4;color:${T};font-size:16px;opacity:1}
#panel .sl .quellen button:hover:not(:disabled){background:#d4e3f2}
#panel .sl .quellen button.weg{opacity:.3;filter:grayscale(1)}
#panel .sl .quellen button.richtig{background:#dff3e2;outline:3px solid #2e7d32}
.sl .quellen svg{width:64px;margin:0 auto 8px}
.sl .baum{max-width:980px;margin:14px 0 0}
.sl .vorrat{display:flex;flex-wrap:wrap;gap:10px;min-height:118px;padding:10px 0;margin:8px 0 14px}
.sl .zonen{display:grid;grid-template-columns:1fr 1fr;border:1px solid #7b8794}
.sl .zonen>div{min-height:250px;padding:14px 16px}
.sl .zonen>div+div{border-left:1px solid #7b8794}
.sl .zonen strong{display:block;font-weight:600;font-size:18px}
.sl .zonen .platz{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
.sl .ziel{background:#d4e3f2}
.sl .geraet{position:relative;box-sizing:border-box;width:112px;height:108px;padding:10px 4px 6px;background:#eef1f4;border-bottom:3px solid #7b8794;text-align:center;font-size:14px;line-height:1.2;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none}
.sl .geraet>svg{width:50px;margin:0 auto 6px;pointer-events:none}
.sl .geraet:hover{background:#d4e3f2}
.sl .geraet.gewaehlt,.sl .geraet:focus-visible{outline:3px solid #f39100}
.sl .geraet.zieht{z-index:9;cursor:grabbing;pointer-events:none;box-shadow:0 8px 20px rgba(0,0,0,.35)}
.sl .geraet .tipp{display:none;position:absolute;left:50%;bottom:calc(100% + 8px);transform:translateX(-50%);width:186px;padding:9px 11px;background:${T};color:#fff;font-size:14px;line-height:1.35;z-index:8;pointer-events:none}
.sl .geraet:is(:hover,:focus-visible,.gewaehlt):not(.zieht) .tipp{display:block}
.sl .einordnen small{display:block;font-size:15px;color:#545f6a}
.sl .einordnen :is(th,td):not(:first-child){text-align:center;width:22%;padding-left:9px;padding-right:9px}
.sl .einordnen td[data-wahl]{cursor:pointer}
.sl .einordnen td[data-wahl]:hover i{background:#e3e8ed}
.sl .einordnen td[data-wahl]:focus-visible{outline:3px solid #f39100;outline-offset:-3px}
.sl .einordnen i{display:inline-block;width:28px;height:28px;border:2px solid #7b8794;background:#fff;font-style:normal;font-weight:600;font-size:20px;line-height:28px;vertical-align:middle}
.sl .paar .wie{margin:0 0 12px}
.sl .warnung{display:flex;gap:22px;align-items:center;background:#c62828;color:#fff;padding:18px 24px;margin:20px 0 26px;font-size:18px}
.sl .warnung svg{width:84px;flex:none}
.sl .warnung strong{display:block;font-size:25px;line-height:1.25;margin-bottom:4px}
.sl .fragen .zeile{grid-template-columns:minmax(0,1fr);gap:4px;margin:0 0 18px}
.sl .abschnitt{margin:0 0 34px}
.sl .abschnitt>p{max-width:52em;margin:0 0 14px}
@media(max-width:860px){.sl .piktogramm{float:none;width:100%;max-width:400px;margin:0 0 16px}.sl header p{padding:16px 120px 8px 16px;font-size:18px}.sl nav{padding:0 4px}#panel .sl nav button{padding:10px 11px}.sl main{padding:20px 16px 28px}.sl footer{padding:10px 16px}#panel .sl h2{font-size:27px}.sl .suche,.sl .paar,.sl .rechnung>div{grid-template-columns:minmax(0,1fr)}.sl .sagt{min-height:0}.sl .binde{top:14%;padding:22px 9%;font-size:16px}}
@media(prefers-reduced-motion:reduce){.sl *{animation:none!important;transition:none!important}#panel .sl button.blinkt{background:#f39100}}
@page r3{size:A4 portrait;margin:13mm 15mm 15mm;@bottom-right{content:"Seite " counter(page) " von " counter(pages);font:9pt "Segoe UI",Arial,sans-serif;color:#545f6a}}
@media print{
  html,body{height:auto!important;overflow:visible!important;background:#fff!important}
  #druck .r3druck{page:r3;display:block;height:auto;overflow:visible;font-size:10.5pt;line-height:1.45;color:${T};-webkit-print-color-adjust:exact;print-color-adjust:exact}
  #druck .r3druck *{animation:none!important;transition:none!important}
  #druck .r3druck .kopf{background:#004993;color:#fff;padding:4mm 5mm;margin:0 0 7mm;font-size:15pt;font-weight:600}
  #druck .r3druck section+section{break-before:page}
  #druck h2{font-size:19pt;font-weight:300;line-height:1.2;margin:0 0 5mm;color:${T}}
  #druck h3{font-size:12.5pt;margin:0 0 1.5mm;break-after:avoid}
  #druck .r3druck p{max-width:none;orphans:3;widows:3}
  #druck .text{font-size:11.5pt;line-height:1.85;max-width:none}
  #druck .wert{border-bottom:.35mm solid #7b8794;font-weight:600;padding:0 1.5mm}
  #druck .wert.offen{display:inline-block;min-width:32mm;height:1.1em}
  #druck .piktogramm{float:right;width:62mm;max-width:none;margin:0 0 4mm 7mm}
  #druck .paar{display:block}
  #druck .paar>div{display:grid;grid-template-columns:104mm minmax(0,1fr);column-gap:6mm;align-items:start;break-inside:avoid;margin:0 0 7mm}
  #druck .paar :is(h3,.wie){grid-column:1/-1}
  #druck .paar.abzweig{display:grid;grid-template-columns:108mm minmax(0,1fr);gap:6mm;align-items:center;break-inside:avoid;margin:0 0 5mm}
  #druck .paar.abzweig>div{display:block;margin:0}
  #druck .einordnen{break-inside:avoid}
  #druck .baum{width:150mm;margin:2mm 0 0}
  #druck .vorrat{min-height:0;padding:0;gap:2mm;margin:2mm 0}
  #druck .zonen{break-inside:avoid}
  #druck .zonen>div{min-height:30mm;padding:3mm}
  #druck .zonen .platz{gap:2mm;margin-top:2mm}
  #druck .geraet{width:25mm;height:23mm;padding:2mm 1mm 1mm;font-size:8.5pt}
  #druck .geraet>svg{width:11mm;margin:0 auto 1mm}
  #druck .geraet .tipp{display:none!important}
  #druck .einordnen td{padding:1.1mm 3mm 1.1mm 0}
  #druck .einordnen small{font-size:9pt}
  #druck .einordnen i{width:5mm;height:5mm;line-height:5mm;font-size:11pt;border-width:.35mm}
  #druck fieldset{opacity:1;filter:none}
  #druck .zeile{grid-template-columns:6.5mm minmax(0,1fr);gap:2.5mm;margin:0 0 2.2mm;align-items:start}
  #druck .paar .zeile>span:not(.nr){display:none}
  #druck .paar .zeile>span:not(.nr)+label{grid-column:1/-1}
  #druck .zeile label{display:block}
  #druck .fragen .zeile{display:block}
  #druck .nr{width:6mm;height:6mm;line-height:6mm;font-size:10pt}
  #druck .rechnung>div{grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:2mm 8mm;padding:0 0 5mm;break-inside:avoid}
  #druck .erg{font-size:12.5pt;gap:2mm}
  #druck .erg small{font-size:10pt}
  #druck .formel{display:block;margin:1mm 0;color:#545f6a}
  #druck .abschnitt{margin:0 0 6mm;break-inside:avoid}
  #druck .abschnitt>p{margin:0 0 2.5mm;max-width:none}
  #druck .warnung{padding:3mm 4mm;gap:4mm;margin:3mm 0 4mm;font-size:10.5pt;break-inside:avoid}
  #druck .warnung svg{width:14mm}
  #druck .warnung strong{font-size:13pt}
  #druck .klassen{margin:0}
  #druck .klassen th,#druck .klassen td{padding:1.8mm 4mm 1.8mm 0}
  #druck .klassen .sk{gap:3mm}
  #druck .klassen .sk svg{width:8.5mm}
  #druck .faelle td{padding:1.5mm 6mm 1.5mm 0}
  #druck .frei{margin-top:5mm;display:block;break-inside:avoid;font-size:10.5pt}
  #druck .antwort{white-space:pre-wrap;overflow-wrap:anywhere;margin-top:2mm;padding:2.5mm 3mm;background:#eef1f4}
  #druck .antwort.offen{background:none;padding:0;margin:0}
  #druck .antwort.offen i{display:block;height:9mm;border-bottom:.3mm solid #9aa5af}
  #druck [data-fazit]>div:last-child{break-inside:avoid}
  #druck .kurve{overflow:visible;break-inside:avoid}
  #druck .kurve>div{min-width:0}
  #druck .plan{width:142mm;margin:4mm auto 5mm;box-shadow:none;border:.3mm solid #9aa5af;break-inside:avoid}
  #druck .plan i{position:absolute;box-sizing:border-box;border:1.1mm solid #2e7d32;background:#2e7d3222}
  #druck .messliste{columns:2;column-gap:8mm;font-size:9.5pt;line-height:1.4}
  #druck .messliste p{margin:0 0 2.5mm;break-inside:avoid}
  #druck .messliste strong{display:block;font-weight:600}
}
`;

const nr = (n, x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="${T}" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y + 6}" text-anchor="middle" fill="#fff" font-weight="600" font-size="17">${n}</text>`;
const de = (v, n) => v.toLocaleString('de-DE', { minimumFractionDigits: n, maximumFractionDigits: n });

function baue(def) {
  const { felder: FELDER, seiten: SEITEN } = def, SCHLUESSEL = 'r3_' + def.id;
  // war = Unfall schon einmal erlebt (Podest sichtbar), geloest = je Seite true oder false, gespielt = durchgespielte Schaubilder, treffer = schon gefundene Messungen
  const frisch = () => ({ v: def.version, unfall: false, war: false, seite: 0, geloest: [], werte: {}, gespielt: [], treffer: [], extra: {}, sperreBis: 0 });
  function stand() {
    const alt = lesen(SCHLUESSEL, {}), neu = frisch();
    const s = alt.v === def.version ? { ...neu, ...alt } : def.migriere ? def.migriere(alt, neu, merke) : { ...neu, unfall: !!alt.unfall, war: !!alt.war };
    // früher stand hier die Anzahl der gelösten Seiten
    if (!Array.isArray(s.geloest)) s.geloest = Array(Number(s.geloest) || 0).fill(true);
    return s;
  }
  // Eine Seite ist offen, wenn alle davor gelöst sind oder sie selbst schon gelöst ist
  const offen = (s, i) => i === s.seite || !!s.geloest[i] || SEITEN.slice(0, i).every((_, k) => s.geloest[k]);
  const MESS = SEITEN.findIndex(x => x.messung);
  const speichere = (s) => schreiben(SCHLUESSEL, s);
  function zaehle(was) {
    const st = lesen('r3_statistik', {}), e = st[def.id] = { ...def.zaehler, debug: 0, ...st[def.id] };
    e[was]++; schreiben('r3_statistik', st);
  }
  function merke(text, id = 'frei') { const st = lesen('r3_statistik', {}); st[def.id] = { ...st[def.id], ['antwort' + id.slice(4)]: text }; schreiben('r3_statistik', st); }
  function unfall() { const s = stand(); s.unfall = s.war = true; speichere(s); zaehle(def.unfallZaehler); }
  function bewerte(id, v) {
    if (v === undefined || String(v).trim() === '') return 'leer';
    const f = FELDER[id];
    return (f.o ? Number(v) === f.r : Math.abs(zahl(v) - f.wert) <= f.tol + 1e-9) ? 'ok' : 'falsch';
  }
  // Trägt die Musterwerte einer Seite ein (Debug und Tests in der Browserkonsole)
  function loesen(n) {
    const s = stand();
    for (const id of SEITEN[n].felder) { const f = FELDER[id]; s.werte[id] = f.o ? String(f.r) : String(f.wert).replace('.', ','); }
    SEITEN[n].muster?.(s);
    speichere(s);
  }

  // n = Nummer im Bild, leer = Frage ohne Nummer
  const zeileMit = (feld) => (n, id, text = '') => `<div class="zeile"><span${n ? ' class="nr"' : ''}>${n}</span><label>${text} ${feld(id)}</label></div>`;

  // ---------- Ausdruck auf A4: alle freigeschalteten Reiter mit den Eingaben, jeder auf einer neuen Seite ----------
  // Gesperrte Reiter fehlen, sonst verrät der Ausdruck Thema und Lösungen
  function drucke() {
    const s = stand(), thema = MESS < 0 || !!s.geloest[MESS];
    const wert = (t) => t ? `<span class="wert">${esc(t)}</span>` : '<span class="wert offen"></span>';
    const feld = (id) => { const f = FELDER[id], w = s.werte[id] ?? ''; return f.o ? wert(w === '' ? '' : f.o[Number(w)]) : `${wert(w)} ${f.e}`; };
    const freitext = (frage, id = 'frei') => `<div class="frei"><span>${frage}</span><div class="antwort${s.werte[id] ? '' : ' offen'}">${s.werte[id] ? esc(s.werte[id]) : '<i></i>'.repeat(5)}</div></div>`;
    const blatt = document.createElement('div'); blatt.className = 'sl r3druck';
    blatt.innerHTML = `<div class="kopf">${thema ? def.titel : 'Versuchsbühne'}</div>`;
    SEITEN.forEach((S, i) => {
      if (!offen(s, i)) return;
      const el = document.createElement('section'), fertig = !!s.geloest[i], m = S.messung;
      const h = { el, uhren: [], stand, speichere: () => {}, feld, zeile: zeileMit(feld), freitext, freigeben: () => {} };
      el.innerHTML = `<h2>${S.titel}</h2>` + (!m ? S.html(h) : `<p>${m.text}</p>
        <div class="plan"><img alt="" src="${window.LF2.r2.diagramm.ohneTafel().toDataURL()}">${(fertig ? m.richtig : s.treffer).map(k => { const [, x, y, w, hoehe] = KAESTEN[k]; return `<i style="left:${(x - w / 2) / BILD[0] * 100}%;top:${(y - hoehe / 2) / BILD[1] * 100}%;width:${w / BILD[0] * 100}%;height:${hoehe / BILD[1] * 100}%"></i>`; }).join('')}</div>
        ${fertig ? `<p>${m.binde}</p>` : ''}<div class="messliste">${MESSUNGEN.map(([t, wie, was]) => `<p><strong>${t}</strong>${wie} Gemessen wird: ${was}</p>`).join('')}</div>`);
      S.druck?.(h, fertig);
      el.querySelectorAll('[hidden]').forEach(x => x.remove());
      el.querySelectorAll('details').forEach(d => { const titel = d.querySelector('summary').textContent; d.querySelector('summary').remove(); const p = document.createElement('span'); p.className = 'formel'; p.innerHTML = `${titel}: ${d.innerHTML}`; d.replaceWith(p); });
      el.querySelectorAll('button, input, .tun, .sagt').forEach(x => x.remove());
      blatt.appendChild(el);
    });
    window.LF2.r2.protokoll.druckeSeite(blatt.outerHTML, 'Versuch' + (thema ? '_' + (def.datei || def.titel) : ''));
  }

  function oeffne(ctx, { beimSchliessen, neustart }) {
    if (!document.getElementById('sl-css')) { const st = document.createElement('style'); st.id = 'sl-css'; st.textContent = CSS; document.head.appendChild(st); }
    const panel = document.getElementById('panel');
    const el = document.createElement('div'); el.className = KOPIERBAR ? 'sl' : 'sl gesperrt';
    const uhren = [];                      // laufende Timer der aktuellen Seite
    const stoppe = () => { uhren.forEach(clearTimeout); uhren.length = 0; };
    const feld = (id) => {
      const f = FELDER[id], w = stand().werte[id];
      if (!f.o) return `<input type="text" inputmode="decimal" autocomplete="off" data-f="${id}" aria-label="Ergebnis in ${f.e}" value="${esc(w)}"> ${f.e}`;
      return `<select data-f="${id}" aria-label="Auswahl"><option value="">bitte wählen</option>${f.o.map((o, i) => `<option value="${i}"${String(w) === String(i) ? ' selected' : ''}>${o}</option>`).join('')}</select>`;
    };
    const freitext = (frage, id = 'frei') => `<label class="frei"><span>${frage}</span><textarea data-frei="${id}">${esc(stand().werte[id])}</textarea></label>`;
    function freigeben(liste) {
      liste.forEach((x, i) => { el.querySelector(`[data-aufg="${i}"]`).disabled = !x; });
      el.querySelector('[data-pruefen]').disabled = !liste.every(Boolean);
    }
    const h = { el, uhren, stand, speichere, feld, zeile: zeileMit(feld), freitext, freigeben, zaehle, pruefe };
    function pruefe(ids) {
      return Object.fromEntries(ids.map(id => { const e = el.querySelector(`[data-f="${id}"]`), r = bewerte(id, e.value); e.classList.remove('ok', 'falsch', 'leer'); e.classList.add(r); return [id, r]; }));
    }

    // ---------- Messung im Ablaufdiagramm anklicken, nach einem Fehler gesperrt (auch nach dem Schließen) ----------
    const messungHtml = (m) => `<div class="suche"><div class="plan"><img alt="Ablaufdiagramm DIN VDE 0701/0702" draggable="false" src="${window.LF2.r2.diagramm.ohneTafel().toDataURL()}">
        ${KAESTEN.map(([t, x, y, w, hoehe], i) => `<button data-kasten="${i}" aria-label="${t}" style="left:${(x - w / 2) / BILD[0] * 100}%;top:${(y - hoehe / 2) / BILD[1] * 100}%;width:${w / BILD[0] * 100}%;height:${hoehe / BILD[1] * 100}%"></button>`).join('')}
        <div class="uhr" role="status"><span>Das war die falsche Messung.<b class="tu">Klappe die Messungen auf und lies noch einmal nach.</b></span><span data-uhr></span></div></div>
      <div><p style="margin:0 0 18px">${m.text}</p>
        <div class="mess">${MESSUNGEN.map(([t, wie, was]) => `<details><summary>${t}</summary><p>${wie}</p><p>Gemessen wird: ${was}</p></details>`).join('')}</div></div></div>`;
    function messung(n) {
      const m = SEITEN[n].messung, plan = el.querySelector('.plan'), knoepfe = [...plan.querySelectorAll('[data-kasten]')];
      const tick = () => {
        const s = stand(), fertig = !!s.geloest[n], rest = Math.ceil((s.sperreBis - Date.now()) / 1000);
        plan.classList.toggle('zu', rest > 0 && !fertig);
        knoepfe.forEach((b, i) => { const t = fertig ? m.richtig.includes(i) : s.treffer.includes(i); b.disabled = fertig || rest > 0 || t; b.classList.toggle('treffer', t); });
        plan.querySelector('[data-uhr]').textContent = Math.max(0, rest);
        if (rest > 0 && !fertig) uhren.push(setTimeout(tick, 250));
      };
      knoepfe.forEach((b, i) => { b.onclick = () => {
        if (b.disabled) return;
        zaehle(SEITEN[n].zaehler);
        const z = stand();
        if (m.richtig.includes(i)) {
          z.treffer = [...z.treffer, i]; speichere(z);
          if (m.richtig.every(r => z.treffer.includes(r))) { loeseSeite(n); binde(n); return; }
        } else { z.sperreBis = Date.now() + SPERRE * 1000; speichere(z); }
        tick();
      }; });
      tick();
    }
    function binde(n) {
      const b = document.createElement('div'); b.className = 'binde'; b.setAttribute('role', 'status');
      b.innerHTML = `<strong>Richtig</strong><p>${SEITEN[n].messung.binde}</p><button>Weiter</button>`;
      b.querySelector('button').onclick = () => geheZu(n + 1);
      el.appendChild(b);
    }

    // ---------- Seiten ----------
    function markiere(n) { pruefe(SEITEN[n].felder); }
    function loeseSeite(n) { const z = stand(); z.geloest[n] = true; speichere(z); zeichne(); }
    function geheZu(i) { const z = stand(); z.seite = i; speichere(z); delete el.dataset.seite; zeichne(); }
    function leere(n) {
      const z = stand(), S = SEITEN[n];
      for (const id of S.felder) delete z.werte[id];
      for (const i of S.gespielt || []) z.gespielt[i] = false;
      if (S.messung) z.treffer = [];
      S.leeren?.(z);
      el.querySelectorAll('[data-frei]').forEach(t => { delete z.werte[t.dataset.frei]; merke('', t.dataset.frei); });
      z.geloest[n] = false; speichere(z); delete el.dataset.seite; zeichne();
    }
    function rueckfrage(text, ja, f) {
      const r = document.createElement('div'); r.className = 'rueckfrage'; r.setAttribute('role', 'alertdialog'); r.setAttribute('aria-label', ja);
      r.innerHTML = `<div><p>${text}</p><div class="tun"><button data-ja>${ja}</button><button data-nein>Abbrechen</button></div></div>`;
      r.querySelector('[data-nein]').onclick = () => r.remove();
      r.querySelector('[data-ja]').onclick = () => { r.remove(); f(); };
      el.appendChild(r); r.querySelector('[data-nein]').focus();
    }
    let themaWar = null;                   // null = Fenster gerade erst geöffnet, dann nicht einblenden
    function zeichne() {
      stoppe();
      const s = stand(), n = s.seite, fertig = !!s.geloest[n], S = SEITEN[n];
      const thema = MESS < 0 || !!s.geloest[MESS], neuesThema = thema && themaWar === false; themaWar = thema;
      const oben = el.dataset.seite === String(n) ? el.querySelector('main')?.scrollTop || 0 : 0; el.dataset.seite = n;
      el.innerHTML = `<header><p${neuesThema ? ' class="neu"' : ''}>${thema ? def.titel : '&nbsp;'}</p><nav aria-label="Seiten">${SEITEN.map((x, i) => `<button data-seite="${i}" class="${i === n ? 'da' : ''}"${offen(s, i) ? '' : ' disabled'}${i === n ? ' aria-current="page"' : ''}>${x.kurz}${s.geloest[i] ? ' ✓' : ''}</button>`).join('')}</nav></header>
        <main><h2>${S.titel}</h2>${S.messung ? messungHtml(S.messung) : S.html(h)}</main>
        <footer>${S.felder.length || S.frei ? '<button data-pruefen>Prüfen</button>' : ''}${fertig && n < SEITEN.length - 1 && offen(s, n + 1) ? '<button data-weiter>Weiter</button>' : ''}<span data-status role="status">${fertig ? (S.frei && !S.felder.length ? 'Seite erledigt.' : 'Alles richtig.') : ''}</span><button data-drucken>Alle Seiten drucken</button><button class="neu" data-leeren>Seite leeren</button><button class="neu" data-neu>Versuch neu starten</button></footer>`;
      el.querySelectorAll('[data-f]').forEach(e => {
        const f = () => { const z = stand(); z.werte[e.dataset.f] = e.value; speichere(z); e.classList.remove('ok', 'falsch', 'leer'); };
        e.addEventListener('input', f); e.addEventListener('change', f);
      });
      el.querySelectorAll('[data-seite]').forEach(b => { b.onclick = () => geheZu(Number(b.dataset.seite)); });
      const klick = (q, f) => { const b = el.querySelector(q); if (b) b.onclick = f; };
      klick('[data-weiter]', () => geheZu(n + 1));
      klick('[data-diagramm]', () => dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyQ', key: 'q' })));
      klick('[data-drucken]', drucke);
      klick('[data-leeren]', () => rueckfrage('Alle Eingaben auf dieser Seite werden gelöscht.', 'Seite leeren', () => leere(n)));
      klick('[data-neu]', () => rueckfrage('Der Versuch wird komplett zurückgesetzt. Alle Eingaben und gelösten Seiten dieser Station gehen verloren.', 'Alles zurücksetzen', () => {
        // Die Zähler in der Statistik bleiben erhalten
        Object.keys(stand().werte).filter(k => k.startsWith('frei')).forEach(k => merke('', k)); speichere(frisch());
        ctx.schliessePanel(); neustart();
      }));
      klick('[data-pruefen]', () => {
        const z = stand();
        const texte = (S.frei || []).map(id => String(z.werte[id] ?? '').trim() ? 'ok' : 'leer');
        const erg = [...S.felder.map(id => bewerte(id, z.werte[id])), ...texte];
        const alle = erg.every(r => r === 'ok');
        S.geprueft?.(h, Object.fromEntries(S.felder.map((id, i) => [id, erg[i]])));
        if (!z.geloest[n]) { zaehle(S.zaehler); if (alle) { loeseSeite(n); el.querySelector('[data-fazit]')?.scrollIntoView({ behavior: 'smooth' }); } }
        markiere(n);
        texte.forEach((r, i) => el.querySelector(`[data-frei="${S.frei[i]}"]`).classList.toggle('leer', r === 'leer'));
        el.querySelector('[data-status]').textContent = S.frei && !S.felder.length ? (alle ? 'Seite erledigt.' : 'Fülle die gelben Felder noch aus.') : alle ? 'Alles richtig.' : 'Noch nicht alles richtig.' + (erg.includes('leer') ? ' Gelbe Felder fehlen noch.' : '');
      });
      el.querySelectorAll('[data-frei]').forEach(t => { t.oninput = () => { t.classList.remove('leer'); const z = stand(); z.werte[t.dataset.frei] = t.value; speichere(z); merke(t.value, t.dataset.frei); }; });
      if (S.messung) messung(n);
      S.start?.(h, fertig);
      if (fertig) markiere(n);
      el.querySelector('main').scrollTop = oben;
    }

    // Nur wenn KOPIERBAR aus ist: Kopieren sperren, solange das Fenster offen ist (auch nach Strg+A), eigene Eingaben ausgenommen
    const sperre = (e) => { if (el.isConnected && !e.target.matches?.('input, textarea')) e.preventDefault(); };
    const ARTEN = KOPIERBAR ? [] : ['copy', 'cut', 'contextmenu', 'selectstart', 'dragstart'];
    ARTEN.forEach(a => document.addEventListener(a, sperre, true));
    // Versteckter Debug: drei schnelle Klicks in die obere linke Ecke
    let klicks = [];
    const debug = (e) => {
      const k = panel.querySelector('.karte'), r = k.getBoundingClientRect();
      if (!k.contains(e.target) || e.clientX - r.left > 50 || e.clientY - r.top > 50) { klicks = []; return; }
      klicks = klicks.filter(t => performance.now() - t < 1500); klicks.push(performance.now());
      if (klicks.length < 3) return;
      const n = stand().seite;
      klicks = []; zaehle('debug'); loesen(n); loeseSeite(n); if (SEITEN[n].messung) binde(n);
    };
    document.addEventListener('pointerdown', debug, true);
    zeichne();
    ctx.zeigePanel(el, () => {
      stoppe();
      panel.classList.remove('sl-auf');
      document.removeEventListener('pointerdown', debug, true);
      ARTEN.forEach(a => document.removeEventListener(a, sperre, true));
      beimSchliessen?.();
    });
    panel.classList.add('sl-auf');
  }
  return { stand, unfall, oeffne, loesen, drucke };
}

window.LF2.r3 = window.LF2.r3 || {};
// Tabelle zum Ankreuzen: kopf = [Gerät, Spalte, ...], liste = [[Name, Merkmal, richtige Spalte], ...], Felder heißen vor + Nummer.
// Die Tabellenzeile ist das Feld, ihr value ist die gewählte Spalte. start(h) in start der Seite aufrufen.
const einordnen = {
  html({ stand }, vor, kopf, liste) {
    const w = stand().werte, wahl = kopf.slice(1), da = (i, k) => String(w[vor + i]) === String(k);
    return `<div class="kurve"><table class="klassen einordnen"><tr>${kopf.map(t => `<th>${t}</th>`).join('')}</tr>
      ${liste.map(([name, merkmal], i) => `<tr data-f="${vor}${i}" role="radiogroup" aria-label="${name}"><td>${name}<small>${merkmal}</small></td>${wahl.map((t, k) => `<td data-wahl="${k}" role="radio" tabindex="0" aria-label="${t}" aria-checked="${da(i, k)}"><i>${da(i, k) ? '✕' : ''}</i></td>`).join('')}</tr>`).join('')}</table></div>`;
  },
  start({ el, stand }) {
    el.querySelectorAll('tr[data-f]').forEach(tr => {
      const zellen = [...tr.querySelectorAll('[data-wahl]')];
      tr.value = stand().werte[tr.dataset.f] ?? '';
      zellen.forEach(z => {
        z.onclick = () => {
          tr.value = z.dataset.wahl;
          zellen.forEach(y => { const an = y === z; y.setAttribute('aria-checked', an); y.firstChild.textContent = an ? '✕' : ''; });
          tr.dispatchEvent(new Event('change'));
        };
        z.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); z.onclick(); } };
      });
    });
  },
};

// Piktogramme (64 x 64, nur Linien)
const bild = (d) => `<svg class="bild" viewBox="0 0 64 64" aria-hidden="true">${d}</svg>`;

window.LF2.r3.fenster = { baue, nr, de, einordnen, bild, T, ROT };
})();
