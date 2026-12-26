(() => {
// Raum 3, Station Isolationswiderstand: Fenster nach den beiden Bränden mit den Seiten
// 1 Lückentext, 2 Messung im Ablaufdiagramm (SK I und SK II), 3 Schaubild SK I (Endstufe), 4 Schaubild SK II (Lautsprecher),
// 5 Vertiefung: Wann brennt es, Quiz zur Wärme, Schutzklassen im Vergleich, Freitext, 6 Abzweigung (1) im Ablaufdiagramm.
// Zahlen: 230 V / 800 Ω = 0,29 A, 66 W an der Schadstelle. 30-mA-RCD: höchstens 230 V * 30 mA = 6,9 W. 60 W = üblicher Richtwert für Brandgefahr.

const { baue, nr, bild, T, ROT } = window.LF2.r3.fenster;
const ABZWEIGUNG = window.LF2.r3.abzweigung;     // letzte Seite: js/raum3/abzweigung.js

// ---------- Felder ----------
const SCHUTZ = ['Schutzkleinspannung', 'Basisisolierung und Schutzleiter', 'doppelte oder verstärkte Isolierung'];
const GRENZEN = ['über 0,25 MΩ', 'über 1 MΩ', 'über 2 MΩ'];
const FELDER = {
  ...ABZWEIGUNG.felder,
  l1: { o: ['Zugentlastung', 'Isolierung', 'Lüftung'], r: 1 },
  l4: { o: ['Schutzleiter', 'Neutralleiter', 'Lüfter'], r: 0 },
  l5: { o: ['Schalter', 'Schutzleiter', 'RCD', 'Leitungsschutzschalter'], r: 2 },
  l6: { o: ['viel zu klein', 'viel zu groß', 'genau null'], r: 0 },
  l7: { o: ['Schutzleiter', 'Neutralleiter', 'Frontgitter'], r: 1 },
  l8: { o: ['der Strom in Außenleiter und Neutralleiter gleich groß war', 'der Lautsprecher zu leise war', 'er nur bei Schutzklasse I eingebaut wird'], r: 0 },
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
  e9: { o: ['Neutralleiter', 'Schutzleiter', 'Außenleiter'], r: 2 },
  e10: { o: ['Neutralleiter', 'Außenleiter', 'Schutzleiter'], r: 0 },
  z1: { o: ['Basisisolierung', 'Schutzleiter', 'Zugentlastung'], r: 0 },
  z2: { o: ['Erdung', 'Abschirmung', 'zusätzliche Isolierung'], r: 2 },
  z3: { o: ['geerdetes Metall', 'berührbares Metall ohne Schutzleiter', 'spannungsführendes Teil'], r: 1 },
  z4: { o: ['am Frontgitter', 'am Schutzkontakt', 'am Neutralleiter'], r: 0 },
  z5: { o: ['zusätzliche Isolierung', 'Schutzleiter', 'Feuchtigkeit und Schmutz'], r: 2 },
  z6: { o: ['über den Schutzleiter', 'zum Neutralleiter', 'über den Hallenboden'], r: 1 },
  z7: { o: ['Hinstrom und Rückstrom sind gleich groß.', 'Der Strom ist zu groß für ihn.', 'Er ist für Lautsprecher nicht geeignet.'], r: 0 },
  z8: { o: ['wenn das Gerät warm ist', 'wenn der RCD ausgelöst hat', 'wenn er bis zum berührbaren Metall reicht'], r: 2 },
  z9: { o: ['Außenleiter', 'Schutzleiter', 'Neutralleiter'], r: 0 },
  z10: { o: ['Außenleiter', 'Neutralleiter', 'Schutzleiter'], r: 1 },
  // 230 V: Strom und Leistung bei 2 MΩ, 1 MΩ und 800 Ω
  t4: { wert: 0.115, tol: 0.0051, e: 'mA' }, t6: { wert: 0.02645, tol: 0.0012, e: 'W' },
  t1: { wert: 0.23, tol: 0.003, e: 'mA' }, t7: { wert: 0.0529, tol: 0.0011, e: 'W' },
  t5: { wert: 287.5, tol: 3, e: 'mA' }, t2: { wert: 66.1, tol: 0.8, e: 'W' },
  t3: { wert: 6.9, tol: 0.05, e: 'W' },
  v1: { o: SCHUTZ, r: 1 }, v2: { o: SCHUTZ, r: 2 }, v3: { o: SCHUTZ, r: 0 },
  v4: { o: GRENZEN, r: 1 }, v5: { o: GRENZEN, r: 2 }, v6: { o: GRENZEN, r: 0 },
  v7: { o: ['die zusätzliche Isolierung', 'der Schutzleiter mit der Abschaltung', 'nichts mehr'], r: 1 },
  v8: { o: ['der Schutzleiter mit der Abschaltung', 'der Neutralleiter', 'nur noch die zusätzliche Isolierung'], r: 2 },
  v9: { wert: 2, tol: 0.001, e: 'MΩ' },
};
const mit = (...b) => Object.keys(FELDER).filter(k => b.includes(k[0]));

// ---------- Schaubilder ----------
// Links Steckdose bzw. Verteiler oder das Prüfgerät, dann das Kabel und das aufgeschnittene Gerät. Die Isolierung ist vergrößert gezeichnet.
const WEG = {
  1: { last: 'M130 232H700M700 330H384V262H130', fehler: 'M130 232H545V126H880V420H470V384H356V292H130',
    mess: 'M130 232H620V126H336V420H470V384H356V292H130', messN: 'M130 262H384V330H700V232H620' },
  2: { last: 'M130 232H700M700 330H384V262H130', fehler: 'M130 232H545V330H384V262H130',
    mess: 'M130 232H620V106H740V36C580 3 78 8 78 150', messN: 'M130 262H384V330H700V232H620' },
};
const feuer = (x, y, g = 1) => `<g data-t="feuer" transform="translate(${x} ${y}) scale(${g})"><path d="M-44 0Q-58 -46 -30 -78Q-26 -52 -14 -50Q-22 -104 14 -138Q12 -98 30 -78Q36 -92 34 -104Q66 -58 44 0Z" fill="#f4511e"/><path d="M-26 0Q-36 -32 -14 -52Q-10 -36 -2 -34Q-4 -66 12 -84Q16 -56 24 -46Q38 -24 26 0Z" fill="#ffb300"/><path d="M-12 0Q-16 -20 0 -40Q16 -20 12 0Z" fill="#fff59d"/></g>`;
function schaubild(sk, kaputt) {
  const pe = 'M130 292H356V384H470', sk1 = sk === 1;
  const fleck = (d) => `<path d="${d}" fill="#2d2016"/>`;
  const schaden = !kaputt ? '' : sk1
    ? fleck('M512 206l12 9 7-13 11 12 9-15 8 14 13-9-3 16 9 9-12 5 6 13-14-3-4 14-11-10-10 13-5-14-14 5 4-14-13-5 11-9z') + `<path d="M545 232V130" stroke="#5d4037" stroke-width="16" stroke-dasharray="5 3"/>`
    : `<path d="M520 214Q545 196 572 212Q590 262 578 318Q586 344 548 348Q512 346 516 312Q498 262 520 214Z" fill="#6d5b3f" opacity=".9"/><path d="M536 206Q530 160 542 112H560Q554 160 562 206Z" fill="#6d5b3f" opacity=".9"/><path d="M530 250q-7 14 0 20q8-6 0-20M560 280q-7 14 0 20q8-6 0-20M548 150q-6 12 0 17q7-5 0-17M534 312q-6 12 0 17q7-5 0-17" fill="#4fc3f7"/>`;
  return `<svg viewBox="${sk1 ? '0 44 960 408' : '0 0 960 452'}" role="img" aria-label="${sk1 ? 'Endstufe, Schutzklasse I' : 'Lautsprecher, Schutzklasse II'}, Isolierung ${kaputt ? 'beschädigt' : 'in Ordnung'}">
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
      ${sk1 ? `<path d="M143 274V108" stroke="${ROT}" stroke-width="3"/><circle class="puls" cx="143" cy="292" r="18" fill="none" stroke="${ROT}" stroke-width="5"/><g font-size="20" font-weight="600" fill="${T}"><text x="132" y="72">Gemessen wird über den Schutzkontakt im Stecker.</text><text x="132" y="98">Eine Prüfspitze brauchst du hier nicht.</text></g>`
        : `<path data-t="schnur" fill="none" stroke="${T}" stroke-width="6"/><g data-t="spitze"><path d="M0 0V-20" stroke="#7d8893" stroke-width="6"/><path d="M0 -16V-62" stroke="${ROT}" stroke-width="18"/></g><text data-t="spitzentext" x="762" y="66" font-size="24" font-weight="600" fill="${ROT}">Prüfspitze</text>`}</g>
    <g data-t="fluss"></g>
    ${kaputt ? feuer(sk1 ? 545 : 548, sk1 ? 214 : 300, sk1 ? 1.18 : 1.35) : ''}
    ${kaputt ? (sk1 ? nr(5, 596, 172) : nr(6, 604, 288)) : sk1 ? nr(1, 440, 232) + nr(2, 235, 292) + nr(3, 190, 232) + nr(4, 285, 262) : nr(1, 440, 232) + nr(2, 730, 136) + nr(3, 470, 78) + nr(4, 190, 232) + nr(5, 270, 262)}
    <g font-size="19" font-weight="600" fill="${T}"><text data-t="i" x="16" y="80"></text><text data-t="d" x="16" y="106" fill="${ROT}"></text></g>
  </svg>`;
}
const ANZEIGE = { '1ok': '185 MΩ', '1kaputt': '0,0008 MΩ', '2ok': '60 MΩ', '2kaputt': '0,003 MΩ' };
// Prüfspitze bei SK II: p = 0 am Prüfgerät, p = 1 am Gitter, die Schnur kommt mit
function setzeSpitze(svg, p) {
  const t = (n) => svg.querySelector(`[data-t="${n}"]`), x = 230 + 510 * p, y = 150 - 52 * p - Math.sin(p * Math.PI) * 26;
  t('spitze').setAttribute('transform', `translate(${x} ${y})`);
  t('schnur').setAttribute('d', `M78 150C78 ${y - 90} ${x - 160} ${y - 95} ${x} ${y - 62}`);
  t('spitzentext').style.display = p < 1 ? 'none' : '';
}
// z = { modus: aus | an | brand | raus | legt (Prüfspitze unterwegs) | mess, rcd }
function male(svg, sk, kaputt, z, werte) {
  const t = (n) => svg.querySelector(`[data-t="${n}"]`), zeige = (n, x) => { t(n).style.display = x ? '' : 'none'; };
  const an = z.modus === 'an' || z.modus === 'brand', mess = z.modus === 'mess', geraet = mess || z.modus === 'legt';
  zeige('dose', !geraet); zeige('pruef', geraet); zeige('rcd', z.rcd); zeige('alt', !z.rcd); zeige('led', an);
  t('hebel').setAttribute('y', z.modus === 'raus' ? 234 : 190);
  t('wert').textContent = mess ? ANZEIGE[sk + (kaputt ? 'kaputt' : 'ok')] : '';
  if (mess && sk === 2) setzeSpitze(svg, 1);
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
      const laeuft = z.modus === 'an' || z.modus === 'brand', raus = z.modus === 'raus', legt = z.modus === 'legt';
      an.textContent = laeuft ? 'Strom ausschalten' : 'Strom einschalten'; an.disabled = raus || legt;
      mess.textContent = z.modus === 'mess' ? 'Messung beenden' : 'Isolation messen'; mess.disabled = laeuft || raus || legt;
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
      const messe = () => {
        z.modus = 'mess'; erledigt('mess');
        const auf = sk === 1 ? 'Außenleiter und Neutralleiter liegen gemeinsam an 500 V, gemessen wird gegen den Schutzleiter. Das Prüfgerät ist über den Schutzkontakt im Stecker schon mit ihm verbunden.' : 'Außenleiter und Neutralleiter liegen gemeinsam an 500 V, die rote Prüfspitze berührt das Gitter.';
        zeichne(auf + (kaputt ? ' Durch die Schadstelle kommt viel Strom, der Widerstand ist viel zu klein.' : ' Es kommt fast kein Strom durch, der Widerstand ist sehr groß.'));
      };
      if (sk === 1) { messe(); return; }
      // SK II hat keinen Schutzleiter: erst die Prüfspitze ans Gitter legen, dann messen
      z.modus = 'legt'; setzeSpitze(svg, 0); zeichne('Die rote Prüfspitze wird an das Gitter gelegt.');
      const dauer = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 1500, start = performance.now();
      const bewege = () => {
        const p = Math.min(1, (performance.now() - start) / dauer);
        setzeSpitze(svg, p * p * (3 - 2 * p));
        if (p < 1) spaeter(16, bewege); else spaeter(350, messe);
      };
      bewege();
    };
    const rein = () => { if (z.modus !== 'raus') return; z.modus = 'aus'; zeichne('Der RCD ist wieder drin.', getan.has('mess') ? '' : 'Miss jetzt die Isolation.'); };
    hebel.onclick = rein;
    hebel.onkeydown = (e) => { if (z.modus === 'raus' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); rein(); } };
    zeichne('Der Strom ist aus.', 'Schalte ihn ein und beobachte, was passiert.');
  });
  freigeben();
}

