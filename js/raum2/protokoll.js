(() => {
// Prüfhalle: Prüf- und Messprotokoll (abgespeckt nach dem IHK/PAL-Formular
// "Erst- und Wiederholungsprüfung ortsveränderlicher elektrischer Geräte"), nur DIN VDE 0701/0702.

const SICHT = [
  ['typenschild', 'Typenschild/Warnhinweise/Kennzeichnungen'],
  ['gehaeuse', 'Gehäuse/Schutzabdeckungen'],
  ['leitung', 'Anschlussleitung/-stecker'],
  ['zugentlastung', 'Biegeschutz/Zugentlastung der Anschlussleitung'],
];
const MESS = [
  ['rpe', 'Schutzleiterwiderstand', 'Ω'],
  ['riso', 'Isolationswiderstand', 'MΩ'],
  ['iabl', 'Schutzleiterstrom', 'mA'],
  ['ibs', 'Berührungsstrom', 'mA'],
  ['iea', 'Ersatzableitstrom', 'mA'],
];
const MESSGERAET = { typ: 'Prüftec PT 702', ident: 'MG-0702-01' };
const PRUEFER = 'Auszubildende Fachkraft für Veranstaltungstechnik';

const CSS = `
.pk{font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#111}
.pk h2{margin:0;font-size:18px;color:#111}
.pk .rot{color:#c00;font-weight:700;font-size:12px;text-align:right}
.pk table{width:100%;border-collapse:collapse;margin-top:6px}
.pk td,.pk th{border:1px solid #333;padding:3px 5px;vertical-align:middle;text-align:left}
.pk th{background:#eee;font-weight:700}
.pk .feld{color:#004993;font-weight:600}
.pk input[type=text]{width:70px;font:inherit;border:1px solid #999;padding:2px 4px}
.pk input.lang{width:100%;box-sizing:border-box}
.pk label{white-space:nowrap;margin-right:10px;cursor:pointer}
.pk .knoepfe{display:flex;gap:8px;justify-content:flex-end;margin:8px 0}
#panel .pk .knoepfe button{background:#004993;color:#fff;border:0;border-radius:6px;padding:8px 14px;font-size:14px;cursor:pointer}
#panel .pk .knoepfe button.grau{background:#777}
.pk .mitte{text-align:center}
.pk .hinweis{background:#fff4d6;border:1px solid #f39100;padding:6px 8px;margin:6px 0;border-radius:4px}
#druck{display:none}
@media print{
  body>*:not(#druck){display:none!important}
  #druck{display:block!important}
  #druck .pk{font-size:10.5pt}
  #druck table{break-inside:avoid;page-break-inside:avoid}
  #druck tr{break-inside:avoid}
  @page{margin:14mm}
}
`;

function heute() { const d = new Date(); return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }); }
function naechsterTermin() { const d = new Date(); d.setFullYear(d.getFullYear() + 1); return d.toLocaleDateString('de-DE', { month: '2-digit', year: 'numeric' }); }
function dateistempel() { const d = new Date(); return `${d.getFullYear()}_${String(d.getMonth() + 1).padStart(2, '0')}_${String(d.getDate()).padStart(2, '0')}`; }

function cssEinbauen() {
  if (document.getElementById('pk-css')) return;
  const st = document.createElement('style'); st.id = 'pk-css'; st.textContent = CSS; document.head.appendChild(st);
  const d = document.createElement('div'); d.id = 'druck'; document.body.appendChild(d);
}

