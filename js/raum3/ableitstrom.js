(() => {
// Raum 3, Station Schutzleiterstrom und Differenzstrom: Fenster nach dem Blackout mit den Seiten
// 1 Lückentext, 2 Messung im Ablaufdiagramm, 3 Aufbau (an der Traverse / isoliert), 4 Netzspannung (R-ISO / Betrieb),
// 5 zwei Methoden im Vergleich, 6 anwenden (einordnen, rechnen, Freitext).
// Geschichte: Eine Werkstatt hat in alle Moving Heads einen zu großen Kondensator ins Netzfilter eingebaut, je Gerät fließen 6 mA ab.
// Geprüft wurde an der geerdeten Traverse. 4 mA flossen über die Traverse, das Messgerät im Schutzleiter zeigte nur 2 mA.
// 4 Geräte = 24 mA, ein 30-mA-RCD darf ab 15 mA auslösen. Kondensator dazu: rund 83 nF (6 mA bei 230 V, 50 Hz).
// Isoliert aufstellen ist nur bei der direkten Messung im Schutzleiter nötig, der Differenzstrom erfasst jeden Weg.

const { baue, nr, einordnen, T, ROT } = window.LF2.r3.fenster;
const LILA = '#8e24aa';

// ---------- Felder ----------
const WAHL = ['beide Methoden richtig', 'nur Differenzstrom richtig'];
const LAGEN = [
  ['Moving Head', 'steht auf einer Gummimatte, nur das Netzkabel ist angeschlossen', 0],
  ['LED-Scheinwerfer', 'hängt mit einem Haken aus Metall an der geerdeten Traverse', 1],
  ['Endstufe', 'ist im geerdeten Rack aus Metall festgeschraubt', 1],
  ['Hazer', 'steht auf einem trockenen Holztisch', 0],
  ['Spülmaschine', 'ist an eine Wasserleitung aus Metall angeschlossen', 1],
  ['Aktives Mischpult', 'ist über den Schirm der Audiokabel mit einer geerdeten Endstufe verbunden', 1],
  ['Baustrahler', 'steht auf einer Kunststoffkiste', 0],
];
const FELDER = {
  n1: { o: ['der RCD', 'der Leitungsschutzschalter', 'der Dimmer'], r: 0 },
  n2: { o: ['Schutzleiter', 'Datenkabel', 'Neutralleiter'], r: 2 },
  n3: { o: ['zum Lichtpult', 'zur Erde', 'in die Lampe'], r: 1 },
  n4: { o: ['addieren sich', 'heben sich auf', 'wechseln sich ab'], r: 0 },
  n5: { o: ['die Lampen zu hell waren', 'das Netzkabel zu lang war', 'die Summe zu groß wurde'], r: 2 },
  n6: { o: ['zu groß', 'zu klein', 'genau richtig'], r: 1 },
  u1: { o: ['isolierende Unterlage', 'leitende Verbindung zur Erde', 'zusätzliche Stromversorgung'], r: 1 },
  u2: { o: ['nur über den Schutzleiter', 'nur über die Traverse', 'über Schutzleiter und Traverse'], r: 2 },
  u3: { o: ['nur den Teil im Schutzleiter', 'den ganzen Ableitstrom', 'nur den Teil in der Traverse'], r: 0 },
  u4: { o: ['leitende Verbindung zur Erde', 'Schutz vor Kratzern', 'isolierende Unterlage'], r: 2 },
  u5: { o: ['nur über den Schutzleiter', 'gar nicht mehr', 'über die Gummimatte'], r: 0 },
  u6: { o: ['Das Gerät besteht.', 'Das Gerät fällt durch.', 'Das lässt sich nicht sagen.'], r: 1 },
  w1: { o: ['Der Kondensator sperrt Gleichstrom.', 'Der Schutzleiter fehlt.', 'Die Prüfspannung ist zu klein.'], r: 0 },
  w2: { o: ['Die Isolierung ist gebrochen.', 'Das Gerät hat keinen Fehler.', 'Sie zeigt den Strom durch den Kondensator nicht.'], r: 2 },
  w3: { o: ['Es liegt eine höhere Spannung an.', 'Es liegt Wechselspannung an.', 'Der Schutzleiter ist getrennt.'], r: 1 },
  w4: { o: ['damit alle Teile unter Netzspannung stehen', 'damit das Gerät warm wird', 'damit der RCD auslöst'], r: 0 },
  w5: { o: ['Das Prüfgerät braucht Zeit zum Aufwärmen.', 'Der Schutzleiter wird dabei gereinigt.', 'Bei einem Fehler könnte das Gehäuse unter Netzspannung stehen.'], r: 2 },
  d1: { o: ['der Strom im Außenleiter', 'der Strom, der im Betrieb durch den Schutzleiter fließt', 'der Strom, der durch die Lampe fließt'], r: 1 },
  d2: { o: ['Strom im Außenleiter minus Strom im Neutralleiter', 'Strom im Schutzleiter minus Strom in der Traverse', 'Strom beim Einschalten minus Strom im Betrieb'], r: 0 },
  d3: { o: ['Sie brauchen eine Prüfspitze.', 'Sie messen mit 500 V Gleichspannung.', 'Sie erfassen den Ableitstrom im Betrieb.'], r: 2 },
  d4: { o: ['wenn das Gerät isoliert steht', 'wenn Strom am Schutzleiter vorbei zur Erde fließt', 'wenn das Gerät ausgeschaltet ist'], r: 1 },
  d5: { o: ['Sie beantworten dieselbe Frage und haben denselben Grenzwert.', 'Du musst immer beide messen.', 'Sie haben denselben Messaufbau.'], r: 0 },
  x1: { wert: 4.2, tol: 0.01, e: 'mA' },
  x2: { o: ['besteht', 'fällt durch'], r: 1 },
  x3: { wert: 24, tol: 0.01, e: 'mA' },
  x4: { wert: 2, tol: 0.001, e: 'Geräte' },
};
LAGEN.forEach(([, , r], i) => { FELDER['y' + i] = { o: WAHL, r }; });
const mit = (...b) => Object.keys(FELDER).filter(k => b.includes(k[0]));

// ---------- Schaubild ----------
// Links das Prüfgerät, dann das Kabel und der aufgeschnittene Moving Head. Oben die Traverse mit Erdverbindung oder unten die Gummimatte.
const WEG = {
  last: 'M130 232H700M700 330H384V262H130', ab: 'M130 232H560V126', pe: 'M560 126H336V420H470V384H356V292H130', traverse: 'M560 126H760V44H930V418',
  dc: 'M130 232H700M130 262H384V330H700M560 232V196',
};
// nummern = [[n, x, y], ...], namen = Traverse und Gummimatte beschriften
function schaubild(nummern = [], namen = true, oben = 0) {
  const pe = 'M130 292H356V384H470', stab = Array.from({ length: 10 }, (_, i) => `L${440 + i * 54} ${i % 2 ? 26 : 62}`).join('');
  return `<svg data-schau viewBox="0 ${oben} 960 ${462 - oben}" role="img" aria-label="Aufgeschnittener Moving Head am Prüfgerät">
    <g data-t="traverse"><path d="M386 26H950M386 62H950" stroke="#8b96a1" stroke-width="9"/><path d="M400 62${stab}" fill="none" stroke="#8b96a1" stroke-width="5"/><path d="M760 126V20" stroke="#3a424b" stroke-width="13"/><path d="M738 72V14H782V72" fill="none" stroke="#3a424b" stroke-width="9"/>
      <path d="M930 62V420" stroke="#23282e" stroke-width="6"/><path d="M902 420H958M912 432H948M922 444H938" stroke="#23282e" stroke-width="5"/>${namen ? `<text x="378" y="52" text-anchor="end" font-size="21" font-weight="600" fill="${T}">geerdete Traverse</text>` : ''}</g>
    <g data-t="matte"><rect x="300" y="440" width="620" height="16" fill="#2b2f35"/>${namen ? `<text x="290" y="455" text-anchor="end" font-size="21" font-weight="600" fill="${T}">Gummimatte</text>` : ''}</g>
    <rect x="336" y="126" width="544" height="294" fill="#f7f9fa" stroke="#66717c" stroke-width="13"/><rect x="380" y="426" width="40" height="14" fill="#111"/><rect x="796" y="426" width="40" height="14" fill="#111"/>
    <path d="M140 262H324" stroke="#23282e" stroke-width="112"/><path d="M150 262H316" stroke="#dfe4e8" stroke-width="92"/><rect x="316" y="200" width="32" height="124" fill="#3a424b"/>
    <path d="M130 262H384V330H700" fill="none" stroke="#1565c0" stroke-width="11"/><path d="M130 232H700" stroke="#6d3a17" stroke-width="11"/>
    <path d="${pe}" fill="none" stroke="#2e8b3d" stroke-width="11"/><path d="${pe}" fill="none" stroke="#ffe03a" stroke-width="11" stroke-dasharray="12 12"/><path d="M470 384V420" stroke="#7d8893" stroke-width="12"/><circle cx="470" cy="384" r="14" fill="#d3dae0" stroke="#3a424b" stroke-width="3"/>
    <path d="M560 232V194M560 176V130" stroke="${T}" stroke-width="7"/><path d="M528 192H592M528 176H592" stroke="${T}" stroke-width="8"/><text x="606" y="176" font-size="20" font-weight="600" fill="${T}">Kondensator</text><text x="606" y="199" font-size="20" fill="${T}">im Netzfilter</text>
    <rect x="694" y="212" width="146" height="144" fill="#39424c"/><circle data-t="lampe" cx="767" cy="262" r="26"/><text x="767" y="320" text-anchor="middle" font-size="19" fill="#fff">Lampe und</text><text x="767" y="342" text-anchor="middle" font-size="19" fill="#fff">Motoren</text>
    <rect x="6" y="150" width="134" height="168" fill="#fdd835" stroke="#3a424b" stroke-width="3"/><rect x="16" y="162" width="114" height="42" fill="#dcedc8" stroke="#3a424b" stroke-width="2"/><text data-t="wert" x="73" y="191" text-anchor="middle" font-size="23" font-weight="600" fill="${T}"></text>
    <g text-anchor="middle" fill="${T}"><text data-t="p1" x="64" y="240" font-size="17"></text><text data-t="p2" x="64" y="262" font-size="15"></text><text data-t="p3" x="64" y="280" font-size="15"></text></g><path data-t="bruecke" d="M124 232V262" stroke="${T}" stroke-width="9"/>
    <g data-t="fluss"></g>
    <g fill="none" stroke="${LILA}" stroke-width="7"><g data-t="zpe"><ellipse cx="236" cy="292" rx="15" ry="20"/><path d="M236 312V356"/></g><g data-t="zdiff"><ellipse cx="236" cy="247" rx="17" ry="34"/><path d="M236 213V176"/></g></g>
    <g font-size="21" font-weight="600" fill="${LILA}"><text data-t="tpe" x="150" y="380">im Schutzleiter</text><text data-t="tdiff" x="150" y="166">Differenz L und N</text></g>
    <g font-size="24" font-weight="700" fill="${ROT}"><text data-t="iab" x="516" y="172" text-anchor="end"></text><text data-t="ipe" x="372" y="366"></text><text data-t="itr" x="776" y="106"></text></g>
    ${nummern.map(n => nr(...n)).join('')}</svg>`;
}
// z = { ort: traverse | matte, strom: aus | dc | ac, methode: pe | diff }
function male(svg, z) {
  const t = (n) => svg.querySelector(`[data-t="${n}"]`), zeige = (n, x) => { t(n).style.display = x ? '' : 'none'; };
  const ac = z.strom === 'ac', dc = z.strom === 'dc', trav = z.ort === 'traverse', pe = z.methode === 'pe', diff = z.methode === 'diff';
  zeige('traverse', trav); zeige('matte', !trav); zeige('bruecke', dc);
  zeige('zpe', pe); zeige('tpe', pe); zeige('zdiff', diff); zeige('tdiff', diff);
  t('lampe').setAttribute('fill', ac ? '#fff3b0' : '#66717c');
  t('wert').textContent = dc ? '48 MΩ' : ac ? (pe && trav ? '2 mA' : '6 mA') : '';
  [t('p1').textContent, t('p2').textContent, t('p3').textContent] = dc ? ['500 V', 'Gleich-', 'spannung'] : ac ? ['230 V', 'Wechsel-', 'spannung'] : ['', '', ''];
  t('iab').textContent = ac ? '6 mA' : ''; t('ipe').textContent = ac ? (trav ? '2 mA' : '6 mA') : ''; t('itr').textContent = ac && trav ? '4 mA' : '';
  const rot = (d) => `<path class="fehler" d="${d}"/><path class="strom schnell" d="${d}"/>`;
  t('fluss').innerHTML = dc ? `<path class="misst" d="${WEG.dc}"/>` : ac ? rot(WEG.pe) + (trav ? rot(WEG.traverse) : '') + rot(WEG.ab) + `<path class="strom" d="${WEG.last}"/>` : '';
}

// Zwei Bilder nebeneinander, je ein Knopf. faelle = [{ z, knopf, vorher, text }], ab = erster Platz in stand().gespielt
function zweiBilder(h, faelle, ab) {
  const freigeben = () => { const g = h.stand().gespielt; h.freigeben([g[ab], g[ab + 1], ...(h.el.querySelector('[data-aufg="2"]') ? [g[ab] && g[ab + 1]] : [])]); };
  h.el.querySelectorAll('[data-bild]').forEach((b, k) => {
    const f = faelle[k], svg = b.querySelector('svg'), knopf = b.querySelector('[data-an]'), sagt = b.querySelector('.sagt');
    let an = false;
    const zeige = (text, tu = '') => {
      male(svg, { ...f.z, strom: an ? f.z.strom : 'aus' });
      sagt.innerHTML = text + (tu && `<b class="tu">${tu}</b>`);
      knopf.textContent = an ? 'Messung beenden' : f.knopf;
      knopf.classList.toggle('blinkt', !an && !h.stand().gespielt[ab + k]);
    };
    knopf.onclick = () => {
      an = !an;
      if (an) { const s = h.stand(); s.gespielt[ab + k] = true; h.speichere(s); freigeben(); }
      zeige(an ? f.text : 'Die Messung ist beendet.');
    };
    zeige(f.vorher, 'Starte die Messung und verfolge den Weg des Stroms.');
  });
  freigeben();
}
const druckZwei = (faelle, ab) => ({ el, stand }) => el.querySelectorAll('[data-bild]').forEach((b, k) => male(b.querySelector('svg'), { ...faelle[k].z, strom: stand().gespielt[ab + k] ? faelle[k].z.strom : 'aus' }));
const bildHtml = (k, titel, bild, aufgaben, frei) => `<div data-bild="${k}"><h3>${titel}</h3>${bild}<div class="tun"><button data-an></button></div><p class="sagt" role="status"></p><fieldset data-aufg="${k}"${frei ? '' : ' disabled'}>${aufgaben}</fieldset></div>`;

// ---------- Seite 1 ----------
const lueckentext = ({ feld }) => `<div class="text">
  <p>Du hast die Moving Heads nacheinander eingeschaltet. Beim letzten hat ${feld('n1')} abgeschaltet und die Bühne war dunkel. Er vergleicht den Strom im Außenleiter mit dem Strom im ${feld('n2')}. Sind beide nicht mehr gleich groß, fließt ein Teil des Stroms auf einem anderen Weg zurück.</p>
  <p>In jedem Moving Head fließt im Betrieb ein kleiner Strom ${feld('n3')} ab. Hängen mehrere Geräte am selben RCD, dann ${feld('n4')} diese Ströme. Jedes Gerät für sich konntest du einschalten. Erst beim letzten wurde es dunkel, weil ${feld('n5')}.</p>
  <p>Laut Prüfprotokoll haben alle Moving Heads bestanden. Sie wurden geprüft, während sie an der geerdeten Traverse hingen. Der Messwert im Protokoll war dadurch ${feld('n6')}.</p></div>`;

// ---------- Seite 3: Aufbau ----------
const AUFBAU = [
  { z: { ort: 'traverse', strom: 'ac', methode: 'pe' }, knopf: 'Messung starten', vorher: 'So wurden die Moving Heads geprüft: Sie hingen an der Traverse.',
    text: 'Das Messgerät zeigt 2 mA. Im Gerät fließen aber 6 mA ab. Der größere Teil nimmt den Weg über den Haken und die Traverse zur Erde. Davon merkt das Messgerät nichts.' },
  { z: { ort: 'matte', strom: 'ac', methode: 'pe' }, knopf: 'Messung starten', vorher: 'Derselbe Moving Head steht jetzt auf einer Gummimatte und berührt nichts Geerdetes.',
    text: 'Das Messgerät zeigt 6 mA. Der Strom hat nur noch den Weg über den Schutzleiter, deshalb wird er vollständig gemessen.' },
];
const aufbau = ({ zeile, stand }) => { const g = stand().gespielt; return `<div class="abschnitt"><p>Das Prüfgerät misst hier direkt im Schutzleiter. Der Moving Head läuft dabei mit Netzspannung. Erlaubt sind weniger als 3,5 mA.</p></div><div class="paar">
  ${bildHtml(0, 'An der Traverse', schaubild([[1, 620, 44]], false), zeile(1, 'u1') + zeile('', 'u2', 'Der Ableitstrom fließt zur Erde') + zeile('', 'u3', 'Das Messgerät zeigt'), g[0])}
  ${bildHtml(1, 'Isoliert aufgestellt', schaubild([[2, 610, 446]], false), zeile(2, 'u4') + zeile('', 'u5', 'Der Ableitstrom fließt zur Erde') + zeile('', 'u6', 'Wie entscheidest du?'), g[1])}</div>`; };

// ---------- Seite 4: Netzspannung ----------
const NETZ = [
  { z: { ort: 'matte', strom: 'dc' }, knopf: 'Isolation messen', vorher: 'Das Gerät ist eingeschaltet, liegt aber nicht an Netzspannung.',
    text: 'Das Prüfgerät zeigt 48 MΩ, ein sehr guter Wert. Der Gleichstrom kommt nur bis zum Kondensator.' },
  { z: { ort: 'matte', strom: 'ac', methode: 'pe' }, knopf: 'Im Betrieb messen', vorher: 'Das Gerät wird mit Netzspannung betrieben.',
    text: 'Das Gerät läuft. Der Wechselstrom kommt durch den Kondensator, 6 mA fließen über den Schutzleiter ab.' },
];
const netz = ({ zeile, stand }) => { const g = stand().gespielt; return `<div class="abschnitt"><p>In vielen Geräten sitzt am Netzeingang ein Netzfilter, das Störungen abfängt. Darin steckt ein Kondensator zwischen Außenleiter und Gehäuse. Ein Kondensator lässt Wechselstrom durch und sperrt Gleichstrom. Ein kleiner Ableitstrom ist deshalb auch bei einem heilen Gerät normal.</p>
    <p>In diese Moving Heads wurde bei einer Reparatur ein zu großer Kondensator eingebaut.</p></div><div class="paar">
  ${bildHtml(0, 'Isolationsmessung', schaubild([], true, 100), zeile('', 'w1', 'Warum fließt kein Strom zum Gehäuse?') + zeile('', 'w2', 'Was bedeutet der gute Wert dieser Messung?'), g[2])}
  ${bildHtml(1, 'Messung im Betrieb', schaubild([], true, 100), zeile('', 'w3', 'Was ist anders als bei der Isolationsmessung?') + zeile('', 'w4', 'Warum muss das Gerät eingeschaltet sein?') + zeile('', 'w5', 'Warum misst du vorher den Schutzleiterwiderstand?'), g[3])}</div>`; };

// ---------- Seite 5: zwei Methoden ----------
const METHODEN = [['pe', 'Im Schutzleiter messen'], ['diff', 'Differenz messen']], ORTE = [['matte', 'Gummimatte'], ['traverse', 'Traverse']];
const PLATZ = 4;                          // stand().gespielt[4] = alle vier Messungen gemacht
const methoden = ({ zeile, stand }) => `<div class="abschnitt"><p>Den Ableitstrom kannst du auf zwei Wegen bestimmen. Entweder misst du den Strom direkt im Schutzleiter oder du vergleichst den Strom im Außenleiter mit dem Strom im Neutralleiter. Was im Neutralleiter fehlt, ist auf einem anderen Weg abgeflossen.</p></div>
  <div class="paar abzweig"><div>${schaubild()}<div class="tun">${METHODEN.map(([m, t]) => `<button data-methode="${m}">${t}</button>`).join('')}<button data-ort></button></div><p class="sagt" role="status"></p></div>
    <div><table class="klassen"><tr><th>Aufbau</th><th>Schutzleiterstrom</th><th>Differenzstrom</th></tr>${ORTE.map(([o, t]) => `<tr><td>${t}</td>${METHODEN.map(([m]) => `<td data-erg="${o}-${m}"></td>`).join('')}</tr>`).join('')}</table></div></div>
  <fieldset data-aufg="0" class="fragen" style="margin-top:26px"${stand().gespielt[PLATZ] ? '' : ' disabled'}>${zeile('', 'd1', 'Der Schutzleiterstrom ist')}${zeile('', 'd2', 'Der Differenzstrom ist')}${zeile('', 'd3', 'Was haben beide gemeinsam?')}${zeile('', 'd4', 'Wann zeigen beide verschiedene Werte?')}${zeile('', 'd5', 'Warum stehen beide im Ablaufdiagramm im selben Feld?')}</fieldset>`;
const ergebnis = (o, m) => o === 'traverse' && m === 'pe' ? '2 mA' : '6 mA';
function methodenStart(h) {
  const { el, stand, speichere } = h, svg = el.querySelector('svg'), sagt = el.querySelector('.sagt'), ortKnopf = el.querySelector('[data-ort]');
  const alle = ORTE.flatMap(([o]) => METHODEN.map(([m]) => `${o}-${m}`)), getan = new Set(stand().gespielt[PLATZ] ? alle : []);
  const z = { ort: 'matte', strom: 'aus', methode: null };
  const zeige = (text, tu = '') => {
    male(svg, z); sagt.innerHTML = text + (tu && `<b class="tu">${tu}</b>`);
    ortKnopf.textContent = z.ort === 'matte' ? 'An die Traverse hängen' : 'Auf die Gummimatte stellen';
    el.querySelectorAll('[data-erg]').forEach(e => { e.textContent = getan.has(e.dataset.erg) ? ergebnis(...e.dataset.erg.split('-')) : ''; });
    const hierFehlt = METHODEN.filter(([m]) => !getan.has(`${z.ort}-${m}`)).map(([m]) => m);
    el.querySelectorAll('[data-methode]').forEach(b => b.classList.toggle('blinkt', hierFehlt[0] === b.dataset.methode));
    ortKnopf.classList.toggle('blinkt', !hierFehlt.length && getan.size < alle.length);
    h.freigeben([!!stand().gespielt[PLATZ]]);
  };
  el.querySelectorAll('[data-methode]').forEach(b => { b.onclick = () => {
    z.methode = b.dataset.methode; z.strom = 'ac'; getan.add(`${z.ort}-${z.methode}`);
    if (getan.size === alle.length) { const s = stand(); s.gespielt[PLATZ] = true; speichere(s); }
    zeige(z.methode === 'diff' ? 'Das Messgerät umfasst Außenleiter und Neutralleiter gemeinsam. Im Neutralleiter fehlen 6 mA.' + (z.ort === 'traverse' ? ' Auf welchem Weg sie abfließen, spielt keine Rolle.' : '')
      : z.ort === 'traverse' ? 'Im Schutzleiter fließen nur 2 mA. Der Rest geht über die Traverse.' : 'Im Schutzleiter fließen die ganzen 6 mA.');
  }; });
  ortKnopf.onclick = () => { z.ort = z.ort === 'matte' ? 'traverse' : 'matte'; z.strom = 'aus'; z.methode = null; zeige(z.ort === 'matte' ? 'Der Moving Head steht auf der Gummimatte.' : 'Der Moving Head hängt an der geerdeten Traverse.'); };
  zeige('Der Moving Head steht auf der Gummimatte.', 'Miss mit beiden Methoden, erst auf der Matte und dann an der Traverse.');
}
function methodenDruck({ el, stand }) {
  const an = !!stand().gespielt[PLATZ];
  male(el.querySelector('svg'), { ort: 'traverse', strom: an ? 'ac' : 'aus', methode: 'diff' });
  el.querySelectorAll('[data-erg]').forEach(e => { e.textContent = an ? ergebnis(...e.dataset.erg.split('-')) : ''; });
}

// ---------- Seite 6 ----------
const anwenden = (h) => { const { feld, freitext } = h; return `<div class="abschnitt"><h3>Welche Methode passt?</h3><p>Die Geräte werden dort geprüft, wo sie gerade stehen oder hängen.<b class="tu">Kreuze an, welche Methode den ganzen Ableitstrom zeigt.</b></p>${einordnen.html(h, 'y', ['Gerät', ...WAHL], LAGEN)}</div>
  <div class="rechnung">
    <div><div><h3>Differenzstrom berechnen</h3><p>An einem Scheinwerfer mit Schutzklasse I misst du im Außenleiter 1,3042 A und im Neutralleiter 1,3000 A. Erlaubt sind weniger als 3,5 mA.<b class="tu">Berechne den Differenzstrom und entscheide.</b></p><details><summary>Formel</summary>Differenzstrom = Strom im Außenleiter − Strom im Neutralleiter, 1 A = 1000 mA</details></div><div class="erg">${feld('x1')}<small>Das Gerät ${feld('x2')}</small></div></div>
    <div><div><h3>Zurück zum Blackout</h3><p>Auf der Bühne standen 4 Moving Heads mit je 6 mA Ableitstrom an einem RCD mit 30 mA. Ein solcher RCD löst spätestens bei 30 mA aus, er darf aber schon ab 15 mA auslösen.<b class="tu">Berechne den gesamten Ableitstrom.</b><b class="tu">Bestimme, wie viele dieser Moving Heads höchstens an den RCD dürfen, damit er sicher nicht auslöst.</b></p></div><div class="erg"><small>gesamter Ableitstrom</small>${feld('x3')}<small>höchstens</small>${feld('x4')}</div></div>
  </div>
  ${freitext('Erkläre in eigenen Worten <b>(ohne KI!)</b>, warum ein Gerät isoliert stehen muss, wenn du den Schutzleiterstrom direkt misst und warum das beim Differenzstrom nicht nötig ist.')}`; };

window.LF2.r3.ableitstrom = baue({
  id: 'ableitstrom', titel: 'Schutzleiterstrom und Differenzstrom', datei: 'Schutzleiterstrom_Differenzstrom', version: 1, felder: FELDER,
  zaehler: { blackouts: 0, lueckentext: 0, messung: 0, aufbau: 0, netzspannung: 0, methoden: 0, anwenden: 0 }, unfallZaehler: 'blackouts',
  seiten: [
    { titel: 'Warum war es plötzlich dunkel?', kurz: 'Blackout', zaehler: 'lueckentext', felder: mit('n'), html: lueckentext },
    { titel: 'Welche Messung hätte den Blackout verhindert?', kurz: 'Messung', zaehler: 'messung', felder: [], messung: {
      richtig: [2], text: 'Die Moving Heads haben Schutzklasse I. Gesucht ist die Messung, die zeigt, wie viel Strom im laufenden Betrieb insgesamt aus dem Gerät zur Erde abfließt.<b class="tu">Klicke die Messung im Ablaufdiagramm an.</b>',
      binde: 'Schutzleiterstrom und Differenzstrom misst du mit Netzspannung, während das Gerät läuft. Beide zeigen, wie viel Strom zur Erde abfließt. Richtig gemessen wären die Moving Heads durchgefallen.' } },
    { titel: 'Der Aufbau entscheidet', kurz: 'Aufbau', zaehler: 'aufbau', felder: mit('u'), html: aufbau, gespielt: [0, 1], start: (h) => zweiBilder(h, AUFBAU, 0), druck: druckZwei(AUFBAU, 0), muster: (s) => { s.gespielt[0] = s.gespielt[1] = true; } },
    { titel: 'Warum unter Netzspannung?', kurz: 'Betrieb', zaehler: 'netzspannung', felder: mit('w'), html: netz, gespielt: [2, 3], start: (h) => zweiBilder(h, NETZ, 2), druck: druckZwei(NETZ, 2), muster: (s) => { s.gespielt[2] = s.gespielt[3] = true; } },
    { titel: 'Zwei Wege, ein Strom', kurz: 'Vergleich', zaehler: 'methoden', felder: mit('d'), html: methoden, gespielt: [PLATZ], start: methodenStart, druck: methodenDruck, muster: (s) => { s.gespielt[PLATZ] = true; } },
    { titel: 'Jetzt entscheidest du', kurz: 'Anwenden', zaehler: 'anwenden', felder: mit('x', 'y'), html: anwenden, start: einordnen.start },
  ],
});
})();