// Ausdruck: links die Messung, rechts der Brand, jeweils erst nach dem Durchspielen
const druckbild = (sk, ab) => ({ el, stand }, fertig) => el.querySelectorAll('[data-bild]').forEach((b, k) =>
  male(b.querySelector('svg'), sk, k === 1, { modus: !stand().gespielt[ab + k] ? 'aus' : k ? 'brand' : 'mess', rcd: sk === 2 }, fertig));

// ---------- Seiten ----------
const lueckentext = ({ feld }) => `<div class="text">
  <p>Die Endstufe hat Schutzklasse I. Der Strom floss vom Außenleiter durch eine beschädigte ${feld('l1')} auf das Metallgehäuse und von dort über den ${feld('l4')} ab. Die alte Steckdose hatte keinen ${feld('l5')}, der das bemerkt hätte. Für den Leitungsschutzschalter war der Fehlerstrom ${feld('l6')}.</p>
  <p>Der Lautsprecher hat Schutzklasse II und keinen Schutzleiter. Feuchtigkeit und Schmutz haben im Gerät eine leitende Verbindung zwischen Außenleiter und ${feld('l7')} gebildet. Der RCD im Verteiler hat nicht ausgelöst, weil ${feld('l8')}.</p>
  <p>An den Schadstellen entstand durch den Strom so viel ${feld('l9')}, dass es gebrannt hat. Vor dem Löschen musst du ${feld('l10')}, sonst entzündet sich das Gerät wieder.</p>
  <p>Die Prüfung nach DIN VDE 0701/0702 hätte beide Schäden gezeigt. Bei der passenden Messung wäre der Messwert ${feld('l11')} gewesen.</p></div>`;

