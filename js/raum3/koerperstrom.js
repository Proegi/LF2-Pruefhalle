(() => {
// Raum 3, Podest links neben dem Eingang: aufgehobene Seite "Grenzwert" der Station Schutzleiterwiderstand
// (Strom durch den Körper, Diagramm der Schutzorgane, Zeit-Strom-Diagramm). Verwendung noch offen.
// Das Podest lässt sich erst öffnen, wenn die Station Schutzleiterwiderstand gelöst ist, sonst verrät es dort Lösungen.

const { baue, de, T, ROT } = window.LF2.r3.fenster;

const FELDER = {
  g3: { wert: 43, tol: 0.7, e: 'mA' },
  g4: { wert: 230, tol: 1, e: 'mA' },
};
// Diagramme erst nach der Lösung.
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
  ziel.innerHTML = `<h3>Was der Grenzwert bewirkt</h3><p style="margin:0;max-width:52em">Der Grenzwert ist in der Norm festgelegt: in DIN EN 50678 (VDE 0701):2021-02 für die Prüfung nach einer Reparatur und in DIN EN 50699 (VDE 0702):2021-06 für die Wiederholungsprüfung. Bis 5 m Leitungslänge gelten 0,3 Ω. Liegt der Messwert über dem Grenzwert, stimmt etwas mit dem Schutzleiter nicht, zum Beispiel ist er korrodiert. Das Diagramm zeigt, was dann bei einem Körperschluss passiert.<b class="tu">Verschiebe den Regler und beobachte, welches Schutzorgan noch abschaltet.</b></p>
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
      <p style="font-size:15px;margin:6px 0 0">Wechselstrom 50 Hz, Stromweg von der linken Hand zu den Füßen. Quelle: VDE V 0140-479-1, nachgezeichnet nach Fachkunde Veranstaltungstechnik, Kapitel 7.1 „Gefahren im Umgang mit dem elektrischen Strom“, Bild 1</p></div></div>`;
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

const rechnung = ({ feld }) => `<div class="rechnung">
      <div><div><h3>Strom durch deinen Körper</h3><p>Im Scheinwerfer gibt es einen Körperschluss und du fasst das Gehäuse an. Dein Körper hat in diesem Beispiel einen Widerstand von 1 kΩ.</p>
          <table class="faelle"><tr><td>Schutzleiter gerade noch am Grenzwert</td><td>43 V am Gehäuse, bis abgeschaltet wird</td></tr><tr><td>Schutzleiter korrodiert</td><td>230 V am Gehäuse</td></tr></table>
          <p><b class="tu">Berechne für beide Fälle den Strom durch deinen Körper.</b></p><details><summary>Formel</summary>I = U / R, 1 kΩ = 1000 Ω, 1 A = 1000 mA</details></div>
        <div class="erg"><small>Schutzleiter am Grenzwert</small> I = ${feld('g3')}<small>Schutzleiter korrodiert</small> I = ${feld('g4')}</div></div>
      </div><div data-fazit></div>`;
// Ausdruck: Diagramme ohne Regler, Zeiger und Aufforderung zum Verschieben
function druck(h, fertig) {
  if (!fertig) return;
  fazit(h);
  h.el.querySelectorAll('[data-fazit] :is(.werte, [role="status"], .tu, [data-l], [data-p], [data-kl])').forEach(x => x.remove());
  h.el.querySelectorAll('[data-fazit] input').forEach(x => { if (x.parentElement.style.display === 'flex') x.parentElement.remove(); });
}

window.LF2.r3.koerperstrom = baue({
  id: 'koerperstrom', titel: 'Grenzwert und Körperstrom', datei: 'Koerperstrom', version: 1, felder: FELDER, zaehler: { grenzwert: 0 },
  seiten: [{ titel: 'Der Grenzwert', kurz: 'Grenzwert', zaehler: 'grenzwert', felder: ['g3', 'g4'], html: rechnung, start: (h, fertig) => { if (fertig) fazit(h); }, druck }],
});
})();
