(() => {
// Raum 3, Station Isolationswiderstand, Seite "Abzweigung" (nach Vergleich): Warum gibt es im Ablaufdiagramm den Weg (1)?
// Schaubild eines Kaffeevollautomaten mit Startrelais: Die Isolationsmessung endet am offenen Relais, der Fehler dahinter
// fällt erst beim Schutzleiterstrom unter Netzspannung auf. Danach Merkmale und Geräte einordnen.
// Das Startrelais ist zweipolig gezeichnet. Bei einem einpoligen käme die Prüfspannung über den Neutralleiter hinter das Relais.

const { T, ROT } = window.LF2.r3.fenster;
const GRUEN = '#2e7d32', AB = 4;      // AB = Platz in stand().gespielt

// ---------- Geräte: [Name, Merkmal, 0 = Isolation messen | 1 = Abzweigung] ----------
const GERAETE = [
  ['PAR-Scheinwerfer', 'Halogenlampe, kein Schalter, leuchtet sofort beim Einstecken', 0],
  ['Waschmaschine', 'Ein-Taste springt nach dem Drücken zurück, Programm steht im Display', 1],
  ['Tischkreissäge', 'grüner und roter Taster, läuft nach einem Stromausfall nicht von selbst wieder an', 1],
  ['Kabeltrommel', 'Leitung mit Steckdosen, kein Schalter', 0],
  ['Hazer', 'Soft-Touch-Taster, Bereitschaftsanzeige leuchtet nach dem Einstecken', 1],
  ['Wasserkocher', 'Hebel bleibt unten, auch wenn der Stecker gezogen ist', 0],
  ['Laptop-Netzteil', 'kein Schalter, arbeitet sofort nach dem Einstecken', 0],
  ['Kettenzug', 'Handsteuerung mit Tastern, der Motor wird über ein Schütz geschaltet', 1],
  ['Aktivlautsprecher', 'Kippschalter an der Rückseite, rastet ein', 0],
  ['Mikrowelle', 'Folientasten, die Uhr im Display läuft nach dem Einstecken', 1],
];
const WAHL = ['Isolation messen', 'Abzweigung (1): Strom messen'];
const FELDER = {
  a1: { o: ['Der Fehler ist dafür zu klein.', 'Die Prüfspannung kommt nur bis zum offenen Startrelais.', 'Das Prüfgerät ist defekt.'], r: 1 },
  a2: { o: ['erst mit Netzspannung und eingeschaltetem Gerät', 'sobald das Prüfgerät 500 V anlegt', 'wenn der Schutzleiter angeschlossen ist'], r: 0 },
  a3: { o: ['den Schutzleiterwiderstand', 'den Ersatzableitstrom', 'den Schutzleiter- oder Differenzstrom'], r: 2 },
  a4: { o: ['Er gilt nur für Schutzklasse II.', 'Auch dabei liegt keine Netzspannung an.', 'Er hat keinen Grenzwert.'], r: 1 },
};
GERAETE.forEach(([, , r], i) => { FELDER['b' + i] = { o: WAHL, r }; });

// ---------- Schaubild ----------
const WEG = {
  last: 'M130 232H700M700 330H384V262H130', fehler: 'M130 232H645V126H880V420H470V384H356V292H130',
  bereit: 'M130 232H448V330H384V262H130', iso: 'M130 232H520M130 262H384V330H520',
};
function schaubild() {
  const pe = 'M130 292H356V384H470', L = '#6d3a17', N = '#1565c0';
  return `<svg data-relais viewBox="0 100 960 344" role="img" aria-label="Kaffeevollautomat mit Startrelais, hinter dem Relais ist die Isolierung beschädigt">
    <rect x="336" y="126" width="544" height="294" fill="#f7f9fa" stroke="#66717c" stroke-width="13"/>
    <rect x="380" y="426" width="40" height="16" fill="#111"/><rect x="796" y="426" width="40" height="16" fill="#111"/>
    <path d="M140 262H324" stroke="#23282e" stroke-width="112"/><path d="M150 262H316" stroke="#dfe4e8" stroke-width="92"/><rect x="316" y="200" width="32" height="124" fill="#3a424b"/>
    <path d="M130 262H384V330H524M584 330H700" fill="none" stroke="${N}" stroke-width="11"/><path d="M130 232H524M584 232H700" stroke="${L}" stroke-width="11"/>
    <path d="${pe}" fill="none" stroke="#2e8b3d" stroke-width="11"/><path d="${pe}" fill="none" stroke="#ffe03a" stroke-width="11" stroke-dasharray="12 12"/><path d="M470 384V420" stroke="#7d8893" stroke-width="12"/><circle cx="470" cy="384" r="14" fill="#d3dae0" stroke="#3a424b" stroke-width="3"/>
    <path d="M448 232V330" stroke="${T}" stroke-width="4"/><rect x="396" y="252" width="104" height="58" fill="#fff" stroke="${T}" stroke-width="3"/><text x="448" y="288" text-anchor="middle" font-size="19" fill="${T}">Steuerung</text>
    <rect x="510" y="186" width="90" height="168" fill="#fff" stroke="${T}" stroke-width="3" stroke-dasharray="7 5"/><text x="555" y="174" text-anchor="middle" font-size="21" font-weight="600" fill="${T}">Startrelais</text>
    <path d="M510 232H524M584 232H600" stroke="${L}" stroke-width="11"/><path d="M510 330H524M584 330H600" stroke="${N}" stroke-width="11"/>
    ${[[232, L], [330, N]].map(([y, f]) => `<g data-kontakt="${y}"><path d="M584 ${y}H524" stroke="${f}" stroke-width="9"/></g><circle cx="524" cy="${y}" r="8" fill="${T}"/><circle cx="584" cy="${y}" r="8" fill="${T}"/>`).join('')}
    <rect x="694" y="206" width="136" height="150" fill="#39424c"/><path data-t="glut" d="M714 250h96v20h-96v20h96v20h-96" fill="none" stroke-width="7"/><text x="762" y="342" text-anchor="middle" font-size="19" fill="#fff">Heizung</text>
    <path d="M645 232V130" stroke="#5d4037" stroke-width="16" stroke-dasharray="5 3"/><path d="M612 206l12 9 7-13 11 12 9-15 8 14 13-9-3 16 9 9-12 5 6 13-14-3-4 14-11-10-10 13-5-14-14 5 4-14-13-5 11-9z" fill="#2d2016"/><text x="674" y="172" font-size="21" font-weight="600" fill="${ROT}">Isolationsfehler</text>
    <rect x="6" y="150" width="134" height="168" fill="#fdd835" stroke="#3a424b" stroke-width="3"/><rect x="16" y="162" width="114" height="42" fill="#dcedc8" stroke="#3a424b" stroke-width="2"/><text data-t="wert" x="73" y="190" text-anchor="middle" font-size="21" font-weight="600" fill="${T}"></text>
    <g text-anchor="middle" fill="${T}"><text data-t="p1" x="64" y="240" font-size="17"></text><text data-t="p2" x="64" y="262" font-size="15"></text><text data-t="p3" x="64" y="280" font-size="15"></text></g><path data-t="bruecke" d="M124 232V262" stroke="${T}" stroke-width="9"/>
    <g data-t="fluss"></g></svg>`;
}
// Ausschnitt aus dem Ablaufdiagramm (Schutzklasse I), der gerade gemessene Weg ist markiert
const plan = () => `<svg data-plan viewBox="40 560 955 900" role="img" aria-label="Ausschnitt aus dem Ablaufdiagramm mit der Abzweigung 1 vor dem Isolationswiderstand">
    <image href="${window.LF2.r2.diagramm.bilder().fluss.toDataURL()}" width="2400" height="2050"/>
    <g fill="none" stroke-width="16" stroke-linejoin="round"><g data-w="iso" stroke="${ROT}"><path d="M520 715V868"/><rect x="230" y="875" width="580" height="150"/></g>
      <g data-w="strom" stroke="${GRUEN}"><path d="M520 715V800H437M363 800H150V1205"/><rect x="70" y="1220" width="440" height="220"/></g></g></svg>`;

// modus: aus | iso | bereit (Netzspannung da, Relais noch offen) | strom, wege = markierte Wege im Ablaufdiagramm
function male(el, modus, wege = [modus]) {
  const svg = el.querySelector('[data-relais]'), t = (n) => svg.querySelector(`[data-t="${n}"]`), zu = modus === 'strom', iso = modus === 'iso', netz = zu || modus === 'bereit';
  svg.querySelectorAll('[data-kontakt]').forEach(k => k.setAttribute('transform', `rotate(${zu ? 0 : 28} 584 ${k.dataset.kontakt})`));
  t('wert').textContent = iso ? '185 MΩ' : zu ? '9,2 mA' : '';
  [t('p1').textContent, t('p2').textContent, t('p3').textContent] = iso ? ['500 V', 'Gleich-', 'spannung'] : netz ? ['230 V', 'Netz-', 'spannung'] : ['', '', ''];
  t('bruecke').style.display = iso ? '' : 'none';
  t('glut').setAttribute('stroke', zu ? '#ff7043' : '#8b96a1');
  t('fluss').innerHTML = iso ? `<path class="misst" d="${WEG.iso}"/>` : zu ? `<path class="fehler" d="${WEG.fehler}"/><path class="strom schnell" d="${WEG.fehler}"/><path class="strom" d="${WEG.last}"/>`
    : netz ? `<path class="strom" d="${WEG.bereit}"/>` : '';
  el.querySelectorAll('[data-w]').forEach(w => { w.style.display = wege.includes(w.dataset.w) ? '' : 'none'; });
}

// ---------- Seite ----------
const html = ({ zeile, stand }) => {
  const s = stand();
  const kreuz = (id, i) => String(s.werte[id]) === String(i);
  return `<div class="abschnitt"><p>Im Ablaufdiagramm zweigt vor dem Isolationswiderstand ein Weg ab, markiert mit der Zahl 1. Er führt an der Isolationsmessung vorbei direkt zur Strommessung. Wozu er da ist, siehst du an diesem Kaffeevollautomaten mit Schutzklasse I. Seine Heizung wird über ein Startrelais eingeschaltet.</p></div>
  <div class="paar abzweig"><div>${schaubild()}<div class="tun"><button data-iso>Isolation messen</button><button data-strom>Schutzleiterstrom messen</button></div><p class="sagt" role="status"></p></div><div>${plan()}</div></div>
  <fieldset data-aufg="0" class="fragen"${s.gespielt[AB] ? '' : ' disabled'}>${zeile('', 'a1', 'Warum zeigt die Isolationsmessung trotz Fehler einen guten Wert?')}${zeile('', 'a2', 'Wann schließt das Startrelais?')}${zeile('', 'a3', 'Was misst du auf dem Weg der Abzweigung?')}${zeile('', 'a4', 'Warum hilft der Ersatzableitstrom hier nicht weiter?')}</fieldset>
  <div class="abschnitt" style="margin-top:34px"><h3>Woran erkennst du solche Geräte?</h3>
    <p>Überlege, ob sich das Gerät auch ohne Netzspannung einschalten lässt.</p>
    <p>Ja: Es hat keinen Schalter oder einen mechanischen Schalter, der einrastet und in seiner Stellung bleibt. Die Prüfspannung erreicht dann alle Teile, die im Betrieb unter Netzspannung stehen. Du kannst die Isolation messen.</p>
    <p>Nein: Es hat Taster, die zurückspringen, ein Touchfeld, ein Display oder eine Bereitschaftsanzeige. Auch Geräte, die nach einem Stromausfall ausgeschaltet bleiben, gehören dazu. Im Inneren schaltet dann ein Relais oder Schütz, das Netzspannung braucht. Nimm die Abzweigung.</p>
    <p>Bist du unsicher, schau in die Betriebsanleitung.</p></div>
  <div class="abschnitt"><h3>Geräte einordnen</h3><p><b class="tu">Kreuze für jedes Gerät an, welchen Weg du im Ablaufdiagramm nimmst.</b></p>
    <div class="kurve"><table class="klassen einordnen"><tr><th>Gerät</th>${WAHL.map(w => `<th>${w}</th>`).join('')}</tr>
      ${GERAETE.map(([name, merkmal], i) => `<tr data-f="b${i}" role="radiogroup" aria-label="${name}"><td>${name}<small>${merkmal}</small></td>${WAHL.map((w, k) => `<td data-wahl="${k}" role="radio" tabindex="0" aria-label="${w}" aria-checked="${kreuz('b' + i, k)}"><i>${kreuz('b' + i, k) ? '✕' : ''}</i></td>`).join('')}</tr>`).join('')}</table></div></div>`;
};

function start(h) {
  const { el, uhren, stand, speichere } = h, iso = el.querySelector('[data-iso]'), strom = el.querySelector('[data-strom]'), sagt = el.querySelector('.sagt');
  const getan = new Set(); let uhr = null;
  const zeige = (modus, text, tu = '') => {
    male(el, modus); sagt.innerHTML = text + (tu && `<b class="tu">${tu}</b>`);
    const fertig = stand().gespielt[AB];
    iso.classList.toggle('blinkt', !fertig && !getan.has('iso'));
    strom.classList.toggle('blinkt', !fertig && getan.has('iso') && !getan.has('strom') && modus !== 'bereit');
    strom.disabled = modus === 'bereit' || (!fertig && !getan.has('iso'));
    h.freigeben([!!fertig]);
  };
  const erledigt = (was) => { getan.add(was); if (getan.size === 2) { const s = stand(); s.gespielt[AB] = true; speichere(s); } };
  iso.onclick = () => {
    clearTimeout(uhr); erledigt('iso');
    zeige('iso', 'Das Prüfgerät zeigt einen sehr guten Wert. Die 500 V kommen aber nur bis zum Startrelais. Es ist offen, weil die Steuerung ohne Netzspannung nicht arbeitet. Den Fehler dahinter hat das Prüfgerät nicht gesehen.', getan.has('strom') ? '' : 'Miss jetzt den Schutzleiterstrom.');
  };
  strom.onclick = () => {
    clearTimeout(uhr); zeige('bereit', 'Das Gerät liegt jetzt an Netzspannung. Die Steuerung arbeitet und schaltet gleich das Startrelais ein.');
    uhr = setTimeout(() => { erledigt('strom'); zeige('strom', 'Das Startrelais ist geschlossen, die Heizung läuft. Durch den Isolationsfehler fließen 9,2 mA über den Schutzleiter ab. Erlaubt sind weniger als 3,5 mA. Das Gerät fällt durch.'); }, 1500);
    uhren.push(uhr);
  };
  zeige('aus', 'Hinter dem Startrelais ist die Isolierung beschädigt.', 'Miss die Isolation und beobachte, wie weit die Prüfspannung kommt.');
  // Kreuze: die Tabellenzeile ist das Feld, ihr value ist die gewählte Spalte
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
}

window.LF2.r3.abzweigung = {
  felder: FELDER,
  seite: { titel: 'Warum gibt es die Abzweigung (1)?', kurz: 'Abzweigung', zaehler: 'abzweigung', felder: Object.keys(FELDER), html, start, gespielt: [AB],
    muster: (s) => { s.gespielt[AB] = true; }, druck: ({ el, stand }) => { const an = stand().gespielt[AB]; male(el, an ? 'iso' : 'aus', an ? ['iso', 'strom'] : []); } },
};
})();