const bildSeite = (sk) => ({ zeile, stand }) => {
  const g = stand().gespielt, ab = sk === 1 ? 0 : 2, zu = (x) => x ? '' : ' disabled';
  const knoepfe = (rcd) => `<div class="tun"><button data-an></button>${rcd ? '<button data-rcd></button>' : ''}<button data-mess></button></div><p class="sagt" role="status"></p>`;
  const links = sk === 1
    ? zeile(1, 'e1') + zeile(2, 'e2') + zeile(3, 'e9') + zeile(4, 'e10') + zeile('', 'e3', 'Der Isolationswiderstand soll sein:') + zeile('', 'e4', 'Das Prüfgerät misst zwischen')
    : zeile(1, 'z1') + zeile(2, 'z2') + zeile(3, 'z3') + zeile(4, 'z9') + zeile(5, 'z10') + zeile('', 'z4', 'Wo liegt beim Messen die Prüfspitze?');
  const rechts = sk === 1
    ? zeile(5, 'e5') + zeile('', 'e6', 'Der Fehlerstrom fließt zurück über') + zeile('', 'e7', 'Warum wird die Schadstelle heiß?') + zeile('', 'e8', 'Was ändert der RCD?')
    : zeile(6, 'z5') + zeile('', 'z6', 'Der Fehlerstrom fließt vom Außenleiter') + zeile('', 'z7', 'Warum löst der RCD nicht aus?') + zeile('', 'z8', 'Wann findet die Messung einen solchen Schaden?');
  return `<div class="paar">
    <div data-bild="0"><h3>Isolierung in Ordnung</h3>${schaubild(sk, false)}${knoepfe(false)}<fieldset data-aufg="0"${zu(g[ab])}>${links}</fieldset></div>
    <div data-bild="1"><h3>Isolierung beschädigt</h3>${schaubild(sk, true)}${knoepfe(sk === 1)}<fieldset data-aufg="1"${zu(g[ab + 1])}>${rechts}</fieldset></div>
  </div>`;
};

