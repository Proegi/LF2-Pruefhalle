(() => {
// Raum 3, Station Isolationswiderstand, Seite "Abzweigung" (nach Vergleich): Warum gibt es im Ablaufdiagramm den Weg (1)?
// Schaubild eines Kaffeevollautomaten mit Startrelais: Die Isolationsmessung endet am offenen Relais, der Fehler dahinter
// fällt erst beim Schutzleiterstrom unter Netzspannung auf. Danach Merkmale und Geräte einordnen.
// Das Startrelais ist zweipolig gezeichnet. Bei einem einpoligen käme die Prüfspannung über den Neutralleiter hinter das Relais.

const { bild, nr, T, ROT } = window.LF2.r3.fenster;
const GRUEN = '#2e7d32', AB = 4;      // AB = Platz in stand().gespielt

// ---------- Geräte: [Name, Erklärung beim Überfahren, 0 = Isolation messen | 1 = Abzweigung, Piktogramm] ----------
const GERAETE = [
  ['Hazer', 'Soft-Touch-Taster, die Bereitschaftsanzeige leuchtet nach dem Einstecken.', 1, '<path d="M6 32H42V54H6ZM42 38H50V47H42M14 40H24M22 24q5-6 0-13M34 24q5-6 0-13M47 28q5-6 0-13"/>'],
  ['PAR-Scheinwerfer', 'Halogenlampe ohne Schalter, leuchtet sofort beim Einstecken.', 0, '<path d="M8 24H28L38 16V48L28 40H8ZM18 40V54M10 54H26M45 24L55 19M46 32H58M45 40L55 45"/>'],
  ['Waschmaschine', 'Die Ein-Taste springt nach dem Drücken zurück, das Programm steht im Display.', 1, '<path d="M12 5H52V59H12ZM12 18H52M18 12H28M44 12H46"/><circle cx="32" cy="38" r="13"/>'],
  ['Kabeltrommel', 'Leitung mit Steckdosen, kein Schalter.', 0, '<circle cx="32" cy="28" r="21"/><circle cx="32" cy="28" r="8"/><path d="M17 44L10 59H54L47 44"/>'],
  ['Analoges Mischpult', 'Kippschalter an der Rückseite, er rastet ein.', 0, '<path d="M8 8H56V56H8ZM20 16V48M32 16V48M44 16V48M15 38H25M27 24H37M39 32H49"/>'],
  ['Kettenzug', 'Handsteuerung mit Tastern. Der Motor wird über ein Schütz geschaltet.', 1, '<path d="M14 8H50V26H14ZM32 8V2M32 46v3a6 6 0 1 1-7 6"/><path d="M32 28V46" stroke-dasharray="1 6"/>'],
  ['Aktivlautsprecher', 'Kippschalter an der Rückseite, er rastet ein.', 0, '<path d="M15 4H49V60H15Z"/><circle cx="32" cy="18" r="6"/><circle cx="32" cy="42" r="12"/>'],
  ['Mikrowelle', 'Folientasten, die Uhr im Display läuft nach dem Einstecken.', 1, '<path d="M4 14H60V50H4ZM10 21H42V43H10ZM48 22H54M48 30H54M48 38H54"/>'],
  ['Projektor', 'Ein-Taste mit Bereitschaftslicht, startet auch über die Fernbedienung.', 1, '<path d="M5 20H59V46H5ZM12 28H26M12 36H26M14 46V52M50 46V52"/><circle cx="43" cy="33" r="8"/>'],
  ['Wasserkocher', 'Der Hebel bleibt unten, auch wenn der Stecker gezogen ist.', 0, '<path d="M17 16H42L46 56H13ZM42 21H55V45H45M24 16V9H35V16M17 21L8 25"/>'],
];
const WEGE = [['Isolation messen', 'Isolationswiderstand'], ['Abzweigung (1) nehmen', 'Schutzleiter- oder Differenzstrom']];
const FELDER = {
  a1: { o: ['Der Fehler ist dafür zu klein.', 'Die Prüfspannung kommt nur bis zum offenen Startrelais.', 'Das Prüfgerät ist defekt.'], r: 1 },
  a2: { o: ['erst mit Netzspannung und eingeschaltetem Gerät', 'sobald das Prüfgerät 500 V anlegt', 'wenn der Schutzleiter angeschlossen ist'], r: 0 },
};
Object.assign(FELDER, {
  a3: { o: ['Schutzleiter', 'Außenleiter', 'Neutralleiter'], r: 1 },
  a4: { o: ['Schutzleiter', 'Neutralleiter', 'Außenleiter'], r: 0 },
  a5: { o: ['Außenleiter', 'Schutzleiter', 'Neutralleiter'], r: 2 },
});
GERAETE.forEach(([, , r], i) => { FELDER['b' + i] = { o: WEGE.map(w => w[0]), r }; });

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
    <g data-t="fluss"></g>${nr(1, 180, 232) + nr(2, 225, 292) + nr(3, 275, 262)}</svg>`;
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
  t('wert').textContent = iso ? '185 MΩ' : zu ? '9,2 mA' : netz ? '0,0 mA' : '';
  [t('p1').textContent, t('p2').textContent, t('p3').textContent] = iso ? ['500 V', 'Gleich-', 'spannung'] : netz ? ['230 V', 'Netz-', 'spannung'] : ['', '', ''];
  t('bruecke').style.display = iso ? '' : 'none';
  t('glut').setAttribute('stroke', zu ? '#ff7043' : '#8b96a1');
  t('fluss').innerHTML = iso ? `<path class="misst" d="${WEG.iso}"/>` : zu ? `<path class="fehler" d="${WEG.fehler}"/><path class="strom schnell" d="${WEG.fehler}"/><path class="strom" d="${WEG.last}"/>`
    : netz ? `<path class="strom" d="${WEG.bereit}"/>` : '';
  el.querySelectorAll('[data-w]').forEach(w => { w.style.display = wege.includes(w.dataset.w) ? '' : 'none'; });
}

// Entscheidungsbaum: Lässt sich das Gerät ohne Netzspannung einschalten? Abzweigung (1) steht links wie im Ablaufdiagramm.
function baum() {
  const kasten = (x, y, w, h, farbe, zeilen, schrift = '#fff', extra = '') => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="${farbe}"${extra}/>` + zeilen.map((t, i) => `<text x="${x}" y="${y + 7 + (i - (zeilen.length - 1) / 2) * 24}" text-anchor="middle" fill="${schrift}" font-size="${i && schrift === '#fff' ? 17 : 19}"${i ? '' : ' font-weight="600"'}>${t}</text>`).join('');
  const pfeil = (d, spitze, x, y, t, strich = '') => `<path d="${d}" fill="none" stroke="${T}" stroke-width="3"${strich}/><path d="M${spitze}Z" fill="${T}"/><text x="${x}" y="${y}" font-size="19" font-weight="600" fill="${T}">${t}</text>`;
  return `<svg class="baum" viewBox="0 0 1000 420" role="img" aria-label="Entscheidungsbaum: Ohne Schalter oder mit einrastendem Schalter Isolation messen, sonst Abzweigung 1 nehmen, im Zweifel in die Betriebsanleitung schauen">
    ${pfeil('M700 40H850V274', '842 270h16l-8 14', 862, 90, 'nein')}${pfeil('M480 70V126', '472 122h16l-8 14', 492, 108, 'ja')}
    ${pfeil('M360 216V274', '352 270h16l-8 14', 372, 254, 'nein')}${pfeil('M600 216V274', '592 270h16l-8 14', 612, 254, 'ja')}${pfeil('M280 176H202', '204 168v16l-14 -8', 202, 164, 'unsicher', ' stroke-dasharray="7 6"')}
    ${kasten(480, 40, 440, 60, '#004993', ['Hat das Gerät einen Schalter oder Taster?'])}
    ${kasten(480, 176, 400, 80, '#004993', ['Bleibt er in seiner Stellung,', 'auch wenn der Stecker gezogen ist?'])}
    ${kasten(96, 176, 184, 80, '#eef1f4', ['Schau in die', 'Betriebsanleitung'], T)}
    ${kasten(740, 325, 460, 80, GRUEN, ['Isolation messen', 'Die Prüfspannung erreicht alle Teile.'])}
    ${kasten(240, 325, 460, 80, ROT, ['Abzweigung (1) nehmen', 'Ein Relais oder Schütz braucht Netzspannung.'])}
    <g font-size="17" fill="${T}" text-anchor="middle"><text x="240" y="390">Daran erkennst du es: Taster springt zurück, Touchfeld,</text><text x="240" y="412">Bereitschaftsanzeige, nach einem Stromausfall bleibt es aus</text></g></svg>`;
}

// ---------- Seite ----------
const html = ({ zeile, stand }) => {
  const s = stand(), wo = (i) => s.werte['b' + i] ?? '';
  const karten = (platz) => GERAETE.map(([name, tipp, , d], i) => String(wo(i)) !== platz ? '' : `<div class="geraet" data-f="b${i}" tabindex="0" role="button" aria-label="${name}. ${tipp}">${bild(d)}${name}<span class="tipp">${tipp}</span></div>`).join('');
  return `<div class="abschnitt"><p>Im Ablaufdiagramm zweigt vor dem Isolationswiderstand ein Weg ab, markiert mit der Zahl 1. Er führt an der Isolationsmessung vorbei direkt zur Messung von Schutzleiterstrom oder Differenzstrom. Wozu er da ist, siehst du an diesem Kaffeevollautomaten mit Schutzklasse I. Seine Heizung wird über ein Startrelais eingeschaltet.</p></div>
  <div class="paar abzweig"><div>${schaubild()}<div class="tun"><button data-iso>Isolation messen</button><button data-strom>Schutzleiterstrom messen</button><button data-ein>Gerät einschalten</button></div><p class="sagt" role="status"></p></div><div>${plan()}</div></div>
  <fieldset data-aufg="0"${s.gespielt[AB] ? '' : ' disabled'}>${zeile(1, 'a3')}${zeile(2, 'a4')}${zeile(3, 'a5')}<div class="fragen" style="margin-top:20px">${zeile('', 'a1', 'Warum zeigt die Isolationsmessung trotz Fehler einen guten Wert?')}${zeile('', 'a2', 'Wann schließt das Startrelais?')}</div></fieldset>
  <div class="abschnitt" style="margin-top:34px"><h3>Woran erkennst du solche Geräte?</h3>${baum()}</div>
  <div class="abschnitt"><h3>Geräte einordnen</h3><p style="margin:0"><b class="tu">Ziehe jedes Gerät in die passende Spalte.</b></p>
    <div class="vorrat" data-zone="">${karten('')}</div>
    <div class="zonen">${WEGE.map(([t, u], k) => `<div data-zone="${k}"><strong>${t}</strong>${u}<div class="platz">${karten(String(k))}</div></div>`).reverse().join('')}</div></div>`;
};

function start(h) {
  const { el, stand, speichere } = h, q = (s) => el.querySelector(s), iso = q('[data-iso]'), strom = q('[data-strom]'), ein = q('[data-ein]'), sagt = q('.sagt');
  const getan = new Set();
  const zeige = (modus, text, tu = '') => {
    male(el, modus, modus === 'bereit' ? ['strom'] : [modus]); sagt.innerHTML = text + (tu && `<b class="tu">${tu}</b>`);
    const fertig = stand().gespielt[AB];
    strom.disabled = !fertig && !getan.has('iso'); ein.disabled = modus !== 'bereit';
    iso.classList.toggle('blinkt', !fertig && !getan.has('iso'));
    strom.classList.toggle('blinkt', !fertig && modus === 'iso');
    ein.classList.toggle('blinkt', modus === 'bereit');
    h.freigeben([!!fertig]);
  };
  iso.onclick = () => {
    getan.add('iso');
    zeige('iso', 'Das Prüfgerät zeigt einen sehr guten Wert. Die 500 V kommen aber nur bis zum Startrelais. Es ist offen, weil die Steuerung ohne Netzspannung nicht arbeitet. Den Fehler dahinter hat das Prüfgerät nicht gesehen.', 'Miss jetzt den Schutzleiterstrom.');
  };
  strom.onclick = () => zeige('bereit', 'Der Kaffeevollautomat bekommt jetzt 230 V Netzspannung. Damit wird die Steuerung versorgt. Eingeschaltet ist er noch nicht, deshalb ist das Startrelais offen und die Heizung ohne Spannung. Auch an der Schadstelle liegt noch keine Spannung an. Das Prüfgerät zeigt 0,0 mA.', 'Schalte das Gerät ein.');
  ein.onclick = () => {
    const s = stand(); s.gespielt[AB] = true; speichere(s);
    zeige('strom', 'Die Steuerung lässt das Startrelais anziehen, beide Kontakte schließen. Jetzt liegt die Netzspannung an der Heizung und an der Schadstelle. Dort fließen 9,2 mA vom Außenleiter auf das Gehäuse und durch den Schutzleiter zurück. Erlaubt sind weniger als 3,5 mA. Das Gerät fällt durch.');
  };
  zeige('aus', 'Hinter dem Startrelais ist die Isolierung beschädigt.', 'Miss die Isolation und beobachte, wie weit die Prüfspannung kommt.');
  ziehen(h);
}

// Geräte ziehen (Maus, Finger, Stift). Ohne Ziehen: Gerät anklicken, dann die Spalte anklicken (auch mit Tab und Enter, 1, 2, 0)
function ziehen({ el, stand }) {
  const zonen = [...el.querySelectorAll('[data-zone]')], karten = [...el.querySelectorAll('.geraet')];
  let gewaehlt = null;
  const waehle = (k) => { gewaehlt = k; karten.forEach(x => x.classList.toggle('gewaehlt', x === k)); };
  const lege = (k, zone) => {
    (zone.querySelector('.platz') || zone).appendChild(k);
    k.value = zone.dataset.zone; k.dispatchEvent(new Event('change')); waehle(null);
  };
  const zoneBei = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-zone]');
  karten.forEach(k => {
    k.value = stand().werte[k.dataset.f] ?? '';
    let von = null;
    k.onpointerdown = (e) => { if (e.button) return; e.preventDefault(); von = { x: e.clientX, y: e.clientY, zieht: false }; k.setPointerCapture(e.pointerId); };
    k.onpointermove = (e) => {
      if (!von) return;
      const dx = e.clientX - von.x, dy = e.clientY - von.y;
      if (!von.zieht && Math.hypot(dx, dy) < 6) return;
      von.zieht = true; k.classList.add('zieht'); k.style.transform = `translate(${dx}px,${dy}px)`;
      const ziel = zoneBei(e); zonen.forEach(z => z.classList.toggle('ziel', z === ziel));
    };
    const ende = (e, ablegen) => {
      if (!von) return;
      const zog = von.zieht, ziel = zog && ablegen ? zoneBei(e) : null;
      von = null; k.classList.remove('zieht'); k.style.transform = ''; zonen.forEach(z => z.classList.remove('ziel'));
      if (ziel) lege(k, ziel); else if (!zog && ablegen) waehle(gewaehlt === k ? null : k);
    };
    k.onpointerup = (e) => ende(e, true); k.onpointercancel = (e) => ende(e, false);
    k.onkeydown = (e) => {
      const z = { 0: '', 1: '1', 2: '0' }[e.key];     // 1 = linke Spalte (Abzweigung), 2 = rechte Spalte
      if (z !== undefined) { lege(k, zonen.find(x => x.dataset.zone === z)); k.focus(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); waehle(gewaehlt === k ? null : k); }
    };
  });
  zonen.forEach(z => { z.onclick = (e) => { if (gewaehlt && !e.target.closest('.geraet')) lege(gewaehlt, z); }; });
}

window.LF2.r3.abzweigung = {
  felder: FELDER,
  seite: { titel: 'Warum gibt es die Abzweigung (1)?', kurz: 'Abzweigung', zaehler: 'abzweigung', felder: Object.keys(FELDER), html, start, gespielt: [AB],
    muster: (s) => { s.gespielt[AB] = true; }, druck: ({ el, stand }) => { const an = stand().gespielt[AB]; male(el, an ? 'iso' : 'aus', an ? ['iso', 'strom'] : []); } },
};
})();
