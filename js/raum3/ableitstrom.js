(() => {
// Raum 3, Station Schutzleiterstrom und Differenzstrom: Fenster nach dem Blackout mit den Seiten
// 1 Lückentext mit abgeschaltetem RCD, 2 Messung im Ablaufdiagramm, 3 Messverfahren (Schutzleiterstrom und Differenzstrom kennenlernen),
// 4 Messaufbau (an der Traverse / isoliert, je ein Freitext), 5 Vergleich (beide Verfahren an beiden Orten, Messwerte selbst eintragen),
// 6 anwenden (einordnen, rechnen).
// Außenleiter, Neutralleiter und Schutzleiter werden nur auf Seite 3 abgefragt (einmal pro Station).
// Geschichte: In jedem Moving Head fließen 6 mA über den Kondensator im Netzfilter ab. Geprüft wurde an der geerdeten Traverse.
// 4 mA flossen über die Traverse, das Messgerät im Schutzleiter zeigte nur 2 mA. 4 Geräte = 24 mA, ein 30-mA-RCD darf ab 15 mA auslösen.
// Geräte über dem Grenzwert werden aussortiert. Gerechnet wird deshalb mit Geräten am Grenzwert: 4 * 3,5 mA = 14 mA.
// Isoliert aufstellen ist nur bei der direkten Messung im Schutzleiter nötig, der Differenzstrom erfasst jeden Weg.

const { baue, nr, einordnen, T, ROT } = window.LF2.r3.fenster;
const LILA = '#8e24aa';

// ---------- Felder ----------
const WAHL = ['beide Messverfahren richtig', 'nur Differenzstrom richtig'];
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
  n1: { o: ['der Leitungsschutzschalter', 'der RCD', 'die Schmelzsicherung'], r: 1 },
  n2: { o: ['Schutzleiter', 'Potentialausgleich', 'Neutralleiter'], r: 2 },
  n3: { o: ['über den Neutralleiter', 'zur Erde', 'über die Datenleitung'], r: 1 },
  n4: { o: ['addieren sich', 'heben sich auf', 'verteilen sich gleichmäßig auf die Geräte'], r: 0 },
  n5: { o: ['der Betriebsstrom für den Leitungsschutzschalter zu hoch war', 'das letzte Gerät einen Körperschluss hatte', 'die Summe der Einzelströme zu groß wurde', 'der Einschaltstrom des letzten Geräts zu hoch war'], r: 2 },
  n6: { o: ['zu groß', 'zu klein', 'trotzdem richtig'], r: 1 },
  w1: { o: ['Schutzleiter', 'Neutralleiter', 'Außenleiter'], r: 2 },
  w2: { o: ['Neutralleiter', 'Außenleiter', 'Schutzleiter'], r: 0 },
  w3: { o: ['Außenleiter', 'Schutzleiter', 'Neutralleiter'], r: 1 },
  w4: { o: ['der Strom, der nur bei einem Körperschluss durch den Schutzleiter fließt', 'der Strom, der im Betrieb durch den Schutzleiter fließt', 'der gesamte Strom im Außenleiter'], r: 1 },
  w5: { o: ['in Leiter 1', 'in Leiter 2', 'in Leiter 3'], r: 2 },
  w6: { o: ['Strom im Außenleiter minus Strom im Neutralleiter', 'Strom im Außenleiter minus Strom im Schutzleiter', 'Strom beim Einschalten minus Strom im Betrieb'], r: 0 },
  w7: { o: ['in der Lampe verbraucht worden', 'im Kondensator gespeichert', 'auf einem anderen Weg zur Erde geflossen'], r: 2 },
  w8: { o: ['0 mA', '6 mA', '1300 mA'], r: 0 },
  w9: { o: ['Nur dann misst das Messgerät mit Gleichspannung.', 'Nur dann fließt der Ableitstrom so wie im Betrieb.', 'Nur dann ist der Schutzleiter angeschlossen.'], r: 1 },
  w10: { o: ['Sein Messwert wird vom Schutzleiterstrom abgezogen.', 'Nur so erkennst du, ob die Isolierung in Ordnung ist.', 'Das Gerät läuft danach mit Netzspannung, dann muss der Schutzleiter sicher funktionieren.', 'Ein zu hoher Schutzleiterwiderstand würde den RCD beim Einschalten sofort auslösen.'], r: 2 },
  w11: { wert: 3.5, tol: 0.001, e: 'mA' },
  w12: { o: ['500 V Gleichspannung', 'einer ungefährlichen Prüfspannung', 'Netzspannung'], r: 2 },
  w13: { o: ['Körperschluss', 'Kurzschluss zwischen Außenleiter und Neutralleiter', 'ausgelösten RCD'], r: 0 },
  w14: { o: ['über den Neutralleiter zurück', 'durch deinen Körper zur Erde', 'durch das Messgerät zur Erde'], r: 1 },
  w15: { o: ['zu groß', 'zu klein', 'nicht verändert'], r: 1 },
  t1: { wert: 6, tol: 0.001, e: 'mA' }, t2: { wert: 6, tol: 0.001, e: 'mA' },
  t3: { wert: 2, tol: 0.001, e: 'mA' }, t4: { wert: 6, tol: 0.001, e: 'mA' },
  d1: { o: ['Der ganze Ableitstrom fließt durch den Schutzleiter.', 'Auf der Gummimatte fließt kein Ableitstrom.', 'Beide messen den Strom im Neutralleiter.'], r: 0 },
  d2: { o: ['Der Ableitstrom des Geräts wird kleiner.', 'Der Schutzleiter ist unterbrochen.', 'Ein Teil fließt über die Traverse ab und nicht durch das Messgerät.'], r: 2 },
  d3: { o: ['Die Traverse ist nicht geerdet.', 'Der Strom fehlt im Neutralleiter, egal auf welchem Weg er abfließt.', 'Das Messgerät misst zusätzlich in der Traverse.'], r: 1 },
  d4: { o: ['Beide bestimmen den Ableitstrom im Betrieb und haben denselben Grenzwert.', 'Beide messen im selben Leiter.', 'Beide zeigen bei jedem Aufbau denselben Messwert.'], r: 0 },
  d5: { o: ['wenn der Schutzleiterwiderstand zu hoch ist', 'wenn das Gerät ohne Netzspannung geprüft werden soll', 'wenn sich das Gerät nicht isoliert aufstellen lässt'], r: 2 },
  x1: { wert: 4.2, tol: 0.01, e: 'mA' },
  x2: { o: ['besteht', 'fällt durch'], r: 1 },
  x3: { wert: 24, tol: 0.01, e: 'mA' },
  x4: { wert: 4, tol: 0.001, e: 'Geräte' },
};
LAGEN.forEach(([, , r], i) => { FELDER['y' + i] = { o: WAHL, r }; });
const mit = (...b) => Object.keys(FELDER).filter(k => b.includes(k[0]));

// ---------- Schaubild ----------
// Links das Prüfgerät, dann das Kabel und der aufgeschnittene Moving Head. Oben die Traverse mit Erdverbindung oder unten die Gummimatte.
const WEG = {
  last: 'M130 232H700M700 330H384V262H130', ab: 'M130 232H410V126', pe: 'M410 126H336V420H470V384H356V292H130', traverse: 'M410 126H760V44H930V418',
};
// nummern = [[n, x, y], ...], namen = Traverse und Gummimatte beschriften
// marke = Gummimatte hervorheben
function schaubild(nummern = [], namen = true, oben = 0, marke = false) {
  const pe = 'M130 292H356V384H470', stab = Array.from({ length: 10 }, (_, i) => `L${440 + i * 54} ${i % 2 ? 26 : 62}`).join('');
  return `<svg data-schau viewBox="0 ${oben} 960 ${468 - oben}" role="img" aria-label="Aufgeschnittener Moving Head am Prüfgerät">
    <g data-t="traverse"><path d="M386 26H950M386 62H950" stroke="#8b96a1" stroke-width="9"/><path d="M400 62${stab}" fill="none" stroke="#8b96a1" stroke-width="5"/><path d="M760 126V20" stroke="#3a424b" stroke-width="13"/><path d="M738 72V14H782V72" fill="none" stroke="#3a424b" stroke-width="9"/>
      <path d="M930 62V420" stroke="#23282e" stroke-width="6"/><path d="M902 420H958M912 432H948M922 444H938" stroke="#23282e" stroke-width="5"/>${namen ? `<text x="378" y="52" text-anchor="end" font-size="21" font-weight="600" fill="${T}">geerdete Traverse</text>` : ''}</g>
    <g data-t="matte"><rect x="300" y="440" width="620" height="16" fill="#2b2f35"/>${marke ? `<rect class="puls" x="292" y="433" width="636" height="28" fill="none" stroke="#f39100" stroke-width="6"/>` : ''}${namen ? `<text x="282" y="455" text-anchor="end" font-size="21" font-weight="600" fill="${T}">Gummimatte</text>` : ''}</g>
    <rect x="336" y="126" width="544" height="294" fill="#f7f9fa" stroke="#66717c" stroke-width="13"/><rect x="380" y="426" width="40" height="14" fill="#111"/><rect x="796" y="426" width="40" height="14" fill="#111"/>
    <path d="M140 262H324" stroke="#23282e" stroke-width="112"/><path d="M150 262H316" stroke="#dfe4e8" stroke-width="92"/><rect x="316" y="200" width="32" height="124" fill="#3a424b"/>
    <path d="M130 262H384V330H700" fill="none" stroke="#1565c0" stroke-width="11"/><path d="M130 232H700" stroke="#6d3a17" stroke-width="11"/>
    <path d="${pe}" fill="none" stroke="#2e8b3d" stroke-width="11"/><path d="${pe}" fill="none" stroke="#ffe03a" stroke-width="11" stroke-dasharray="12 12"/><path d="M470 384V420" stroke="#7d8893" stroke-width="12"/><circle cx="470" cy="384" r="14" fill="#d3dae0" stroke="#3a424b" stroke-width="3"/>
    <path d="M410 232V194M410 176V130" stroke="${T}" stroke-width="7"/><path d="M378 192H442M378 176H442" stroke="${T}" stroke-width="8"/><text x="456" y="180" font-size="20" font-weight="600" fill="${T}">Kondensator</text><text x="456" y="203" font-size="20" fill="${T}">im Netzfilter</text>
    <rect x="694" y="212" width="146" height="144" fill="#39424c"/><circle data-t="lampe" cx="767" cy="262" r="26"/><text x="767" y="320" text-anchor="middle" font-size="19" fill="#fff">Lampe und</text><text x="767" y="342" text-anchor="middle" font-size="19" fill="#fff">Motoren</text>
    <rect x="6" y="150" width="134" height="168" fill="#fdd835" stroke="#3a424b" stroke-width="3"/><rect x="16" y="162" width="114" height="42" fill="#dcedc8" stroke="#3a424b" stroke-width="2"/><text data-t="wert" x="73" y="191" text-anchor="middle" font-size="23" font-weight="600" fill="${T}"></text>
    <g text-anchor="middle" fill="${T}"><text data-t="p1" x="64" y="240" font-size="17"></text><text data-t="p2" x="64" y="262" font-size="15"></text><text data-t="p3" x="64" y="280" font-size="15"></text></g>
    <g data-t="fluss"></g>
    <g fill="none" stroke="${LILA}" stroke-width="7"><g data-t="zpe"><ellipse cx="236" cy="292" rx="15" ry="20"/><path d="M236 312V356"/></g><g data-t="zdiff"><ellipse cx="236" cy="247" rx="17" ry="34"/><path d="M236 213V176"/></g></g>
    <g font-size="21" font-weight="600" fill="${LILA}"><text data-t="tpe" x="180" y="380">Messstelle</text><text data-t="tdiff" x="180" y="166">Messstelle</text></g>
    <g font-size="24" font-weight="700" fill="${ROT}"><text data-t="iab" x="456" y="156"></text><text data-t="ipe" x="372" y="366"></text><text data-t="itr" x="776" y="106"></text></g>
    ${nummern.map(n => nr(...n)).join('')}</svg>`;
}
// z = { ort: traverse | matte | offen (ohne beides), strom: aus | ac, methode: pe | diff }
function male(svg, z) {
  const t = (n) => svg.querySelector(`[data-t="${n}"]`), zeige = (n, x) => { t(n).style.display = x ? '' : 'none'; };
  const ac = z.strom === 'ac', trav = z.ort === 'traverse', pe = z.methode === 'pe', diff = z.methode === 'diff';
  zeige('traverse', trav); zeige('matte', z.ort === 'matte');
  zeige('zpe', pe); zeige('tpe', pe); zeige('zdiff', diff); zeige('tdiff', diff);
  t('lampe').setAttribute('fill', ac ? '#fff3b0' : '#66717c');
  t('wert').textContent = ac ? (pe && trav ? '2 mA' : '6 mA') : '';
  [t('p1').textContent, t('p2').textContent, t('p3').textContent] = ac ? ['230 V', 'Wechsel-', 'spannung'] : ['', '', ''];
  t('iab').textContent = ac ? '6 mA' : ''; t('ipe').textContent = ac ? (trav ? '2 mA' : '6 mA') : ''; t('itr').textContent = ac && trav ? '4 mA' : '';
  // schmaler als die Leiter, damit deren Farben für die Abfrage sichtbar bleiben
  const rot = (d) => `<path class="fehler" style="stroke-width:5" d="${d}"/><path class="strom schnell" style="stroke-width:2.5" d="${d}"/>`;
  t('fluss').innerHTML = ac ? rot(WEG.pe) + (trav ? rot(WEG.traverse) : '') + rot(WEG.ab) + `<path class="strom" d="${WEG.last}"/>` : '';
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
// wie = Erklärung über dem Bild
const bildHtml = (k, titel, bild, aufgaben, frei, wie = '') => `<div data-bild="${k}"><h3>${titel}</h3>${wie && `<p class="wie">${wie}</p>`}${bild}<div class="tun"><button data-an></button></div><p class="sagt" role="status"></p><fieldset data-aufg="${k}"${frei ? '' : ' disabled'}>${aufgaben}</fieldset></div>`;

// ---------- Seite 1 ----------
// Abgeschalteter RCD, ohne Namen: Hebel unten auf 0, Prüftaste und Bemessungsfehlerstrom verraten ihn
const rcdBild = `<svg class="piktogramm" style="max-width:230px" viewBox="0 0 230 300" role="img" aria-label="Schutzgerät im Verteiler mit Prüftaste und Aufdruck 0,03 A, der Hebel steht unten auf 0">
  <path d="M0 128H230M0 172H230" stroke="#aab3bc" stroke-width="9"/><rect x="25" y="8" width="180" height="284" fill="#f7f9fa" stroke="#3a424b" stroke-width="4"/>
  <path d="M25 58H205M25 242H205" stroke="#c3cbd3" stroke-width="3"/>${[[70, 33], [160, 33], [70, 267], [160, 267]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="#aab3bc" stroke="#3a424b" stroke-width="3"/><path d="M${x - 9} ${y}H${x + 9}" stroke="#3a424b" stroke-width="3"/>`).join('')}
  <rect x="44" y="76" width="52" height="148" fill="#cfd6dd" stroke="#3a424b" stroke-width="3"/><rect x="38" y="170" width="64" height="46" fill="#1565c0" stroke="#3a424b" stroke-width="3"/>
  <text x="70" y="106" text-anchor="middle" font-size="22" font-weight="600" fill="${T}">I</text><text x="70" y="201" text-anchor="middle" font-size="24" font-weight="600" fill="#fff">0</text>
  <text x="116" y="94" font-size="20" font-weight="600" fill="${T}">I<tspan font-size="14" dy="5">Δn</tspan></text><text x="116" y="120" font-size="20" font-weight="600" fill="${T}">0,03 A</text>
  <rect x="122" y="150" width="44" height="40" fill="#ffc62b" stroke="#3a424b" stroke-width="3"/><text x="144" y="178" text-anchor="middle" font-size="22" font-weight="600" fill="${T}">T</text><text x="144" y="212" text-anchor="middle" font-size="16" fill="${T}">Prüftaste</text></svg>`;
const lueckentext = ({ feld }) => `<div class="text">${rcdBild}
  <p>Du hast die Moving Heads in zwei verschiedenen Reihenfolgen eingeschaltet. Beide Male hat erst beim letzten Gerät ${feld('n1')} abgeschaltet und die Bühne war dunkel. Er vergleicht den Strom im Außenleiter mit dem Strom im ${feld('n2')}. Sind beide nicht mehr gleich groß, fließt ein Teil des Stroms auf einem anderen Weg zurück.</p>
  <p>Aber die Messung des Schutzleiterwiderstands war in Ordnung. Und hätte einer der Moving Heads einen Körperschluss gehabt, wäre die Einschaltreihenfolge egal gewesen: Der RCD hätte beim defekten Gerät sofort ausgelöst. Wieso löst der RCD trotzdem aus?</p>
  <p>In jedem Moving Head und in vielen anderen Geräten fließt im Betrieb ein kleiner Strom ${feld('n3')} ab. Hängen mehrere Geräte am selben RCD, dann ${feld('n4')} diese Ströme. Jedes Gerät für sich konntest du einschalten. Erst beim letzten wurde es dunkel, weil ${feld('n5')}.</p>
  <p>Laut Prüfprotokoll haben alle Moving Heads bestanden. Sie wurden geprüft, während sie an der geerdeten Traverse hingen. Ein Teil des Stroms ist dabei über die Traverse zur Erde abgeflossen, ohne dass er gemessen wurde. Der Messwert im Protokoll war dadurch ${feld('n6')}.</p></div>`;

// ---------- Seite 3: Messverfahren ----------
const VERFAHREN = [
  { z: { ort: 'matte', strom: 'ac', methode: 'pe' }, knopf: 'Schutzleiterstrom messen', vorher: 'Der Moving Head steht isoliert auf einer Gummimatte. Er ist angeschlossen, aber noch ohne Strom.',
    text: 'Der Moving Head läuft. Über den Kondensator fließen 6 mA auf das Gehäuse und durch den Schutzleiter zur Erde. Genau dort sitzt die Messstelle. Das Messgerät zeigt 6 mA.' },
  { z: { ort: 'offen', strom: 'ac', methode: 'diff' }, knopf: 'Differenzstrom messen', vorher: 'Derselbe Moving Head, aber eine andere Messstelle.',
    text: 'Der Moving Head läuft. Im Außenleiter fließen 1,306 A hin, im Neutralleiter kommen nur 1,300 A zurück. Das Messgerät zeigt den Unterschied, also 6 mA.' },
];
const verfahren = ({ feld, zeile, stand }) => { const g = stand().gespielt; return `<div class="abschnitt"><p>Am Netzeingang vieler Geräte sitzt ein Netzfilter, das Störungen abfängt. Darin verbindet ein Kondensator den Außenleiter mit dem Gehäuse. Wechselstrom kommt durch den Kondensator hindurch. Deshalb fließt bei solchen Geräten im Betrieb immer ein kleiner Strom zur Erde ab, der Ableitstrom.</p>
    <p>Mit der Messung prüfst du, ob dieser Ableitstrom klein genug ist. Bei Schutzklasse I sind weniger als ${feld('w11')} erlaubt. Dafür gibt es zwei Messverfahren.</p>
    <div class="warnung" role="note"><svg viewBox="0 0 64 58" aria-hidden="true"><path d="M32 3L62 55H2Z" fill="#ffd600" stroke="#111" stroke-width="4" stroke-linejoin="round"/><path d="M36 15L24 35H32L28 49L41 29H33Z" fill="#111"/></svg><div><strong>Lebensgefahr: Fass das Gerät während der Messung auf keinen Fall an!</strong>Das gilt für beide Messverfahren und für alle Metallteile, die mit dem Gerät verbunden sind.</div></div>
    <h3>Warum darfst du das Gerät nicht anfassen?</h3>
    <p style="line-height:2.05">Das Gerät läuft bei der Messung mit ${feld('w12')}. Hat es einen ${feld('w13')}, kann das Gehäuse unter Spannung stehen. Ist dann auch noch der Schutzleiter unterbrochen und du fasst das Gehäuse an, fließt der Strom ${feld('w14')}. Auch bei einem Gerät ohne Fehler stört die Berührung die Messung des Schutzleiterstroms: Ein Teil des Stroms kann über dich abfließen, der Messwert ist dann ${feld('w15')}.</p></div><div class="paar">
  ${bildHtml(0, 'Schutzleiterstrom', schaubild([[1, 170, 232], [2, 285, 262], [3, 190, 292]], false, 100), zeile(1, 'w1') + zeile(2, 'w2') + zeile(3, 'w3') + zeile('', 'w5', 'Das Messgerät misst den Strom') + zeile('', 'w4', 'Der Schutzleiterstrom ist'), g[0],
    'Das Messgerät misst direkt an einer Stelle: Es zeigt den Strom, der vom Gehäuse durch den Schutzleiter zur Erde fließt. Das Gerät muss dafür isoliert aufgestellt sein und darf nichts Geerdetes berühren.')}
  ${bildHtml(1, 'Differenzstrom', schaubild([], false, 100), zeile('', 'w6', 'Der Differenzstrom ist') + zeile('', 'w7', 'Der Strom, der im Neutralleiter fehlt, ist') + zeile('', 'w8', 'Ohne Ableitstrom zeigt das Messgerät'), g[1],
    'Das Messgerät misst an Außenleiter und Neutralleiter zusammen: Es vergleicht den Strom, der hinfließt, mit dem Strom, der zurückkommt. Das Gerät muss dafür nicht isoliert stehen.')}</div>
  <fieldset data-aufg="2" class="fragen" style="margin-top:26px"${g[0] && g[1] ? '' : ' disabled'}>${zeile('', 'w9', 'Warum läuft das Gerät bei beiden Messungen mit Netzspannung?')}${zeile('', 'w10', 'Warum misst du vorher den Schutzleiterwiderstand?')}</fieldset>`; };

// ---------- Seite 4: Messaufbau ----------
// Die Texte verraten den Grund für den falschen Messwert nicht, danach fragt der Freitext.
const AUFBAU = [
  { z: { ort: 'traverse', strom: 'ac', methode: 'pe' }, knopf: 'Schutzleiterstrom messen', vorher: 'So wurden die Moving Heads geprüft.',
    text: 'Das Messgerät zeigt 2 mA. Im Gerät fließen aber 6 mA über den Kondensator ab.' },
  { z: { ort: 'matte', strom: 'ac', methode: 'pe' }, knopf: 'Schutzleiterstrom messen', vorher: 'Derselbe Moving Head berührt jetzt nichts Geerdetes mehr.',
    text: 'Das Messgerät zeigt 6 mA. Im Gerät fließen auch 6 mA über den Kondensator ab.' },
];
const aufbau = ({ freitext, stand }) => { const g = stand().gespielt; return `<div class="abschnitt"><p>Bei der Prüfung der Moving Heads wurde der Schutzleiterstrom gemessen. Das Messverfahren war richtig, der Aufbau war falsch.</p></div><div class="paar">
  ${bildHtml(0, 'Falscher Aufbau: Schutzleiterstrommessung an geerdeter Traverse', schaubild(), freitext('Beschreibe in eigenen Worten <b>(ohne KI!)</b> anhand der Abbildung, wieso der angezeigte Messwert hier verfälscht ist.'), g[2], '<b>Der Moving Head hängt an der geerdeten Traverse.</b>')}
  ${bildHtml(1, 'Richtiger Aufbau: Schutzleiterstrommessung auf isolierender Unterlage', schaubild([], true, 0, true), freitext('Erkläre in eigenen Worten <b>(ohne KI!)</b>, wieso die Messung mit einer isolierenden Unterlage durchgeführt werden muss.', 'frei2'), g[3], '<b>Der Moving Head steht jetzt auf einer isolierenden Gummimatte.</b>')}</div>`; };

// ---------- Seite 5: Vergleich ----------
// Messungen der Reihe nach: messen, Wert ablesen, selbst eintragen, prüfen. Mit dem richtigen Wert startet der Prüfknopf gleich die nächste Messung.
const METHODEN = [['pe', 'Schutzleiterstrom messen'], ['diff', 'Differenzstrom messen']], ORTE = [['matte', 'isoliert auf der Gummimatte'], ['traverse', 'an der geerdeten Traverse']];
const SCHRITTE = [['matte', 'pe', 't1'], ['matte', 'diff', 't2'], ['traverse', 'pe', 't3'], ['traverse', 'diff', 't4']];
const PLATZ = 4;                          // stand().gespielt[4] = alle Messwerte richtig eingetragen, stand().extra.schritt = Anzahl der richtigen
const vergleich = ({ feld, zeile, stand }) => `<div class="abschnitt"><p>Hier misst du am selben Moving Head mit beiden Verfahren, erst isoliert aufgestellt und dann an der geerdeten Traverse.<b class="tu">Miss, lies den Messwert am Messgerät ab und trage ihn in die Tabelle ein. Die Messwerte kommen einer nach dem anderen: Überprüfe jeden Messwert, erst dann folgt die nächste Messung.</b></p></div>
  <div class="paar abzweig"><div>${schaubild()}<div class="tun">${METHODEN.map(([m, t]) => `<button data-methode="${m}">${t}</button>`).join('')}<button data-ort></button></div><p class="sagt" role="status"></p></div>
    <div><table class="klassen"><tr><th>Aufbau</th><th>Schutzleiterstrom</th><th>Differenzstrom</th></tr>${ORTE.map(([o, t]) => `<tr><td>${t}</td>${SCHRITTE.filter(x => x[0] === o).map(x => `<td style="white-space:nowrap">${feld(x[2])}</td>`).join('')}</tr>`).join('')}</table>
      <div class="tun" style="align-items:center"><button data-wert></button><span data-wertstatus role="status"></span></div></div></div>
  <fieldset data-aufg="0" style="margin-top:26px"${stand().gespielt[PLATZ] ? '' : ' disabled'}><div class="fragen">${zeile('', 'd1', 'Warum zeigen beide Verfahren auf der Gummimatte denselben Wert?')}${zeile('', 'd2', 'Warum ist der gemessene Schutzleiterstrom an der Traverse kleiner?')}${zeile('', 'd3', 'Warum bleibt der Differenzstrom an der Traverse gleich?')}${zeile('', 'd4', 'Warum darfst du dir eines der beiden Verfahren aussuchen?')}${zeile('', 'd5', 'Wann nimmst du besser den Differenzstrom?')}</div></fieldset>`;
function vergleichStart(h) {
  const { el, stand, speichere } = h, svg = el.querySelector('[data-schau]'), sagt = el.querySelector('.sagt'), ortKnopf = el.querySelector('[data-ort]');
  const pruefKnopf = el.querySelector('[data-wert]'), status = el.querySelector('[data-wertstatus]'), eingabe = (id) => el.querySelector(`[data-f="${id}"]`);
  const schritt = () => stand().extra.schritt || 0;
  const z = { ort: (SCHRITTE[schritt()] || SCHRITTE[0])[0], strom: 'aus', methode: null };
  const steht = () => z.ort === 'matte' ? 'Der Moving Head steht auf der Gummimatte.' : 'Der Moving Head hängt an der geerdeten Traverse.';
  // Der Prüfknopf blinkt, sobald ein Messwert eingetragen ist
  const blinke = () => { const dran = SCHRITTE[schritt()]; pruefKnopf.classList.toggle('blinkt', !!dran && !pruefKnopf.disabled && eingabe(dran[2]).value.trim() !== ''); };
  const zeige = (text, tu = '') => {
    const n = schritt(), dran = SCHRITTE[n], gemessen = !!dran && z.ort === dran[0] && z.methode === dran[1];
    male(svg, z); sagt.innerHTML = text + (tu && `<b class="tu">${tu}</b>`);
    ortKnopf.textContent = z.ort === 'matte' ? 'An die Traverse hängen' : 'Auf die Gummimatte stellen';
    ortKnopf.disabled = !!dran && z.ort === dran[0]; ortKnopf.classList.toggle('blinkt', !!dran && z.ort !== dran[0]);
    el.querySelectorAll('[data-methode]').forEach(b => {
      const jetzt = !!dran && z.ort === dran[0] && b.dataset.methode === dran[1];
      b.disabled = !!dran && !jetzt; b.classList.toggle('blinkt', jetzt && !gemessen);
    });
    SCHRITTE.forEach(([, , id], i) => { eingabe(id).disabled = i !== n || !gemessen; });
    pruefKnopf.disabled = !gemessen; pruefKnopf.hidden = !dran;
    pruefKnopf.textContent = n < SCHRITTE.length - 1 ? 'Messwert prüfen und nächste Messung durchführen' : 'Messwert prüfen';
    blinke();
    h.freigeben([!!stand().gespielt[PLATZ]]);
  };
  const messe = (methode, vorweg = '') => {
    z.methode = methode; z.strom = 'ac';
    zeige(vorweg + (z.methode === 'pe' ? 'Die Messstelle liegt am Schutzleiter.' : 'Die Messstelle umfasst Außenleiter und Neutralleiter gemeinsam.'), SCHRITTE[schritt()] ? 'Trage den Messwert in die Tabelle ein und prüfe ihn.' : '');
    const dran = SCHRITTE[schritt()]; if (dran) eingabe(dran[2]).focus({ preventScroll: true });
  };
  el.querySelectorAll('[data-methode]').forEach(b => { b.onclick = () => { status.textContent = ''; messe(b.dataset.methode); }; });
  ortKnopf.onclick = () => { z.ort = z.ort === 'matte' ? 'traverse' : 'matte'; z.strom = 'aus'; z.methode = null; status.textContent = ''; zeige(steht(), SCHRITTE[schritt()] ? 'Miss den Schutzleiterstrom.' : ''); };
  pruefKnopf.onclick = () => {
    const n = schritt(), id = SCHRITTE[n][2], r = h.pruefe([id])[id];
    if (r !== 'ok') { status.textContent = r === 'leer' ? 'Trage zuerst den Messwert ein.' : 'Das stimmt noch nicht. Lies die Anzeige am Messgerät ab.'; return; }
    const s = stand(); s.extra.schritt = n + 1; if (n + 1 === SCHRITTE.length) s.gespielt[PLATZ] = true; speichere(s);
    const weiter = SCHRITTE[n + 1];
    if (!weiter) { status.textContent = 'Richtig. Alle Messwerte sind eingetragen.'; zeige('Alle Messwerte stehen in der Tabelle.', 'Vergleiche die Messwerte und beantworte die Fragen.'); return; }
    const umgehaengt = z.ort !== weiter[0]; z.ort = weiter[0];
    status.textContent = `Richtig. Jetzt wird der ${weiter[1] === 'pe' ? 'Schutzleiterstrom' : 'Differenzstrom'}${umgehaengt ? ' an der Traverse' : ''} gemessen.`;
    messe(weiter[1], umgehaengt ? 'Der Moving Head hängt jetzt an der geerdeten Traverse. ' : '');
  };
  SCHRITTE.forEach(([, , id], i) => { eingabe(id).onkeydown = (e) => { if (e.key === 'Enter' && !pruefKnopf.disabled) pruefKnopf.click(); }; eingabe(id).addEventListener('input', blinke); if (i < schritt()) h.pruefe([id]); });
  zeige(steht(), ['Miss zuerst den Schutzleiterstrom.', 'Miss jetzt den Differenzstrom.', 'Miss den Schutzleiterstrom.', 'Miss jetzt den Differenzstrom.'][schritt()] || '');
}
const vergleichDruck = ({ el, stand }) => male(el.querySelector('[data-schau]'), { ort: 'traverse', strom: stand().gespielt[PLATZ] ? 'ac' : 'aus', methode: 'diff' });

// ---------- Seite 6 ----------
const anwenden = (h) => { const { feld } = h; return `<div class="abschnitt"><h3>Welches Messverfahren passt?</h3><p>Die Geräte werden dort geprüft, wo sie gerade stehen oder hängen.<b class="tu">Kreuze an, welches Messverfahren den ganzen Ableitstrom zeigt.</b></p>${einordnen.html(h, 'y', ['Gerät', ...WAHL], LAGEN)}</div>
  <div class="rechnung">
    <div><div><h3>Differenzstrom berechnen</h3><p>An einem Scheinwerfer mit Schutzklasse I misst du im Außenleiter 1,3042 A und im Neutralleiter 1,3000 A. Erlaubt sind weniger als 3,5 mA.<b class="tu">Berechne den Differenzstrom und entscheide.</b></p><details><summary>Formel</summary>Differenzstrom = Strom im Außenleiter − Strom im Neutralleiter, 1 A = 1000 mA</details></div><div class="erg">${feld('x1')}<small>Das Gerät ${feld('x2')}</small></div></div>
    <div><div><h3>Ableitstrom auf der Bühne</h3><p>Auf der Bühne waren 4 Moving Heads mit je 6 mA Ableitstrom an einem RCD mit 30 mA angeschlossen.<b class="tu">Berechne den gesamten Ableitstrom.</b></p></div><div class="erg">${feld('x3')}</div></div>
    <div><div><h3>Geräte am Grenzwert</h3><p>Die Moving Heads liegen über dem Grenzwert. Sie werden aussortiert und dürfen nicht mehr benutzt werden. Aber auch bei Geräten, die bestanden haben, addieren sich die Ableitströme. Ein RCD mit 30 mA darf schon ab 15 mA auslösen. Rechne mit Geräten, die gerade noch bestehen, also mit rund 3,5 mA je Gerät.<b class="tu">Berechne, wie viele dieser Geräte du höchstens an den RCD anschließen kannst, damit er sicher nicht auslöst.</b></p></div><div class="erg"><small>höchstens</small>${feld('x4')}</div></div>
  </div>`; };

// Version 3: neue Auswahlmöglichkeiten, Leiter nur noch einmal abgefragt, Freitexte auf der Seite Messaufbau.
// Aus Version 2 bleiben die gelöste Messung, die Seite Anwenden und die Messwerte im Vergleich, die übrigen Seiten gelten wieder als ungelöst.
function migriere(alt, neu, merke) {
  const s = { ...neu, unfall: !!alt.unfall, war: !!alt.war };
  if (alt.v !== 1 && alt.v !== 2) return s;
  if (alt.werte?.frei) merke('');
  if (alt.werte?.frei2) merke('', 'frei2');
  const g = Array.isArray(alt.geloest) ? alt.geloest : [], v2 = alt.v === 2;
  return { ...s, geloest: [false, !!g[1], false, false, false, v2 && !!g[5]], treffer: alt.treffer || [], sperreBis: alt.sperreBis || 0,
    gespielt: v2 ? alt.gespielt || [] : [], extra: v2 ? alt.extra || {} : {},
    werte: v2 ? Object.fromEntries(Object.entries(alt.werte || {}).filter(([k]) => /^[txy]\d$/.test(k))) : {} };
}

window.LF2.r3.ableitstrom = baue({
  id: 'ableitstrom', titel: 'Schutzleiterstrom und Differenzstrom', datei: 'Schutzleiterstrom_Differenzstrom', version: 3, migriere, felder: FELDER,
  zaehler: { blackouts: 0, lueckentext: 0, messung: 0, verfahren: 0, aufbau: 0, vergleich: 0, anwenden: 0 }, unfallZaehler: 'blackouts',
  seiten: [
    { titel: 'Warum war es plötzlich dunkel?', kurz: 'Blackout', zaehler: 'lueckentext', felder: mit('n'), html: lueckentext },
    { titel: 'Welche Messung wurde falsch durchgeführt?', kurz: 'Messung', zaehler: 'messung', felder: [], messung: {
      richtig: [2], text: 'Die Moving Heads haben Schutzklasse I. Laut Protokoll wurde jede nötige Messung durchgeführt. Eine davon wurde aber falsch durchgeführt, weil die Geräte dabei an der geerdeten Traverse hingen. Der Messwert war dadurch zu klein. Es ist die Messung, die zeigen soll, wie viel Strom im laufenden Betrieb aus dem Gerät zur Erde abfließt.<b class="tu">Klicke die falsch durchgeführte Messung im Ablaufdiagramm an.</b>',
      binde: 'Hier wurde der Schutzleiterstrom gemessen, aber mit falschem Aufbau. Ein Teil des Stroms floss über die geerdete Traverse ab und wurde nicht gemessen. Richtig gemessen wären die Moving Heads durchgefallen. Im selben Feld steht auch der Differenzstrom. Beide Messverfahren lernst du jetzt kennen.' } },
    { titel: 'Schutzleiterstrom und Differenzstrom messen', kurz: 'Messverfahren', zaehler: 'verfahren', felder: mit('w'), html: verfahren, gespielt: [0, 1], start: (h) => zweiBilder(h, VERFAHREN, 0), druck: druckZwei(VERFAHREN, 0), muster: (s) => { s.gespielt[0] = s.gespielt[1] = true; } },
    { titel: 'Messaufbau beim Messen des Schutzleiterstroms', kurz: 'Messaufbau', zaehler: 'aufbau', felder: [], frei: ['frei', 'frei2'], html: aufbau, gespielt: [2, 3], start: (h) => zweiBilder(h, AUFBAU, 2), druck: druckZwei(AUFBAU, 2), muster: (s) => { s.gespielt[2] = s.gespielt[3] = true; } },
    { titel: 'Schutzleiterstrom vs. Differenzstrom', kurz: 'Vergleich', zaehler: 'vergleich', felder: mit('t', 'd'), html: vergleich, gespielt: [PLATZ], start: vergleichStart, druck: vergleichDruck,
      leeren: (s) => { s.extra = {}; }, muster: (s) => { s.gespielt[PLATZ] = true; s.extra.schritt = SCHRITTE.length; } },
    { titel: 'Messverfahren auswählen und Ableitströme berechnen', kurz: 'Anwenden', zaehler: 'anwenden', felder: mit('x', 'y'), html: anwenden, start: einordnen.start },
  ],
});
})();
