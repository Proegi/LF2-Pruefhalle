(() => {
// Raum 3, Station Schutzleiterwiderstand: Fenster nach dem Stromschlag mit den Seiten
// 1 Lückentext, 2 Messung im Ablaufdiagramm anklicken, 3 Schaubild (Schutzleiter in Ordnung / defekt), 4 Grenzwert berechnen.
// Gestaltung: Farbfilterfächer. Jede Seite ist eine Folie, der genietete Fächer oben links ist die Navigation.
// Spielstand: lf2spiel_r3_schutzleiter. Zähler fürs spätere Zertifikat: lf2spiel_r3_statistik
// = { schutzleiter: { stromschlaege, lueckentext, messung, schema, grenzwert, debug } } (Versuche, bis die Seite gelöst ist).
// Debug: dreimal kurz in die obere linke Ecke des Fensters klicken löst die aktuelle Seite.

const VERSION = 2, SPERRE = 15;           // SPERRE: Sekunden nach einer falschen Messung
const lesen = (k, std) => { try { return JSON.parse(localStorage.getItem('lf2spiel_' + k)) ?? std; } catch { return std; } };
const schreiben = (k, v) => { try { localStorage.setItem('lf2spiel_' + k, JSON.stringify(v)); } catch {} };
function stand() {
  const alt = lesen('r3_schutzleiter', {}), neu = { v: VERSION, unfall: false, seite: 0, geloest: 0, werte: {}, sperreBis: 0 };
  return alt.v === VERSION ? { ...neu, ...alt } : { ...neu, unfall: !!alt.unfall };
}
const speichere = (s) => schreiben('r3_schutzleiter', s);
function zaehle(was) {
  const st = lesen('r3_statistik', {});
  const e = st.schutzleiter = { stromschlaege: 0, lueckentext: 0, messung: 0, schema: 0, grenzwert: 0, debug: 0, ...st.schutzleiter };
  e[was]++; schreiben('r3_statistik', st);
}
function unfall() { const s = stand(); s.unfall = true; speichere(s); zaehle('stromschlaege'); }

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
  s7: { o: ['Körperschluss', 'Unterbrechung im Schutzleiter', 'Unterbrechung im Neutralleiter'], r: 1 },
  s8: { o: ['0 V', '115 V', '230 V'], r: 2 },
  s9: { o: ['0 mA', '30 mA', '230 mA'], r: 0 },
  s10: { o: ['Schutzleiter und Neutralleiter', 'Körper und Boden', 'Case und Gummifüße'], r: 1 },
  s11: { o: ['Isolationswiderstand', 'Berührungsstrom', 'Schutzleiterwiderstand', 'Ersatzableitstrom'], r: 2 },
  g1: { wert: 0.3, tol: 0.0001, e: 'Ω' },
  g2: { wert: 0.0593, tol: 0.0015, e: 'Ω' },
  g3: { wert: 0.2407, tol: 0.002, e: 'Ω' },
  g4: { wert: 143.75, tol: 1.5, e: 'A' },
  g5: { wert: 43.125, tol: 0.7, e: 'V' },
  g6: { o: ['Sie liegt darüber.', 'Sie liegt knapp darunter.', 'Sie liegt weit darunter, bei fast 0 V.'], r: 1 },
  g7: { wert: 43.125, tol: 0.7, e: 'mA' },
  g8: { wert: 230, tol: 1, e: 'mA' },
};
const mit = (b) => Object.keys(FELDER).filter(k => k[0] === b);
const SEITEN = [
  { titel: 'Was ist passiert?', kurz: 'Unfall', zaehler: 'lueckentext', felder: mit('l'), folie: '#ffb21a' },
  { titel: 'Welche Messung hätte den defekten Schutzleiter entdeckt?', kurz: 'Messung', zaehler: 'messung', felder: [], folie: '#a5d85a' },
  { titel: 'Der Weg des Stroms', kurz: 'Stromweg', zaehler: 'schema', felder: mit('s'), folie: '#9fdcec' },
  { titel: 'Der Grenzwert', kurz: 'Grenzwert', zaehler: 'grenzwert', felder: mit('g'), folie: '#ff9dba' },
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

const T = '#141414', ROT = '#c4001a';
const CSS = `
#panel.folie .karte{box-sizing:border-box;max-width:1480px;width:calc(100% - 28px);max-height:95vh;padding:0;border:12px solid color-mix(in srgb,var(--f) 60%,transparent);background:var(--f);background-clip:padding-box;border-radius:0;box-shadow:none;font-family:Bahnschrift,"DIN Alternate","Roboto Condensed","Arial Narrow",Arial,sans-serif;color:${T}}
#panel.folie button{font-family:inherit;border-radius:0;background:${T};color:#fff}
#panel.folie button.zu{position:sticky;top:0;z-index:5;float:right;padding:12px 18px}
#panel.folie button:focus-visible,.sl select:focus-visible,.sl input:focus-visible,.sl textarea:focus-visible{outline:4px solid #fff;outline-offset:2px}
.sl{-webkit-user-select:none;user-select:none;font-size:18px;line-height:1.45}
.sl header{display:grid;grid-template-columns:310px 1fr;align-items:end;min-height:206px;padding:0 40px 0 0}
#panel .sl h2{color:${T};font-size:clamp(34px,4.6vw,68px);line-height:.98;font-weight:700;margin:52px 0 12px;max-width:17em;text-wrap:balance}
.sl .faecher{position:relative;height:206px}
#panel .sl .faecher button{position:absolute;left:22px;bottom:14px;width:226px;height:44px;padding:0 12px 0 58px;text-align:right;font-size:19px;font-weight:600;color:${T};mix-blend-mode:multiply;transform-origin:22px 22px;transition:transform .25s,width .25s}
#panel .sl .faecher button.da{width:276px;mix-blend-mode:normal;background:${T}!important;color:#fff}
#panel .sl .faecher button:disabled{color:#0008;cursor:default}
.sl .niete{position:absolute;left:34px;bottom:26px;width:20px;height:20px;border-radius:50%;background:#d9dde0;border:4px solid ${T};box-sizing:border-box;z-index:3;pointer-events:none}
.sl main{padding:20px 40px 0}
.sl select,.sl input[type=text],.sl textarea{font:inherit;font-weight:600;color:${T};background:#fff;border:0;border-bottom:4px solid ${T};border-radius:0;padding:3px 8px;max-width:100%}
.sl input[type=text]{width:5.2em;text-align:right}
.sl select.ok,.sl input.ok{background:${T};color:#fff}
.sl select option{background:#fff;color:${T}}
.sl select.falsch,.sl input.falsch{background:${ROT};color:#fff;border-bottom-color:#fff}
.sl select.leer,.sl input.leer{background:#ffff4d}
.sl .text{font-size:clamp(19px,1.75vw,25px);line-height:1.95;max-width:46em}
.sl .text p{margin:0 0 .75em}
.sl footer{display:flex;gap:16px;align-items:center;flex-wrap:wrap;padding:26px 40px 34px;font-size:19px;font-weight:600}
#panel .sl footer button{font-size:21px;padding:12px 26px}
#panel .sl footer .neu{background:transparent;color:${T};text-decoration:underline;text-underline-offset:5px;margin-left:auto;padding:12px 0}
.sl .suche{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:34px;align-items:start}
.sl .plan{position:relative;background:#fff}
.sl .plan img{display:block;width:100%}
#panel .sl .plan button{position:absolute;padding:0;background:transparent;border:0}
#panel .sl .plan button:not(:disabled):hover{background:#a5d85a66;outline:5px solid ${T}}
#panel .sl .plan button.treffer{outline:7px solid ${T};background:#a5d85a55}
.sl .plan.zu button{cursor:wait}
.sl .plan.zu img{opacity:.35}
.sl .plan .uhr{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-size:26px;font-weight:600;padding:20px}
.sl .plan.zu .uhr{display:flex}
.sl .plan .uhr b{font-size:min(22vw,230px);line-height:1}
.sl .mess h3{font-size:25px;margin:0 0 2px;line-height:1.1}
.sl .mess p{margin:0 0 3px}
.sl .mess section{margin-bottom:20px}
.sl .paar{display:grid;grid-template-columns:1fr 1fr;gap:44px}
.sl .paar h3{font-size:30px;margin:0 0 4px}
.sl svg{display:block;width:100%;height:auto}
.sl .tun{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0}
#panel .sl .tun button{font-size:18px;padding:10px 18px}
#panel .sl button:disabled{opacity:.45;cursor:default}
.sl .sagt{min-height:4.4em;margin:0 0 10px}
.sl .zeile{display:grid;grid-template-columns:34px 1fr;gap:12px;align-items:center;margin:9px 0}
.sl .nr{width:32px;height:32px;border-radius:50%;background:${T};color:#fff;font-weight:700;text-align:center;line-height:33px}
.sl .zeile label{display:flex;gap:4px 10px;align-items:center;flex-wrap:wrap}
.sl .strom{fill:none;stroke:#fff;stroke-width:4;stroke-dasharray:7 13;animation:slfluss .5s linear infinite}
.sl .fehler{fill:none;stroke:${ROT};stroke-width:11;stroke-linejoin:round}
.sl .strom.schnell{stroke-width:5;animation-duration:.28s}
@keyframes slfluss{to{stroke-dashoffset:-20}}
.sl .frei{margin-top:26px;display:grid;gap:10px;font-size:22px}
.sl .frei textarea{width:100%;box-sizing:border-box;min-height:130px;font-weight:400;font-size:19px;resize:vertical}
.sl .rechnung>div{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:14px 50px;align-items:end;padding:20px 0;border-top:3px solid ${T}}
.sl .rechnung h3{font-size:30px;line-height:1.05;margin:0 0 6px}
.sl .rechnung p{margin:0 0 6px;max-width:38em}
.sl .erg{font-size:28px;font-weight:600;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}
.sl .erg select{font-size:20px}
.sl .erg small{width:100%;font-size:18px;font-weight:400}
.sl summary{cursor:pointer;text-decoration:underline;text-underline-offset:4px}
#panel .sl .plain{font-size:18px;padding:10px 18px;margin-top:6px}
.sl input[type=range]{width:100%;accent-color:${T}}
@media(max-width:860px){.sl header{grid-template-columns:1fr}.sl .suche,.sl .paar,.sl .rechnung>div{grid-template-columns:1fr}.sl main,.sl footer{padding-left:16px;padding-right:16px}#panel .sl h2{margin:10px 16px;max-width:none}.sl .sagt{min-height:0}}
@media(prefers-reduced-motion:reduce){.sl .strom{animation:none}#panel .sl .faecher button{transition:none}}
`;

// ---------- Schaubild ----------
// Aufgeschnittener Scheinwerfer auf dem Case. Links RCD und Schutzleiterklemme, unten der Hallenboden (Erde).
const WEG = {
  hin: 'M130 120H345C368 120 362 90 386 90S404 116 412 132V216H436', rueck: 'M436 238H352V160H130',
  pe: 'M130 120H345C368 120 362 90 380 82H331V271H362V312H130',
  mensch: 'M130 120H345C368 120 362 90 386 82H560V236H646L700 262V452H66V326',
};
const nr = (n, x, y) => `<circle cx="${x}" cy="${y}" r="16" fill="${T}"/><text x="${x}" y="${y + 6.5}" text-anchor="middle" fill="#fff" font-weight="700" font-size="18">${n}</text>`;
function schaubild(kaputt) {
  const pe = (d) => `<path d="${d}" fill="none" stroke="#1f8a35" stroke-width="10"/><path d="${d}" fill="none" stroke="#ffe600" stroke-width="10" stroke-dasharray="11 11"/>`;
  return `<svg viewBox="0 0 800 490" role="img" aria-label="Aufgeschnittener Scheinwerfer mit Körperschluss, Schutzleiter ${kaputt ? 'unterbrochen' : 'in Ordnung'}">
    <rect x="0" y="440" width="800" height="50" fill="#74797c"/><path d="M0 440H800" stroke="${T}" stroke-width="4"/><text x="784" y="482" text-anchor="end" font-size="19" fill="#fff">Hallenboden, mit der Erde verbunden</text>
    <path data-t="licht" d="M604 82L800 18V372L604 266Z" fill="#fff6a8"/>
    <rect x="352" y="334" width="196" height="92" fill="#2b2d31"/><path d="M352 340H548M352 378H548M352 420H548" stroke="#c3c8cc" stroke-width="7"/><path d="M356 334V426M544 334V426" stroke="#c3c8cc" stroke-width="8"/><rect x="435" y="386" width="30" height="24" fill="#c3c8cc"/>
    <rect x="364" y="426" width="30" height="14" fill="${T}"/><rect x="506" y="426" width="30" height="14" fill="${T}"/>
    <path d="M450 274V330M396 330H504" stroke="${T}" stroke-width="13"/>
    <path d="M318 96V256M306 104V248M294 112V240" stroke="${T}" stroke-width="6"/>
    <path data-t="huelle" d="M331 82H560L574 74V280L560 271H331Z" fill="#fff" stroke="#4b5157" stroke-width="13" stroke-linejoin="round"/>
    <path d="M578 78Q614 177 578 276Z" fill="#d6f0f7" stroke="${T}" stroke-width="4"/>
    <path d="M582 74L640 40M582 280L640 314" stroke="${T}" stroke-width="9" stroke-linecap="round"/>
    <path d="M438 126Q398 172 438 210" fill="none" stroke="#9aa1a6" stroke-width="7"/>
    <path d="M130 160H352V238H436" fill="none" stroke="#1456b8" stroke-width="10"/>
    <path d="${WEG.hin}" fill="none" stroke="#7b431b" stroke-width="10"/>
    <path d="M371 98Q378 89 386 89T399 101" fill="none" stroke="#ff9a4a" stroke-width="7"/><path d="M371 98l-8 -6M399 101l9 -5" stroke="#7b431b" stroke-width="4"/>
    <path data-t="blitz" d="M386 54l7 15 17-5-8 15 15 9-18 3 2 17-14-10-13 12-1-18-18-2 14-11-9-15 17 5z" fill="#ffe600" stroke="${ROT}" stroke-width="4"/>
    <rect x="432" y="206" width="42" height="42" fill="#b9bec2" stroke="${T}" stroke-width="4"/>
    <path data-t="lampe" d="M438 206V152Q438 130 453 130T468 152V206Z" stroke="${T}" stroke-width="4"/><path d="M446 206V168L453 156L460 168V206" fill="none" stroke="${T}" stroke-width="3"/>
    <path d="M66 326V466M40 466H92" stroke="${T}" stroke-width="6"/>
    ${kaputt ? pe('M130 312H196') + pe('M250 312H362V280') + `<path d="M196 312l12 -8M196 312l15 1M196 313l10 9M250 312l-12 -9M250 312l-15 2M250 313l-9 9" stroke="#a4511d" stroke-width="4"/>` : pe('M130 312H362V280')}
    <circle cx="362" cy="276" r="9" fill="#d9dde0" stroke="${T}" stroke-width="4"/>
    <rect x="16" y="296" width="116" height="32" fill="#2a9a42" stroke="${T}" stroke-width="4"/><path d="M38 312H110" stroke="#ffe600" stroke-width="8"/>
    <g data-t="rcd" style="cursor:pointer"><rect x="16" y="72" width="116" height="132" fill="#fff" stroke="${T}" stroke-width="4"/><path d="M16 104H132M16 176H132" stroke="${T}" stroke-width="2"/>
      <rect x="40" y="112" width="34" height="56" fill="#d9dde0" stroke="${T}" stroke-width="3"/><rect data-t="hebel" x="36" width="42" height="24" fill="#1456b8" stroke="${T}" stroke-width="3"/>
      <rect x="94" y="128" width="24" height="24" fill="#ffb21a" stroke="${T}" stroke-width="3"/></g>
    <g data-t="mensch" stroke="${T}" stroke-width="4"><rect x="676" y="336" width="50" height="100" fill="#3a7d44"/><rect x="668" y="222" width="66" height="116" fill="#1d4e9e"/><rect x="676" y="162" width="52" height="54" fill="#f5c542"/><path d="M684 194H700" stroke-width="6"/><rect data-t="arm" x="582" y="226" width="110" height="26" fill="#f5c542"/></g>
    <g data-t="fluss"></g>
    ${kaputt ? nr(7, 223, 280) + nr(8, 520, 176) + nr(9, 74, 48) + nr(10, 752, 300) : nr(1, 230, 120) + nr(2, 230, 160) + nr(3, 230, 312) + nr(4, 74, 48) + nr(5, 440, 50)}
    <g font-size="19" font-weight="600"><text data-t="i" x="16" y="230"></text><text data-t="d" x="16" y="254" fill="${ROT}"></text></g>
    <text data-t="u" x="520" y="226" text-anchor="middle" font-size="27" font-weight="700" fill="${ROT}"></text>
  </svg>`;
}
// z = { an, fasst }: Strom eingeschaltet, Mensch fasst das Gehäuse an
function maleSchaubild(svg, kaputt, z, werte) {
  const t = (n) => svg.querySelector(`[data-t="${n}"]`);
  const fehler = z.an && (!kaputt || z.fasst), heiss = z.an && kaputt;
  t('licht').style.display = z.an ? '' : 'none';
  t('blitz').setAttribute('fill', z.an ? '#ffe600' : '#fff');
  t('lampe').setAttribute('fill', z.an ? '#ffe600' : '#fff');
  t('hebel').setAttribute('y', z.an ? 106 : 150);
  t('huelle').setAttribute('stroke', heiss ? ROT : '#4b5157');
  t('mensch').style.display = kaputt ? '' : 'none';
  t('arm').setAttribute('transform', z.fasst ? '' : 'rotate(-90 680 239)');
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
        <div class="uhr" role="status"><span>Das war die falsche Messung. Lies noch einmal nach, was die Messungen prüfen.</span><b data-uhr></b></div></div>
      <div class="mess"><p style="margin-bottom:18px;font-size:21px;font-weight:600">Der Scheinwerfer hat Schutzklasse I. Klicke die Messung im Ablaufdiagramm an.</p>
        ${MESSUNGEN.map(([t, wie, was]) => `<section><h3>${t}</h3><p>${wie}</p><p>Gemessen wird: ${was}</p></section>`).join('')}</div></div>`,
    () => `<div class="paar">
        <div data-bild="0"><h3>Schutzleiter in Ordnung</h3>${schaubild(false)}<div class="tun"><button data-schalter></button></div><p class="sagt" role="status"></p>
          ${zeile(1, 's1')}${zeile(2, 's2')}${zeile(3, 's3')}${zeile(4, 's4')}${zeile(5, 's5')}${zeile(6, 's6', 'Was macht Bauteil 4 nach dem Einschalten?')}</div>
        <div data-bild="1"><h3>Schutzleiter defekt</h3>${schaubild(true)}<div class="tun"><button data-schalter></button><button data-fassen>Gehäuse anfassen</button></div><p class="sagt" role="status"></p>
          ${zeile(7, 's7')}${zeile(8, 's8', 'Spannung zwischen Gehäuse und Erde, wenn der Strom eingeschaltet ist')}${zeile(9, 's9', 'Unterschied zwischen Hinstrom und Rückstrom vor der Berührung')}${zeile(10, 's10', 'Bei Berührung fließt der Fehlerstrom über')}${zeile(11, 's11', 'Welche Messung hätte den Unfall verhindert?')}</div>
      </div>
      <label class="frei">Beschreibe in eigenen Worten und ohne KI, was bei einem defekten Schutzleiter passiert.<textarea data-frei>${esc(stand().werte.frei)}</textarea></label>`,
    () => `<div class="rechnung">
      <div><div><h3>Ablesen</h3><p>Dein Scheinwerfer hat eine Anschlussleitung von 5 m Länge. Wie groß darf sein Schutzleiterwiderstand höchstens sein?</p><button class="plain" data-diagramm>Ablaufdiagramm öffnen</button></div>
        <div class="erg"><span>R<sub>PE</sub> =</span> ${feld('g1')}</div></div>
      <div><div><h3>Die Leitung selbst</h3><p>Der Schutzleiter ist aus Kupfer (ρ = 0,0178 Ω · mm²/m) und hat einen Querschnitt von 1,5 mm². Welchen Widerstand hat er auf 5 m?</p><details><summary>Formel</summary>R = ρ · l / A</details></div>
        <div class="erg"><span>R<sub>Leitung</sub> =</span> ${feld('g2')}</div></div>
      <div><div><h3>Stecker, Klemmen, Schrauben</h3><p>Auch jeder Kontakt hat einen Widerstand. Wie viel bleibt für alle Kontakte zusammen bis zum Grenzwert übrig?</p></div>
        <div class="erg"><span>R<sub>Kontakte</sub> =</span> ${feld('g3')}</div></div>
      <div><div><h3>Körperschluss am Grenzwert</h3><p>Der Schutzleiter liegt genau am Grenzwert, da berührt der Außenleiter das Gehäuse. Die übrige Fehlerschleife (Netz und Außenleiter) hat in diesem Beispiel 1,3 Ω, die Netzspannung beträgt 230 V. Wie groß ist der Fehlerstrom über den Schutzleiter?</p><details><summary>Formel</summary>I = U / (R<sub>Schleife</sub> + R<sub>PE</sub>)</details></div>
        <div class="erg"><span>I =</span> ${feld('g4')}</div></div>
      <div><div><h3>Spannung am Gehäuse</h3><p>Dieser Strom erzeugt am Schutzleiter eine Spannung. Sie liegt am Gehäuse an, bis abgeschaltet wird. Vergleiche sie mit der höchstzulässigen Berührungsspannung von 50 V Wechselspannung.</p><details><summary>Formel</summary>U = R<sub>PE</sub> · I</details></div>
        <div class="erg"><span>U =</span> ${feld('g5')} ${feld('g6')}</div></div>
      <div><div><h3>Strom durch deinen Körper</h3><p>Rechne mit einem Körperwiderstand von 1 kΩ. Wie viel Strom fließt durch dich, wenn du das Gehäuse während des Fehlers anfasst?</p><details><summary>Formel</summary>I = U / R, 1 kΩ = 1000 Ω, 1 A = 1000 mA</details></div>
        <div class="erg"><small>Schutzleiter am Grenzwert</small> ${feld('g7')}<small>Schutzleiter unterbrochen, 230 V am Gehäuse</small> ${feld('g8')}</div></div>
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
      if (KAESTEN[i][5]) { loeseSeite(1); return; }
      const z = stand(); z.sperreBis = Date.now() + SPERRE * 1000; speichere(z); tick();
    }; });
    tick();
  }
  // Seite 3: Strom einschalten, der RCD löst verlangsamt aus
  function schaubilder() {
    const werte = stand().geloest > 2;
    el.querySelectorAll('[data-bild]').forEach((b, k) => {
      const kaputt = k === 1, z = { an: false, fasst: false, war: false };
      const svg = b.querySelector('svg'), schalter = b.querySelector('[data-schalter]'), fassen = b.querySelector('[data-fassen]'), sagt = b.querySelector('.sagt');
      let uhr = null;
      const male = (text) => {
        maleSchaubild(svg, kaputt, z, werte); sagt.textContent = text;
        schalter.textContent = z.an ? 'Strom ausschalten' : z.war ? 'Wieder einschalten' : 'Strom einschalten';
        if (fassen) fassen.disabled = !z.an || z.fasst;
      };
      const ausloesen = (text) => { uhr = setTimeout(() => { z.an = false; z.war = true; male(text); }, 2200); uhren.push(uhr); };
      schalter.onclick = svg.querySelector('[data-t="rcd"]').onclick = () => {
        clearTimeout(uhr); z.an = !z.an; z.fasst = false;
        if (!z.an) { male('Der Strom ist ausgeschaltet.'); return; }
        if (kaputt) { male('Der Scheinwerfer leuchtet ganz normal. Von außen ist nichts zu erkennen.'); return; }
        male('Der Strom ist an. Achte auf den Weg des Stroms.');
        ausloesen('Bauteil 4 hat ausgelöst und den Strom abgeschaltet. Du kannst es wieder einschalten. Solange der Fehler im Scheinwerfer steckt, löst es aber jedes Mal wieder aus.');
      };
      if (fassen) fassen.onclick = () => { z.fasst = true; male('Jetzt fließt Strom durch den Menschen.'); ausloesen('Erst durch die Berührung hat Bauteil 4 ausgelöst. Den Stromschlag gab es trotzdem.'); };
      male('Der Strom ist aus. Schalte ihn ein und beobachte, was passiert.');
    });
    const frei = el.querySelector('[data-frei]');
    frei.oninput = () => { const s = stand(); s.werte.frei = frei.value; speichere(s); };
  }
  // Seite 4: Kurve erst nach der Lösung, sie würde den Grenzwert verraten
  function fazit() {
    const X = (r) => 60 + r / 2 * 1000, Y = (u) => 280 - u / 150 * 250, U = (r) => 230 * r / (1.3 + r);
    const kurve = Array.from({ length: 41 }, (_, i) => `${X(i / 20)},${Y(U(i / 20))}`).join(' ');
    const de = (v, n) => v.toLocaleString('de-DE', { minimumFractionDigits: n, maximumFractionDigits: n });
    const ziel = el.querySelector('[data-fazit]');
    ziel.innerHTML = `<p style="font-size:22px;max-width:44em;border-top:3px solid ${T};padding-top:20px">Der Grenzwert ist in der Norm festgelegt. Deine Rechnung zeigt, warum er sinnvoll ist: Eine intakte Leitung mit guten Kontakten hält ihn leicht ein. Das Gehäuse bleibt in diesem Beispiel knapp unter 50 V und der Fehlerstrom ist groß genug, dass sofort abgeschaltet wird. Verschiebe den Schutzleiterwiderstand und beobachte die Spannung am Gehäuse.</p>
      <p data-w style="font-size:30px;font-weight:700;margin:0;line-height:1.15"></p>
      <svg viewBox="0 0 1100 320" font-size="18"><rect x="60" y="${Y(50)}" width="1000" height="${280 - Y(50)}" fill="#fff"/>
        <text x="1052" y="${Y(50) + 24}" text-anchor="end">bis 50 V</text><path d="M60 30V280H1060" fill="none" stroke="${T}" stroke-width="4"/>
        ${[0, 0.5, 1, 1.5, 2].map(r => `<text x="${X(r)}" y="306" text-anchor="middle">${de(r, 1)} Ω</text>`).join('')}${[0, 50, 100, 150].map(u => `<text x="50" y="${Y(u) + 6}" text-anchor="end">${u} V</text>`).join('')}
        <polyline points="${kurve}" fill="none" stroke="${T}" stroke-width="7"/><circle data-p r="14" fill="#fff" stroke="${ROT}" stroke-width="8"/></svg>
      <input type="range" min="0" max="2" step="0.05" value="0.3" aria-label="Schutzleiterwiderstand">`;
    const regler = ziel.querySelector('input'), p = ziel.querySelector('[data-p]');
    const male = () => {
      const r = Number(regler.value), u = U(r);
      p.setAttribute('cx', X(r)); p.setAttribute('cy', Y(u));
      ziel.querySelector('[data-w]').textContent = `Schutzleiter ${de(r, 2)} Ω: Fehlerstrom ${de(230 / (1.3 + r), 0)} A, Gehäuse ${de(u, 0)} V, durch den Körper ${de(u, 0)} mA`;
    };
    regler.oninput = male; male();
  }

  function markiere(n) { for (const id of SEITEN[n].felder) { const e = el.querySelector(`[data-f="${id}"]`); e.classList.remove('ok', 'falsch', 'leer'); e.classList.add(bewerte(id, e.value)); } }
  function loeseSeite(n) { const z = stand(); z.geloest = Math.max(z.geloest, n + 1); speichere(z); zeichne(); }

  function zeichne() {
    stoppe();
    const s = stand(), n = s.seite, fertig = s.geloest > n, S = SEITEN[n];
    panel.style.setProperty('--f', S.folie);
    // Die aktive Folie liegt unten waagerecht, die anderen fächern darüber auf
    const rest = SEITEN.map((_, i) => i).filter(i => i !== n);
    el.innerHTML = `<header><nav class="faecher" aria-label="Seiten">${SEITEN.map((x, i) => `<button data-seite="${i}" class="${i === n ? 'da' : ''}" style="background:${x.folie};transform:rotate(${i === n ? 0 : -(rest.indexOf(i) + 1) * 15 - 1}deg)"${i > s.geloest ? ' disabled' : ''}${i === n ? ' aria-current="page"' : ''}>${x.kurz}${s.geloest > i ? ' ✓' : ''}</button>`).join('')}<i class="niete"></i></nav><h2>${S.titel}</h2></header>
      <main>${SEITE[n]()}</main>
      <footer>${S.felder.length ? '<button data-pruefen>Prüfen</button>' : ''}${fertig && n < SEITEN.length - 1 ? '<button data-weiter>Weiter</button>' : ''}<span data-status role="status">${fertig ? 'Alles richtig.' : ''}</span><button class="neu" data-neu>Versuch neu starten</button></footer>`;
    el.querySelectorAll('[data-f]').forEach(e => {
      const f = () => { const z = stand(); z.werte[e.dataset.f] = e.value; speichere(z); e.classList.remove('ok', 'falsch', 'leer'); };
      e.addEventListener('input', f); e.addEventListener('change', f);
    });
    const geheZu = (i) => { const z = stand(); z.seite = i; speichere(z); zeichne(); el.closest('.karte')?.scrollTo(0, 0); };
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
      if (z.geloest <= n) { zaehle(S.zaehler); if (alle) loeseSeite(n); }
      markiere(n);
      el.querySelector('[data-status]').textContent = alle ? 'Alles richtig.' : 'Noch nicht alles richtig.' + (erg.includes('leer') ? ' Gelbe Felder fehlen noch.' : '');
    });
    if (n === 1) messung();
    if (n === 2) schaubilder();
    if (n === 3 && fertig) fazit();
    if (fertig) markiere(n);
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
    klicks = []; zaehle('debug'); loesen(stand().seite); loeseSeite(stand().seite);
  };
  document.addEventListener('pointerdown', debug, true);
  zeichne();
  ctx.zeigePanel(el, () => {
    stoppe();
    panel.classList.remove('folie');
    document.removeEventListener('pointerdown', debug, true);
    ARTEN.forEach(a => document.removeEventListener(a, sperre, true));
    beimSchliessen?.();
  });
  panel.classList.add('folie');
}

// Trägt die Musterwerte einer Seite ein (Debug und Tests in der Browserkonsole)
function loesen(n) {
  const s = stand();
  for (const id of SEITEN[n].felder) { const f = FELDER[id]; s.werte[id] = f.o ? String(f.r) : String(f.wert).replace('.', ','); }
  speichere(s);
}

window.LF2.r3 = window.LF2.r3 || {};
window.LF2.r3.schutzleiter = { stand, unfall, oeffne, loesen };
})();
