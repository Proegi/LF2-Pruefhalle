(() => {
// Raum 3, Station Schutzleiterwiderstand: Fenster nach dem Stromschlag mit den Seiten
// 1 Lückentext, 2 Messung im Ablaufdiagramm anklicken, 3 Schaubild (Schutzleiter in Ordnung / defekt), 4 Grenzwert berechnen.
// Gestaltung: flache Oberfläche im Stil der späten 2010er (blaue Kopfleiste mit Reitern, weiße Fläche, eckige Felder).
// Spielstand: lf2spiel_r3_schutzleiter. Zähler fürs spätere Zertifikat: lf2spiel_r3_statistik
// = { schutzleiter: { stromschlaege, lueckentext, messung, schema, grenzwert, debug, antwort } } (Versuche, bis die Seite gelöst ist, antwort = Freitext).
// Debug: dreimal kurz in die obere linke Ecke des Fensters klicken löst die aktuelle Seite.

const VERSION = 3, SPERRE = 15;           // SPERRE: Sekunden nach einer falschen Messung
const lesen = (k, std) => { try { return JSON.parse(localStorage.getItem('lf2spiel_' + k)) ?? std; } catch { return std; } };
const schreiben = (k, v) => { try { localStorage.setItem('lf2spiel_' + k, JSON.stringify(v)); } catch {} };
// war = schon einmal eingeleuchtet (Podest sichtbar), gespielt = Schaubild links/rechts einmal durchgespielt
function stand() {
  const alt = lesen('r3_schutzleiter', {}), neu = { v: VERSION, unfall: false, war: false, seite: 0, geloest: 0, werte: {}, gespielt: [false, false], sperreBis: 0 };
  if (alt.v === VERSION) return { ...neu, ...alt };
  const s = { ...neu, unfall: !!alt.unfall, war: !!alt.unfall || !!alt.geloest };
  if (alt.v !== 2) return s;
  // Version 2: Frage 9 im Schaubild und zwei Rechnungen sind entfallen, die Nummern rücken auf
  const { s9, s10, s11, g3, g4, g5, g6, g7, g8, ...w } = alt.werte || {};
  Object.assign(w, { s9: s10, s10: s11, g3: g7, g4: g8 });
  if (w.frei) merke(w.frei);
  return { ...s, seite: alt.seite || 0, geloest: alt.geloest || 0, werte: w, gespielt: alt.geloest > 2 ? [true, true] : [false, false] };
}
const speichere = (s) => schreiben('r3_schutzleiter', s);
function zaehle(was) {
  const st = lesen('r3_statistik', {});
  const e = st.schutzleiter = { stromschlaege: 0, lueckentext: 0, messung: 0, schema: 0, grenzwert: 0, debug: 0, ...st.schutzleiter };
  e[was]++; schreiben('r3_statistik', st);
}
// Freitext fürs Zertifikat
function merke(text) { const st = lesen('r3_statistik', {}); st.schutzleiter = { ...st.schutzleiter, antwort: text }; schreiben('r3_statistik', st); }
function unfall() { const s = stand(); s.unfall = s.war = true; speichere(s); zaehle('stromschlaege'); }

// ---------- Felder ----------
// Auswahl: { o: Optionen, r: Index der richtigen }, Zahl: { wert, tol (absolut), e: Einheit }
const FELDER = {
  l1: { o: ['Hitzeschaden', 'Stromschlag', 'Kurzschluss'], r: 1 },
  l2: { o: ['Neutralleiter', 'Schutzleiter', 'Außenleiter'], r: 2 },
  l3: { o: ['Körperschluss', 'Kurzschluss', 'Leerlauf', 'Wackelkontakt'], r: 0 },
  l4: { o: ['0 V', '12 V', '50 V', '230 V'], r: 3 },
  l5: { o: ['Neutralleiter', 'Schutzleiter', 'Außenleiter'], r: 1 },
  l6: { o: ['unterbrochen oder zu hochohmig', 'überlastet oder zu heiß', 'zu kurz oder zu niederohmig'], r: 0 },
  l7: { o: ['leiten den Strom zur Erde', 'isolieren', 'dämpfen den Stromschlag'], r: 1 },
  l8: { o: ['Schutzleiter', 'Gehäuse', 'Neutralleiter'], r: 2 },
  l9: { o: ['praktisch gleich groß', 'sehr unterschiedlich', 'beide null'], r: 0 },
  l10: { o: ['die Sicherung schneller war', 'kaum Strom zur Erde abfließen konnte', 'die Spannung am Gehäuse zu klein war'], r: 1 },
  l11: { o: ['über das Case', 'über den Neutralleiter', 'durch deinen Körper'], r: 2 },
  l12: { o: ['begrenzt aber seine Dauer', 'macht ihn aber völlig ungefährlich', 'senkt aber die Netzspannung'], r: 0 },
  l13: { o: ['von der Lampe bis zur Linse', 'vom Außenleiter bis zum Neutralleiter', 'vom Schutzkontakt des Steckers bis zum Gehäuse'], r: 2 },
  l14: { o: ['zu niedrig', 'zu hoch', 'genau null'], r: 1 },
  l15: { o: ['wird gesperrt und repariert', 'bekommt eine Plakette mit kürzerer Frist', 'darf nur noch mit RCD benutzt werden'], r: 0 },
  s1: { o: ['Neutralleiter', 'Schutzleiter', 'Außenleiter'], r: 2 },
  s2: { o: ['Außenleiter', 'Neutralleiter', 'Schutzleiter'], r: 1 },
  s3: { o: ['Schutzleiter', 'Außenleiter', 'Neutralleiter'], r: 0 },
  s4: { o: ['Leitungsschutzschalter', 'RCD', 'Dimmer'], r: 1 },
  s5: { o: ['Lampe defekt', 'Unterbrechung', 'Körperschluss'], r: 2 },
  s6: { o: ['Es löst sofort aus.', 'Es löst erst bei Berührung aus.', 'Es löst gar nicht aus.'], r: 0 },
  s7: { o: ['Körperschluss', 'Schutzleiter korrodiert', 'Unterbrechung im Neutralleiter'], r: 1 },
  s8: { o: ['0 V', '115 V', '230 V'], r: 2 },
  s9: { o: ['Schutzleiter und Neutralleiter', 'Körper und Boden', 'Case und Gummifüße'], r: 1 },
  s10: { o: ['Isolationswiderstand', 'Berührungsstrom', 'Schutzleiterwiderstand', 'Ersatzableitstrom'], r: 2 },
  g1: { wert: 0.3, tol: 0.0001, e: 'Ω' },
  g2: { wert: 0.0593, tol: 0.0015, e: 'Ω' },
  g3: { wert: 43, tol: 0.7, e: 'mA' },
  g4: { wert: 230, tol: 1, e: 'mA' },
};
const mit = (b) => Object.keys(FELDER).filter(k => k[0] === b);
const SEITEN = [
  { titel: 'Was ist passiert?', kurz: 'Unfall', zaehler: 'lueckentext', felder: mit('l') },
  { titel: 'Welche Messung hätte den defekten Schutzleiter entdeckt?', kurz: 'Messung', zaehler: 'messung', felder: [] },
  { titel: 'Der Weg des Stroms', kurz: 'Stromweg', zaehler: 'schema', felder: mit('s') },
  { titel: 'Der Grenzwert', kurz: 'Grenzwert', zaehler: 'grenzwert', felder: mit('g') },
];
const zahl = (s) => { const t = String(s).replace(/\s/g, '').replace(',', '.'); return /^\d*\.?\d+$/.test(t) ? parseFloat(t) : NaN; };
function bewerte(id, v) {
  if (v === undefined || String(v).trim() === '') return 'leer';
  const f = FELDER[id];
  return (f.o ? Number(v) === f.r : Math.abs(zahl(v) - f.wert) <= f.tol + 1e-9) ? 'ok' : 'falsch';
}
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// Felder im Ablaufdiagramm (Mitte x, y, Breite, Höhe im Bild 2400 x 2050 aus js/raum2/diagramm.js)
const BILD = [2400, 2050];
const KAESTEN = [
  ['Schutzklasse I, Schutzleiterwiderstand', 520, 640, 580, 150, true], ['Schutzklasse I, Isolationswiderstand', 520, 950, 580, 150],
  ['Schutzklasse I, Schutzleiter- oder Differenzstrom', 290, 1330, 440, 220], ['Schutzklasse I, Ersatzableitstrom', 760, 1330, 440, 220],
  ['Schutzklasse I, Berührungsstrom', 520, 1790, 500, 150], ['Schutzklasse II, Isolationswiderstand', 1480, 950, 500, 150],
  ['Schutzklasse II, Berührungs- oder Differenzstrom', 1230, 1370, 440, 220], ['Schutzklasse II, Ersatzableitstrom', 1730, 1370, 420, 150],
  ['Schutzklasse III, Isolationswiderstand', 2150, 950, 440, 150],
];
const MESSUNGEN = [
  ['Schutzleiterwiderstand', 'Der Prüfling steckt im Prüfgerät, die Prüfspitze liegt an blankem Metall des Gehäuses. Das Prüfgerät schickt 200 mA durch die Schutzleiterverbindung.', 'Wie gut Schutzkontakt und Gehäuse miteinander verbunden sind.'],
  ['Isolationswiderstand', 'Der Prüfling steckt im Prüfgerät und ist eingeschaltet. Außenleiter und Neutralleiter liegen gemeinsam an 500 V Gleichspannung.', 'Wie gut die spannungsführenden Teile gegen Schutzleiter oder berührbares Metall isoliert sind.'],
  ['Schutzleiterstrom', 'Der Prüfling läuft mit Netzspannung an der Netzsteckdose.', 'Wie viel Strom im Betrieb über den Schutzleiter abfließt.'],
  ['Ersatzableitstrom', 'Der Prüfling steckt im Prüfgerät und ist eingeschaltet. Statt der Netzspannung liegt eine ungefährliche Prüfspannung an.', 'Wie viel Strom über die Isolierung abfließt.'],
  ['Berührungsstrom', 'Der Prüfling läuft mit Netzspannung. Die Prüfspitze liegt an berührbarem Metall, das keine Schutzleiterverbindung hat.', 'Wie viel Strom durch einen Menschen fließen würde, der dieses Teil anfasst.'],
];

const T = '#212b36', ROT = '#d32f2f';
const CSS = `
#panel.sl-auf .karte{box-sizing:border-box;position:relative;display:flex;flex-direction:column;max-width:1360px;width:calc(100% - 32px);height:94vh;max-height:94vh;overflow:hidden;padding:0;border:0;border-radius:0;box-shadow:0 14px 44px rgba(0,0,0,.4);color:${T}}
#panel.sl-auf #panelInhalt{flex:1;min-height:0}
#panel.sl-auf button.zu{position:absolute;top:14px;right:20px;z-index:4;float:none;background:transparent;padding:10px 12px}
#panel.sl-auf button.zu:hover{background:#ffffff26}
.sl{position:relative;display:flex;flex-direction:column;height:100%;overflow:hidden;-webkit-user-select:none;user-select:none;font-size:17px;line-height:1.55}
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
#panel .sl footer .neu{background:transparent;color:#004993;margin-left:auto}
#panel .sl footer .neu:hover{background:#e6eef7}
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
.sl .binde{position:absolute;z-index:3;left:-5%;right:-5%;top:32%;transform:rotate(-4deg);background:#2e7d32;color:#fff;padding:28px 12%;font-size:19px;box-shadow:0 10px 34px rgba(0,0,0,.45);animation:slbinde .45s cubic-bezier(.2,.8,.2,1)}
.sl .binde strong{display:block;font-size:42px;font-weight:300;line-height:1.1}
.sl .binde p{margin:8px 0 14px;max-width:50em}
#panel .sl .binde button{background:#fff;color:#1b5e20}
#panel .sl .binde button:hover{background:#dff3e2}
@keyframes slbinde{from{transform:translateX(-105%) rotate(-4deg)}}
.sl .paar{display:grid;grid-template-columns:1fr 1fr;gap:48px}
.sl svg{display:block;width:100%;height:auto}
.sl .tun{display:flex;gap:12px;flex-wrap:wrap;margin:12px 0}
.sl .sagt{min-height:6.4em;margin:0 0 8px}
.sl fieldset{border:0;margin:0;padding:0;min-width:0;transition:opacity .4s}
.sl fieldset:disabled{opacity:.3;filter:grayscale(1)}
.sl .zeile{display:grid;grid-template-columns:30px 1fr;gap:12px;align-items:center;margin:10px 0}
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
@media(max-width:860px){.sl header p{padding:16px 120px 8px 16px;font-size:18px}.sl nav{padding:0 4px}#panel .sl nav button{padding:10px 11px}.sl main{padding:20px 16px 28px}.sl footer{padding:10px 16px}#panel .sl h2{font-size:27px}.sl .suche,.sl .paar,.sl .rechnung>div{grid-template-columns:minmax(0,1fr)}.sl .sagt{min-height:0}.sl .binde{top:14%;padding:22px 9%;font-size:16px}}
@media(prefers-reduced-motion:reduce){.sl *{animation:none!important;transition:none!important}#panel .sl button.blinkt{background:#f39100}}
`;

// ---------- Schaubild ----------
// Aufgeschnittener Scheinwerfer auf dem Case. Links der Verteiler mit RCD und Schutzleiterklemme. Alle drei Leiter laufen
// in einem Kabel in den Scheinwerfer, der Schutzleiter dort am Gehäuseboden entlang bis zur Klemme am Gehäuse.
const WEG = {
  hin: 'M130 182H346C376 182 372 116 400 108C428 116 424 182 452 182H472', rueck: 'M472 212H130',
  pe: 'M130 182H346C376 182 372 116 400 108V100H605V336H505V304H380Q366 304 366 290V256Q366 242 352 242H130',
  mensch: 'M130 182H346C376 182 372 116 400 108V100H605V168H757L780 190V310L768 330V470H78V252',
};
const nr = (n, x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="${T}"/><text x="${x}" y="${y + 6}" text-anchor="middle" fill="#fff" font-weight="600" font-size="17">${n}</text>`;
function schaubild(kaputt) {
  const peWeg = 'M130 242H352Q366 242 366 256V290Q366 304 380 304H505';
  // Rost und Grünspan auf den letzten Zentimetern des Schutzleiters und an der Klemme
  const rost = [[436, 301, 5], [449, 307, 6], [462, 300, 7], [475, 306, 8], [487, 299, 7], [496, 312, 7], [515, 296, 7], [518, 311, 6], [502, 293, 5], [508, 326, 7]]
    .map(([x, y, r], i) => `<path d="M${Array.from({ length: 9 }, (_, k) => { const a = k * Math.PI * 2 / 9, q = r * (0.72 + ((i * 7 + k * 5) % 6) / 11); return `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join('L')}Z" fill="${['#8a3f14', '#b5581c', '#5f2a10', '#4f9a86'][i % 4]}"/>`).join('');
  return `<svg viewBox="0 0 960 520" role="img" aria-label="Aufgeschnittener Scheinwerfer mit Körperschluss, Schutzleiter ${kaputt ? 'korrodiert' : 'in Ordnung'}">
    <rect x="0" y="470" width="960" height="50" fill="#78828c"/><text x="944" y="501" text-anchor="end" font-size="18" fill="#fff">Hallenboden, mit der Erde verbunden</text>
    <path data-t="licht" d="M640 170L960 60V400L640 280Z" fill="#fff3b0"/>
    <rect x="376" y="372" width="200" height="82" fill="#2b2f35"/><path d="M376 378H576M376 412H576M376 448H576" stroke="#b9c1c9" stroke-width="6"/><path d="M380 372V454M572 372V454" stroke="#b9c1c9" stroke-width="7"/>
    <rect x="388" y="454" width="30" height="16" fill="#111"/><rect x="534" y="454" width="30" height="16" fill="#111"/>
    <path d="M476 340V368M426 368H526" stroke="#3a424b" stroke-width="12"/>
    <path d="M322 100V150M310 108V150M322 274V336M310 274V328" stroke="#8b96a1" stroke-width="7"/>
    <path data-t="huelle" d="M336 100H605V336H336Z" fill="#f7f9fa" stroke="#66717c" stroke-width="13"/>
    <path d="M616 172Q664 225 616 278Z" fill="#cfe9f5" stroke="#66717c" stroke-width="4"/>
    <path d="M605 88V348" stroke="#66717c" stroke-width="22"/>
    <path d="M524 128Q440 197 524 266" fill="none" stroke="#c3cbd3" stroke-width="7"/>
    <path d="M140 212H324" stroke="#23282e" stroke-width="112"/><path d="M150 212H316" stroke="#dfe4e8" stroke-width="92"/><rect x="318" y="150" width="30" height="124" fill="#3a424b"/><rect x="136" y="150" width="14" height="124" fill="#3a424b"/>
    <path d="M130 212H472" fill="none" stroke="#1565c0" stroke-width="11"/>
    <path d="${peWeg}" fill="none" stroke="#2e8b3d" stroke-width="11"/><path d="${peWeg}" fill="none" stroke="#ffe03a" stroke-width="11" stroke-dasharray="12 12"/>
    <path d="${WEG.hin}" fill="none" stroke="#6d3a17" stroke-width="11"/><path d="M386 119Q392 109 400 108T414 119" fill="none" stroke="#ff9a4a" stroke-width="8"/>
    <rect x="466" y="172" width="34" height="50" fill="#aab3bc" stroke="#3a424b" stroke-width="3"/>
    <path data-t="lampe" d="M500 182H520Q556 176 556 197T520 212H500Z" stroke="#3a424b" stroke-width="3"/>
    <path data-t="blitz" d="M400 48l8 17 20-6-9 18 18 11-22 3 2 20-17-12-16 14-1-21-21-3 17-13-11-18 21 6z" stroke="${ROT}" stroke-width="3"/>
    <path d="M505 304V336" stroke="${kaputt ? '#7a4a2a' : '#7d8893'}" stroke-width="12"/><circle cx="505" cy="304" r="14" fill="${kaputt ? '#8a5a35' : '#d3dae0'}" stroke="#3a424b" stroke-width="3"/><path d="M497 304H513" stroke="#3a424b" stroke-width="3"/>${kaputt ? rost : ''}
    <path d="M78 262V484M52 484H104M62 494H94M71 504H85" stroke="#23282e" stroke-width="5"/>
    <rect x="16" y="118" width="124" height="148" fill="#aab3bc"/>
    <g data-t="rcd"><rect x="26" y="128" width="104" height="96" fill="#fff" stroke="#3a424b" stroke-width="2"/>
      <rect x="42" y="138" width="32" height="76" fill="#cfd6dd"/><rect data-t="hebel" x="37" width="42" height="28" fill="#1565c0"/><rect x="92" y="164" width="24" height="24" fill="#ffc62b"/></g>
    <rect x="26" y="232" width="104" height="22" fill="#2e8b3d"/><path d="M34 243H122" stroke="#ffe03a" stroke-width="6"/>
    <g data-t="mensch"><rect x="757" y="320" width="22" height="150" fill="#3a7d44"/><rect x="782" y="320" width="22" height="150" fill="#33703c"/><rect x="750" y="148" width="60" height="174" fill="#1d4e9e"/><rect x="753" y="78" width="54" height="62" fill="#f5c542"/><rect x="762" y="100" width="7" height="9" fill="${T}"/><rect data-t="mund" x="760" y="122" width="16" height="4" fill="${T}"/>
      <rect data-t="arm" x="612" y="155" width="158" height="26" fill="#f5c542"/></g>
    <g data-t="fluss"></g>
    <path data-t="funken" d="M622 130l-8-30M640 136l12-30M600 138l-26-22M650 160l28-20M646 190l24 18" stroke="#ff9800" stroke-width="6"/>
    ${kaputt ? nr(6, 470, 268) + nr(7, 540, 74) + nr(8, 846, 234) : nr(1, 185, 182) + nr(2, 235, 212) + nr(3, 285, 242) + nr(4, 78, 98) + nr(5, 448, 70)}
    <g font-size="17" font-weight="600" fill="${T}"><text data-t="i" x="16" y="34"></text><text data-t="d" x="16" y="58" fill="${ROT}"></text></g>
    <text data-t="u" x="566" y="${kaputt ? 81 : 70}" font-size="24" font-weight="600" fill="${ROT}"></text>
  </svg>`;
}
// z = { an, raus, greift, fasst }: Strom eingeschaltet, RCD ausgelöst, Arm unterwegs, Mensch berührt das Gehäuse
function maleSchaubild(svg, kaputt, z, werte) {
  const t = (n) => svg.querySelector(`[data-t="${n}"]`);
  const fehler = z.an && (!kaputt || z.fasst), heiss = z.an && kaputt;
  svg.classList.toggle('greift', !!z.greift); svg.classList.toggle('schlag', !!z.fasst); svg.classList.toggle('weg', !!z.weg);
  t('licht').style.display = z.an ? '' : 'none';
  t('blitz').setAttribute('fill', z.an ? '#ffe03a' : '#fff');
  t('lampe').setAttribute('fill', z.an ? '#ffe03a' : '#fff');
  t('hebel').setAttribute('y', z.raus ? 184 : 140);
  t('huelle').setAttribute('stroke', heiss ? ROT : '#66717c');
  t('mensch').style.display = kaputt ? '' : 'none';
  t('mund').setAttribute('height', z.fasst || z.weg ? 12 : 4);
  t('fluss').innerHTML = !z.an ? '' : (fehler ? `<path class="fehler" d="${kaputt ? WEG.mensch : WEG.pe}"/><path class="strom schnell" d="${kaputt ? WEG.mensch : WEG.pe}"/>` : '')
    + `<path class="strom" d="${WEG.hin}"/><path class="strom" d="${WEG.rueck}"/>`;
  t('u').textContent = werte ? (heiss ? '230 V' : z.an ? '' : '0 V') : '';
  t('i').textContent = !werte ? '' : !z.an ? 'L 0 A, N 0 A' : !fehler ? 'L 4,35 A, N 4,35 A' : kaputt ? 'L 4,58 A, N 4,35 A' : 'L über 100 A, N 4,35 A';
  t('d').textContent = !werte || !z.an ? '' : !fehler ? 'Differenz 0 mA' : kaputt ? 'Differenz 230 mA' : 'Differenz über 100 A';
}

// ---------- Fenster ----------
function oeffne(ctx, { beimSchliessen, neustart }) {
  if (!document.getElementById('sl-css')) { const st = document.createElement('style'); st.id = 'sl-css'; st.textContent = CSS; document.head.appendChild(st); }
  const panel = document.getElementById('panel');
  const el = document.createElement('div'); el.className = 'sl';
  let uhren = [];                          // laufende Timer der aktuellen Seite
  const stoppe = () => { uhren.forEach(clearTimeout); uhren = []; };

  const feld = (id) => {
    const f = FELDER[id], w = stand().werte[id];
    if (!f.o) return `<input type="text" inputmode="decimal" autocomplete="off" data-f="${id}" aria-label="Ergebnis in ${f.e}" value="${esc(w)}"> ${f.e}`;
    return `<select data-f="${id}" aria-label="Auswahl"><option value="">bitte wählen</option>${f.o.map((o, i) => `<option value="${i}"${String(w) === String(i) ? ' selected' : ''}>${o}</option>`).join('')}</select>`;
  };
  const zeile = (n, id, text = '') => `<div class="zeile"><span class="nr">${n}</span><label>${text} ${feld(id)}</label></div>`;

  const SEITE = [
    () => `<div class="text">
      <p>Du hast beim Einleuchten das Gehäuse des Scheinwerfers angefasst und einen ${feld('l1')} bekommen. Im Scheinwerfer berührte nämlich der ${feld('l2')} das Metallgehäuse. Das nennt man einen ${feld('l3')}. Zwischen Gehäuse und Erde lagen dadurch bis zu ${feld('l4')} an.</p>
      <p>Eigentlich soll der Fehlerstrom in so einem Fall sofort über den ${feld('l5')} abfließen. Der war aber ${feld('l6')}. Über das Case konnte auch nichts abfließen, denn seine Gummifüße ${feld('l7')}.</p>
      <p>Der RCD vergleicht den Strom im Außenleiter mit dem Strom im ${feld('l8')}. Bis zu deiner Berührung waren beide ${feld('l9')}, weil ${feld('l10')}. Der RCD hat den Fehler also nicht bemerkt.</p>
      <p>Dann hast du das Gehäuse angefasst. Der Strom floss ${feld('l11')} und über den Hallenboden zur Erde. Erst jetzt hat der RCD abgeschaltet. Er verhindert den Stromschlag in diesem Fall nicht, ${feld('l12')}.</p>
      <p>Bei der Prüfung nach DIN VDE 0701/0702 wäre der Defekt aufgefallen. Dabei wird auch die Verbindung ${feld('l13')} gemessen. Hier wäre der Messwert ${feld('l14')} gewesen. Ein solches Gerät ${feld('l15')}.</p></div>`,
    () => `<div class="suche"><div class="plan"><img alt="Ablaufdiagramm DIN VDE 0701/0702" draggable="false" src="${window.LF2.r2.diagramm.bilder().fluss.toDataURL()}">
        ${KAESTEN.map(([t, x, y, w, h], i) => `<button data-kasten="${i}" aria-label="${t}" style="left:${(x - w / 2) / BILD[0] * 100}%;top:${(y - h / 2) / BILD[1] * 100}%;width:${w / BILD[0] * 100}%;height:${h / BILD[1] * 100}%"></button>`).join('')}
        <div class="uhr" role="status"><span>Das war die falsche Messung.<b class="tu">Klappe die Messungen auf und lies noch einmal nach.</b></span><span data-uhr></span></div></div>
      <div><p style="margin:0 0 18px">Der Scheinwerfer hat Schutzklasse I.<b class="tu">Klicke die Messung im Ablaufdiagramm an.</b></p>
        <div class="mess">${MESSUNGEN.map(([t, wie, was]) => `<details><summary>${t}</summary><p>${wie}</p><p>Gemessen wird: ${was}</p></details>`).join('')}</div></div></div>`,
    () => { const g = stand().gespielt, zu = (x) => x ? '' : ' disabled'; return `<div class="paar">
        <div data-bild="0"><h3>Schutzleiter in Ordnung</h3>${schaubild(false)}<div class="tun"><button data-schalter></button></div><p class="sagt" role="status"></p>
          <fieldset data-aufg="0"${zu(g[0])}>${zeile(1, 's1')}${zeile(2, 's2')}${zeile(3, 's3')}${zeile(4, 's4')}${zeile(5, 's5')}
          <div class="zeile"><span></span><label>Was macht Bauteil 4 nach dem Einschalten? ${feld('s6')}</label></div></fieldset></div>
        <div data-bild="1"><h3>Schutzleiter defekt</h3>${schaubild(true)}<div class="tun"><button data-schalter></button><button data-fassen>Gehäuse anfassen</button></div><p class="sagt" role="status"></p>
          <fieldset data-aufg="1"${zu(g[1])}>${zeile(6, 's7')}${zeile(7, 's8', 'Spannung zwischen Gehäuse und Erde, wenn der Strom eingeschaltet ist')}${zeile(8, 's9', 'Bei Berührung fließt der Fehlerstrom über')}
          <div class="zeile"><span></span><label>Welche Messung hätte den Unfall verhindert? ${feld('s10')}</label></div></fieldset></div>
      </div>
      <fieldset data-aufg="2"${zu(g[0] && g[1])}><label class="frei"><span>Beschreibe in eigenen Worten <b>(ohne KI!)</b>, was bei einem defekten Schutzleiter passiert.</span><textarea data-frei>${esc(stand().werte.frei)}</textarea></label></fieldset>`; },
    () => `<div class="rechnung">
      <div><div><h3>Ablesen</h3><p>Wie groß der Schutzleiterwiderstand höchstens sein darf, ist in DIN EN 50678 (VDE 0701) und DIN EN 50699 (VDE 0702) festgelegt. Im Ablaufdiagramm steht der Wert auch. Dein Scheinwerfer hat eine Anschlussleitung von 5 m Länge.<b class="tu">Lies den Grenzwert im Ablaufdiagramm ab.</b></p><button data-diagramm>Ablaufdiagramm öffnen</button></div>
        <div class="erg"><span>R<sub>PE</sub> =</span> ${feld('g1')}</div></div>
      <div><div><h3>Die Leitung selbst</h3><p>Der Schutzleiter ist aus Kupfer (ρ = 0,0178 Ω · mm²/m) und hat einen Querschnitt von 1,5 mm².<b class="tu">Berechne seinen Widerstand auf 5 m Länge.</b></p><details><summary>Formel</summary>R = ρ · l / A</details></div>
        <div class="erg"><span>R<sub>Leitung</sub> =</span> ${feld('g2')}</div></div>
      <div><div><h3>Strom durch deinen Körper</h3><p>Im Scheinwerfer gibt es einen Körperschluss und du fasst das Gehäuse an. Dein Körper hat in diesem Beispiel einen Widerstand von 1 kΩ.</p>
          <table class="faelle"><tr><td>Schutzleiter gerade noch am Grenzwert</td><td>43 V am Gehäuse, bis abgeschaltet wird</td></tr><tr><td>Schutzleiter korrodiert</td><td>230 V am Gehäuse</td></tr></table>
          <p><b class="tu">Berechne für beide Fälle den Strom durch deinen Körper.</b></p><details><summary>Formel</summary>I = U / R, 1 kΩ = 1000 Ω, 1 A = 1000 mA</details></div>
        <div class="erg"><small>Schutzleiter am Grenzwert</small> I = ${feld('g3')}<small>Schutzleiter korrodiert</small> I = ${feld('g4')}</div></div>
      </div><div data-fazit></div>`,
  ];

  // Seite 2: Messung anklicken, nach einem Fehler gesperrt (auch nach dem Schließen)
  function messung() {
    const plan = el.querySelector('.plan'), knoepfe = [...plan.querySelectorAll('[data-kasten]')];
    const geloest = stand().geloest > 1;
    const tick = () => {
      const rest = Math.ceil((stand().sperreBis - Date.now()) / 1000);
      plan.classList.toggle('zu', rest > 0 && !geloest);
      knoepfe.forEach((b, i) => { b.disabled = geloest || rest > 0; b.classList.toggle('treffer', geloest && !!KAESTEN[i][5]); });
      plan.querySelector('[data-uhr]').textContent = Math.max(0, rest);
      if (rest > 0 && !geloest) uhren.push(setTimeout(tick, 250));
    };
    knoepfe.forEach((b, i) => { b.onclick = () => {
      if (b.disabled) return;
      zaehle('messung');
      if (KAESTEN[i][5]) { loeseSeite(1); binde(); return; }
      const z = stand(); z.sperreBis = Date.now() + SPERRE * 1000; speichere(z); tick();
    }; });
    tick();
  }
  function binde() {
    const b = document.createElement('div'); b.className = 'binde'; b.setAttribute('role', 'status');
    b.innerHTML = '<strong>Richtig</strong><p>Bei der Messung des Schutzleiterwiderstands prüfst du die Verbindung vom Schutzkontakt des Steckers bis zum Gehäuse. Ist sie korrodiert oder unterbrochen, ist der Messwert zu hoch. Der Scheinwerfer wäre durchgefallen und niemand hätte ihn mehr eingeschaltet.</p><button>Weiter</button>';
    b.querySelector('button').onclick = () => geheZu(2);
    el.appendChild(b);
  }
  // Seite 3: Strom einschalten, der RCD löst verlangsamt aus. Die Aufgaben darunter werden erst nach dem Durchspielen frei.
  function schaubilder() {
    const werte = stand().geloest > 2;
    const geklickt = new Set();
    el.querySelectorAll('[data-bild]').forEach((b, k) => {
      const kaputt = k === 1, z = { an: false, raus: false, greift: false, fasst: false, weg: false };
      const svg = b.querySelector('svg'), schalter = b.querySelector('[data-schalter]'), fassen = b.querySelector('[data-fassen]'), sagt = b.querySelector('.sagt'), rcd = svg.querySelector('[data-t="rcd"]');
      let uhr = null;
      const spaeter = (ms, f) => { uhr = setTimeout(f, ms); uhren.push(uhr); };
      const male = (text, tu = '') => {
        maleSchaubild(svg, kaputt, z, werte); sagt.innerHTML = text + (tu && `<b class="tu">${tu}</b>`);
        schalter.textContent = z.an ? 'Strom ausschalten' : kaputt && z.raus ? 'Wieder einschalten' : 'Strom einschalten';
        schalter.disabled = !kaputt && z.raus;
        const durch = stand().gespielt[k];
        schalter.classList.toggle('blinkt', !durch && !z.an && !z.raus && !geklickt.has('an' + k));
        if (fassen) { fassen.disabled = !z.an || z.greift; fassen.classList.toggle('blinkt', !durch && z.an && !z.greift); }
        rcd.classList.toggle('drueck', z.raus);
        if (z.raus) { rcd.setAttribute('tabindex', '0'); rcd.setAttribute('role', 'button'); rcd.setAttribute('aria-label', 'Bauteil 4 wieder reindrücken'); }
        else for (const a of ['tabindex', 'role', 'aria-label']) rcd.removeAttribute(a);
      };
      const ausloesen = (ms, text, tu) => spaeter(ms, () => {
        Object.assign(z, { an: false, raus: true, weg: z.fasst, greift: false, fasst: false });
        const s = stand(); s.gespielt[k] = true; speichere(s); freigeben();
        male(text, tu);
      });
      const einschalten = () => {
        clearTimeout(uhr); geklickt.add('an' + k);
        Object.assign(z, { an: true, raus: false, greift: false, fasst: false, weg: false });
        if (kaputt) { male('Der Scheinwerfer leuchtet ganz normal. Von außen ist nichts zu erkennen.', 'Fasse das Gehäuse an.'); return; }
        male('Der Strom ist an.', 'Achte auf den Weg des Stroms.');
        ausloesen(2200, 'Bauteil 4 hat ausgelöst und den Strom abgeschaltet. Solange der Fehler im Scheinwerfer steckt, löst es jedes Mal wieder aus.', 'Drücke zum Wiedereinschalten den Hebel von Bauteil 4 im Bild wieder rein.');
      };
      schalter.onclick = () => {
        if (!z.an) { einschalten(); return; }
        clearTimeout(uhr); Object.assign(z, { an: false, greift: false, fasst: false });
        male('Der Strom ist ausgeschaltet.');
      };
      rcd.onclick = () => { if (z.raus) einschalten(); };
      rcd.onkeydown = (e) => { if (z.raus && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); einschalten(); } };
      if (fassen) fassen.onclick = () => {
        z.greift = true; male('Die Hand nähert sich dem Gehäuse.');
        spaeter(600, () => {
          z.fasst = true; male('Jetzt fließt Strom durch den Menschen.');
          ausloesen(1900, 'Erst durch die Berührung hat Bauteil 4 ausgelöst. Den Stromschlag gab es trotzdem.');
        });
      };
      male('Der Strom ist aus.', 'Schalte ihn ein und beobachte, was passiert.');
    });
    const frei = el.querySelector('[data-frei]');
    frei.oninput = () => { const s = stand(); s.werte.frei = frei.value; speichere(s); merke(frei.value); };
    freigeben();
  }
  function freigeben() {
    const s = stand(), g = s.gespielt, alle = g[0] && g[1];
    [g[0], g[1], alle].forEach((x, i) => { el.querySelector(`[data-aufg="${i}"]`).disabled = !x; });
    el.querySelector('[data-pruefen]').disabled = !alle;
  }
  // Seite 4: Diagramm erst nach der Lösung, es würde den Grenzwert verraten.
  // Fehlerstrom = 230 V / (1,3 Ω übrige Fehlerschleife + Schutzleiter). B16 löst ab 80 A sicher sofort aus, ab 23,2 A verspätet, der RCD sicher ab 30 mA.
  function fazit() {
    const LI = 190, RE = 1070, MAX = 5, REST = 1.3;
    const X = (r) => LI + (Math.log10(r) + 1) / (MAX + 1) * (RE - LI), Y = (u) => 200 - u / 230 * 150, U = (r) => 230 * r / (REST + r);
    const bis = (i) => 230 / i - REST;     // Schutzleiterwiderstand, bei dem der Fehlerstrom i fließt
    const de = (v, n) => v.toLocaleString('de-DE', { minimumFractionDigits: n, maximumFractionDigits: n });
    const ohm = (r) => r < 10 ? de(r, 2) + ' Ω' : r < 1000 ? de(r, 0) + ' Ω' : de(r / 1000, r < 10000 ? 1 : 0) + ' kΩ';
    const ampere = (i) => i >= 10 ? de(i, 0) + ' A' : i >= 1 ? de(i, 1) + ' A' : de(i * 1000, 0) + ' mA';
    const kurve = Array.from({ length: 121 }, (_, i) => { const r = 10 ** (i / 20 - 1); return `${X(r).toFixed(1)},${Y(U(r)).toFixed(1)}`; }).join(' ');
    const stueck = (y, a, b, farbe, text) => `<rect x="${X(a) + 1}" y="${y}" width="${X(b) - X(a) - 2}" height="40" fill="${farbe}"/><text x="${(X(a) + X(b)) / 2}" y="${y + 26}" text-anchor="middle">${text}</text>`;
    const G = '#bfe5c5', O = '#ffd591', R = '#ffb3ae', A = 0.1, E = 1e5;
    const ziel = el.querySelector('[data-fazit]');
    ziel.innerHTML = `<h3>Was der Grenzwert bewirkt</h3><p style="margin:0;max-width:52em">Der Grenzwert ist in der Norm festgelegt: in DIN EN 50678 (VDE 0701):2021-02 für die Prüfung nach einer Reparatur und in DIN EN 50699 (VDE 0702):2021-06 für die Wiederholungsprüfung. Bis 5 m Leitungslänge gelten 0,3 Ω. Deine Leitung hat nur etwa 0,06 Ω. Liegt der Messwert über dem Grenzwert, stimmt etwas mit dem Schutzleiter nicht, zum Beispiel ist er korrodiert. Das Diagramm zeigt, was dann bei einem Körperschluss passiert.<b class="tu">Verschiebe den Regler und beobachte, welches Schutzorgan noch abschaltet.</b></p>
      <div class="werte"><div><span>Schutzleiter</span><strong data-r></strong></div><div><span>Fehlerstrom</span><strong data-i></strong></div><div><span>Spannung am Gehäuse</span><strong data-u></strong></div><div><span>Strom durch den Körper bei Berührung</span><strong data-k></strong></div></div>
      <p data-w role="status" style="font-size:19px;font-weight:600;margin:0 0 10px;min-height:1.6em"></p>
      <div class="kurve"><div><input type="range" min="-1" max="${MAX}" step="any" value="${Math.log10(0.3)}" aria-label="Schutzleiterwiderstand" style="width:calc(${(RE - LI) / 11}% + 16px);margin-left:calc(${LI / 11}% - 8px)"><svg viewBox="0 0 1100 366" font-size="16" fill="${T}" role="img" aria-label="Spannung am Gehäuse und Auslösen der Schutzorgane in Abhängigkeit vom Schutzleiterwiderstand">
        ${[0, 50, 100, 150, 230].map(u => `<path d="M${LI} ${Y(u)}H${RE}" stroke="${u === 50 ? ROT : '#dde2e7'}" stroke-width="${u === 50 ? 2 : 1}"${u === 50 ? ' stroke-dasharray="8 6"' : ''}/><text x="${LI - 12}" y="${Y(u) + 5}" text-anchor="end">${u} V</text>`).join('')}
        <text x="${RE}" y="${Y(50) + 21}" text-anchor="end" fill="${ROT}">über 50 V gefährlich</text>
        <text x="0" y="22">Spannung am Gehäuse</text>
        <path d="M${X(0.3)} 32V304" stroke="#004993" stroke-width="2" stroke-dasharray="3 5"/><text x="${X(0.3)}" y="22" text-anchor="middle" fill="#004993" font-weight="600">Grenzwert</text>
        <polyline points="${kurve}" fill="none" stroke="#004993" stroke-width="5"/>
        <text x="0" y="233">Leitungsschutz-</text><text x="0" y="251">schalter B16</text>${stueck(220, A, bis(80), G, 'löst sofort aus')}${stueck(220, bis(80), bis(23.2), O, 'verspätet')}${stueck(220, bis(23.2), E, R, 'löst nicht aus')}
        <text x="0" y="289">RCD 30 mA</text>${stueck(264, A, bis(0.03), G, 'löst sofort aus')}${stueck(264, bis(0.03), E, R, 'erst bei Berührung')}
        ${[0.1, 1, 10, 100, 1000, 1e4, 1e5].map(r => `<text x="${X(r)}" y="328" text-anchor="middle">${r < 1000 ? String(r).replace('.', ',') + ' Ω' : r / 1000 + ' kΩ'}</text>`).join('')}
        <text x="${(LI + RE) / 2}" y="358" text-anchor="middle">Widerstand des Schutzleiters</text>
        <path data-l d="M0 32V308" stroke="${T}" stroke-width="3"/><circle data-p r="10" fill="#fff" stroke="${T}" stroke-width="5"/></svg></div></div>`;
    const regler = ziel.querySelector('input'), setze = (q, t) => { ziel.querySelector(q).textContent = t; };
    const male = () => {
      const r = 10 ** Number(regler.value), i = 230 / (REST + r), rk = r * 1000 / (r + 1000);
      ziel.querySelector('[data-l]').setAttribute('transform', `translate(${X(r)})`);
      const p = ziel.querySelector('[data-p]'); p.setAttribute('cx', X(r)); p.setAttribute('cy', Y(U(r)));
      setze('[data-r]', ohm(r)); setze('[data-i]', ampere(i)); setze('[data-u]', de(U(r), 0) + ' V'); setze('[data-k]', de(U(rk), 0) + ' mA');
      setze('[data-w]', i >= 80 ? 'Beide Schutzorgane schalten sofort ab.' : i >= 23.2 ? 'Der RCD schaltet sofort ab. Der Leitungsschutzschalter braucht zu lange.'
        : i >= 0.03 ? 'Nur der RCD schaltet noch ab. Ohne RCD bliebe das Gehäuse unter Spannung.' : i >= 0.015 ? 'Der RCD kann auslösen, sicher ist das nicht mehr.'
        : 'Nichts schaltet ab. Das Gehäuse bleibt unter Spannung, bis es jemand anfasst.');
    };
    regler.oninput = male; male();
  }

  function markiere(n) { for (const id of SEITEN[n].felder) { const e = el.querySelector(`[data-f="${id}"]`); e.classList.remove('ok', 'falsch', 'leer'); e.classList.add(bewerte(id, e.value)); } }
  function loeseSeite(n) { const z = stand(); z.geloest = Math.max(z.geloest, n + 1); speichere(z); zeichne(); }

  function geheZu(i) { const z = stand(); z.seite = i; speichere(z); delete el.dataset.seite; zeichne(); }
  function zeichne() {
    stoppe();
    const s = stand(), n = s.seite, fertig = s.geloest > n, S = SEITEN[n];
    const oben = el.dataset.seite === String(n) ? el.querySelector('main')?.scrollTop || 0 : 0; el.dataset.seite = n;
    el.innerHTML = `<header><p>Schutzleiterwiderstand</p><nav aria-label="Seiten">${SEITEN.map((x, i) => `<button data-seite="${i}" class="${i === n ? 'da' : ''}"${i > s.geloest ? ' disabled' : ''}${i === n ? ' aria-current="page"' : ''}>${x.kurz}${s.geloest > i ? ' ✓' : ''}</button>`).join('')}</nav></header>
      <main><h2>${S.titel}</h2>${SEITE[n]()}</main>
      <footer>${S.felder.length ? '<button data-pruefen>Prüfen</button>' : ''}${fertig && n < SEITEN.length - 1 ? '<button data-weiter>Weiter</button>' : ''}<span data-status role="status">${fertig ? 'Alles richtig.' : ''}</span><button class="neu" data-neu>Versuch neu starten</button></footer>`;
    el.querySelectorAll('[data-f]').forEach(e => {
      const f = () => { const z = stand(); z.werte[e.dataset.f] = e.value; speichere(z); e.classList.remove('ok', 'falsch', 'leer'); };
      e.addEventListener('input', f); e.addEventListener('change', f);
    });
    el.querySelectorAll('[data-seite]').forEach(b => { b.onclick = () => geheZu(Number(b.dataset.seite)); });
    const klick = (q, f) => { const b = el.querySelector(q); if (b) b.onclick = f; };
    klick('[data-weiter]', () => geheZu(n + 1));
    klick('[data-diagramm]', () => dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyQ', key: 'q' })));
    klick('[data-neu]', () => {
      // Szene zurücksetzen, gelöste Seiten bleiben gelöst
      const z = stand(); z.unfall = false; speichere(z);
      ctx.schliessePanel(); neustart();
    });
    klick('[data-pruefen]', () => {
      const z = stand();
      const erg = S.felder.map(id => bewerte(id, z.werte[id]));
      const alle = erg.every(r => r === 'ok');
      if (z.geloest <= n) { zaehle(S.zaehler); if (alle) { loeseSeite(n); if (n === 3) el.querySelector('[data-fazit]').scrollIntoView({ behavior: 'smooth' }); } }
      markiere(n);
      el.querySelector('[data-status]').textContent = alle ? 'Alles richtig.' : 'Noch nicht alles richtig.' + (erg.includes('leer') ? ' Gelbe Felder fehlen noch.' : '');
    });
    if (n === 1) messung();
    if (n === 2) schaubilder();
    if (n === 3 && fertig) fazit();
    if (fertig) markiere(n);
    el.querySelector('main').scrollTop = oben;
  }

  // Kopieren sperren, solange das Fenster offen ist (auch nach Strg+A), eigene Eingaben ausgenommen
  const sperre = (e) => { if (el.isConnected && !e.target.matches?.('input, textarea')) e.preventDefault(); };
  const ARTEN = ['copy', 'cut', 'contextmenu', 'selectstart', 'dragstart'];
  ARTEN.forEach(a => document.addEventListener(a, sperre, true));
  // Versteckter Debug: drei schnelle Klicks in die obere linke Ecke
  let klicks = [];
  const debug = (e) => {
    const k = panel.querySelector('.karte'), r = k.getBoundingClientRect();
    if (!k.contains(e.target) || e.clientX - r.left > 50 || e.clientY - r.top > 50) { klicks = []; return; }
    klicks = klicks.filter(t => performance.now() - t < 1500); klicks.push(performance.now());
    if (klicks.length < 3) return;
    klicks = []; zaehle('debug'); loesen(stand().seite); loeseSeite(stand().seite); if (stand().seite === 1) binde();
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

// Trägt die Musterwerte einer Seite ein (Debug und Tests in der Browserkonsole)
function loesen(n) {
  const s = stand();
  for (const id of SEITEN[n].felder) { const f = FELDER[id]; s.werte[id] = f.o ? String(f.r) : String(f.wert).replace('.', ','); }
  if (n === 2) s.gespielt = [true, true];
  speichere(s);
}

window.LF2.r3 = window.LF2.r3 || {};
window.LF2.r3.schutzleiter = { stand, unfall, oeffne, loesen };
})();
