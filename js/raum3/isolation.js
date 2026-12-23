(() => {
// Raum 3, Station Isolationswiderstand: Fenster nach den beiden Bränden mit den Seiten
// 1 Lückentext, 2 Messung im Ablaufdiagramm (SK I und SK II), 3 Schaubild SK I (Endstufe), 4 Schaubild SK II (Lautsprecher),
// 5 Vertiefung: Wann brennt es, Schutzklassen im Vergleich, Freitext, nach der Lösung Diagramm mit Regler.
// Zahlen: 230 V / 800 Ω = 0,29 A, 66 W an der Schadstelle. 30-mA-RCD: höchstens 230 V * 30 mA = 6,9 W. 60 W = üblicher Richtwert für Brandgefahr.

const { baue, nr, de, T, ROT } = window.LF2.r3.fenster;

// ---------- Felder ----------
const SCHUTZ = ['Schutzkleinspannung', 'Basisisolierung und Schutzleiter', 'doppelte oder verstärkte Isolierung'];
const GRENZEN = ['über 0,25 MΩ', 'über 1 MΩ', 'über 2 MΩ'];
const FELDER = {
  l1: { o: ['Zugentlastung', 'Isolierung', 'Lüftung'], r: 1 },
  l2: { o: ['nur dort fließt, wo er fließen soll', 'gleichmäßiger fließt', 'schneller fließt'], r: 0 },
  l3: { o: ['Schutzleiterwiderstand', 'Innenwiderstand', 'Isolationswiderstand'], r: 2 },
  l4: { o: ['Schutzleiter', 'Neutralleiter', 'Lüfter'], r: 0 },
  l5: { o: ['Schalter', 'Schutzleiter', 'RCD'], r: 2 },
  l6: { o: ['viel zu klein', 'viel zu groß', 'genau null'], r: 0 },
  l7: { o: ['Schutzleiter', 'Neutralleiter', 'Frontgitter'], r: 1 },
  l8: { o: ['der Strom in beiden Leitern gleich groß war', 'der Lautsprecher zu leise war', 'er nur bei Schutzklasse I eingebaut wird'], r: 0 },
  l9: { o: ['Licht', 'Bewegung', 'Wärme'], r: 2 },
  l10: { o: ['die Sicherung wechseln', 'den Netzstecker ziehen', 'das Gehäuse öffnen'], r: 1 },
  l11: { o: ['zu niedrig', 'zu hoch', 'genau richtig'], r: 0 },
  e1: { o: ['Schutzleiter', 'Isolierung', 'Neutralleiter'], r: 1 },
  e2: { o: ['Schutzleiter', 'Außenleiter', 'Isolierung'], r: 0 },
  e3: { o: ['möglichst klein', 'genau null', 'möglichst groß'], r: 2 },
  e4: { o: ['Außenleiter und Neutralleiter', 'den beiden Leitern gemeinsam und dem Schutzleiter', 'Stecker und Steckdose'], r: 1 },
  e5: { o: ['beschädigte Isolierung', 'unterbrochener Schutzleiter', 'lose Schraube'], r: 0 },
  e6: { o: ['Gehäuse und Gummifüße', 'nur den Neutralleiter', 'Gehäuse und Schutzleiter'], r: 2 },
  e7: { o: ['weil dort Strom durch einen Widerstand fließt', 'weil die Netzspannung steigt', 'weil der Schutzleiter fehlt'], r: 0 },
  e8: { o: ['Er repariert die Isolierung.', 'Er schaltet ab, bevor es brennt.', 'Er ändert nichts.'], r: 1 },
  z1: { o: ['Basisisolierung', 'Schutzleiter', 'Zugentlastung'], r: 0 },
  z2: { o: ['Erdung', 'Abschirmung', 'zusätzliche Isolierung'], r: 2 },
  z3: { o: ['geerdetes Metall', 'berührbares Metall ohne Schutzleiter', 'spannungsführendes Teil'], r: 1 },
  z4: { o: ['am Frontgitter', 'am Schutzkontakt', 'am Neutralleiter'], r: 0 },
  z5: { o: ['zusätzliche Isolierung', 'Schutzleiter', 'Feuchtigkeit und Schmutz'], r: 2 },
  z6: { o: ['über den Schutzleiter', 'zum Neutralleiter', 'über den Hallenboden'], r: 1 },
  z7: { o: ['Hinstrom und Rückstrom sind gleich groß.', 'Der Strom ist zu groß für ihn.', 'Er ist für Lautsprecher nicht geeignet.'], r: 0 },
  z8: { o: ['wenn das Gerät warm ist', 'wenn der RCD ausgelöst hat', 'wenn er bis zum berührbaren Metall reicht'], r: 2 },
  t1: { wert: 0.23, tol: 0.003, e: 'mA' },
  t2: { wert: 66.1, tol: 0.8, e: 'W' },
  t3: { wert: 6.9, tol: 0.05, e: 'W' },
  v1: { o: SCHUTZ, r: 1 }, v2: { o: SCHUTZ, r: 2 }, v3: { o: SCHUTZ, r: 0 },
  v4: { o: GRENZEN, r: 1 }, v5: { o: GRENZEN, r: 2 }, v6: { o: GRENZEN, r: 0 },
  v7: { o: ['die zusätzliche Isolierung', 'der Schutzleiter mit der Abschaltung', 'nichts mehr'], r: 1 },
  v8: { o: ['der Schutzleiter mit der Abschaltung', 'der Neutralleiter', 'nur noch die zusätzliche Isolierung'], r: 2 },
  v9: { wert: 2, tol: 0.001, e: 'MΩ' },
  v10: { wert: 0.096, tol: 0.0045, e: 'mA' },
};
const mit = (...b) => Object.keys(FELDER).filter(k => b.includes(k[0]));

// ---------- Schaubilder ----------
// Links Steckdose bzw. Verteiler oder das Prüfgerät, dann das Kabel und das aufgeschnittene Gerät. Die Isolierung ist vergrößert gezeichnet.
const WEG = {
  1: { last: 'M130 232H700M700 330H384V262H130', fehler: 'M130 232H545V126H880V420H470V384H356V292H130',
    mess: 'M130 232H620V126H336V420H470V384H356V292H130', messN: 'M130 262H384V330H700V232H620' },
  2: { last: 'M130 232H700M700 330H384V262H130', fehler: 'M130 232H545V330H384V262H130',
    mess: 'M130 232H620V106H836V446H78V318', messN: 'M130 262H384V330H700V232H620' },
};
const feuer = (x, y, g = 1) => `<g data-t="feuer" transform="translate(${x} ${y}) scale(${g})"><path d="M-44 0Q-58 -46 -30 -78Q-26 -52 -14 -50Q-22 -104 14 -138Q12 -98 30 -78Q36 -92 34 -104Q66 -58 44 0Z" fill="#f4511e"/><path d="M-26 0Q-36 -32 -14 -52Q-10 -36 -2 -34Q-4 -66 12 -84Q16 -56 24 -46Q38 -24 26 0Z" fill="#ffb300"/><path d="M-12 0Q-16 -20 0 -40Q16 -20 12 0Z" fill="#fff59d"/></g>`;
function schaubild(sk, kaputt) {
  const pe = 'M130 292H356V384H470', sk1 = sk === 1;
  const fleck = (d) => `<path d="${d}" fill="#2d2016"/>`;
  const schaden = !kaputt ? '' : sk1
    ? fleck('M512 206l12 9 7-13 11 12 9-15 8 14 13-9-3 16 9 9-12 5 6 13-14-3-4 14-11-10-10 13-5-14-14 5 4-14-13-5 11-9z') + `<path d="M545 232V130" stroke="#5d4037" stroke-width="16" stroke-dasharray="5 3"/>`
    : `<path d="M520 214Q545 196 572 212Q590 262 578 318Q586 344 548 348Q512 346 516 312Q498 262 520 214Z" fill="#6d5b3f" opacity=".9"/><path d="M536 206Q530 160 542 112H560Q554 160 562 206Z" fill="#6d5b3f" opacity=".9"/><path d="M530 250q-7 14 0 20q8-6 0-20M560 280q-7 14 0 20q8-6 0-20M548 150q-6 12 0 17q7-5 0-17M534 312q-6 12 0 17q7-5 0-17" fill="#4fc3f7"/>`;
  return `<svg viewBox="0 44 960 408" role="img" aria-label="${sk1 ? 'Endstufe, Schutzklasse I' : 'Lautsprecher, Schutzklasse II'}, Isolierung ${kaputt ? 'beschädigt' : 'in Ordnung'}">
    ${sk1 ? `<rect x="336" y="126" width="544" height="294" fill="#f7f9fa" stroke="#66717c" stroke-width="13"/>`
      : `<rect x="346" y="136" width="524" height="274" fill="#f7f9fa" stroke="#39424c" stroke-width="28"/><rect x="430" y="98" width="406" height="16" fill="#aab3bc" stroke="#66717c" stroke-width="2"/><path d="M440 106H828" stroke="#39424c" stroke-width="5" stroke-dasharray="6 6"/>`}
    <rect x="380" y="426" width="40" height="16" fill="#111"/><rect x="796" y="426" width="40" height="16" fill="#111"/>
    ${sk1 ? '<path d="M140 262H324" stroke="#23282e" stroke-width="112"/><path d="M150 262H316" stroke="#dfe4e8" stroke-width="92"/><rect x="316" y="200" width="32" height="124" fill="#3a424b"/><rect x="136" y="200" width="14" height="124" fill="#3a424b"/>'
      : '<path d="M140 247H324" stroke="#23282e" stroke-width="82"/><path d="M150 247H316" stroke="#dfe4e8" stroke-width="62"/><rect x="314" y="200" width="48" height="94" fill="#3a424b"/><rect x="136" y="200" width="14" height="94" fill="#3a424b"/>'}
    <path d="M384 330H694" stroke="#a9c8ea" stroke-width="34"/><path d="M130 262H384V330H700" fill="none" stroke="#1565c0" stroke-width="11"/>
    <path d="M400 232H694" stroke="#f3b98a" stroke-width="46"/><path d="M130 232H700" stroke="#6d3a17" stroke-width="11"/>
    ${sk1 ? `<path d="${pe}" fill="none" stroke="#2e8b3d" stroke-width="11"/><path d="${pe}" fill="none" stroke="#ffe03a" stroke-width="11" stroke-dasharray="12 12"/><path d="M470 384V420" stroke="#7d8893" stroke-width="12"/><circle cx="470" cy="384" r="14" fill="#d3dae0" stroke="#3a424b" stroke-width="3"/>` : ''}
    <rect x="694" y="206" width="136" height="150" fill="#39424c"/><text x="762" y="288" text-anchor="middle" font-size="19" fill="#fff">Verstärker</text><g data-t="led">${[0, 1, 2, 3, 4].map(i => `<rect x="${712 + i * 22}" y="312" width="14" height="24" fill="${i > 3 ? '#ffb300' : '#66bb6a'}"/>`).join('')}</g>
    ${schaden}
    ${kaputt ? '' : `<path d="M620 ${sk1 ? 126 : 106}V232" stroke="${T}" stroke-width="4"/><rect x="606" y="${sk1 ? 146 : 152}" width="28" height="48" fill="#fff" stroke="${T}" stroke-width="4"/><text x="644" y="${sk1 ? 176 : 182}" font-size="22" font-weight="600" fill="${T}">R<tspan font-size="16" dy="5">ISO</tspan></text>`}
    <g data-t="dose"><rect x="16" y="168" width="124" height="148" fill="#aab3bc"/><g data-t="alt"><circle cx="78" cy="242" r="48" fill="#5d4433" stroke="#3b2a1e" stroke-width="5"/><circle cx="58" cy="242" r="7" fill="#1b120c"/><circle cx="98" cy="242" r="7" fill="#1b120c"/><path d="M78 200V214M78 270V284" stroke="#cfd6dd" stroke-width="8"/></g>
      <g data-t="rcd"><rect x="26" y="178" width="104" height="96" fill="#fff" stroke="#3a424b" stroke-width="2"/><rect x="42" y="188" width="32" height="76" fill="#cfd6dd"/><rect data-t="hebel" x="37" width="42" height="28" fill="#1565c0"/><rect x="92" y="214" width="24" height="24" fill="#ffc62b"/><text x="78" y="304" text-anchor="middle" font-size="18" font-weight="600" fill="${T}">RCD</text></g></g>
    <g data-t="pruef"><rect x="6" y="150" width="134" height="168" fill="#fdd835" stroke="#3a424b" stroke-width="3"/><rect x="16" y="162" width="114" height="42" fill="#dcedc8" stroke="#3a424b" stroke-width="2"/><text data-t="wert" x="73" y="190" text-anchor="middle" font-size="19" font-weight="600" fill="${T}"></text><text x="64" y="240" text-anchor="middle" font-size="17" fill="${T}">500 V</text><text x="64" y="262" text-anchor="middle" font-size="15" fill="${T}">Gleich-</text><text x="64" y="280" text-anchor="middle" font-size="15" fill="${T}">spannung</text><path d="M124 232V262" stroke="${T}" stroke-width="9"/>
      ${sk1 ? '' : `<path d="M78 318V446H836V122" fill="none" stroke="${T}" stroke-width="6"/><path d="M836 172V112" stroke="${ROT}" stroke-width="14"/>`}</g>
    <g data-t="fluss"></g>
    ${kaputt ? feuer(sk1 ? 545 : 548, sk1 ? 214 : 300, sk1 ? 1.18 : 1.35) : ''}
    ${kaputt ? (sk1 ? nr(3, 596, 172) : nr(4, 604, 288)) : sk1 ? nr(1, 440, 232) + nr(2, 250, 292) : nr(1, 440, 232) + nr(2, 730, 136) + nr(3, 470, 78)}
    <g font-size="19" font-weight="600" fill="${T}"><text data-t="i" x="16" y="80"></text><text data-t="d" x="16" y="106" fill="${ROT}"></text></g>
  </svg>`;
}
const ANZEIGE = { '1ok': '185 MΩ', '1kaputt': '0,0008 MΩ', '2ok': '60 MΩ', '2kaputt': '0,003 MΩ' };
// z = { modus: aus | an | brand | raus | mess, rcd }
function male(svg, sk, kaputt, z, werte) {
  const t = (n) => svg.querySelector(`[data-t="${n}"]`), zeige = (n, x) => { t(n).style.display = x ? '' : 'none'; };
  const an = z.modus === 'an' || z.modus === 'brand', mess = z.modus === 'mess';
  zeige('dose', !mess); zeige('pruef', mess); zeige('rcd', z.rcd); zeige('alt', !z.rcd); zeige('led', an);
  t('hebel').setAttribute('y', z.modus === 'raus' ? 234 : 190);
  t('wert').textContent = ANZEIGE[sk + (kaputt ? 'kaputt' : 'ok')];
  svg.classList.toggle('brennt', z.modus === 'brand');
  const w = WEG[sk];
  // Beim Messen am defekten Gerät geht der Prüfstrom durch die Schadstelle
  const m = kaputt ? { mess: w.mess.replace('H620', 'H550'), messN: w.messN.replace('H620', 'H550') } : w;
  t('fluss').innerHTML = an ? (kaputt ? `<path class="fehler" d="${w.fehler}"/><path class="strom schnell" d="${w.fehler}"/>` : '') + `<path class="strom" d="${w.last}"/>`
    : mess ? `<path class="misst" d="${m.mess}"/><path class="misst" d="${m.messN}"/>` : '';
  const [hin, rueck, diff] = !kaputt ? (sk === 1 ? ['2,00', '2,00', '0 mA'] : ['1,30', '1,30', '0 mA']) : sk === 1 ? ['2,29', '2,00', '288 mA'] : ['1,56', '1,56', '0 mA'];
  t('i').textContent = werte && an ? `L ${hin} A, N ${rueck} A` : ''; t('d').textContent = werte && an ? 'Differenz ' + diff : '';
}

// Bedienung einer Schaubildseite. ab = Platz in stand().gespielt, seite = Nummer der Seite
function spiele(h, sk, ab, seite) {
  const { el, uhren, stand, speichere } = h, werte = stand().geloest[seite];
  const freigeben = () => { const g = stand().gespielt; h.freigeben([g[ab], g[ab + 1]]); };
  el.querySelectorAll('[data-bild]').forEach((b, k) => {
    const kaputt = k === 1, svg = b.querySelector('svg'), sagt = b.querySelector('.sagt'), hebel = svg.querySelector('[data-t="rcd"]');
    const an = b.querySelector('[data-an]'), mess = b.querySelector('[data-mess]'), einbau = b.querySelector('[data-rcd]');
    const z = { modus: 'aus', rcd: sk === 2 }, getan = new Set(), noetig = ['an', ...(einbau ? ['rcd'] : []), 'mess'];
    let uhr = null;
    const spaeter = (ms, f) => { uhr = setTimeout(f, ms); uhren.push(uhr); };
    const zeichne = (text, tu = '') => {
      male(svg, sk, kaputt, z, werte);
      sagt.innerHTML = text + (tu && `<b class="tu">${tu}</b>`);
      const laeuft = z.modus === 'an' || z.modus === 'brand', raus = z.modus === 'raus';
      an.textContent = laeuft ? 'Strom ausschalten' : 'Strom einschalten'; an.disabled = raus;
      mess.textContent = z.modus === 'mess' ? 'Messung beenden' : 'Isolation messen'; mess.disabled = laeuft || raus;
      if (einbau) { einbau.textContent = z.rcd ? 'RCD ausbauen' : 'RCD einbauen'; einbau.disabled = laeuft || raus || z.modus === 'mess'; }
      hebel.classList.toggle('drueck', raus);
      if (raus) { hebel.setAttribute('tabindex', '0'); hebel.setAttribute('role', 'button'); hebel.setAttribute('aria-label', 'RCD wieder reindrücken'); }
      else for (const a of ['tabindex', 'role', 'aria-label']) hebel.removeAttribute(a);
      // Es blinkt immer der nächste noch fehlende Schritt
      const fehlt = stand().gespielt[ab + k] ? null : noetig.find(x => !getan.has(x));
      an.classList.toggle('blinkt', !laeuft && !raus && (fehlt === 'an' || (fehlt === 'rcd' && z.rcd)));
      mess.classList.toggle('blinkt', fehlt === 'mess' && !mess.disabled && z.modus !== 'mess');
      einbau?.classList.toggle('blinkt', fehlt === 'rcd' && !z.rcd && !einbau.disabled);
    };
    const erledigt = (was) => {
      getan.add(was);
      if (noetig.every(x => getan.has(x))) { const s = stand(); s.gespielt[ab + k] = true; speichere(s); freigeben(); }
    };
    const einschalten = () => {
      clearTimeout(uhr); z.modus = 'an';
      if (!kaputt) { erledigt('an'); zeichne('Das Gerät läuft. Der Strom fließt nur durch die Leiter. Durch die Isolierung kommt fast nichts durch.', getan.has('mess') ? '' : 'Schalte aus und miss die Isolation.'); return; }
      zeichne('Das Gerät läuft, aber ein Teil des Stroms nimmt den Weg durch die Schadstelle.', 'Beobachte die Schadstelle.');
      if (sk === 1 && z.rcd) {
        spaeter(1100, () => { z.modus = 'raus'; erledigt('rcd'); zeichne('Der RCD hat sofort abgeschaltet. Es fließt mehr Strom hin als zurück, der Rest geht über den Schutzleiter ab. Für einen Brand hat die Zeit nicht gereicht.', 'Drücke zum Wiedereinschalten den Hebel des RCD im Bild wieder rein.'); });
        return;
      }
      spaeter(2000, () => {
        z.modus = 'brand'; erledigt('an');
        zeichne(sk === 1 ? 'Die Schadstelle ist heiß geworden und brennt. Der Leitungsschutzschalter löst nicht aus, dafür ist der Strom viel zu klein.' : 'Die Schadstelle ist heiß geworden und brennt. Der RCD hat nicht ausgelöst.',
          sk === 1 && !getan.has('rcd') ? 'Schalte aus und baue einen RCD ein.' : getan.has('mess') ? '' : 'Schalte aus und miss die Isolation.');
      });
    };
    an.onclick = () => {
      if (z.modus !== 'an' && z.modus !== 'brand') { einschalten(); return; }
      clearTimeout(uhr); z.modus = 'aus'; zeichne('Der Strom ist ausgeschaltet.');
    };
    if (einbau) einbau.onclick = () => { z.rcd = !z.rcd; zeichne(z.rcd ? 'Statt der alten Steckdose hängt das Gerät jetzt an einem RCD.' : 'Das Gerät hängt wieder an der alten Steckdose ohne RCD.', z.rcd ? 'Schalte den Strom ein.' : ''); };
    mess.onclick = () => {
      if (z.modus === 'mess') { z.modus = 'aus'; zeichne('Die Messung ist beendet.'); return; }
      z.modus = 'mess'; erledigt('mess');
      const auf = sk === 1 ? 'Außenleiter und Neutralleiter liegen gemeinsam an 500 V, gemessen wird gegen den Schutzleiter.' : 'Außenleiter und Neutralleiter liegen gemeinsam an 500 V, die rote Prüfspitze berührt das Gitter.';
      zeichne(auf + (kaputt ? ' Durch die Schadstelle kommt viel Strom, der Widerstand ist viel zu klein.' : ' Es kommt fast kein Strom durch, der Widerstand ist sehr groß.'));
    };
    const rein = () => { if (z.modus !== 'raus') return; z.modus = 'aus'; zeichne('Der RCD ist wieder drin.', getan.has('mess') ? '' : 'Miss jetzt die Isolation.'); };
    hebel.onclick = rein;
    hebel.onkeydown = (e) => { if (z.modus === 'raus' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); rein(); } };
    zeichne('Der Strom ist aus.', 'Schalte ihn ein und beobachte, was passiert.');
  });
  freigeben();
}

// ---------- Seiten ----------
const lueckentext = ({ feld }) => `<div class="text">
  <p>Zwei ausgesonderte Geräte sind beim Benutzen in Brand geraten. In beiden war die ${feld('l1')} beschädigt. Sie sorgt dafür, dass der Strom ${feld('l2')}. Wie gut sie das schafft, beschreibt der ${feld('l3')}.</p>
  <p>Die Endstufe hat Schutzklasse I. Der Strom floss vom Außenleiter durch die Schadstelle auf das Metallgehäuse und von dort über den ${feld('l4')} ab. Die alte Steckdose hatte keinen ${feld('l5')}, der das bemerkt hätte. Für den Leitungsschutzschalter war der Fehlerstrom ${feld('l6')}.</p>
  <p>Der Lautsprecher hat Schutzklasse II und keinen Schutzleiter. Feuchtigkeit und Schmutz haben im Gerät eine leitende Verbindung zwischen Außenleiter und ${feld('l7')} gebildet. Der RCD im Verteiler hat nicht ausgelöst, weil ${feld('l8')}.</p>
  <p>An den Schadstellen entstand durch den Strom so viel ${feld('l9')}, dass es gebrannt hat. Vor dem Löschen musst du ${feld('l10')}, sonst entzündet sich das Gerät wieder.</p>
  <p>Die Prüfung nach DIN VDE 0701/0702 hätte beide Schäden gezeigt. Bei der passenden Messung wäre der Messwert ${feld('l11')} gewesen.</p></div>`;

const bildSeite = (sk) => ({ zeile, stand }) => {
  const g = stand().gespielt, ab = sk === 1 ? 0 : 2, zu = (x) => x ? '' : ' disabled';
  const knoepfe = (rcd) => `<div class="tun"><button data-an></button>${rcd ? '<button data-rcd></button>' : ''}<button data-mess></button></div><p class="sagt" role="status"></p>`;
  const links = sk === 1
    ? zeile(1, 'e1') + zeile(2, 'e2') + zeile('', 'e3', 'Der Isolationswiderstand soll sein:') + zeile('', 'e4', 'Das Prüfgerät misst zwischen')
    : zeile(1, 'z1') + zeile(2, 'z2') + zeile(3, 'z3') + zeile('', 'z4', 'Wo liegt beim Messen die Prüfspitze?');
  const rechts = sk === 1
    ? zeile(3, 'e5') + zeile('', 'e6', 'Der Fehlerstrom fließt zurück über') + zeile('', 'e7', 'Warum wird die Schadstelle heiß?') + zeile('', 'e8', 'Was ändert der RCD?')
    : zeile(4, 'z5') + zeile('', 'z6', 'Der Fehlerstrom fließt vom Außenleiter') + zeile('', 'z7', 'Warum löst der RCD nicht aus?') + zeile('', 'z8', 'Wann findet die Messung einen solchen Schaden?');
  return `<div class="paar">
    <div data-bild="0"><h3>Isolierung in Ordnung</h3>${schaubild(sk, false)}${knoepfe(false)}<fieldset data-aufg="0"${zu(g[ab])}>${links}</fieldset></div>
    <div data-bild="1"><h3>Isolierung beschädigt</h3>${schaubild(sk, true)}${knoepfe(sk === 1)}<fieldset data-aufg="1"${zu(g[ab + 1])}>${rechts}</fieldset></div>
  </div>`;
};

const vertiefung = ({ feld, freitext }) => {
  const reihe = (sk, a, b) => `<tr><td>Schutzklasse ${sk}</td><td>${feld(a)}</td><td>${feld(b)}</td></tr>`;
  return `<div class="abschnitt"><h3>Wann brennt es wirklich?</h3>
    <p>Ein Gerät, das den Grenzwert knapp verfehlt, brennt nicht sofort. Dafür fließt viel zu wenig Strom. Gefährlich wird es, wenn die Isolierung immer weiter altert, feucht wird oder verkohlt. Als Richtwert gilt: Ab etwa 60 W an einer Stelle kann ein Brand entstehen.</p></div>
  <div class="rechnung">
    <div><div><p>Ein Gerät hat nur noch einen Isolationswiderstand von 1 MΩ und liegt an 230 V.<b class="tu">Berechne den Strom durch die Isolierung.</b></p><details><summary>Formel</summary>I = U / R, 1 MΩ = 1 000 000 Ω, 1 A = 1000 mA</details></div><div class="erg">I = ${feld('t1')}</div></div>
    <div><div><p>In der Endstufe war der Isolationswiderstand auf 800 Ω gesunken.<b class="tu">Berechne die Leistung an der Schadstelle.</b></p><details><summary>Formel</summary>P = U² / R</details></div><div class="erg">P = ${feld('t2')}</div></div>
    <div><div><p>Ein RCD löst spätestens bei 30 mA aus.<b class="tu">Berechne, wie viel Leistung an der Schadstelle dann höchstens entsteht.</b></p><details><summary>Formel</summary>P = U · I</details></div><div class="erg">P = ${feld('t3')}</div></div>
  </div>
  <div class="abschnitt"><h3>Die Schutzklassen im Vergleich</h3>
    <p>Zum Vergleich kommt eine Handleuchte mit 24 V dazu, sie hat Schutzklasse III.<b class="tu">Ordne Schutzmaßnahme und Grenzwert zu. Die Grenzwerte stehen im Ablaufdiagramm.</b></p><button data-diagramm style="margin-bottom:12px">Ablaufdiagramm öffnen</button>
    <div class="kurve"><table class="klassen"><tr><th></th><th>Schutz gegen elektrischen Schlag</th><th>Isolationswiderstand</th></tr>${reihe('I (Endstufe)', 'v1', 'v4')}${reihe('II (Lautsprecher)', 'v2', 'v5')}${reihe('III (Handleuchte)', 'v3', 'v6')}</table></div></div>
  <div class="abschnitt fragen"><h3>Warum braucht Schutzklasse II mehr?</h3>
    <p>Stell dir vor, die Basisisolierung versagt vollständig.</p>
    <div class="zeile"><label>Was schützt dich dann noch bei der Endstufe? ${feld('v7')}</label></div>
    <div class="zeile"><label>Was schützt dich dann noch beim Lautsprecher? ${feld('v8')}</label></div></div>
  <div class="rechnung">
    <div><div><p>Als Modell kannst du dir die doppelte Isolierung wie zwei Widerstände in Reihe vorstellen: die Basisisolierung und die zusätzliche Isolierung mit je 1 MΩ.<b class="tu">Berechne den gesamten Isolationswiderstand.</b></p></div><div class="erg">R = ${feld('v9')}</div></div>
    <div><div><p>Die Handleuchte läuft mit 24 V und hat einen Isolationswiderstand von genau 0,25 MΩ.<b class="tu">Berechne den Strom durch ihre Isolierung und vergleiche ihn mit deinem ersten Ergebnis.</b></p><details><summary>Formel</summary>I = U / R, 0,25 MΩ = 250 000 Ω</details></div><div class="erg">I = ${feld('v10')}</div></div>
  </div>
  ${freitext('Erkläre in eigenen Worten <b>(ohne KI!)</b>, warum Geräte der Schutzklasse II einen Isolationswiderstand von mehr als 2 MΩ brauchen, Geräte der Schutzklasse I aber nur mehr als 1 MΩ.')}
  <div data-fazit></div>`;
};

// Diagramm erst nach der Lösung, es enthält die Grenzwerte. Achse logarithmisch von 100 Ω bis 100 MΩ.
function fazit({ el }) {
  const LI = 190, RE = 1070, VON = 2, BIS = 8, GN = '#bfe5c5', RT = '#ffb3ae', GR = '#e3e8ed';
  const X = (r) => LI + (Math.log10(r) - VON) / (BIS - VON) * (RE - LI);
  const ohm = (r) => r < 1000 ? de(r, 0) + ' Ω' : r < 1e6 ? de(r / 1000, r < 1e4 ? 1 : 0) + ' kΩ' : de(r / 1e6, r < 1e7 ? 1 : 0) + ' MΩ';
  const strom = (i) => i >= 1 ? de(i, 1) + ' A' : i >= 0.01 ? de(i * 1000, 0) + ' mA' : i >= 1e-4 ? de(i * 1000, 2) + ' mA' : de(i * 1e6, 0) + ' µA';
  const watt = (p) => p >= 10 ? de(p, 0) + ' W' : p >= 0.1 ? de(p, 1) + ' W' : p >= 1e-3 ? de(p * 1000, 0) + ' mW' : 'unter 1 mW';
  const BRAND = 230 * 230 / 60, RCD = 230 / 0.03;
  const zeile = (y, name, grenze, links, rechts, fl, fr) => { const m = X(grenze); return `<text x="0" y="${y + 26}">${name}</text>`
    + [[LI, m, links, fl], [m, RE, rechts, fr]].map(([a, b, t, f]) => `<rect x="${a + 1}" y="${y}" width="${b - a - 2}" height="40" fill="${f}"/><text x="${(a + b) / 2}" y="${y + 26}" text-anchor="middle">${t}</text>`).join(''); };
  const ziel = el.querySelector('[data-fazit]');
  ziel.innerHTML = `<h3 style="margin-top:34px">Die Prüfung schlägt lange vor dem Brand an</h3><p style="margin:0;max-width:52em">Bei Schutzklasse I gibt es zwei Schutzmaßnahmen: die Basisisolierung und den Schutzleiter. Versagt die Isolierung, führt der Schutzleiter den Fehlerstrom ab und es wird abgeschaltet. Bei Schutzklasse II fehlt dieser zweite Weg. Die Isolierung muss allein schützen, deshalb verlangt die Norm den doppelten Wert. Bei Schutzklasse III ist die Spannung so klein, dass schon 0,25 MΩ reichen. Die Grenzwerte sind festgelegt, das Modell mit den zwei Widerständen macht sie nur anschaulich.<b class="tu">Verschiebe den Regler und beobachte, wann die Prüfung ein Gerät aussortiert und wann es gefährlich wird.</b></p>
    <div class="werte"><div><span>Isolationswiderstand</span><strong data-r></strong></div><div><span>Strom durch die Isolierung bei 230 V</span><strong data-i></strong></div><div><span>Leistung an der Schadstelle</span><strong data-p></strong></div></div>
    <p data-w role="status" style="font-size:19px;font-weight:600;margin:0 0 10px;min-height:1.6em"></p>
    <div class="kurve"><div><input type="range" min="${VON}" max="${BIS}" step="any" value="6" aria-label="Isolationswiderstand" style="width:calc(${(RE - LI) / 11}% + 16px);margin-left:calc(${LI / 11}% - 8px)"><svg viewBox="0 0 1100 266" font-size="16" fill="${T}" role="img" aria-label="Brandgefahr, Auslösen des RCD und Prüfergebnis in Abhängigkeit vom Isolationswiderstand">
      ${zeile(10, 'Brand', BRAND, 'möglich', 'zu wenig Leistung', RT, GN)}${zeile(56, 'RCD 30 mA (SK I)', RCD, 'löst aus', 'löst nicht aus', GN, GR)}${zeile(102, 'Prüfung SK I', 1e6, 'fällt durch', 'bestanden', RT, GN)}${zeile(148, 'Prüfung SK II', 2e6, 'fällt durch', 'bestanden', RT, GN)}
      ${['100 Ω', '1 kΩ', '10 kΩ', '100 kΩ', '1 MΩ', '10 MΩ', '100 MΩ'].map((t, i) => `<text x="${X(10 ** (i + 2))}" y="216" text-anchor="middle">${t}</text>`).join('')}
      <text x="${(LI + RE) / 2}" y="248" text-anchor="middle">Isolationswiderstand</text><path data-l d="M0 2V198" stroke="${T}" stroke-width="3"/></svg></div></div>`;
  const regler = ziel.querySelector('input'), setze = (q, t) => { ziel.querySelector(q).textContent = t; };
  const zeige = () => {
    const r = 10 ** Number(regler.value), i = 230 / r;
    ziel.querySelector('[data-l]').setAttribute('transform', `translate(${X(r)})`);
    setze('[data-r]', ohm(r)); setze('[data-i]', strom(i)); setze('[data-p]', watt(230 * i));
    setze('[data-w]', r <= BRAND ? 'Jetzt kann es brennen. Bei Schutzklasse I hätte ein RCD schon abgeschaltet.' : r <= RCD ? 'Bei Schutzklasse I löst der RCD aus. Für einen Brand reicht die Leistung noch nicht.'
      : r <= 1e6 ? 'Im Betrieb merkst du noch nichts. Bei der Prüfung fallen beide Geräte durch.' : r <= 2e6 ? 'Die Endstufe besteht, der Lautsprecher fällt durch.' : 'Beide Geräte bestehen die Isolationsmessung.');
  };
  regler.oninput = zeige; zeige();
}

window.LF2.r3.isolation = baue({
  id: 'isolation', titel: 'Isolationswiderstand', version: 1, felder: FELDER,
  zaehler: { braende: 0, lueckentext: 0, messung: 0, sk1: 0, sk2: 0, vertiefung: 0 }, unfallZaehler: 'braende',
  seiten: [
    { titel: 'Warum hat es gebrannt?', kurz: 'Brand', zaehler: 'lueckentext', felder: mit('l'), html: lueckentext },
    { titel: 'Welche Messung hätte die Brände verhindert?', kurz: 'Messung', zaehler: 'messung', felder: [], messung: {
      richtig: [1, 5], text: 'Die Endstufe hat Schutzklasse I, der Lautsprecher hat Schutzklasse II.<b class="tu">Klicke im Ablaufdiagramm für jedes der beiden Geräte die passende Messung an.</b>',
      binde: 'Der Isolationswiderstand zeigt, wie gut die spannungsführenden Teile gegen Gehäuse und berührbares Metall isoliert sind. Bei beiden Geräten wäre der Messwert viel zu klein gewesen. Sie wären durchgefallen und nicht mehr benutzt worden.' } },
    { titel: 'Schutzklasse I: die Endstufe', kurz: 'SK I', zaehler: 'sk1', felder: mit('e'), html: bildSeite(1), gespielt: [0, 1], start: (h) => spiele(h, 1, 0, 2), muster: (s) => { s.gespielt[0] = s.gespielt[1] = true; } },
    { titel: 'Schutzklasse II: der Lautsprecher', kurz: 'SK II', zaehler: 'sk2', felder: mit('z'), html: bildSeite(2), gespielt: [2, 3], start: (h) => spiele(h, 2, 2, 3), muster: (s) => { s.gespielt[2] = s.gespielt[3] = true; } },
    { titel: 'Weiter gedacht', kurz: 'Vergleich', zaehler: 'vertiefung', felder: mit('t', 'v'), html: vertiefung, start: (h, fertig) => { if (fertig) fazit(h); } },
  ],
});
})();