// Bildzeichen der Schutzklassen nach DIN EN 60417
const zeichen = (d, name) => `<svg viewBox="0 0 48 48" role="img" aria-label="Symbol ${name}" fill="none" stroke="${T}" stroke-width="3">${d}</svg>`;
const SYMBOL = {
  I: zeichen('<circle cx="24" cy="24" r="21"/><path d="M24 9V25M11 25H37M16 31H32M21 37H27"/>', 'Schutzklasse I'),
  II: zeichen('<path d="M4 4H44V44H4ZM13 13H35V35H13Z"/>', 'Schutzklasse II'),
  III: zeichen('<path d="M24 3L45 24L24 45L3 24ZM17 16V32M24 16V32M31 16V32"/>', 'Schutzklasse III'),
};
// Quiz zu den 66 W: [Name, Piktogramm, Hinweis], ohne Hinweis = richtig. Zählt nirgends mit.
const WAERMER = 'Zu kalt. ', KAELTER = 'Zu heiß. ';
const QUELLEN = [
  ['Toaster', '<path d="M8 24H56V52H8ZM18 24V12H46V24M56 34H61M16 52V57M48 52V57"/>', KAELTER + 'Ein Toaster hat rund 900 W. Such etwas Kälteres.'],
  ['LED-Lampe', '<path d="M22 42C12 32 14 8 32 8S52 32 42 42V47H22ZM24 53H40M28 59H36"/>', WAERMER + 'Eine LED-Lampe hat nur etwa 8 W. Such etwas Wärmeres.'],
  ['Bügeleisen', '<path d="M5 50H59L55 32H34C18 32 8 40 5 50ZM27 32V18H51V32"/>', KAELTER + 'Ein Bügeleisen hat rund 2400 W. Such etwas Kälteres.'],
  ['Lötkolben', '<path d="M5 59L21 43M19 39L25 45L41 29L35 23ZM34 20L44 30L60 14L50 4Z"/>'],
  ['Heizlüfter', '<path d="M9 10H55V50H9ZM18 50V57M46 50V57M32 18V42M20 30H44"/><circle cx="32" cy="30" r="13"/>', KAELTER + 'Ein Heizlüfter hat rund 2000 W. Such etwas Kälteres.'],
  ['Handy-Netzteil', '<path d="M17 24H47V56H17ZM25 24V11M39 24V11M27 47H37"/>', WAERMER + 'In einem Handy-Netzteil werden nur etwa 2 W zu Wärme. Such etwas Wärmeres.'],
];
const TABELLE = ['t4', 't6', 't1', 't7', 't5', 't2'];
const tabelleFertig = (s) => !!s.extra.tabelle || !!s.geloest[4], quizFertig = (s) => (s.extra.quiz || []).some(i => !QUELLEN[i][2]);
// Formeln erst nach einem Fehler, Text und Quiz erst nach der richtigen Tabelle
function zeigeVergleich({ el, stand }) {
  const s = stand(), tipps = s.extra.quiz || [], geloest = quizFertig(s), zeige = (q, x) => { el.querySelector(q).hidden = !x; };
  zeige('[data-formel="tabelle"]', s.extra.formel); zeige('[data-formel="rcd"]', s.extra.formelRcd);
  zeige('[data-nach]', tabelleFertig(s)); zeige('[data-loetkolben]', geloest);
  el.querySelectorAll('[data-quelle]').forEach((b, i) => { b.disabled = geloest || tipps.includes(i); b.classList.toggle('weg', !!QUELLEN[i][2] && (geloest || tipps.includes(i))); b.classList.toggle('richtig', geloest && !QUELLEN[i][2]); });
  el.querySelector('[data-hinweis]').textContent = geloest || !tipps.length ? '' : QUELLEN[tipps[tipps.length - 1]][2];
}
function vergleichGeprueft(h, erg) {
  const s = h.stand(), t = TABELLE.map(id => erg[id]);
  if (t.includes('falsch')) s.extra.formel = true;
  if (t.every(r => r === 'ok')) s.extra.tabelle = true;
  if (erg.t3 === 'falsch') s.extra.formelRcd = true;
  h.speichere(s); zeigeVergleich(h);
}
function vergleichStart(h) {
  const { el } = h;
  el.querySelector('[data-tabelle]').onclick = () => {
    if (!tabelleFertig(h.stand())) h.zaehle('tabelle');
    const erg = h.pruefe(TABELLE), r = Object.values(erg);
    vergleichGeprueft(h, erg);
    el.querySelector('[data-tabstatus]').textContent = r.every(x => x === 'ok') ? 'Alles richtig.' : 'Noch nicht alles richtig.' + (r.includes('leer') ? ' Gelbe Felder fehlen noch.' : '');
  };
  el.querySelectorAll('[data-quelle]').forEach((b, i) => { b.onclick = () => { const s = h.stand(); s.extra.quiz = [...(s.extra.quiz || []), i]; h.speichere(s); zeigeVergleich(h); }; });
  zeigeVergleich(h);
}
const vertiefung = ({ feld, freitext }) => {
  const reihe = (sk, geraet, a, b) => `<tr><td><span class="sk">${SYMBOL[sk]}Schutzklasse ${sk} (${geraet})</span></td><td>${feld(a)}</td><td>${feld(b)}</td></tr>`;
  return `<div class="abschnitt"><p>Geräte mit unterschiedlich guter Isolierung liegen an 230 V. Bei der Endstufe war der Isolationswiderstand auf 800 Ω gesunken.<b class="tu">Fülle die Tabelle aus.</b></p>
    <div class="kurve"><table class="klassen"><tr><th>Isolationswiderstand</th><th>Strom durch die Isolierung</th><th>Leistung an der Isolierung</th></tr>${[['2 MΩ', 't4', 't6'], ['1 MΩ', 't1', 't7'], ['800 Ω (Endstufe)', 't5', 't2']].map(([r, i, l]) => `<tr><td>${r}</td><td>${feld(i)}</td><td>${feld(l)}</td></tr>`).join('')}</table></div>
    <p style="margin:0">Als Richtwert gilt: Ab etwa 60 W an einer Stelle kann ein Brand entstehen.</p>
    <div class="tun" style="align-items:center"><button data-tabelle>Tabelle prüfen</button><span data-tabstatus role="status"></span></div>
    <p data-formel="tabelle" hidden style="margin:0">Formel: I = U / R, P = U² / R, 1 MΩ = 1 000 000 Ω, 1 A = 1000 mA</p>
    <div data-nach hidden><p style="margin:16px 0 0;max-width:52em">Bei 1 MΩ entsteht ungefähr so viel Wärme wie an einer kleinen Kontroll-LED, bei 2 MΩ nur die Hälfte. An der Endstufe war es über tausendmal so viel.</p>
      <div data-quiz><p style="margin:18px 0 0"><b class="tu">Rate, welche dieser Wärmequellen mit den 66 W an der Schadstelle vergleichbar ist.</b></p>
        <div class="quellen">${QUELLEN.map(([name, d], i) => `<button data-quelle="${i}">${bild(d)}${name}</button>`).join('')}</div><p data-hinweis role="status" style="margin:0;min-height:1.6em;font-weight:600"></p></div>
      <p data-loetkolben hidden style="margin:0;max-width:52em">66 W hat auch ein Lötkolben, dessen Spitze rund 400 °C heiß wird. An der Schadstelle steckt also ein Lötkolben mitten im Gerät, direkt an Staub und Kunststoff.</p></div></div>
  <div class="rechnung">
    <div><div><p>Ein RCD muss spätestens bei 30 mA auslösen.<b class="tu">Berechne, wie viel Leistung an der Schadstelle dann höchstens entsteht.</b></p><p data-formel="rcd" hidden>Formel: P = U · I</p></div><div class="erg">P = ${feld('t3')}</div></div>
  </div>
  <div class="abschnitt"><h3>Die Schutzklassen im Vergleich</h3>
    <p>Zum Vergleich kommt eine Handleuchte mit 24 V dazu, sie hat Schutzklasse III.<b class="tu">Ordne Schutzmaßnahme und Grenzwert zu. Die Grenzwerte stehen im Ablaufdiagramm.</b></p>
    <div class="kurve"><table class="klassen"><tr><th></th><th>Schutz gegen elektrischen Schlag</th><th>Isolationswiderstand</th></tr>${reihe('I', 'Endstufe', 'v1', 'v4')}${reihe('II', 'Lautsprecher', 'v2', 'v5')}${reihe('III', 'Handleuchte', 'v3', 'v6')}</table></div></div>
  <div class="abschnitt fragen"><h3>Warum braucht Schutzklasse II mehr?</h3>
    <p>Stell dir vor, die Basisisolierung versagt vollständig.</p>
    <div class="zeile"><label>Was schützt dich dann noch bei der Endstufe? ${feld('v7')}</label></div>
    <div class="zeile"><label>Was schützt dich dann noch beim Lautsprecher? ${feld('v8')}</label></div></div>
  <div class="rechnung">
    <div><div><p>Als Modell kannst du dir die doppelte Isolierung wie zwei Widerstände in Reihe vorstellen: die Basisisolierung und die zusätzliche Isolierung mit je 1 MΩ.<b class="tu">Berechne den gesamten Isolationswiderstand.</b></p></div><div class="erg">R = ${feld('v9')}</div></div>
  </div>
  ${freitext('Erkläre in eigenen Worten <b>(ohne KI!)</b>, was der Isolationswiderstand R<sub>ISO</sub> ist.')}`;
};