// Baut das Protokoll. daten = gespeicherte Eingaben (wird direkt verändert), speichern() sichert sie.
// druck = true liefert die statische Druckfassung.
function html(g, daten, druck = false) {
  const x = (an) => druck ? (an ? '☒' : '☐') : '';
  const radio = (name, wert, text) => druck
    ? `${x(daten[name] === wert)} ${text}`
    : `<label><input type="radio" name="${name}" value="${wert}" ${daten[name] === wert ? 'checked' : ''}> ${text}</label>`;
  const text = (name, cls = '') => druck
    ? `<span class="feld">${(daten[name] || '').replace(/[<>&]/g, '')}</span>`
    : `<input type="text" name="${name}" class="${cls}" value="${(daten[name] || '').replace(/"/g, '&quot;')}">`;
  const d = g.daten;
  return `
  <div class="pk">
    <table><tr><td style="border:0;padding:0"><h2>Erst- und Wiederholungsprüfung ortsveränderlicher elektrischer Geräte</h2>Prüf- und Messprotokoll</td>
      <td style="border:0" class="rot">Nur für Ausbildungs-<br>und Prüfungszwecke<br>zu verwenden!</td></tr></table>
    <table>
      <tr><td><b>Gerät:</b> <span class="feld">${g.name}</span></td><td><b>Prüfer/-in:</b> <span class="feld">${PRUEFER}</span></td></tr>
      <tr><td colspan="2"><b>Prüfung nach:</b> ☒ DIN VDE 0701/0702 &nbsp;&nbsp;&nbsp; ${radio('pruefart', 'neu', 'Neugerät')} ${radio('pruefart', 'wiederholung', 'Wiederholungsprüfung')}</td></tr>
    </table>
    <table>
      <tr><th colspan="6">Gerätedaten</th></tr>
      <tr><td>Hersteller:</td><td class="feld">${d.hersteller}</td><td>Nennspannung:</td><td class="feld">${d.spannung} V</td><td>Schutzklasse:</td><td>${radio('sk', '1', 'I')} ${radio('sk', '2', 'II')} ${radio('sk', '3', 'III')}</td></tr>
      <tr><td>Typ:</td><td class="feld">${d.typ}</td><td>Nennstrom:</td><td class="feld">${d.strom} A</td><td>Schutzart:</td><td class="feld">IP ${d.ip}</td></tr>
      <tr><td>Serien-Nr.:</td><td class="feld">${d.serien}</td><td>Nennleistung:</td><td class="feld">${d.leistung} W</td><td>Anschlussleitung:</td><td class="feld">${d.leitung} m</td></tr>
      <tr><td>Ident.-Nr.:</td><td class="feld">${d.ident}</td><td>Frequenz:</td><td class="feld">${d.frequenz}${d.frequenz === '–' ? '' : ' Hz'}</td><td></td><td></td></tr>
    </table>
    <table>
      <tr><th>Sichtprüfung</th><th class="mitte">i.O.</th><th class="mitte">n.i.O.</th></tr>
      ${SICHT.map(([k, t]) => `<tr><td>${t}</td>
        <td class="mitte">${druck ? x(daten['s_' + k] === 'io') : `<input type="radio" name="s_${k}" value="io" ${daten['s_' + k] === 'io' ? 'checked' : ''}>`}</td>
        <td class="mitte">${druck ? x(daten['s_' + k] === 'nio') : `<input type="radio" name="s_${k}" value="nio" ${daten['s_' + k] === 'nio' ? 'checked' : ''}>`}</td></tr>`).join('')}
    </table>
    <table>
      <tr><th>Messungen</th><th>Grenzwert</th><th>Messwert</th><th class="mitte">i.O.</th><th class="mitte">n.i.O.</th><th>Bemerkungen</th></tr>
      ${MESS.map(([k, t, e]) => `<tr><td>${t}</td><td>${text('m_' + k + '_gw')} ${e}</td><td>${text('m_' + k + '_mw')} ${e}</td>
        <td class="mitte">${druck ? x(daten['m_' + k + '_e'] === 'io') : `<input type="radio" name="m_${k}_e" value="io" ${daten['m_' + k + '_e'] === 'io' ? 'checked' : ''}>`}</td>
        <td class="mitte">${druck ? x(daten['m_' + k + '_e'] === 'nio') : `<input type="radio" name="m_${k}_e" value="nio" ${daten['m_' + k + '_e'] === 'nio' ? 'checked' : ''}>`}</td>
        <td>${text('m_' + k + '_bem', 'lang')}</td></tr>`).join('')}
    </table>
    <table>
      <tr><td style="width:30%"><b>Verwendetes Messgerät</b></td><td>Fabrikat/Typ: <span class="feld">${MESSGERAET.typ}</span> &nbsp; Ident.-Nr.: <span class="feld">${MESSGERAET.ident}</span></td></tr>
      <tr><td><b>Prüfergebnis</b></td><td>${radio('ergebnis', 'keine', 'keine Mängel festgestellt')} ${radio('ergebnis', 'maengel', 'Mängel festgestellt')}</td></tr>
      <tr><td><b>Mängel/Bemerkungen</b></td><td>${text('maengel', 'lang')}</td></tr>
      <tr><td><b>Nächster Prüftermin</b></td><td class="feld">${naechsterTermin()}</td></tr>
      <tr><td><b>Ort, Datum</b></td><td class="feld">Prüfhalle, ${heute()}</td></tr>
    </table>
  </div>`;
}

