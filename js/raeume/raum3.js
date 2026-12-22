(() => {
const THREE = window.THREE;
// Raum 3: Versuchsbühne. Station vorn links: Schutzleiterwiderstand (Fenster mit den Aufgaben: js/raum3/schutzleiter.js).
// Jede Station startet mit einem Knopf: Das Rolltor zur Müllhalde der Prüfhalle geht auf, zwei Veranstaltungswichtel bringen
// ein ausgesondertes Gerät an die Station (bringe). Hier einen Scheinwerfer mit Körperschluss und korrodiertem Schutzleiter.
// Er steht auf einem Case mit Gummifüßen.
// Beim Einleuchten fließt der Strom vom Gehäuse durch die Figur über den Hallenboden zur Erde: Stromschlag, RCD löst aus, Licht aus, Aufgabenfenster.
//
// Grundriss Raum 3: x 0..36, z -31..-3, Tür zum Flur bei x = 6.

const ORT = { x: 7, z: -14 };            // Case mit Scheinwerfer
const PODEST = { x: 3.7, z: -10.6 };     // erscheint erst nach dem ersten Einleuchten
const KNOPF = { x: 9.6, z: -11.4 };      // startet die Station
const TOR = { z: -23, b: 5, h: 3.2 };    // Rolltor in der Westwand (Öffnung in js/welt.js)

function aufbauen(ctx) {
  const R3 = window.LF2.r3;
  const G = ctx.gruppe;
  const { x: ox, z: oz } = ORT;
  const mat = (farbe, extra = {}) => new THREE.MeshLambertMaterial({ color: farbe, ...extra });
  // Quader ohne Kollision, y = Unterkante
  const teil = (w, h, d, farbe, x, y, z, eltern = G, extra) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(farbe, extra));
    m.position.set(x, y + h / 2, z); eltern.add(m); return m;
  };
  const zyl = (r1, r2, h, farbe, x, y, z, eltern = G, seg = 20, extra) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat(farbe, extra));
    m.position.set(x, y, z); eltern.add(m); return m;
  };
  const gruppe = (x = 0, y = 0, z = 0, eltern = G) => { const g = new THREE.Group(); g.position.set(x, y, z); eltern.add(g); return g; };

  // ---------- Animationshilfe ----------
  const tweens = new Set(), laufend = new Set();
  const tween = (dauer, f) => new Promise(ok => tweens.add({ t: 0, dauer, f, ok }));
  const warte = (s) => tween(s, () => {});
  ctx.jedesBild(dt => {
    for (const tw of [...tweens]) {
      tw.t += dt;
      const p = Math.min(1, tw.t / tw.dauer);
      tw.f(p, dt);
      if (p >= 1) { tweens.delete(tw); tw.ok(); }
    }
    for (const e of [...laufend]) e(dt);
  });

  // ---------- Bausteine ----------
  function kabel(punkte, farbe = 0x1a1a1a, dicke = 0.035) {
    const g = gruppe();
    for (let i = 1; i < punkte.length; i++) {
      const a = new THREE.Vector3(...punkte[i - 1]), b = new THREE.Vector3(...punkte[i]);
      const m = new THREE.Mesh(new THREE.BoxGeometry(dicke, dicke, a.distanceTo(b)), mat(farbe));
      m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b); g.add(m);
    }
    return g;
  }
  // Stromverteiler auf Ständer mit Leitungsschutzschalter (schwarzer Hebel) und RCD (blauer Hebel, gelbe Prüftaste)
  function verteiler(x, z) {
    ctx.box(0.12, 0.9, 0.12, 0x555555, x, 0, z);
    ctx.box(0.9, 0.75, 0.3, 0x9aa0a6, x, 0.9, z);
    const hebel = (gx, farbe, g) => { const piv = gruppe(gx, 1.3, z + 0.2); teil(g, 0.12, 0.05, farbe, 0, 0, 0, piv); return piv; };
    teil(0.13, 0.3, 0.05, 0xf2f2f2, x - 0.24, 1.15, z + 0.17); hebel(x - 0.24, 0x222222, 0.06);
    teil(0.32, 0.3, 0.05, 0xf2f2f2, x + 0.12, 1.15, z + 0.17); teil(0.06, 0.05, 0.02, 0xf2c200, x + 0.22, 1.2, z + 0.2);
    const rcd = hebel(x + 0.06, 0x1d5fbf, 0.1);
    return (aus) => { rcd.rotation.x = aus ? Math.PI * 0.85 : 0; };
  }

  // ---------- Bühnenfläche, Case, Scheinwerfer ----------
  teil(9, 0.02, 8.4, 0x3b3b40, ox, 0, oz + 0.4);
  for (const dx of [-0.5, 0.5]) for (const dz of [-0.28, 0.28]) zyl(0.07, 0.08, 0.1, 0x111111, ox + dx, 0.05, oz + dz);
  ctx.box(1.2, 0.75, 0.75, 0x23262b, ox, 0.1, oz);
  for (const y of [0.1, 0.62, 0.81]) teil(1.23, 0.04, 0.78, 0xb9bdc2, ox, y, oz);
  for (const dx of [-0.6, 0.6]) for (const dz of [-0.375, 0.375]) teil(0.05, 0.75, 0.05, 0xb9bdc2, ox + dx, 0.1, oz + dz);
  for (const dx of [-0.3, 0.3]) teil(0.13, 0.13, 0.02, 0x8a8f96, ox + dx, 0.57, oz + 0.39);

  const lampe = gruppe(ox, 0.85, oz);
  teil(0.5, 0.04, 0.3, 0x333333, 0, 0, 0, lampe);
  for (const dx of [-0.3, 0.3]) teil(0.04, 0.55, 0.07, 0x333333, dx, 0, 0, lampe);
  teil(0.64, 0.04, 0.07, 0x333333, 0, 0, 0, lampe);
  const koerper = gruppe(0, 0.5, 0, lampe); koerper.rotation.x = 0.12;
  zyl(0.23, 0.23, 0.5, 0x8d939b, 0, 0, 0, koerper).rotation.x = Math.PI / 2;
  zyl(0.25, 0.25, 0.05, 0x5b6068, 0, 0, -0.25, koerper).rotation.x = Math.PI / 2;
  zyl(0.19, 0.23, 0.06, 0x5b6068, 0, 0, 0.27, koerper).rotation.x = Math.PI / 2;
  for (let i = -2; i <= 2; i++) teil(0.36, 0.02, 0.02, 0x3a3e44, 0, i * 0.07 - 0.01, 0.3, koerper);
  const linse = zyl(0.2, 0.2, 0.03, 0xfff0b0, 0, 0, -0.28, koerper, 24, { emissive: 0xffe08a }); linse.rotation.x = Math.PI / 2;
  const kg = new THREE.ConeGeometry(1.5, 6, 28, 1, true); kg.rotateX(Math.PI / 2); kg.translate(0, 0, -3.2);
  const strahl = new THREE.Mesh(kg, new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }));
  koerper.add(strahl);

  const vx = ox - 2.5, vz = oz - 0.8;
  const rcdAus = verteiler(vx, vz);
  const leitung = kabel([[vx, 0.95, vz + 0.1], [vx + 0.2, 0.04, vz + 0.4], [ox - 0.85, 0.04, oz - 0.1], [ox - 0.68, 0.95, oz], [ox - 0.2, 1.3, oz + 0.15]]);

  // Schwebender Auftrag über dem Scheinwerfer
  const auftrag = (() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 176; const x = c.getContext('2d');
    x.fillStyle = '#004993'; x.beginPath(); x.roundRect(8, 8, 1008, 140, 36); x.fill();
    x.beginPath(); x.moveTo(482, 146); x.lineTo(542, 146); x.lineTo(512, 174); x.fill();
    x.fillStyle = '#fff'; x.font = 'bold 62px "Segoe UI", Arial'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('Leuchte den Scheinwerfer ein', 512, 80);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t })); s.scale.set(2.9, 0.5, 1); s.position.set(ox, 2.6, oz); G.add(s);
    return s;
  })();
  let zeit = 0;
  ctx.jedesBild(dt => { zeit += dt; auftrag.position.y = 2.6 + Math.sin(zeit * 2) * 0.07; });

  // Podest mit Klemmbrett, fährt nach dem ersten Einleuchten aus dem Boden
  const podest = gruppe(PODEST.x, 0, PODEST.z); podest.visible = false;
  teil(0.6, 1.0, 0.4, 0x6b4a2b, 0, 0, 0, podest);
  teil(0.7, 0.04, 0.5, 0x8a6236, 0, 1.0, 0, podest).rotation.x = 0.3;
  teil(0.4, 0.01, 0.32, 0xffffff, 0, 1.04, 0.02, podest).rotation.x = 0.3;
  function zeigePodest(dauer) {
    if (podest.visible) return;
    podest.visible = true;
    ctx.sperre(PODEST.x - 0.3, PODEST.z - 0.2, PODEST.x + 0.3, PODEST.z + 0.2, 1.04);
    tween(dauer, p => { podest.position.y = -1.3 * (1 - p) ** 2; });
  }

  // Startknopf der Station
  ctx.box(0.5, 0.85, 0.5, 0x3a4048, KNOPF.x, 0, KNOPF.z);
  zyl(0.21, 0.21, 0.06, 0xf2c200, KNOPF.x, 0.88, KNOPF.z);
  const taster = zyl(0.15, 0.15, 0.12, 0x2ea043, KNOPF.x, 0.95, KNOPF.z, G, 24, { emissive: 0x2ea043 });

  // ---------- Rolltor zur Müllhalde ----------
  const tor = gruppe(0, TOR.h, TOR.z);
  {
    const c = document.createElement('canvas'); c.width = 16; c.height = 64; const x = c.getContext('2d');
    for (let i = 0; i < 8; i++) { x.fillStyle = '#9aa1a8'; x.fillRect(0, i * 8, 16, 6); x.fillStyle = '#6d737a'; x.fillRect(0, i * 8 + 6, 16, 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3);
    const geo = new THREE.BoxGeometry(0.08, TOR.h, TOR.b); geo.translate(0, -TOR.h / 2, 0);
    const blatt = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: t })); tor.add(blatt); ctx.kameraHindernisse.push(blatt);
    teil(0.45, 0.45, TOR.b + 0.4, 0x6d737a, 0.25, TOR.h, TOR.z);
    for (const dz of [-1, 1]) teil(0.4, TOR.h, 0.16, 0xf2c200, 0, 0, TOR.z + dz * TOR.b / 2);
    // Ausläufer der Müllhalde vor dem Tor
    let zufall = 11; const rnd = () => { zufall = (zufall * 16807) % 2147483647; return zufall / 2147483647; };
    const farben = [0x2b2b2b, 0x3d3d40, 0x55595e, 0x6b4a2b, 0x7a5230, 0x8a2b22, 0x3a4a5a];
    for (let i = 0; i < 34; i++) {
      const px = (rnd() - 0.5) * 4, pz = (rnd() - 0.5) * 5, w = 0.4 + rnd() * 0.8, h = 0.3 + rnd() * 0.5;
      const m = teil(w, h, 0.4 + rnd() * 0.7, farben[Math.floor(rnd() * farben.length)], -5 + px, Math.max(0, 1.7 - Math.hypot(px / 2, pz / 2.5) * 1.6), -27.2 + pz);
      m.rotation.set((rnd() - 0.5) * 0.6, rnd() * 3, (rnd() - 0.5) * 0.6);
    }
    const par = zyl(0.3, 0.3, 0.55, 0x222222, -3.4, 0.9, -26.2); par.rotation.set(1.1, 0.4, 0.3);
    zyl(0.5, 0.5, 0.12, 0x7a5230, -3.1, 0.5, -27.6).rotation.set(1.3, 0, 0.5);
  }
  const rolltor = (auf, dauer = 1.2) => { const von = tor.scale.y, nach = auf ? 0.03 : 1; return tween(dauer, p => { tor.scale.y = von + (nach - von) * p * p * (3 - 2 * p); }); };

  // Zwei Wichtel tragen ein Gerät (THREE.Group) von der Müllhalde zum Ziel { x, y, z } und stellen es von hinten (-z) ab
  async function bringe(geraet, ziel) {
    const { baueWichtel, laufAnim, stehAnim } = window.LF2.r2.wichtelbau;
    const paar = ['Hand 3', 'Hand 4'].map(n => { const w = baueWichtel(n); w.userData.schild.visible = true; G.add(w); return w; });
    let traegt = true;
    const gehe = (von, nach, tempo) => {
      const dx = nach.x - von.x, dz = nach.z - von.z, richtung = Math.atan2(dx, dz);
      return tween(Math.hypot(dx, dz) / tempo, (p, dt) => {
        const x = von.x + dx * p, z = von.z + dz * p;
        paar.forEach((w, i) => {
          w.position.set(x + (i ? 0.55 : -0.55), 0, z); w.rotation.y = richtung;
          if (p < 1) laufAnim(w, dt); else stehAnim(w);
          if (traegt) w.userData.armL.rotation.x = w.userData.armR.rotation.x = -2.2;
        });
        if (traegt) geraet.position.set(x, 0.72 + Math.abs(Math.sin(p * 40)) * 0.04, z);
      });
    };
    const draussen = { x: -3.2, z: TOR.z - 0.6 }, schwelle = { x: 1.2, z: TOR.z }, hinter = { x: ziel.x, z: ziel.z - 0.95 };
    geraet.position.set(draussen.x, 0.72, draussen.z); geraet.visible = true;
    paar.forEach((w, i) => { w.position.set(draussen.x + (i ? 0.55 : -0.55), 0, draussen.z); w.rotation.y = Math.PI / 2; });
    await rolltor(true);
    await gehe(draussen, schwelle, 2.6);
    await gehe(schwelle, hinter, 2.6);
    const a = geraet.position.clone();
    await tween(0.6, p => { geraet.position.set(a.x + (ziel.x - a.x) * p, a.y + (ziel.y - a.y) * p + Math.sin(p * Math.PI) * 0.3, a.z + (ziel.z - a.z) * p); });
    traegt = false; paar.forEach(stehAnim);
    // Rückweg läuft nebenher weiter
    (async () => {
      await gehe(hinter, schwelle, 3.4); await gehe(schwelle, draussen, 3.4);
      await rolltor(false); paar.forEach(w => G.remove(w));
    })();
  }

  // ---------- Zustand ----------
  let da = false, unter = false, laeuft = false;       // da = Gerät steht an der Station, unter = Versuch läuft, Scheinwerfer an
  function stelleAuf(an) {
    unter = an;
    rcdAus(!an); strahl.visible = an; auftrag.visible = an;
    linse.material.emissive.set(an ? 0xffe08a : 0); linse.material.color.set(an ? 0xfff0b0 : 0x6f6a58);
  }
  { const s = R3.schutzleiter.stand(); da = s.unfall; if (s.war) zeigePodest(0.01); }
  stelleAuf(false); lampe.visible = leitung.visible = da;
  ctx.jedesBild(() => { taster.material.emissiveIntensity = da || laeuft ? 0 : 0.5 + Math.sin(zeit * 5) * 0.5; });

  async function starte() {
    if (da || laeuft) return;
    laeuft = true;
    tween(0.3, p => { taster.position.y = 0.95 - Math.sin(p * Math.PI) * 0.06; });
    window.LF2.spiel.kamera(0.71, 0.3, 6);              // Blick zum Rolltor
    await bringe(lampe, { x: ox, y: 0.85, z: oz });
    leitung.visible = true;
    await warte(1.3);
    da = true; laeuft = false; stelleAuf(true);
  }

  // ---------- Effekte ----------
  function funken(pos) {
    const g = gruppe(pos.x, pos.y, pos.z), stuecke = [];
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.035), new THREE.MeshBasicMaterial({ color: i % 3 ? 0xffe14d : 0xffffff }));
      g.add(m); stuecke.push(m);
    }
    const f = () => stuecke.forEach(m => m.position.set((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5));
    laufend.add(f);
    return () => { laufend.delete(f); G.remove(g); };
  }
  function sterne(pos) {
    const form = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.07 : 0.17, a = i * Math.PI / 5 - Math.PI / 2;
      i ? form.lineTo(Math.cos(a) * r, Math.sin(a) * r) : form.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const g = gruppe(pos.x, pos.y, pos.z);
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Mesh(new THREE.ShapeGeometry(form), new THREE.MeshBasicMaterial({ color: 0xffd23f, side: THREE.DoubleSide }));
      const a = i * Math.PI / 3; s.position.set(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55); s.rotation.y = -a; g.add(s);
    }
    const f = dt => { g.rotation.y += dt * 4; };
    laufend.add(f);
    return () => { laufend.delete(f); G.remove(g); };
  }
  function brummen(dauer) {
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)(), o = ac.createOscillator(), v = ac.createGain();
      o.type = 'sawtooth'; o.frequency.value = 100; v.gain.value = 0.07;
      o.connect(v); v.connect(ac.destination); o.start(); o.stop(ac.currentTime + dauer); o.onended = () => ac.close();
    } catch (_) {}
  }

  // ---------- Unfall ----------
  async function einleuchten() {
    if (laeuft || !unter) return;
    laeuft = true;
    ctx.steuerung(false);
    const { spieler } = ctx, { links, rechts } = ctx.haende, figur = ctx.figur.gruppe;
    const alt = [links.userData.halten, rechts.userData.halten];
    figur.rotation.order = 'YXZ';
    Object.assign(spieler, { x: ox, y: 0, z: oz + 1.0, richtung: Math.PI });
    window.LF2.spiel.kamera(-0.55, 0.3, 5.5);
    // Der Spielkern setzt die Figur in jedem Bild neu, die Haltung kommt deshalb hier darüber
    const h = { arm: 0, zittern: 0, fall: 0 };
    const haltung = () => {
      const r = () => (Math.random() - 0.5) * h.zittern;
      figur.position.x += r(); figur.position.z += r() + h.fall * 0.3;
      figur.position.y += h.fall * 0.22 + Math.sin(h.fall * Math.PI) * 0.35;
      figur.rotation.x = -Math.PI / 2 * h.fall; figur.rotation.z = r() * 1.5;
      rechts.userData.halten = -Math.PI / 2 * h.arm;
      links.userData.halten = -Math.PI / 2 * h.arm;
    };
    laufend.add(haltung);
    await tween(0.6, p => { h.arm = p; });
    const weg = [funken(new THREE.Vector3(ox + 0.3, 1.45, oz + 0.3)), funken(new THREE.Vector3(ox, 0.1, oz + 1.0))];
    h.zittern = 0.12; brummen(0.45);
    await warte(0.45);
    stelleAuf(false); weg.forEach(f => f()); h.zittern = 0;
    await tween(0.55, p => { h.fall = p * p; h.arm = 1 - p; });
    const sterneWeg = sterne(new THREE.Vector3(ox, 0.95, oz + 3.0));
    await warte(2.4);
    R3.schutzleiter.unfall(); zeigePodest(0.9);
    laeuft = false;
    ctx.steuerung(true);                   // das Fenster hält das Spiel an, Q und G sollen darin gehen
    oeffne(() => {
      sterneWeg(); laufend.delete(haltung);
      figur.rotation.x = figur.rotation.z = 0;
      [links.userData.halten, rechts.userData.halten] = alt;
    });
  }
  function oeffne(beimSchliessen) {
    R3.schutzleiter.oeffne(ctx, { beimSchliessen, neustart: () => { if (da) stelleAuf(true); else starte(); } });
  }

  ctx.interaktion({ x: KNOPF.x, z: KNOPF.z, titel: 'Station starten', reichweite: 1.6, aktiv: () => !da && !laeuft, aktion: starte });
  ctx.interaktion({ x: ox, z: oz + 0.9, titel: 'einleuchten', hinweis: 'Drücke E zum Einleuchten', reichweite: 1.9, aktiv: () => unter && !laeuft, aktion: einleuchten });
  ctx.interaktion({ x: PODEST.x, z: PODEST.z + 0.55, titel: 'Versuch auswerten oder neu starten', reichweite: 1.6, aktiv: () => !laeuft && podest.visible, aktion: () => oeffne() });

  R3.test = { ORT, PODEST, KNOPF, starte, einleuchten, oeffne };
}

window.LF2.raeume.raum3 = { aufbauen };
})();
