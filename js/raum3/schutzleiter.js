(() => {
// Raum 3, Station Schutzleiterwiderstand: Fenster nach dem Stromschlag mit den Seiten
// 1 Lückentext, 2 Messung im Ablaufdiagramm anklicken, 3 Schaubild (Schutzleiter in Ordnung / defekt), 4 Grenzwert berechnen.

const { baue, nr, de, T, ROT } = window.LF2.r3.fenster;   // js/raum3/fenster.js: Aufbau, Spielstand, Zähler, Debug

// ---------- Felder ----------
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
  l10: { o: ['zu gut leitete', 'nicht ausreichend durchgängig war', 'den ganzen Strom zum RCD zurückführte'], r: 1 },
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
// ---------- Schaubild ----------
// Aufgeschnittener Scheinwerfer auf dem Case. Links der Verteiler mit RCD und Schutzleiterklemme. Alle drei Leiter laufen
// in einem Kabel in den Scheinwerfer, der Schutzleiter dort am Gehäuseboden entlang bis zur Klemme am Gehäuse.
const WEG = {
  hin: 'M130 182H346C376 182 372 116 400 108C428 116 424 182 452 182H472', rueck: 'M472 212H130',
  pe: 'M130 182H346C376 182 372 116 400 108V100H605V336H505V304H380Q366 304 366 290V256Q366 242 352 242H130',
  rest: 'M400 108V100H605V336H505V304H380Q366 304 366 290V256Q366 242 352 242H130',
  mensch: 'M130 182H346C376 182 372 116 400 108V100H605V168H757L780 190V310L768 330V470H78V252',
};
// piktogramm = nur der Scheinwerfer mit dem Körperschluss, ohne Nummern und Mensch (Seite 1)
function schaubild(kaputt, piktogramm = false) {
  const peWeg = 'M130 242H352Q366 242 366 256V290Q366 304 380 304H505';
  // Rost und Grünspan auf den letzten Zentimetern des Schutzleiters und an der Klemme
  const rost = [[436, 301, 5], [449, 307, 6], [462, 300, 7], [475, 306, 8], [487, 299, 7], [496, 312, 7], [515, 296, 7], [518, 311, 6], [502, 293, 5], [508, 326, 7]]
    .map(([x, y, r], i) => `<path d="M${Array.from({ length: 9 }, (_, k) => { const a = k * Math.PI * 2 / 9, q = r * (0.72 + ((i * 7 + k * 5) % 6) / 11); return `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join('L')}Z" fill="${['#8a3f14', '#b5581c', '#5f2a10', '#4f9a86'][i % 4]}"/>`).join('');
  return `<svg ${piktogramm ? 'class="piktogramm" viewBox="296 40 376 312" role="img" aria-label="Aufgeschnittener Scheinwerfer, der braune Leiter berührt das Metallgehäuse"' : `viewBox="0 0 960 520" role="img" aria-label="Aufgeschnittener Scheinwerfer mit Körperschluss, Schutzleiter ${kaputt ? 'korrodiert' : 'in Ordnung'}"`}>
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
    ${piktogramm ? '' : kaputt ? nr(6, 470, 268) + nr(7, 540, 74) + nr(8, 846, 234) : nr(1, 185, 182) + nr(2, 235, 212) + nr(3, 285, 242) + nr(4, 78, 98) + nr(5, 448, 70)}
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
    + `<path class="strom" d="${WEG.hin}"/><path class="strom" d="${WEG.rueck}"/>`
    + (kaputt ? `<path class="rest" d="${WEG.rest}"/><path class="rest kern" d="${WEG.rest}"/><text x="377" y="284" font-size="18" font-weight="600" fill="${ROT}">&lt; 30 mA</text>` : ''); // korrodiert, nicht abgerissen: ein winziger Strom fließt trotzdem ab
  t('u').textContent = werte ? (heiss ? '230 V' : z.an ? '' : '0 V') : '';
  t('i').textContent = !werte ? '' : !z.an ? 'L 0 A, N 0 A' : !fehler ? 'L 4,35 A, N 4,35 A' : kaputt ? 'L 4,58 A, N 4,35 A' : 'L über 100 A, N 4,35 A';
  t('d').textContent = !werte || !z.an ? '' : !fehler ? `Differenz ${kaputt ? 2 : 0} mA` : kaputt ? 'Differenz 232 mA' : 'Differenz über 100 A';
}

// ---------- Seiten ----------
// Strom einschalten, der RCD löst verlangsamt aus. Die Aufgaben darunter werden erst nach dem Durchspielen frei.
function schaubilder({ el, uhren, stand, speichere, freigeben: frei }) {
  const freigeben = () => { const [a, b] = stand().gespielt; frei([a, b, a && b]); };
  const werte = stand().geloest[2];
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
  freigeben();
}
// Seite 4: Diagramm erst nach der Lösung, es würde den Grenzwert verraten.
// Fehlerstrom = 230 V / (1,3 Ω übrige Fehlerschleife + Schutzleiter). B16 löst ab 80 A sicher sofort aus, ab 23,2 A verspätet, der RCD sicher ab 30 mA.
function fazit({ el }) {
  const LI = 190, RE = 1070, MAX = 5, REST = 1.3;
  const X = (r) => LI + (Math.log10(r) + 1) / (MAX + 1) * (RE - LI), Y = (u) => 200 - u / 230 * 150, U = (r) => 230 * r / (REST + r);
  const bis = (i) => 230 / i - REST;     // Schutzleiterwiderstand, bei dem der Fehlerstrom i fließt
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
  koerperstrom(ziel);
}
// Zeit-Strom-Diagramm für 50 Hz, linke Hand zu den Füßen (VDE V 0140-479-1), nach dem Lehrbuch nachgezeichnet.
// Kurven als [mA, s]: b = Loslassschwelle, c1 bis c3 = Flimmerschwelle und die Grenzen von AC-4-1 bis AC-4-3
const KURVEN = {
  b: [[5, 10], [5, 7], [200, 0.01]],
  c1: [[37, 10], [37.2, 5], [39.7, 2.6], [43.8, 1.5], [49.6, 0.95], [61, 0.66], [85, 0.51], [139, 0.45], [193, 0.39], [280, 0.3], [374, 0.2], [434, 0.127], [463, 0.061], [471, 0.022], [487, 0.01]],
  c2: [[49.6, 10], [51.7, 5], [56.2, 2.4], [63.5, 1.38], [75, 0.91], [94, 0.69], [123, 0.6], [193, 0.53], [292, 0.42], [441, 0.29], [614, 0.167], [773, 0.088], [890, 0.042], [966, 0.02], [1000, 0.01]],
  c3: [[78, 10], [81, 5], [91, 2.6], [107, 1.5], [133, 1], [171, 0.81], [228, 0.74], [345, 0.63], [521, 0.48], [724, 0.33], [967, 0.2], [1190, 0.106], [1380, 0.046], [1500, 0.02], [1590, 0.01]],
};
// Einwirkdauer, ab der eine Kurve beim Strom i (mA) überschritten ist, sonst null
function dauerBei(kurve, i) {
  for (let k = 1; k < kurve.length; k++) {
    const [i0, t0] = kurve[k - 1], [i1, t1] = kurve[k];
    if (i >= i0 && i <= i1 && i1 > i0) return t0 * (t1 / t0) ** (Math.log(i / i0) / Math.log(i1 / i0));
  }
  return null;
}
function koerperstrom(ziel) {
  const LI = 100, RE = 1070, OB = 64, UN = 374, IMAX = 5000;
  const X = (i) => LI + (Math.log10(i) + 1) / (Math.log10(IMAX) + 1) * (RE - LI), Y = (t) => OB + (1 - Math.log10(t)) / 3 * (UN - OB);
  const weich = (p) => p.map((q, k) => {     // Catmull-Rom durch alle Punkte
    if (!k) return `${q[0]} ${q[1]}`;
    const a = p[k - 2] || p[k - 1], b = p[k - 1], d = p[k + 1] || q;
    return `C${b[0] + (q[0] - a[0]) / 6} ${b[1] + (q[1] - a[1]) / 6} ${q[0] - (d[0] - b[0]) / 6} ${q[1] - (d[1] - b[1]) / 6} ${q[0]} ${q[1]}`;
  }).join('');
  const punkte = (k) => KURVEN[k].map(([i, t]) => [X(i), Y(t)]);
  const linie = { b: punkte('b').map(q => q.join(' ')).join('L'), c1: weich(punkte('c1')), c2: weich(punkte('c2')), c3: weich(punkte('c3')) };
  // Jede Fläche reicht von ihrer Grenzkurve bis zum rechten Rand, die nächste liegt darüber
  const flaeche = (d, farbe) => `<path d="M${d}L${RE} ${UN}V${OB}Z" fill="${farbe}"/>`;
  const gerade = (i) => `${X(i)} ${OB}V${UN}`;
  const grenze = (d) => `<path d="M${d}" fill="none" stroke="${T}" stroke-width="3"/>`;
  const name = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="600">${t}</text>`;
  const kopf = (x, a, b, anker = 'middle') => `<text x="${x}" y="22" text-anchor="${anker}">${a}<tspan x="${x}" dy="20">${b}</tspan></text>`;
  const zeit = (t) => t >= 1 ? de(t, 0) + ' s' : t >= 0.1 ? de(t, 1) + ' s' : de(t, 2) + ' s';
  const box = document.createElement('div');
  box.innerHTML = `<h3 style="margin-top:44px">Ab wann ist der Strom tödlich?</h3><p style="margin:0;max-width:52em">Das hängt davon ab, wie viel Strom durch deinen Körper fließt und wie lange. Als Faustregel gelten Wechselströme ab 50 mA als lebensgefährlich. Bei einem Körperwiderstand von 1 kΩ reichen dafür 50 V.<b class="tu">Verschiebe den Regler von 0 V bis 230 V und beobachte, wie sich der Strom durch deinen Körper verändert.</b></p>
    <div class="werte"><div><span>Berührungsspannung</span><strong data-ku></strong></div><div><span>Körperwiderstand</span><strong>1 kΩ</strong></div><div><span>Strom durch den Körper</span><strong data-ki></strong></div></div>
    <p data-kw role="status" style="font-size:19px;font-weight:600;margin:0 0 10px;min-height:1.6em"></p>
    <div class="kurve"><div><div style="display:flex;gap:14px;align-items:center;margin:0 ${30 / 11}% 10px ${LI / 11}%"><span>0 V</span><input type="range" min="0" max="230" step="1" value="0" aria-label="Berührungsspannung in Volt" style="flex:1;min-width:0"><span>230 V</span></div>
      <svg viewBox="0 0 1100 436" font-size="16" fill="${T}" role="img" aria-label="Zeit-Strom-Diagramm mit den Wirkungsbereichen AC-1 bis AC-4">
      <rect x="${LI}" y="${OB}" width="${RE - LI}" height="${UN - OB}" fill="#7db2e3"/>
      ${flaeche(gerade(0.5), '#c6def5')}${flaeche(linie.b, '#e8f5fd')}${flaeche(linie.c1, '#fde0d3')}${flaeche(linie.c2, '#fac5ab')}${flaeche(linie.c3, '#f5a283')}${flaeche(gerade(2000), '#ee7453')}
      ${[0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].map(i => `<path d="M${gerade(i)}" stroke="${T}" stroke-opacity=".28"/><text x="${X(i)}" y="${UN + 24}" text-anchor="middle">${String(i).replace('.', ',')}</text>`).join('')}
      ${[10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01].map(t => `<path d="M${LI} ${Y(t)}H${RE}" stroke="${T}" stroke-opacity=".28"/><text x="${LI - 10}" y="${Y(t) + 5}" text-anchor="end">${String(t).replace('.', ',')}</text>`).join('')}
      ${grenze(gerade(0.5))}${grenze(linie.b)}${grenze(linie.c1)}${grenze(linie.c2)}${grenze(linie.c3)}${grenze(gerade(2000))}
      ${[0.5, 5, 37].map(i => `<circle cx="${X(i)}" cy="${OB}" r="6"/>`).join('')}
      ${kopf(X(0.5), 'Wahrnehmbarkeits-', 'schwelle')}${kopf(X(5), 'Loslass-', 'schwelle')}${kopf(X(37), 'Flimmer-', 'schwelle')}${kopf(RE, 'Herz- und', 'Atemstillstand', 'end')}
      ${name((X(0.1) + X(0.5)) / 2, 226, 'AC-1')}${name(X(3), 226, 'AC-2')}${name(X(140), Y(0.13), 'AC-3')}${name((X(2000) + RE) / 2, 226, 'AC-4')}
      <path d="M${X(42)} ${Y(3)}L${X(190)} 108M${X(68)} ${Y(2.2)}L${X(190)} 134" stroke="${T}" stroke-width="1.5"/>
      <text x="${X(200)}" y="113" font-weight="600">AC-4-1</text><text x="${X(200)}" y="139" font-weight="600">AC-4-2</text><text x="${X(200)}" y="165" font-weight="600">AC-4-3</text>
      <text x="${(LI + RE) / 2}" y="${UN + 54}" text-anchor="middle">Strom durch den Körper in mA</text><text transform="translate(24 ${(OB + UN) / 2}) rotate(-90)" text-anchor="middle">Einwirkdauer in s</text>
      <g data-kl><path d="M0 ${OB}V${UN}" stroke="#004993" stroke-width="4"/><circle cy="${UN}" r="10" fill="#fff" stroke="#004993" stroke-width="5"/><circle data-kb r="8" fill="#004993"/><circle data-kc r="8" fill="${ROT}"/></g></svg>
      <p style="font-size:15px;margin:6px 0 0">Wechselstrom 50 Hz, Stromweg von der linken Hand zu den Füßen, nach VDE V 0140-479-1</p></div></div>`;
  ziel.appendChild(box);
  const regler = box.querySelector('input'), q = (s) => box.querySelector(s);
  const male = () => {
    const u = Number(regler.value), i = u;    // 1 V an 1 kΩ = 1 mA
    const tb = dauerBei(KURVEN.b, i), tc = dauerBei(KURVEN.c1, i);
    q('[data-ku]').textContent = u + ' V'; q('[data-ki]').textContent = i + ' mA';
    q('[data-kl]').style.display = i ? '' : 'none';
    if (i) q('[data-kl]').setAttribute('transform', `translate(${X(i)})`);
    for (const [n, t] of [['[data-kb]', tb], ['[data-kc]', tc]]) { q(n).style.display = t ? '' : 'none'; if (t) q(n).setAttribute('cy', Y(t)); }
    q('[data-kw]').textContent = !i ? 'Es fließt kein Strom.' : tc ? `${tc < 1 ? 'Schon nach' : 'Nach'} etwa ${zeit(tc)} droht Herzkammerflimmern. Das ist lebensgefährlich.`
      : tb ? `Nach etwa ${zeit(tb)} verkrampfen deine Muskeln. Du kannst nicht mehr loslassen.` : 'Du spürst den Strom, kannst aber noch loslassen.';
  };
  regler.oninput = male; male();
}

const lueckentext = ({ feld }) => `<div class="text">${schaubild(true, true)}
      <p>Du hast beim Einleuchten das Gehäuse des Scheinwerfers angefasst und einen ${feld('l1')} bekommen. Im Scheinwerfer berührte nämlich der ${feld('l2')} das Metallgehäuse. Das nennt man einen ${feld('l3')}. Zwischen Gehäuse und Erde lagen dadurch bis zu ${feld('l4')} an.</p>
      <p>Eigentlich soll der Fehlerstrom in so einem Fall sofort über den ${feld('l5')} abfließen. Der war aber ${feld('l6')}. Über das Case konnte auch nichts abfließen, denn seine Gummifüße ${feld('l7')}.</p>
      <p>Der RCD vergleicht den Strom im Außenleiter mit dem Strom im ${feld('l8')}. Bis zu deiner Berührung waren beide ${feld('l9')}, weil der Schutzleiter ${feld('l10')} und so kaum Strom zur Erde abfließen konnte. Der RCD hat den Fehler also nicht bemerkt.</p>
      <p>Dann hast du das Gehäuse angefasst. Der Strom floss ${feld('l11')} und über den Hallenboden zur Erde. Erst jetzt hat der RCD abgeschaltet. Er verhindert den Stromschlag in diesem Fall nicht, ${feld('l12')}.</p>
      <p>Bei der Prüfung nach DIN VDE 0701/0702 wäre der Defekt aufgefallen. Dabei wird auch die Verbindung ${feld('l13')} gemessen. Hier wäre der Messwert ${feld('l14')} gewesen. Ein solches Gerät ${feld('l15')}.</p></div>`;
const stromweg = ({ feld, zeile, freitext, stand }) => { const g = stand().gespielt, zu = (x) => x ? '' : ' disabled'; return `<div class="paar">
        <div data-bild="0"><h3>Schutzleiter in Ordnung</h3>${schaubild(false)}<div class="tun"><button data-schalter></button></div><p class="sagt" role="status"></p>
          <fieldset data-aufg="0"${zu(g[0])}>${zeile(1, 's1')}${zeile(2, 's2')}${zeile(3, 's3')}${zeile(4, 's4')}${zeile(5, 's5')}
          <div class="zeile"><span></span><label>Was macht Bauteil 4 nach dem Einschalten? ${feld('s6')}</label></div></fieldset></div>
        <div data-bild="1"><h3>Schutzleiter defekt</h3>${schaubild(true)}<div class="tun"><button data-schalter></button><button data-fassen>Gehäuse anfassen</button></div><p class="sagt" role="status"></p>
          <fieldset data-aufg="1"${zu(g[1])}>${zeile(6, 's7')}${zeile(7, 's8', 'Spannung zwischen Gehäuse und Erde, wenn der Strom eingeschaltet ist')}${zeile(8, 's9', 'Bei Berührung fließt der Fehlerstrom über')}
          <div class="zeile"><span></span><label>Welche Messung hätte den Unfall verhindert? ${feld('s10')}</label></div></fieldset></div>
      </div>
      <fieldset data-aufg="2"${zu(g[0] && g[1])}>${freitext('Beschreibe in eigenen Worten <b>(ohne KI!)</b>, was bei einem zu hohen Schutzleiterwiderstand passieren kann.')}</fieldset>`; };
const rechnung = ({ feld }) => `<div class="rechnung">
      <div><div><h3>Ablesen</h3><p>Wie groß der Schutzleiterwiderstand höchstens sein darf, ist in DIN EN 50678 (VDE 0701) und DIN EN 50699 (VDE 0702) festgelegt. Im Ablaufdiagramm steht der Wert auch. Dein Scheinwerfer hat eine Anschlussleitung von 5 m Länge.<b class="tu">Lies den Grenzwert im Ablaufdiagramm ab.</b></p><button data-diagramm>Ablaufdiagramm öffnen</button></div>
        <div class="erg"><span>R<sub>PE</sub> =</span> ${feld('g1')}</div></div>
      <div><div><h3>Die Leitung selbst</h3><p>Der Schutzleiter ist aus Kupfer (ρ = 0,0178 Ω · mm²/m) und hat einen Querschnitt von 1,5 mm².<b class="tu">Berechne seinen Widerstand auf 5 m Länge.</b></p><details><summary>Formel</summary>R = ρ · l / A</details></div>
        <div class="erg"><span>R<sub>Leitung</sub> =</span> ${feld('g2')}</div></div>
      <div><div><h3>Strom durch deinen Körper</h3><p>Im Scheinwerfer gibt es einen Körperschluss und du fasst das Gehäuse an. Dein Körper hat in diesem Beispiel einen Widerstand von 1 kΩ.</p>
          <table class="faelle"><tr><td>Schutzleiter gerade noch am Grenzwert</td><td>43 V am Gehäuse, bis abgeschaltet wird</td></tr><tr><td>Schutzleiter korrodiert</td><td>230 V am Gehäuse</td></tr></table>
          <p><b class="tu">Berechne für beide Fälle den Strom durch deinen Körper.</b></p><details><summary>Formel</summary>I = U / R, 1 kΩ = 1000 Ω, 1 A = 1000 mA</details></div>
        <div class="erg"><small>Schutzleiter am Grenzwert</small> I = ${feld('g3')}<small>Schutzleiter korrodiert</small> I = ${feld('g4')}</div></div>
      </div><div data-fazit></div>`;

// Version 2: Frage 9 im Schaubild und zwei Rechnungen sind entfallen, die Nummern rücken auf
function migriere(alt, neu, merke) {
  const s = { ...neu, unfall: !!alt.unfall, war: !!alt.unfall || !!alt.geloest };
  if (alt.v !== 2) return s;
  const { s9, s10, s11, g3, g4, g5, g6, g7, g8, ...w } = alt.werte || {};
  Object.assign(w, { s9: s10, s10: s11, g3: g7, g4: g8 });
  if (w.frei) merke(w.frei);
  return { ...s, seite: alt.seite || 0, geloest: alt.geloest || 0, werte: w, gespielt: alt.geloest > 2 ? [true, true] : [] };
}

window.LF2.r3.schutzleiter = baue({
  id: 'schutzleiter', titel: 'Schutzleiterwiderstand', version: 3, migriere, felder: FELDER,
  zaehler: { stromschlaege: 0, lueckentext: 0, messung: 0, schema: 0, grenzwert: 0 }, unfallZaehler: 'stromschlaege',
  seiten: [
    { titel: 'Was ist passiert?', kurz: 'Unfall', zaehler: 'lueckentext', felder: mit('l'), html: lueckentext,
      start: ({ el }) => { const b = el.querySelector('.piktogramm'); maleSchaubild(b, true, { an: true }, false); b.querySelector('[data-t="licht"]').remove(); } },
    { titel: 'Welche Messung hätte den Fehler entdeckt?', kurz: 'Messung', zaehler: 'messung', felder: [], messung: {
      richtig: [0], text: 'Der Scheinwerfer hat Schutzklasse I.<b class="tu">Klicke die Messung im Ablaufdiagramm an.</b>',
      binde: 'Bei der Messung des Schutzleiterwiderstands prüfst du die Verbindung vom Schutzkontakt des Steckers bis zum Gehäuse. Ist sie korrodiert oder unterbrochen, ist der Messwert zu hoch.' } },
    { titel: 'Der Weg des Stroms', kurz: 'Stromweg', zaehler: 'schema', felder: mit('s'), html: stromweg, gespielt: [0, 1], start: schaubilder, muster: (s) => { s.gespielt = [true, true]; } },
    { titel: 'Der Grenzwert', kurz: 'Grenzwert', zaehler: 'grenzwert', felder: mit('g'), html: rechnung, start: (h, fertig) => { if (fertig) fazit(h); } },
  ],
});
})();
