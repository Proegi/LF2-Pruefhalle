(() => {
const THREE = window.THREE;
// Raum 3, Station Schutzleiterstrom und Differenzstrom: Szene (Fenster mit den Aufgaben: js/raum3/ableitstrom.js).
// Die Wichtel bringen vier Moving Heads auf ein Podium. Die SuS schalten sie in beliebiger Reihenfolge ein.
// Beim letzten löst der gemeinsame RCD aus, es wird dunkel. Danach schalten sie den RCD wieder ein und wiederholen den Versuch in
// anderer Reihenfolge: Das zuletzt eingeschaltete Gerät kommt zuerst, der Rest ist frei. Nach dem zweiten Blackout öffnet sich das Fenster.
// w = Werkzeug aus js/raeume/raum3.js

const MITTE = 30.5, Z = -14, H = 0.4;
const FARBEN = [0xff5a5a, 0x5ad1ff, 0xffd34d, 0x9dff70];

function aufbauen(ctx, w) {
  const { teil, tween, warte, kabel } = w, station = window.LF2.r3.ableitstrom, G = ctx.gruppe;
  teil(9.6, 0.02, 8.4, 0x3b3b40, MITTE, 0, Z + 0.4);
  ctx.box(7.4, H, 0.95, 0x23262b, MITTE - 0.5, 0, Z);
  teil(7.44, 0.04, 0.99, 0x6d737a, MITTE - 0.5, H - 0.03, Z);
  const VERT = { x: MITTE + 4.1, z: Z - 0.6 }, rcdAus = w.verteiler(VERT.x, VERT.z);

  // Dunkelheit als Fläche über dem Spielbild, liegt unter Hinweisen und Fenstern
  const dunkel = document.createElement('div');
  dunkel.style.cssText = 'position:fixed;inset:0;background:#05060a;opacity:0;pointer-events:none;z-index:1';
  document.body.appendChild(dunkel);

  const koepfe = FARBEN.map((farbe, i) => {
    const R2 = window.LF2.r2, modell = R2.baueModell(R2.GERAETE.find(g => g.id === 'mh')), g = modell.gruppe, x = MITTE - 3.35 + i * 1.9;
    g.remove(g.userData.stecker.gruppe);
    g.children.filter(c => c.userData.teil === 'leitung').forEach(c => g.remove(c));
    g.position.set(x, H, Z); G.add(g);
    const kopf = g.children.find(c => c.isGroup); kopf.rotation.x = -1.15;
    const geo = new THREE.ConeGeometry(0.75, 4.5, 24, 1, true); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, 2.5);
    const strahl = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }));
    kopf.add(strahl);
    const leitung = kabel([[x + 0.16, H + 0.1, Z - 0.26], [x + 0.16, 0.04, Z - 0.62 - i * 0.05], [VERT.x - 0.2, 0.04, Z - 0.62 - i * 0.05], [VERT.x - 0.2, 0.95, VERT.z]]);
    const p = { x, g, leitung, an: false, da: false };
    p.schalte = (an) => { p.an = an; strahl.visible = an; modell.setzeBetrieb(an); };
    p.stelle = (da) => { p.da = da; g.visible = leitung.visible = da; p.schalte(false); };
    ctx.jedesBild(() => { if (p.an) kopf.rotation.z = Math.sin(performance.now() / 900 + i) * 0.35; });
    return p;
  });

  const text = w.auftrag('', MITTE - 0.5, 3.1, Z), rcdText = w.auftrag('', VERT.x - 0.3, 2.3, VERT.z);
  const podest = w.podest({ x: MITTE - 4.1, z: -10.6 }, () => !laeuft && !bereit(), () => oeffne());
  let laeuft = false, da = station.stand().unfall, dunkelWar = da;
  let letzter = null, rcdRaus = false;       // letzter = zuletzt eingeschaltetes Gerät aus Versuch 1 (gesetzt = Versuch 2)
  const bereit = () => da && !dunkelWar;    // Geräte stehen da und der Versuch läuft noch
  koepfe.forEach(p => p.stelle(da)); rcdAus(da);
  if (station.stand().war) podest.zeige(0.01);

  async function starte() {
    if (da || laeuft) return;
    laeuft = true; rcdAus(false); letzter = null; rcdRaus = false;
    window.LF2.spiel.kamera(1.1, 0.3, 6);              // Blick zum Rolltor
    await w.bringe(koepfe.map(p => [p.g, { x: p.x, y: H, z: Z }]));
    koepfe.forEach(p => p.stelle(true));
    await warte(1.2);
    da = true; dunkelWar = laeuft = false; text.setze('Schalte die Moving Heads ein');
  }
  const nochmal = 'den du zuletzt eingeschaltet hast';
  function rcdEin() {
    rcdRaus = false; rcdAus(false); rcdText.setze('');
    text.setze('Andere Reihenfolge: Beginne mit dem,\n' + nochmal);
  }
  async function einschalten(p) {
    if (letzter && p !== letzter && !koepfe.some(q => q.an)) { text.setze('Nicht dieser. Beginne mit dem,\n' + nochmal); return; }
    p.schalte(true);
    if (letzter) text.setze('Schalte die übrigen Moving Heads ein');
    if (koepfe.some(q => !q.an)) return;
    laeuft = true; text.setze('');
    await warte(1.1);
    koepfe.forEach(q => q.schalte(false)); rcdAus(true);
    dunkel.style.opacity = 0.9;
    await warte(2.2);
    await tween(1.2, t => { dunkel.style.opacity = 0.9 * (1 - t); });
    if (!letzter) { letzter = p; rcdRaus = true; laeuft = false; rcdText.setze('Schalte den RCD wieder ein'); return; }
    dunkelWar = true; station.unfall(); podest.zeige(0.9); laeuft = false;
    oeffne();
  }
  function oeffne() {
    station.oeffne(ctx, { neustart: () => { da = dunkelWar = false; koepfe.forEach(p => p.stelle(false)); rcdAus(false); podest.weg(); } });
  }

  w.knopf({ x: MITTE + 3.7, z: -11.2 }, () => !da && !laeuft, starte);
  for (const p of koepfe) ctx.interaktion({ x: p.x, z: Z + 1, titel: 'Moving Head einschalten', reichweite: 1.4, aktiv: () => !laeuft && bereit() && !rcdRaus && !p.an, aktion: () => einschalten(p) });
  ctx.interaktion({ x: VERT.x, z: VERT.z + 0.8, titel: 'RCD einschalten', reichweite: 1.7, aktiv: () => !laeuft && rcdRaus, aktion: rcdEin });
  return { starte, einschalten, rcdEin, oeffne, koepfe };
}

window.LF2.r3.blackout = { aufbauen };
})();
