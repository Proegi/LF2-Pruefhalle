(() => {
const THREE = window.THREE;
// Raum 3, Station Isolationswiderstand: Szene (Fenster mit den Aufgaben: js/raum3/isolation.js).
// Endstufe (SK I, alte Steckdose ohne RCD) und Aktivlautsprecher (SK II, Verteiler mit RCD) fangen beim Einschalten Feuer.
// Die SuS ziehen den Netzstecker und löschen mit dem CO2-Löscher. Wird zu früh gelöscht, brennt es wieder.
// Nach dem zweiten gelöschten Brand öffnet sich das Fenster.
// w = Werkzeug aus js/raeume/raum3.js (Bausteine, Animation, bringe, auftrag, knopf, podest)

const MITTE = 19, Z = -14;
const LOESCHER = { x: MITTE, z: -14.7 };

function aufbauen(ctx, w) {
  const { teil, zyl, gruppe, tween, warte, laufend, kabel } = w;
  const station = window.LF2.r3.isolation, G = ctx.gruppe;
  teil(12, 0.02, 8.4, 0x3b3b40, MITTE, 0, Z + 0.4);

  // ---------- Endstufe (19 Zoll, Metallgehäuse) ----------
  function endstufe() {
    const g = gruppe();
    teil(0.82, 0.3, 0.5, 0x2f343a, 0, 0.03, 0, g);
    teil(0.94, 0.3, 0.03, 0x4a5159, 0, 0.03, 0.26, g);
    for (const sx of [-1, 1]) { teil(0.03, 0.2, 0.07, 0xb9bdc2, sx * 0.42, 0.08, 0.31, g); zyl(0.055, 0.055, 0.05, 0xc9ced3, sx * 0.13, 0.2, 0.3, g).rotation.x = Math.PI / 2; }
    for (let i = 0; i < 7; i++) teil(0.6, 0.008, 0.03, 0x15181b, 0, 0.332, -0.18 + i * 0.05, g);
    for (const dx of [-0.35, 0.35]) for (const dz of [-0.18, 0.18]) zyl(0.03, 0.03, 0.03, 0x111111, dx, 0.015, dz, g);
    const led = [-2, -1, 0, 1, 2].map(i => teil(0.03, 0.02, 0.01, 0x1d3a22, i * 0.045, 0.08, 0.28, g));
    return { gruppe: g, setzeBetrieb: (an) => led.forEach(m => m.material.emissive.set(an ? 0x40ff60 : 0)) };
  }
  function lautsprecher() {
    const R2 = window.LF2.r2, m = R2.baueModell(R2.GERAETE.find(x => x.id === 'pa'));
    // Die Station hat ein eigenes Kabel
    m.gruppe.remove(m.gruppe.userData.stecker.gruppe);
    m.gruppe.children.filter(c => c.userData.teil === 'leitung').forEach(c => m.gruppe.remove(c));
    return m;
  }

  // ---------- Feuer und Rauch ----------
  function feuer(pos) {
    const g = gruppe(pos.x, pos.y, pos.z); g.visible = false; g.scale.setScalar(1.35);
    const flammen = [];
    for (let i = 0; i < 9; i++) {
      const innen = i > 5, a = i * 2.4, r = innen ? 0.1 : 0.2;
      const geo = new THREE.ConeGeometry(innen ? 0.11 : 0.17, innen ? 0.5 : 0.8, 6); geo.translate(0, innen ? 0.25 : 0.4, 0);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: innen ? 0xffe066 : i % 2 ? 0xff7a1a : 0xf4511e }));
      m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); g.add(m); flammen.push(m);
    }
    const rauch = Array.from({ length: 12 }, (_, i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 7, 6), new THREE.MeshBasicMaterial({ color: 0x3a3a3a, transparent: true, opacity: 0, depthWrite: false }));
      m.userData.t = i / 12; g.add(m); return m;
    });
    const f = { staerke: 0, qualm: 0 };
    let zeit = 0;
    ctx.jedesBild(dt => {
      g.visible = f.staerke > 0.01 || f.qualm > 0.01; if (!g.visible) return;
      zeit += dt;
      flammen.forEach((m, i) => { m.visible = f.staerke > 0.01; m.scale.set(f.staerke * (0.9 + Math.sin(zeit * 9 + i) * 0.15), f.staerke * (0.85 + Math.sin(zeit * 13 + i * 2) * 0.3), f.staerke); m.rotation.z = Math.sin(zeit * 7 + i) * 0.14; });
      for (const m of rauch) {
        const t = m.userData.t = (m.userData.t + dt * 0.35) % 1, nr = rauch.indexOf(m);
        m.position.set(Math.sin(nr * 2.1 + t * 3) * 0.22, 0.3 + t * 2.4, Math.cos(nr * 1.7 + t * 2) * 0.2);
        m.scale.setScalar(0.5 + t * 1.8); m.material.opacity = f.qualm * 0.55 * Math.sin(t * Math.PI);
      }
    });
    return f;
  }

  // ---------- Stromanschlüsse ----------
  const steck = (x, y, z) => { const g = gruppe(x, y, z); zyl(0.06, 0.05, 0.1, 0x151515, 0, 0, 0, g).rotation.x = Math.PI / 2; return g; };
  // Alte Steckdose ohne RCD an einem Holzpfosten
  const DOSE = { x: MITTE - 4.3, z: Z - 0.6 };
  ctx.box(0.22, 1.5, 0.16, 0x7a5a38, DOSE.x, 0, DOSE.z);
  teil(0.3, 0.3, 0.07, 0x5d4433, DOSE.x, 1.0, DOSE.z + 0.11);
  zyl(0.105, 0.105, 0.03, 0x4a3426, DOSE.x, 1.15, DOSE.z + 0.15).rotation.x = Math.PI / 2;
  for (const dx of [-0.035, 0.035]) zyl(0.013, 0.013, 0.012, 0x0c0805, DOSE.x + dx, 1.15, DOSE.z + 0.167).rotation.x = Math.PI / 2;
  const VERTEILER = { x: MITTE + 4.3, z: Z - 0.6 };
  w.verteiler(VERTEILER.x, VERTEILER.z);

  // ---------- Geräte ----------
  // phase: bereit | brennt | aus (gelöscht)
  function platz(modell, x, anschluss, ay, name, artikel) {
    w.kiste(x, Z);
    const g = modell.gruppe; g.position.set(x, 0.85, Z); G.add(g);
    const seite = Math.sign(anschluss.x - x), az = anschluss.z + 0.2;
    // eingesteckt und ausgesteckt: zwei Kabel, sichtbar ist immer eins
    const hinten = [[x + seite * 0.72, 0.04, Z - 0.3], [x + seite * 0.66, 0.92, Z - 0.3], [x + seite * 0.2, 0.95, Z - 0.22]];
    const drin = kabel([[anschluss.x, ay, az], [anschluss.x, 0.04, az + 0.15], ...hinten]), raus = kabel([[anschluss.x - seite * 0.5, 0.05, az + 0.75], [anschluss.x - seite * 0.6, 0.04, az + 0.2], ...hinten]);
    drin.add(steck(anschluss.x, ay, az)); raus.add(steck(anschluss.x - seite * 0.5, 0.06, az + 0.8));
    const farben = []; g.traverse(o => { if (o.isMesh && o.material.color) farben.push([o.material, o.material.color.getHex()]); });
    const p = { x, name, artikel, anschluss, phase: 'weg', gezogen: false, feuer: feuer({ x, y: 1.05, z: Z + 0.05 }), text: w.auftrag('', x, 2.75, Z), g, modell };
    p.auftrag = () => p.text.setze(p.phase === 'bereit' ? `Schalte ${artikel} ${name} ein` : '');
    p.stelle = (phase) => {
      p.phase = phase; p.gezogen = phase === 'aus'; p.feuer.staerke = p.feuer.qualm = 0;
      g.visible = phase !== 'weg'; drin.visible = phase === 'bereit'; raus.visible = phase === 'aus';
      modell.setzeBetrieb(false); p.russ(phase === 'aus' ? 1 : 0);
      p.auftrag();
    };
    p.russ = (t) => farben.forEach(([m, f]) => m.color.setHex(f).lerp(new THREE.Color(0x0d0b0a), t * 0.85));
    p.ziehe = () => { p.gezogen = true; drin.visible = false; raus.visible = true; };
    return p;
  }
  const amp = platz(endstufe(), MITTE - 2.1, DOSE, 1.15, 'Endstufe', 'die');
  const box = platz(lautsprecher(), MITTE + 2.1, VERTEILER, 1.0, 'Lautsprecher', 'den');
  const plaetze = [amp, box], brennt = () => plaetze.find(p => p.phase === 'brennt');

  // ---------- CO2-Löscher ----------
  function loescher() {
    const g = gruppe();
    zyl(0.11, 0.11, 0.5, 0xd32f2f, 0, 0.25, 0, g); zyl(0.05, 0.11, 0.08, 0xd32f2f, 0, 0.54, 0, g);
    teil(0.05, 0.08, 0.05, 0x222222, 0, 0.58, 0, g); teil(0.04, 0.03, 0.2, 0x222222, 0, 0.66, 0.04, g);
    const horn = zyl(0.035, 0.09, 0.3, 0x161616, 0.02, 0.6, 0.27, g); horn.rotation.x = -Math.PI / 2;
    return g;
  }
  ctx.box(0.5, 0.35, 0.4, 0x5b6067, LOESCHER.x, 0, LOESCHER.z);
  const flasche = loescher(); let inHand = false;
  function nimm(an) {
    inHand = an;
    if (an) { ctx.figur.gruppe.add(flasche); flasche.position.set(0, 0.62, 0.52); } else { G.add(flasche); flasche.position.set(LOESCHER.x, 0.35, LOESCHER.z); }
    for (const a of [ctx.haende.links, ctx.haende.rechts]) a.userData.halten = an ? -1.1 : undefined;
  }
  nimm(false);
  function zischen(dauer) {
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)(), n = ac.sampleRate * dauer, puffer = ac.createBuffer(1, n, ac.sampleRate), d = puffer.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * 0.12 * Math.min(1, (n - i) / (n * 0.2));
      const q = ac.createBufferSource(); q.buffer = puffer; q.connect(ac.destination); q.onended = () => ac.close(); q.start();
    } catch (_) {}
  }

  // ---------- Ablauf ----------
  const podest = w.podest({ x: MITTE - 5.2, z: -10.6 }, () => !laeuft && !brennt(), () => oeffne());
  let laeuft = false, da = station.stand().unfall;
  plaetze.forEach(p => p.stelle(da ? 'aus' : 'weg'));
  if (station.stand().war) podest.zeige(0.01);

  async function starte() {
    if (da || laeuft) return;
    laeuft = true;
    window.LF2.spiel.kamera(1.0, 0.3, 6);              // Blick zum Rolltor
    await w.bringe(plaetze.map(p => [p.g, { x: p.x, y: 0.85, z: Z }]));
    await warte(1.2);
    da = true; laeuft = false; plaetze.forEach(p => p.stelle('bereit'));
  }
  // Solange ein Gerät brennt, lässt sich das andere nicht einschalten, dann steht dort auch kein Auftrag
  async function einschalten(p) {
    p.phase = 'brennt'; plaetze.forEach(q => q.text.setze('')); p.modell.setzeBetrieb(true);
    await tween(1.6, t => { p.feuer.qualm = t; });
    p.modell.setzeBetrieb(false);
    p.text.setze('Es brennt!');
    await tween(1.4, t => { p.feuer.staerke = t; p.russ(t * 0.7); });
  }
  function ziehe(p) { p.ziehe(); p.text.setze(inHand ? 'Lösche das Feuer' : 'Hol den CO₂-Löscher und lösche'); }
  async function loesche(p) {
    laeuft = true; ctx.steuerung(false);
    const { spieler } = ctx, dx = p.x - spieler.x, dz = Z - spieler.z, l = Math.hypot(dx, dz) || 1;
    spieler.richtung = Math.atan2(dx, dz);
    const wolke = gruppe(), von = new THREE.Vector3(spieler.x + dx / l * 0.95, spieler.y + 1.2, spieler.z + dz / l * 0.95), nach = new THREE.Vector3(p.x, 1.25, Z);
    const flocken = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false })); m.userData.t = i / 26; wolke.add(m); return m; });
    const spruehe = (dt) => { for (const m of flocken) { const t = m.userData.t = (m.userData.t + dt * 1.6) % 1; m.position.lerpVectors(von, nach, t); m.position.x += Math.sin(m.id * 3) * 0.35 * t; m.position.y += Math.cos(m.id * 5) * 0.28 * t; m.scale.setScalar(0.5 + t * 2.2); m.material.opacity = 0.75 * (1 - t * 0.7); } };
    laufend.add(spruehe); zischen(2);
    await tween(2, t => { p.feuer.staerke = 1 - t; if (p.gezogen) p.feuer.qualm = 1 - t * 0.6; });
    laufend.delete(spruehe); wolke.removeFromParent(); ctx.steuerung(true);
    if (!p.gezogen) {
      p.text.setze('Zieh zuerst den Stecker!');
      await tween(1.2, t => { p.feuer.staerke = t; });
      laeuft = false; return;
    }
    p.phase = 'aus'; p.russ(1); plaetze.forEach(q => q.auftrag()); laeuft = false;
    tween(3, t => { if (p.phase === 'aus') p.feuer.qualm = 0.4 * (1 - t); });
    if (plaetze.some(q => q.phase !== 'aus')) return;
    laeuft = true;
    await warte(1.6);
    nimm(false); station.unfall(); podest.zeige(0.9); laeuft = false;
    oeffne();
  }
  function oeffne() {
    station.oeffne(ctx, { neustart: () => { da = false; plaetze.forEach(p => p.stelle('weg')); podest.weg(); } });
  }

  w.knopf({ x: MITTE + 3.6, z: -11.2 }, () => !da && !laeuft, starte);
  for (const p of plaetze) {
    ctx.interaktion({ x: p.x, z: Z + 0.9, titel: `${p.name} einschalten`, reichweite: 1.6, aktiv: () => !laeuft && p.phase === 'bereit' && !brennt(), aktion: () => einschalten(p) });
    ctx.interaktion({ x: p.x, z: Z + 1.5, titel: 'Feuer löschen', reichweite: 2.2, aktiv: () => !laeuft && p.phase === 'brennt' && inHand && p.feuer.staerke > 0.99, aktion: () => loesche(p) });
    ctx.interaktion({ x: p.anschluss.x, z: p.anschluss.z + 0.8, titel: 'Netzstecker ziehen', reichweite: 1.5, aktiv: () => !laeuft && p.phase === 'brennt' && !p.gezogen, aktion: () => ziehe(p) });
  }
  ctx.interaktion({ x: LOESCHER.x, z: LOESCHER.z + 0.6, titel: 'CO₂-Löscher nehmen', reichweite: 1.5, aktiv: () => !inHand && !!brennt(), aktion: () => { nimm(true); const p = brennt(); if (p.gezogen) p.text.setze('Lösche das Feuer'); } });

  return { starte, oeffne, plaetze, einschalten, ziehe, loesche, nimm };
}

window.LF2.r3.brand = { aufbauen };
})();
