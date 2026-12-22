(() => {
// Raum 3, Station Schutzleiterwiderstand: Fenster nach dem Stromschlag mit den Seiten
// 1 Lückentext, 2 Schema (Schutzleiter in Ordnung / unterbrochen), 3 Grenzwert berechnen.
// Spielstand: lf2spiel_r3_schutzleiter. Zähler fürs spätere Zertifikat: lf2spiel_r3_statistik
// = { schutzleiter: { stromschlaege, lueckentext, schema, grenzwert } } (Anzahl der Klicks auf Prüfen, bis die Seite gelöst ist).

const lesen = (k, std) => { try { return JSON.parse(localStorage.getItem('lf2spiel_' + k)) ?? std; } catch { return std; } };
const schreiben = (k, v) => { try { localStorage.setItem('lf2spiel_' + k, JSON.stringify(v)); } catch {} };
const stand = () => ({ unfall: false, seite: 0, geloest: 0, werte: {}, ...lesen('r3_schutzleiter', {}) });
const speichere = (s) => schreiben('r3_schutzleiter', s);
function zaehle(was) {
  const st = lesen('r3_statistik', {});
  const e = st.schutzleiter = { stromschlaege: 0, lueckentext: 0, schema: 0, grenzwert: 0, ...st.schutzleiter };
  e[was]++; schreiben('r3_statistik', st);
}
function unfall() { const s = stand(); s.unfall = true; speichere(s); zaehle('stromschlaege'); }

// ---------- Felder ----------
// Auswahl: { o: Optionen, r: Index der richtigen }, Zahl: { wert, tol (absolut), e: Einheit }
const FELDER = {
  // Seite 1
  l1: { o: ['Hitzeschaden', 'Stromschlag', 'Kurzschluss'], r: 1 },
  l2: { o: ['Neutralleiter', 'Schutzleiter', 'Außenleiter'], r: 2 },
  l3: { o: ['Körperschluss', 'Kurzschluss', 'Leerlauf', 'Wackelkontakt'], r: 0 },
  l4: { o: ['0 V', '12 V', '50 V', '230 V'], r: 3 },
  l5: { o: ['Neutralleiter', 'Schutzleiter', 'Außenleiter'], r: 1 },
  l6: { o: ['unterbrochen', 'überlastet', 'zu kurz', 'zu niederohmig'], r: 0 },
  l7: { o: ['leiten den Strom zur Erde', 'isolieren', 'dämpfen den Stromschlag'], r: 1 },
  l8: { o: ['Schutzleiter', 'Gehäuse', 'Neutralleiter'], r: 2 },
  l9: { o: ['gleich groß', 'unterschiedlich groß', 'beide null'], r: 0 },
  l10: { o: ['die Sicherung schneller war', 'kein Fehlerstrom zur Erde fließen konnte', 'die Spannung am Gehäuse zu klein war'], r: 1 },
  l11: { o: ['über das Case', 'über den Neutralleiter', 'durch deinen Körper'], r: 2 },
  l12: { o: ['begrenzt aber seine Dauer', 'macht ihn aber völlig ungefährlich', 'senkt aber die Netzspannung'], r: 0 },
  // Seite 2
  s1: { o: ['Neutralleiter', 'Schutzleiter', 'Außenleiter'], r: 2 },
  s2: { o: ['Außenleiter', 'Neutralleiter', 'Schutzleiter'], r: 1 },
  s3: { o: ['Schutzleiter', 'Außenleiter', 'Neutralleiter'], r: 0 },
  s4: { o: ['Leitungsschutzschalter', 'RCD', 'Netzschalter'], r: 1 },
  s5: { o: ['Lampe defekt', 'Unterbrechung', 'Körperschluss'], r: 2 },
  s6: { o: ['Er löst sofort aus.', 'Er löst erst bei Berührung aus.', 'Er löst gar nicht aus.'], r: 0 },
  s7: { o: ['Körperschluss', 'Unterbrechung im Schutzleiter', 'Unterbrechung im Neutralleiter'], r: 1 },
  s8: { o: ['0 V', '115 V', '230 V'], r: 2 },
  s9: { o: ['0 mA', '30 mA', '230 mA'], r: 0 },
  s10: { o: ['Schutzleiter und Neutralleiter', 'Körper und geerdete Traverse', 'Case und Gummifüße'], r: 1 },
  // Seite 3
  g1: { wert: 0.3, tol: 0.0001, e: 'Ω' },
  g2: { wert: 0.0593, tol: 0.0015, e: 'Ω' },
  g3: { wert: 0.2407, tol: 0.002, e: 'Ω' },
  g4: { wert: 143.75, tol: 1.5, e: 'A' },
  g5: { wert: 43.125, tol: 0.7, e: 'V' },
  g6: { o: ['Sie liegt darüber.', 'Sie liegt knapp darunter.', 'Sie liegt weit darunter, bei fast 0 V.'], r: 1 },
  g7: { wert: 43.125, tol: 0.7, e: 'mA' },
  g8: { wert: 230, tol: 1, e: 'mA' },
};
const SEITEN = [
  { titel: 'Was ist passiert?', zaehler: 'lueckentext', felder: Object.keys(FELDER).filter(k => k[0] === 'l') },
  { titel: 'Der Weg des Stroms', zaehler: 'schema', felder: Object.keys(FELDER).filter(k => k[0] === 's') },
  { titel: 'Der Grenzwert', zaehler: 'grenzwert', felder: Object.keys(FELDER).filter(k => k[0] === 'g') },
];
const zahl = (s) => { const t = String(s).replace(/\s/g, '').replace(',', '.'); return /^\d*\.?\d+$/.test(t) ? parseFloat(t) : NaN; };
function bewerte(id, v) {
  if (v === undefined || String(v).trim() === '') return 'leer';
  const f = FELDER[id];
  return (f.o ? Number(v) === f.r : Math.abs(zahl(v) - f.wert) <= f.tol + 1e-9) ? 'ok' : 'falsch';
}
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const CSS = `
.sl{-webkit-user-select:none;user-select:none;font-size:16px;line-height:1.5}
.sl h2{margin-bottom:14px!important}
.sl .weg{display:flex;gap:8px;margin:0 0 20px;flex-wrap:wrap}
#panel .sl .weg button{flex:1;min-width:170px;text-align:left;background:#eef3f9;color:#004993;border-radius:10px;padding:10px 14px;font-weight:600;border:2px solid transparent}
#panel .sl .weg button.da{background:#004993;color:#fff}
#panel .sl .weg button.fertig:not(.da){border-color:#2e8b3d}
#panel .sl .weg button:disabled{background:#f1f1f1;color:#767676;cursor:default}
.sl select,.sl input{font:inherit;font-weight:600;color:#004993;border:2px solid #9db9d6;border-radius:8px;background:#fff;padding:4px 8px;max-width:100%}
.sl input[type=text]{width:88px;text-align:right}
.sl .ok{border-color:#2e8b3d;background:#e9f6eb}
.sl .falsch{border-color:#c0392b;background:#fdecea}
.sl .leer{border-color:#e0b000;background:#fff8d6}
.sl .luecken{max-width:920px;margin:0 auto}
.sl .luecken p{background:#f6f9fc;border-left:5px solid #F39100;border-radius:0 10px 10px 0;padding:14px 20px;margin:0 0 14px;line-height:2.35;font-size:17px}
.sl .fuss{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:20px;border-top:1px solid #dadada;padding-top:16px}
#panel .sl .fuss .weiter{background:#c56f00}
#panel .sl .neu{background:#fff;color:#004993;border:2px solid #004993;margin-left:auto}
.sl .zwei{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.sl .karte2{border:1px solid #cfdbe8;border-radius:14px;padding:14px 16px;background:#fff}
.sl .karte2 h3{margin:0 0 8px;color:#004993;font-size:18px}
.sl svg{width:100%;height:auto;display:block}
.sl .phasen{display:flex;gap:8px;justify-content:center;margin:0 0 14px;flex-wrap:wrap}
#panel .sl .phasen button{background:#eef3f9;color:#004993;border-radius:20px;padding:8px 18px}
#panel .sl .phasen button.da{background:#c56f00;color:#fff}
.sl .zeile{display:grid;grid-template-columns:30px 1fr;gap:10px;align-items:center;margin:8px 0}
.sl .zeile .nr{width:28px;height:28px;border-radius:50%;background:#004993;color:#fff;font-weight:700;text-align:center;line-height:28px;font-size:15px}
.sl .zeile label{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.sl .strom{fill:none;stroke:#F39100;stroke-width:7;stroke-linecap:round;stroke-dasharray:1 16;animation:slfluss .7s linear infinite}
.sl .strom.fehler{stroke:#d42020;stroke-width:9}
@keyframes slfluss{to{stroke-dashoffset:-17}}
.sl .schritte{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.sl .schritt{border-radius:14px;background:#f6f9fc;padding:16px 18px}
.sl .schritt.voll{grid-column:1/-1}
.sl .schritt h3{margin:0 0 6px;color:#004993;font-size:18px}
.sl .schritt p{margin:6px 0}
.sl .rechne{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px}
.sl summary{cursor:pointer;color:#004993;font-weight:600}
.sl .fazit{margin-top:16px;border-radius:14px;background:#D4EAFA;padding:16px 20px}
.sl .fazit input[type=range]{width:100%;accent-color:#004993;padding:0}
@media(max-width:800px){.sl .zwei,.sl .schritte{grid-template-columns:1fr}}
`;

// ---------- Schema ----------
// Bahnen: L oben, N darunter, PE unten, Erde ganz unten. Rechts Person und geerdete Traverse.
const BAHN = {
  betrieb: 'M40 90H425V104M425 136V150H40',
  pe: 'M40 90H370V60H500V240H400V300H40',
  mensch: 'M40 90H370V60H500V165L548 150L596 165H606V370H40V300',
};
function schema(kaputt) {
  const nr = (n, x, y) => `<circle cx="${x}" cy="${y}" r="14" fill="#004993"/><text x="${x}" y="${y + 5.5}" text-anchor="middle" fill="#fff" font-weight="700" font-size="16">${n}</text>`;
  const pe = (d) => `<path d="${d}" fill="none" stroke="#2e9b3f" stroke-width="6"/><path d="${d}" fill="none" stroke="#ffe21a" stroke-width="6" stroke-dasharray="9 9"/>`;
  return `<svg viewBox="0 0 640 410" font-family="Segoe UI,Arial" role="img" aria-label="Schaltbild eines Scheinwerfers mit ${kaputt ? 'unterbrochenem' : 'intaktem'} Schutzleiter">
    <rect x="14" y="62" width="36" height="322" rx="6" fill="#dfe5ec"/><text x="32" y="52" text-anchor="middle" font-size="15" fill="#444">Netz</text>
    <path d="M40 370H606" stroke="#8a6a45" stroke-width="5" stroke-dasharray="14 7"/><text x="330" y="395" text-anchor="middle" font-size="15" fill="#6b4f2e">Erde</text>
    <path d="M40 300V370" stroke="#8a6a45" stroke-width="5"/>
    <rect x="596" y="70" width="20" height="300" fill="#c9ccd0" stroke="#8a8f96" stroke-width="2"/><path d="M596 100L616 130L596 160L616 190L596 220L616 250L596 280L616 310L596 340" fill="none" stroke="#8a8f96" stroke-width="2"/>
    <text x="634" y="60" text-anchor="end" font-size="15" fill="#444">Traverse</text>
    <rect data-t="gehaeuse" x="340" y="60" width="160" height="180" rx="8" fill="#f3f4f6" stroke="#7b828b" stroke-width="7"/>
    <path d="M40 90H150M200 90H425V104" fill="none" stroke="#7a4a21" stroke-width="5"/><path d="M40 150H150M200 150H425V136" fill="none" stroke="#1f6fd6" stroke-width="5"/>
    ${kaputt ? pe('M40 300H255') + pe('M295 300H400V240') + '<path d="M255 300l9 -7l-3 9l8 5M295 300l-9 6l4 -9l-8 -4" fill="none" stroke="#8b4a1c" stroke-width="4"/>' : pe('M40 300H400V240')}
    <rect x="130" y="62" width="90" height="118" rx="8" fill="#fff" fill-opacity=".75" stroke="#004993" stroke-width="3"/>
    <g data-t="zu" stroke="#222" stroke-width="5"><path d="M150 90H200M150 150H200"/></g>
    <g data-t="auf" stroke="#222" stroke-width="5" style="display:none"><path d="M150 90L194 70M150 150L194 130"/></g>
    <circle data-t="lampe" cx="425" cy="120" r="17" stroke="#444" stroke-width="3"/><path d="M413 108L437 132M437 108L413 132" stroke="#444" stroke-width="3"/>
    <path data-t="schluss" d="M370 90L362 80L377 74L368 62" fill="none" stroke="#d42020" stroke-width="5"/>
    <g data-t="mensch" fill="none" stroke="#333" stroke-width="7" stroke-linecap="round"><circle cx="548" cy="118" r="15" fill="#f5c542" stroke-width="3"/><path d="M548 136V215M548 215L534 290M548 215L562 290M548 150L503 165M548 150L594 165"/></g>
    <rect x="522" y="294" width="54" height="12" rx="4" fill="#222"/><path d="M528 306V367M570 306V367" stroke="#999" stroke-width="4"/>
    <g data-t="fluss"></g>
    ${kaputt ? nr(7, 275, 272) + nr(8, 470, 215) + nr(9, 175, 200) + nr(10, 548, 255) : nr(1, 280, 90) + nr(2, 280, 150) + nr(3, 280, 300) + nr(4, 175, 200) + nr(5, 370, 36)}
    <text data-t="u" x="420" y="190" text-anchor="middle" font-size="20" font-weight="700" fill="#b01818"></text>
    <text data-t="i" x="130" y="238" text-anchor="start" font-size="15" fill="#222"></text><text data-t="d" x="130" y="260" text-anchor="start" font-size="15" font-weight="700" fill="#b01818"></text>
  </svg>`;
}
// Zustand: phase 0 Betrieb, 1 Körperschluss, 2 Berührung. ausgeloest = RCD offen
function zeigeSchema(svg, kaputt, phase, ausgeloest, werte) {
  const t = (n) => svg.querySelector(`[data-t="${n}"]`);
  const sicht = (n, an) => { t(n).style.display = an ? '' : 'none'; };
  sicht('zu', !ausgeloest); sicht('auf', ausgeloest); sicht('schluss', phase > 0); sicht('mensch', phase === 2);
  t('lampe').setAttribute('fill', ausgeloest ? '#c9ccd0' : '#ffe45c');
  const fehler = !ausgeloest && phase > 0 && (!kaputt || phase === 2);
  const heiss = !ausgeloest && phase > 0;
  t('gehaeuse').setAttribute('stroke', heiss && kaputt ? '#d42020' : '#7b828b');
  t('gehaeuse').setAttribute('fill', heiss && kaputt ? '#fde3e0' : '#f3f4f6');
  t('fluss').innerHTML = ausgeloest ? '' : `<path class="strom" d="${BAHN.betrieb}"/>${fehler ? `<path class="strom fehler" d="${kaputt ? BAHN.mensch : BAHN.pe}"/>` : ''}`;
  t('u').textContent = werte ? (heiss ? (kaputt ? '230 V' : '') : '0 V') : '';
  t('i').textContent = !werte ? '' : ausgeloest ? 'L 0 A, N 0 A' : !fehler ? 'L 4,35 A, N 4,35 A' : kaputt ? 'L 4,58 A, N 4,35 A' : 'L über 100 A, N 4,35 A';
  t('d').textContent = !werte ? '' : ausgeloest ? 'ausgelöst' : !fehler ? 'Differenz 0 mA' : kaputt ? 'Differenz 230 mA' : 'Differenz über 100 A';
}

// ---------- Fenster ----------
function oeffne(ctx, { beimSchliessen, neustart }) {
  if (!document.getElementById('sl-css')) { const st = document.createElement('style'); st.id = 'sl-css'; st.textContent = CSS; document.head.appendChild(st); }
  const el = document.createElement('div'); el.className = 'sl';
  let timer = null;

  const feld = (id) => {
    const f = FELDER[id], w = stand().werte[id];
    if (!f.o) return `<input type="text" inputmode="decimal" autocomplete="off" data-f="${id}" value="${esc(w)}"> ${f.e}`;
    return `<select data-f="${id}"><option value="">bitte wählen</option>${f.o.map((o, i) => `<option value="${i}"${String(w) === String(i) ? ' selected' : ''}>${o}</option>`).join('')}</select>`;
  };
  const zeile = (n, id, text = '') => `<div class="zeile"><span class="nr">${n}</span><label>${text} ${feld(id)}</label></div>`;

  const SEITE = [
    () => `<div class="luecken">
      <p>Du hast beim Einleuchten das Gehäuse des Scheinwerfers berührt und einen ${feld('l1')} bekommen. Im Scheinwerfer hatte sich vorher ein Fehler eingeschlichen: Der ${feld('l2')} berührte das Metallgehäuse. Das nennt man einen ${feld('l3')}. Zwischen Gehäuse und Erde lagen deshalb ${feld('l4')} an.</p>
      <p>Eigentlich soll der Fehlerstrom in so einem Fall sofort über den ${feld('l5')} abfließen. Der war aber ${feld('l6')}. Über das Case konnte auch nichts abfließen, denn seine Gummifüße ${feld('l7')}.</p>
      <p>Der RCD vergleicht den Strom im Außenleiter mit dem Strom im ${feld('l8')}. Bis zu deiner Berührung waren beide ${feld('l9')}, weil ${feld('l10')}. Der RCD hat den Fehler also nicht bemerkt.</p>
      <p>Dann hast du gleichzeitig das Gehäuse und die geerdete Traverse angefasst. Der Strom floss ${feld('l11')} zur Erde und erst jetzt hat der RCD abgeschaltet. Er verhindert den Stromschlag in diesem Fall nicht, ${feld('l12')}.</p></div>`,
    () => `<div class="phasen"><button data-phase="0">Betrieb</button><button data-phase="1">Fehler tritt auf</button><button data-phase="2">Gehäuse berühren</button></div>
      <div class="zwei">
        <div class="karte2"><h3>Schutzleiter in Ordnung</h3>${schema(false)}
          ${zeile(1, 's1')}${zeile(2, 's2')}${zeile(3, 's3')}${zeile(4, 's4')}${zeile(5, 's5')}
          ${zeile(6, 's6', 'Was macht Bauteil 4, wenn der Fehler auftritt?')}</div>
        <div class="karte2"><h3>Schutzleiter defekt</h3>${schema(true)}
          ${zeile(7, 's7')}${zeile(8, 's8', 'Spannung zwischen Gehäuse und Erde nach dem Fehler')}${zeile(9, 's9', 'Differenz der Ströme vor der Berührung')}${zeile(10, 's10', 'Bei Berührung fließt der Fehlerstrom über')}</div>
      </div>`,
    () => `<div class="schritte">
      <div class="schritt voll"><h3>Grenzwert ablesen</h3>
        <p>Dein Scheinwerfer hat eine Anschlussleitung von 5 m Länge. Wie groß darf sein Schutzleiterwiderstand höchstens sein?</p>
        <div class="rechne"><button data-diagramm>Ablaufdiagramm öffnen</button> <span>R<sub>PE</sub> =</span> ${feld('g1')}</div></div>
      <div class="schritt"><h3>Die Leitung</h3>
        <svg viewBox="0 0 420 96" aria-hidden="true"><rect x="8" y="28" width="46" height="40" rx="8" fill="#23262b"/><rect x="0" y="36" width="10" height="6" fill="#b9bdc2"/><rect x="0" y="54" width="10" height="6" fill="#b9bdc2"/><path d="M54 48H300" stroke="#23262b" stroke-width="12"/><path d="M60 78H296M60 72V84M296 72V84" stroke="#004993" stroke-width="2"/><text x="178" y="94" text-anchor="middle" font-size="14" fill="#004993" font-family="Segoe UI,Arial">5 m</text><circle cx="360" cy="46" r="38" fill="#23262b"/><circle cx="360" cy="28" r="12" fill="#7a4a21"/><circle cx="343" cy="57" r="12" fill="#1f6fd6"/><circle cx="377" cy="57" r="12" fill="#2e9b3f"/><g fill="#e39a5b"><circle cx="360" cy="28" r="6"/><circle cx="343" cy="57" r="6"/><circle cx="377" cy="57" r="6"/></g></svg>
        <p>Der Schutzleiter ist aus Kupfer (ρ = 0,0178 Ω · mm²/m) und hat einen Querschnitt von 1,5 mm². Welchen Widerstand hat er auf 5 m?</p>
        <details><summary>Formel</summary>R = ρ · l / A</details>
        <div class="rechne"><span>R<sub>Leitung</sub> =</span> ${feld('g2')}</div></div>
      <div class="schritt"><h3>Die Reserve</h3>
        <p>Auch Steckkontakte, Klemmen und Schraubverbindungen haben einen Widerstand. Wie viel bleibt für sie bis zum Grenzwert übrig?</p>
        <div class="rechne"><span>R<sub>Kontakte</sub> =</span> ${feld('g3')}</div></div>
      <div class="schritt"><h3>Der Körperschluss</h3>
        <p>Der Schutzleiter liegt genau am Grenzwert, da berührt der Außenleiter das Gehäuse. Die übrige Fehlerschleife (Netz und Außenleiter) hat in diesem Beispiel 1,3 Ω, die Netzspannung beträgt 230 V. Wie groß ist der Fehlerstrom über den Schutzleiter?</p>
        <details><summary>Formel</summary>I = U / (R<sub>Schleife</sub> + R<sub>PE</sub>)</details>
        <div class="rechne">I = ${feld('g4')}</div></div>
      <div class="schritt"><h3>Das Gehäuse</h3>
        <p>Dieser Strom erzeugt am Schutzleiter eine Spannung. Sie liegt am Gehäuse an, bis abgeschaltet wird. Vergleiche sie mit der höchstzulässigen Berührungsspannung von 50 V Wechselspannung.</p>
        <details><summary>Formel</summary>U = R<sub>PE</sub> · I</details>
        <div class="rechne">U = ${feld('g5')} ${feld('g6')}</div></div>
      <div class="schritt voll"><h3>Dein Körper</h3>
        <p>Rechne mit einem Körperwiderstand von 1 kΩ. Wie viel Strom fließt durch dich, wenn du das Gehäuse während des Fehlers berührst?</p>
        <details><summary>Formel</summary>I = U / R, 1 kΩ = 1000 Ω, 1 A = 1000 mA</details>
        <div class="rechne">Schutzleiter am Grenzwert: ${feld('g7')}</div>
        <div class="rechne">Schutzleiter unterbrochen, 230 V am Gehäuse: ${feld('g8')}</div></div>
      </div><div data-fazit></div>`,
  ];

  // Seite 2: Phasen abspielen, der RCD löst verlangsamt aus
  function phase(p) {
    clearTimeout(timer);
    const svgs = el.querySelectorAll('.karte2 svg'), werte = stand().geloest >= 2;
    el.querySelectorAll('[data-phase]').forEach(b => b.classList.toggle('da', Number(b.dataset.phase) === p));
    zeigeSchema(svgs[0], false, p, p === 2, werte);
    zeigeSchema(svgs[1], true, p, false, werte);
    if (p > 0) timer = setTimeout(() => zeigeSchema(svgs[p - 1], p === 2, p, true, werte), 2200);
  }
  // Seite 3: Kurve erst nach der Lösung, sie würde den Grenzwert verraten
  function fazit() {
    const X = (r) => 60 + r / 2 * 700, Y = (u) => 230 - u / 150 * 200, U = (r) => 230 * r / (1.3 + r);
    const kurve = Array.from({ length: 41 }, (_, i) => `${X(i / 20)},${Y(U(i / 20))}`).join(' ');
    const de = (v, n) => v.toLocaleString('de-DE', { minimumFractionDigits: n, maximumFractionDigits: n });
    const ziel = el.querySelector('[data-fazit]');
    ziel.innerHTML = `<div class="fazit"><p style="margin-top:0">Der Grenzwert ist in der Norm festgelegt. Deine Rechnung zeigt, warum er sinnvoll ist: Eine intakte Leitung mit guten Kontakten hält ihn leicht ein. Das Gehäuse bleibt in diesem Beispiel knapp unter 50 V und der Fehlerstrom ist groß genug, dass sofort abgeschaltet wird. Verschiebe den Schutzleiterwiderstand und beobachte die Spannung am Gehäuse.</p>
      <svg viewBox="0 0 800 270" font-family="Segoe UI,Arial" font-size="15"><rect x="60" y="30" width="700" height="${Y(50) - 30}" fill="#fbdcd8"/><rect x="60" y="${Y(50)}" width="700" height="${230 - Y(50)}" fill="#dff2e2"/>
        <path d="M60 ${Y(50)}H760" stroke="#c0392b" stroke-width="2" stroke-dasharray="8 6"/><text x="752" y="${Y(50) - 7}" text-anchor="end" fill="#a02a1e">50 V</text>
        <path d="M60 30V230H760" fill="none" stroke="#444" stroke-width="2"/>${[0, 0.5, 1, 1.5, 2].map(r => `<text x="${X(r)}" y="250" text-anchor="middle">${de(r, 1)} Ω</text>`).join('')}${[0, 100, 150].map(u => `<text x="52" y="${Y(u) + 5}" text-anchor="end">${u} V</text>`).join('')}
        <polyline points="${kurve}" fill="none" stroke="#004993" stroke-width="4"/><circle data-p r="9" fill="#F39100" stroke="#fff" stroke-width="3"/></svg>
      <input type="range" min="0" max="2" step="0.05" value="0.3" aria-label="Schutzleiterwiderstand"><p data-w style="text-align:center;font-weight:600;margin-bottom:0"></p></div>`;
    const regler = ziel.querySelector('input'), p = ziel.querySelector('[data-p]');
    const male = () => {
      const r = Number(regler.value), u = U(r);
      p.setAttribute('cx', X(r)); p.setAttribute('cy', Y(u));
      ziel.querySelector('[data-w]').textContent = `Schutzleiter ${de(r, 2)} Ω, Fehlerstrom ${de(230 / (1.3 + r), 0)} A, Gehäuse ${de(u, 0)} V, durch den Körper ${de(u, 0)} mA`;
    };
    regler.oninput = male; male();
  }

  function markiere(n) { for (const id of SEITEN[n].felder) { const e = el.querySelector(`[data-f="${id}"]`); e.classList.remove('ok', 'falsch', 'leer'); e.classList.add(bewerte(id, e.value)); } }

  function zeichne() {
    clearTimeout(timer);
    const s = stand(), n = s.seite, fertig = s.geloest > n;
    el.innerHTML = `<h2>${SEITEN[n].titel}</h2>
      <div class="weg">${SEITEN.map((x, i) => `<button data-seite="${i}" class="${i === n ? 'da' : ''} ${s.geloest > i ? 'fertig' : ''}"${i > s.geloest ? ' disabled' : ''}>${i + 1}. ${x.titel}</button>`).join('')}</div>
      ${SEITE[n]()}
      <div class="fuss"><button data-pruefen>Prüfen</button>${fertig && n < 2 ? '<button class="weiter" data-weiter>Weiter</button>' : ''}<span data-status role="status">${fertig ? 'Alles richtig.' : ''}</span><button class="neu" data-neu>Versuch neu starten</button></div>`;
    el.querySelectorAll('[data-f]').forEach(e => {
      const f = () => { const z = stand(); z.werte[e.dataset.f] = e.value; speichere(z); e.classList.remove('ok', 'falsch', 'leer'); };
      e.addEventListener('input', f); e.addEventListener('change', f);
    });
    const geheZu = (i) => { const z = stand(); z.seite = i; speichere(z); zeichne(); el.closest('.karte')?.scrollTo(0, 0); };
    el.querySelectorAll('[data-seite]').forEach(b => { b.onclick = () => geheZu(Number(b.dataset.seite)); });
    el.querySelectorAll('[data-phase]').forEach(b => { b.onclick = () => phase(Number(b.dataset.phase)); });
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
      const erg = SEITEN[n].felder.map(id => bewerte(id, z.werte[id]));
      const alle = erg.every(r => r === 'ok');
      if (z.geloest <= n) {
        zaehle(SEITEN[n].zaehler);
        if (alle) { z.geloest = n + 1; speichere(z); zeichne(); }
      }
      markiere(n);
      el.querySelector('[data-status]').textContent = alle ? 'Alles richtig.' : 'Noch nicht alles richtig.' + (erg.includes('leer') ? ' Gelb markierte Felder fehlen noch.' : '');
    });
    if (n === 1) phase(0);
    if (n === 2 && fertig) fazit();
    if (fertig) markiere(n);
  }

  // Kopieren sperren, solange das Fenster offen ist (auch nach Strg+A)
  const sperre = (e) => { if (el.isConnected && !e.target.matches?.('input')) e.preventDefault(); };
  const ARTEN = ['copy', 'cut', 'contextmenu', 'selectstart', 'dragstart'];
  ARTEN.forEach(a => document.addEventListener(a, sperre, true));
  zeichne();
  ctx.zeigePanel(el, () => {
    clearTimeout(timer);
    ARTEN.forEach(a => document.removeEventListener(a, sperre, true));
    beimSchliessen?.();
  }, { breit: true });
}

// Musterwerte für Tests in der Browserkonsole
function loesen(n) {
  const s = stand();
  for (const id of SEITEN[n].felder) { const f = FELDER[id]; s.werte[id] = f.o ? String(f.r) : String(f.wert).replace('.', ','); }
  speichere(s);
}

window.LF2.r3 = window.LF2.r3 || {};
window.LF2.r3.schutzleiter = { stand, unfall, oeffne, loesen };
})();