// Version 2: Lückentext gekürzt, Seite Vergleich neu gerechnet, neue Frage beim Freitext.
// Version 3: Handleuchte gestrichen, auf der Seite Abzweigung andere Fragen und Geräte.
// Version 4: Außenleiter, Neutralleiter und Schutzleiter werden in jedem Schaubild abgefragt, diese Seiten gelten wieder als ungelöst.
function migriere(alt, neu, merke) {
  if (alt.v === 3) return { ...neu, ...alt, v: neu.v, geloest: [0, 1, 2, 3, 4, 5].map(i => ![2, 3, 5].includes(i) && !!(alt.geloest || [])[i]) };
  const s = { ...neu, unfall: !!alt.unfall, war: !!alt.war };
  if (alt.v !== 1 && alt.v !== 2) return s;
  const werte = Object.fromEntries(Object.entries(alt.werte || {}).filter(([k]) => k === 'frei' ? alt.v === 2 : FELDER[k] && !/^b/.test(k)));
  const g = Array.isArray(alt.geloest) ? alt.geloest : [];
  if (alt.v === 1 && alt.werte?.frei) merke('');
  return { ...s, seite: alt.seite || 0, geloest: [0, 1, 2, 3, 4].map(i => !!g[i] && (i < 4 || alt.v === 2)), werte, gespielt: alt.gespielt || [], treffer: alt.treffer || [], sperreBis: alt.sperreBis || 0 };
}

