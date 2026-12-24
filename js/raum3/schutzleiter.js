(() => {
// Raum 3, Station Schutzleiterwiderstand: Fenster nach dem Stromschlag mit den Seiten
// 1 Lückentext, 2 Messung im Ablaufdiagramm anklicken, 3 Schaubild (Schutzleiter in Ordnung / defekt), Grenzwert ablesen, Freitext.
// Die frühere Seite 4 (Körperstrom, Diagramme) liegt im Podest am Eingang: js/raum3/koerperstrom.js

const { baue, nr, T, ROT } = window.LF2.r3.fenster;   // js/raum3/fenster.js: Aufbau, Spielstand, Zähler, Debug

// ---------- Felder ----------
const FELDER = {
  l1: { o: ['Hitzeschaden', 'Stromschlag', 'Kurzschluss'], r: 1 },
  l2: { o: ['Neutralleiter', 'Schutzleiter', 'Außenleiter'], r: 2 },
  l3: { o: ['Körperschluss', 'Kurzschluss', 'Leerlauf', 'Wackelkontakt'], r: 0 },
  l4: { o: ['0 V', '12 V', '50 V', '230 V'], r: 3 },
  l5: { o: ['Neutralleiter', 'Schutzleiter', 'Außenleiter'], r: 1 },
  l6: { o: ['unterbrochen oder zu hochohmig', 'überlastet oder zu heiß', 'zu kurz oder zu niederohmig'], r: 0 },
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
const lueckentext = ({ feld }) => `<div class="text">${schaubild(true, true)}
      <p>Du hast beim Einleuchten das Gehäuse des Scheinwerfers angefasst und einen ${feld('l1')} bekommen. Im Scheinwerfer berührte nämlich der ${feld('l2')} das Metallgehäuse. Das nennt man einen ${feld('l3')}. Zwischen Gehäuse und Erde lagen dadurch bis zu ${feld('l4')} an.</p>
      <p>Eigentlich soll der Fehlerstrom in so einem Fall sofort über den ${feld('l5')} abfließen. Der war aber ${feld('l6')}.</p>
      <p>Der RCD vergleicht den Strom im Außenleiter mit dem Strom im ${feld('l8')}. Bis zu deiner Berührung waren beide ${feld('l9')}. Weil der Schutzleiter ${feld('l10')} und so kaum Strom zur Erde abfließen konnte, hat der RCD den Fehler nicht bemerkt.</p>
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
      <fieldset data-aufg="2"${zu(g[0] && g[1])}><div class="rechnung" style="margin-top:28px"><div><div><h3>Ablesen</h3><p>Wie groß der Schutzleiterwiderstand höchstens sein darf, ist in DIN EN 50678 (VDE 0701) und DIN EN 50699 (VDE 0702) festgelegt. Im Ablaufdiagramm steht der Wert auch. Dein Scheinwerfer hat eine Anschlussleitung von 5 m Länge.<b class="tu">Lies den Grenzwert im Ablaufdiagramm ab.</b></p><button data-diagramm>Ablaufdiagramm öffnen</button></div>
        <div class="erg"><span>R<sub>PE</sub> =</span> ${feld('g1')}</div></div></div>
      ${freitext('Beschreibe in eigenen Worten <b>(ohne KI!)</b>, was bei einem zu hohen Schutzleiterwiderstand passieren kann.')}</fieldset>`; };
// Version 2: Frage 9 im Schaubild und zwei Rechnungen sind entfallen, die Nummern rücken auf.
// Version 4: Die Seite Grenzwert ist entfallen, das Ablesen (g1) steht jetzt auf der Seite Stromweg.
function migriere(alt, neu, merke) {
  const s = { ...neu, unfall: !!alt.unfall, war: !!alt.war || !!alt.unfall || !!alt.geloest };
  if (alt.v !== 2 && alt.v !== 3) return s;
  const w = { ...alt.werte }, g = Array.isArray(alt.geloest) ? alt.geloest : Array(Number(alt.geloest) || 0).fill(true);
  if (alt.v === 2) { w.s9 = w.s10; w.s10 = w.s11; delete w.s11; for (const k of ['g5', 'g6', 'g7', 'g8']) delete w[k]; }
  for (const k of ['g2', 'g3', 'g4']) delete w[k];
  if (w.frei) merke(w.frei);
  return { ...s, seite: Math.min(alt.seite || 0, 2), geloest: [!!g[0], !!g[1], !!g[2] && Number(String(w.g1).replace(',', '.')) === FELDER.g1.wert],
    werte: w, gespielt: alt.gespielt || (g[2] ? [true, true] : []), treffer: alt.treffer || [], sperreBis: alt.sperreBis || 0 };
}
// Seite 1: Piktogramm ohne Lichtkegel
function piktogramm({ el }) { const b = el.querySelector('.piktogramm'); maleSchaubild(b, true, { an: true }, false); b.querySelector('[data-t="licht"]').remove(); }
// Ausdruck: Schaubilder mit fließendem Fehlerstrom, wenn sie schon durchgespielt sind
function druckbild({ el, stand }, fertig) {
  el.querySelectorAll('[data-bild]').forEach((b, k) => { const an = !!stand().gespielt[k], fasst = an && k === 1; maleSchaubild(b.querySelector('svg'), k === 1, { an, fasst, greift: fasst }, fertig); });
}

window.LF2.r3.schutzleiter = baue({
  id: 'schutzleiter', titel: 'Schutzleiterwiderstand', version: 4, migriere, felder: FELDER,
  zaehler: { stromschlaege: 0, lueckentext: 0, messung: 0, schema: 0 }, unfallZaehler: 'stromschlaege',
  seiten: [
    { titel: 'Was ist passiert?', kurz: 'Unfall', zaehler: 'lueckentext', felder: mit('l'), html: lueckentext,
      start: piktogramm, druck: piktogramm },
    { titel: 'Welche Messung hätte den Fehler entdeckt?', kurz: 'Messung', zaehler: 'messung', felder: [], messung: {
      richtig: [0], text: 'Der Scheinwerfer hat Schutzklasse I.<b class="tu">Klicke die Messung im Ablaufdiagramm an.</b>',
      binde: 'Bei der Messung des Schutzleiterwiderstands prüfst du die Verbindung vom Schutzkontakt des Steckers bis zum Gehäuse. Ist sie korrodiert oder unterbrochen, ist der Messwert zu hoch.' } },
    { titel: 'Der Weg des Stroms', kurz: 'Stromweg', zaehler: 'schema', felder: [...mit('s'), 'g1'], html: stromweg, gespielt: [0, 1], start: schaubilder, druck: druckbild, muster: (s) => { s.gespielt = [true, true]; } },
  ],
});
})();
