(() => {
const THREE = window.THREE;
// Raum 3: Versuchsbühne. Station vorn links: Schutzleiterwiderstand (Fenster mit den Aufgaben: js/raum3/schutzleiter.js).
// Der Scheinwerfer steht auf einem Case mit Gummifüßen, hat einen Körperschluss und einen unterbrochenen Schutzleiter.
// Beim Einleuchten berührt die Figur Gehäuse und geerdete Traverse: Stromschlag, RCD löst aus, Licht aus, Aufgabenfenster.
//
// Grundriss Raum 3: x 0..36, z -31..-3, Tür zum Flur bei x = 6.

const ORT = { x: 7, z: -14 };            // Case mit Scheinwerfer
const PODEST = { x: 3.7, z: -10.6 };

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
    for (let i = 1; i < punkte.length; i++) {
      const a = new THREE.Vector3(...punkte[i - 1]), b = new THREE.Vector3(...punkte[i]);
      const m = new THREE.Mesh(new THREE.BoxGeometry(dicke, dicke, a.distanceTo(b)), mat(farbe));
      m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b); G.add(m);
    }
  }
  function turm(x, z, h) {
    teil(0.9, 0.05, 0.9, 0x555555, x, 0, z);
    const S = 0xc9ccd0;
    for (const dx of [-0.13, 0.13]) for (const dz of [-0.13, 0.13]) teil(0.045, h, 0.045, S, x + dx, 0, z + dz);
    for (let y = 0.3; y < h; y += 0.45) {
      for (const d of [-0.13, 0.13]) { teil(0.3, 0.025, 0.025, S, x, y, z + d); teil(0.025, 0.025, 0.3, S, x + d, y, z); }
    }
    ctx.sperre(x - 0.45, z - 0.45, x + 0.45, z + 0.45);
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

  // ---------- Bühnenfläche, Traverse, Case, Scheinwerfer ----------
  teil(9, 0.02, 8.4, 0x3b3b40, ox, 0, oz + 0.4);
  const tx = ox + 1.4, tz = oz + 1.0;
  turm(tx, tz, 3.4);
  kabel([[tx + 0.15, 0.25, tz - 0.15], [tx + 0.5, 0.04, tz - 0.6], [ox + 4.2, 0.04, oz - 2.5]], 0x3fae49, 0.04);   // Erdung der Traverse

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
  kabel([[vx, 0.95, vz + 0.1], [vx + 0.2, 0.04, vz + 0.4], [ox - 0.85, 0.04, oz - 0.1], [ox - 0.68, 0.95, oz], [ox - 0.2, 1.3, oz + 0.15]]);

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

  // Podest mit Klemmbrett
  ctx.box(0.6, 1.0, 0.4, 0x6b4a2b, PODEST.x, 0, PODEST.z);
  teil(0.7, 0.04, 0.5, 0x8a6236, PODEST.x, 1.0, PODEST.z).rotation.x = 0.3;
  teil(0.4, 0.01, 0.32, 0xffffff, PODEST.x, 1.04, PODEST.z + 0.02).rotation.x = 0.3;

  // ---------- Zustand ----------
  let unter = false, laeuft = false;       // unter = Versuch läuft, Scheinwerfer an
  function stelleAuf(an) {
    unter = an;
    rcdAus(!an); strahl.visible = an; auftrag.visible = an;
    linse.material.emissive.set(an ? 0xffe08a : 0); linse.material.color.set(an ? 0xfff0b0 : 0x6f6a58);
  }
  stelleAuf(!R3.schutzleiter.stand().unfall);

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
      links.userData.halten = 0; links.rotation.z = -1.45 * h.arm;
    };
    laufend.add(haltung);
    await tween(0.6, p => { h.arm = p; });
    const stopp = funken(new THREE.Vector3(ox + 0.3, 1.45, oz + 0.3));
    h.zittern = 0.12; brummen(0.45);
    await warte(0.45);
    stelleAuf(false); stopp(); h.zittern = 0;
    await tween(0.55, p => { h.fall = p * p; h.arm = 1 - p; });
    const sterneWeg = sterne(new THREE.Vector3(ox, 0.95, oz + 3.0));
    await warte(2.4);
    R3.schutzleiter.unfall();
    laeuft = false;
    ctx.steuerung(true);                   // das Fenster hält das Spiel an, Q und G sollen darin gehen
    oeffne(() => {
      sterneWeg(); laufend.delete(haltung);
      figur.rotation.x = figur.rotation.z = 0; links.rotation.z = 0;
      [links.userData.halten, rechts.userData.halten] = alt;
    });
  }
  function oeffne(beimSchliessen) {
    R3.schutzleiter.oeffne(ctx, { beimSchliessen, neustart: () => stelleAuf(true) });
  }

  ctx.interaktion({ x: ox, z: oz + 0.9, titel: 'einleuchten', hinweis: 'Drücke E zum Einleuchten', reichweite: 1.9, aktiv: () => unter && !laeuft, aktion: einleuchten });
  ctx.interaktion({ x: PODEST.x, z: PODEST.z + 0.55, titel: 'Versuch auswerten oder neu starten', reichweite: 1.6, aktiv: () => !laeuft && R3.schutzleiter.stand().unfall, aktion: () => oeffne() });

  R3.test = { ORT, PODEST, einleuchten, oeffne };
}

window.LF2.raeume.raum3 = { aufbauen };
})();