window.LF2.r3.isolation = baue({
  id: 'isolation', titel: 'Isolationswiderstand', version: 4, migriere, felder: FELDER,
  zaehler: { braende: 0, lueckentext: 0, messung: 0, sk1: 0, sk2: 0, tabelle: 0, vertiefung: 0, abzweigung: 0 }, unfallZaehler: 'braende',
  seiten: [
    { titel: 'Warum hat es gebrannt?', kurz: 'Brand', zaehler: 'lueckentext', felder: mit('l'), html: lueckentext },
    { titel: 'Welche Messung hätte die Brände verhindert?', kurz: 'Messung', zaehler: 'messung', felder: [], messung: {
      richtig: [1, 5], text: 'Die Endstufe hat Schutzklasse I, der Lautsprecher hat Schutzklasse II.<b class="tu">Klicke im Ablaufdiagramm für jedes der beiden Geräte die passende Messung an.</b>',
      binde: 'Der Isolationswiderstand zeigt, wie gut die spannungsführenden Teile gegen Gehäuse und berührbares Metall isoliert sind. Bei beiden Geräten wäre der Messwert viel zu klein gewesen. Sie wären durchgefallen und nicht mehr benutzt worden.' } },
    { titel: 'Schutzklasse I: die Endstufe', kurz: 'SK I', zaehler: 'sk1', felder: mit('e'), html: bildSeite(1), gespielt: [0, 1], start: (h) => spiele(h, 1, 0, 2), druck: druckbild(1, 0), muster: (s) => { s.gespielt[0] = s.gespielt[1] = true; } },
    { titel: 'Schutzklasse II: der Lautsprecher', kurz: 'SK II', zaehler: 'sk2', felder: mit('z'), html: bildSeite(2), gespielt: [2, 3], start: (h) => spiele(h, 2, 2, 3), druck: druckbild(2, 2), muster: (s) => { s.gespielt[2] = s.gespielt[3] = true; } },
    { titel: 'Wie viel Wärme entsteht an der Isolierung?', kurz: 'Vergleich', zaehler: 'vertiefung', felder: mit('t', 'v'), html: vertiefung, start: vergleichStart, geprueft: vergleichGeprueft,
      leeren: (s) => { s.extra = {}; }, muster: (s) => { s.extra.tabelle = true; }, druck: (h) => { zeigeVergleich(h); h.el.querySelector('[data-quiz]').remove(); } },
    ABZWEIGUNG.seite,
  ],
});
})();