// Öffnet das Protokoll im Panel. beiDruck() wird nach "PDF speichern" aufgerufen.
function oeffne(ctx, g, { beiDruck }) {
  cssEinbauen();
  const schluessel = 'r2_prot_' + g.id;
  const daten = ctx.fortschritt.lesen(schluessel, {});
  const el = document.createElement('div');
  const knoepfe = () => `<div class="knoepfe"><button type="button" class="grau leeren">Protokoll leeren</button><button type="button" class="pdf">PDF speichern</button></div>`;
  function zeichne() {
    el.innerHTML = knoepfe() + html(g, daten) + knoepfe();
    el.querySelectorAll('input').forEach(i => i.addEventListener(i.type === 'radio' ? 'change' : 'input', () => {
      daten[i.name] = i.value; ctx.fortschritt.schreiben(schluessel, daten);
    }));
    el.querySelectorAll('.pdf').forEach(b => b.onclick = drucken);
    el.querySelectorAll('.leeren').forEach(b => b.onclick = () => {
      if (!confirm('Alle Eingaben in diesem Protokoll löschen?')) return;
      for (const k of Object.keys(daten)) delete daten[k];
      ctx.fortschritt.schreiben(schluessel, daten); zeichne();
    });
  }
  function drucken() {
    const druck = document.getElementById('druck');
    druck.innerHTML = html(g, daten, true);
    const titel = document.title;
    document.title = `Pruefprotokoll_${g.daten.ident}_${dateistempel()}`;
    window.print();
    document.title = titel;
    beiDruck?.();
  }
  zeichne();
  ctx.zeigePanel(el, null, { breit: true });
}

// ---------- Musterlösung: ausfüllen und prüfen ----------
const MEHR_IST_GUT = { riso: true };            // Isolationswiderstand: Messwert muss größer sein
const komma = (v) => String(v).replace('.', ',');
function zahlAus(text) {
  if (text == null) return NaN;
  const m = String(text).replace(/\s/g, '').replace(',', '.').match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : NaN;
}
const gleich = (a, b) => Math.abs(a - b) <= Math.max(0.011, Math.abs(b) * 0.01);
function istIO(key, mw, gw) { return MEHR_IST_GUT[key] ? mw > gw : mw < gw; }

// Liefert ein vollständig und richtig ausgefülltes Protokoll
function musterDaten(g) {
  const l = g.loesung, d = {};
  d.pruefart = g.anlass;
  d.sk = String(g.sk);
  for (const [k] of SICHT) d['s_' + k] = g.sicht[k] ? 'io' : 'nio';
  const keys = [...l.pflicht, ...l.wahl.map(gr => gr[0])];
  const sichtOk = Object.values(g.sicht).every(Boolean);
  for (const k of (sichtOk ? keys : Object.keys(l.soll))) {
    const s = l.soll[k];
    d['m_' + k + '_gw'] = komma(s.gw);
    d['m_' + k + '_mw'] = komma(s.mw[0]);
    d['m_' + k + '_e'] = istIO(k, s.mw[0], s.gw) ? 'io' : 'nio';
  }
  d.ergebnis = g.defekt ? 'maengel' : 'keine';
  if (g.defekt) d.maengel = g.grund;
  return d;
}

// Prüft ein ausgefülltes Protokoll gegen die Musterlösung. Rückgabe: Liste der Fehler (leer = richtig)
function pruefe(g, d) {
  const l = g.loesung, f = [];
  if (d.pruefart !== g.anlass) f.push('Prüfanlass');
  if (d.sk !== String(g.sk)) f.push('Schutzklasse');
  for (const [k, t] of SICHT) if (d['s_' + k] !== (g.sicht[k] ? 'io' : 'nio')) f.push('Sichtprüfung: ' + t);
  const sichtOk = Object.values(g.sicht).every(Boolean);
  const ausgefuellt = (k) => (d['m_' + k + '_mw'] || '').trim() !== '';
  if (sichtOk) {
    for (const k of l.pflicht) if (!ausgefuellt(k)) f.push('Messung fehlt: ' + k);
    for (const gr of l.wahl) if (!gr.some(ausgefuellt)) f.push('Messung fehlt: ' + gr.join(' oder '));
  }
  for (const [k] of MESS) {
    if (!ausgefuellt(k)) continue;
    const s = l.soll[k];
    if (!s) { f.push('Messung passt nicht zum Gerät: ' + k); continue; }
    const gw = zahlAus(d['m_' + k + '_gw']), mw = zahlAus(d['m_' + k + '_mw']);
    if (!gleich(gw, s.gw)) f.push('Grenzwert: ' + k);
    if (!s.mw.some(v => gleich(mw, v))) f.push('Messwert: ' + k);
    const soll = istIO(k, isNaN(mw) ? s.mw[0] : mw, s.gw) ? 'io' : 'nio';
    if (d['m_' + k + '_e'] !== soll) f.push('Bewertung: ' + k);
  }
  if (d.ergebnis !== (g.defekt ? 'maengel' : 'keine')) f.push('Prüfergebnis');
  if (g.defekt && !(d.maengel || '').trim()) f.push('Mängel nicht beschrieben');
  return f;
}

window.LF2.r2 = window.LF2.r2 || {};
Object.assign(window.LF2.r2, { protokoll: { oeffne, html, musterDaten, pruefe } });
})();
