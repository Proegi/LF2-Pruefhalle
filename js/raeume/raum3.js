(() => {
const THREE = window.THREE;
// Raum 3: Versuchsbühne. Gesperrte Geräte werden trotzdem eingesetzt, die SuS sagen voraus, was passiert,
// danach läuft der Versuch so, wie es in der Realität ausgehen würde. Daten und Texte: js/raum3/stationen.js,
// Zeit-Strom-Diagramm: js/raum3/diagramm.js.
//
// Grundriss Raum 3: x 0..36, z -31..-3, Tür zum Flur bei x = 6.
// Hintere Reihe (Aufbau bei z -26): Stufenlinse x 7, Kabeltrommel x 18, Lautsprecher x 29
// Vordere Reihe (Aufbau bei z -14): Lichtpult x 7, Moving Heads x 18, Scheinwerfer x 29
// Jede Station: Bühnenfläche, Aufbau, Stromverteiler (LS, je nach Teil auch FI), Pult vorn (E öffnet die Aufgabe).

const HINTEN = -26, VORN = -14;
const POS = {
  stufenlinse: { x: 7, z: HINTEN }, trommel: { x: 18, z: HINTEN }, lautsprecher: { x: 29, z: HINTEN },
  lichtpult: { x: 7, z: VORN }, movingheads: { x: 18, z: VORN }, scheinwerfer: { x: 29, z: VORN },
};
const PULT = { dx: -3.3, dz: 3.4 };      // Pult vorn links auf der Bühnenfläche (relativ zum Aufbau)

function aufbauen(ctx) {
  const R3 = window.LF2.r3;
  const G = ctx.gruppe;
  const mat = (farbe, extra = {}) => new THREE.MeshLambertMaterial({ color: farbe, ...extra });
  // Quader ohne Kollision, y = Unterkante
  const teil = (w, h, d, farbe, x, y, z, eltern = G, extra) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(farbe, extra));
    m.position.set(x, y + h / 2, z); eltern.add(m); return m;
  };
  const zyl = (r1, r2, h, farbe, x, y, z, eltern = G, seg = 16, extra) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat(farbe, extra));
    m.position.set(x, y, z); eltern.add(m); return m;
  };
  const gruppe = (x = 0, y = 0, z = 0, eltern = G) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.order = 'YXZ'; eltern.add(g); return g; };
  const lichtMat = (farbe) => new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });

  // ---------- Animationshilfe ----------
  const tweens = new Set();
  const tween = (dauer, f) => new Promise(ok => tweens.add({ t: 0, dauer, f, ok }));
  const warte = (s) => tween(s, () => {});
  const glatt = (t) => t * t * (3 - 2 * t);
  const laufend = new Set();               // Effekte mit eigener Bildfunktion (Regen, Rauch, Funken, Zucken)
  ctx.jedesBild(dt => {
    for (const tw of [...tweens]) {
      tw.t += dt;
      const p = Math.min(1, tw.t / tw.dauer);
      tw.f(p, dt);
      if (p >= 1) { tweens.delete(tw); tw.ok(); }
    }
    for (const e of [...laufend]) e(dt);
  });

  // ---------- Meldung oben ----------
  const meldung = document.createElement('div');
  meldung.style.cssText = 'position:fixed;left:50%;top:70px;transform:translateX(-50%);background:#004993;color:#fff;padding:10px 18px;border-radius:8px;font-size:15px;max-width:70vw;text-align:center;display:none;z-index:5;box-shadow:0 3px 10px rgba(0,0,0,.3)';
  document.body.appendChild(meldung);
  let meldungTimer = null;
  function melde(text, sekunden = 5) {
    meldung.textContent = text; meldung.style.display = 'block';
    clearTimeout(meldungTimer); meldungTimer = setTimeout(() => { meldung.style.display = 'none'; }, sekunden * 1000);
  }

  // ---------- Stil der Aufgabenfenster ----------
  const stil = document.createElement('style');
  stil.textContent = `
    .r3 h3{color:#004993;margin:18px 0 6px;border-top:1px solid #dadada;padding-top:12px}
    .r3 .r3-prot{border-collapse:collapse;margin:6px 0 10px;font-size:14px}
    .r3 .r3-prot th,.r3 .r3-prot td{border:1px solid #bbb;padding:4px 10px;text-align:left}
    .r3 .r3-prot th{background:#D4EAFA}
    .r3 .r3-allg{font-size:14px;color:#545454;background:#f4f4f4;border-radius:6px;padding:6px 10px}
    .r3 .r3-feld{margin:10px 0}
    .r3 .r3-feld label{display:block;margin-bottom:3px}
    .r3 input,.r3 select,.r3 textarea{font:inherit;font-size:15px;padding:5px 8px;border:2px solid #bbb;border-radius:6px;background:#fff}
    .r3 input{width:120px}
    .r3 select{max-width:100%}
    .r3 textarea{width:calc(100% - 20px);min-height:70px}
    .r3 .r3-ok{border-color:#2e8b3d;background:#eef8ef}
    .r3 .r3-falsch{border-color:#c0392b;background:#fdecea}
    .r3 .r3-leer{border-color:#e0b000;background:#fff8d6}
    .r3 details{margin:8px 0}
    .r3 summary{cursor:pointer;color:#004993;font-weight:600}
    .r3 .r3-knoepfe{margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
    .r3 .r3-knoepfe button.r3-versuch{background:#F39100}
    .r3 .r3-status{font-size:14px}
    .r3 .r3-beob{margin-top:12px;background:#D4EAFA;border-left:5px solid #004993;padding:8px 12px;border-radius:4px}`;
  document.head.appendChild(stil);

  // ---------- Bausteine ----------
  // Fachwerktraverse (Viereck) von x1 bis x2, Oberkante y, Mitte z
  function traverse(x1, x2, y, z) {
    const S = 0xc9ccd0, b = 0.29, l = x2 - x1, mx = (x1 + x2) / 2;
    for (const dy of [0, -b]) for (const dz of [-b / 2, b / 2]) teil(l, 0.045, 0.045, S, mx, y + dy - 0.045, z + dz);
    for (let x = x1; x <= x2 + 0.01; x += 0.5) {
      teil(0.025, b, 0.025, S, x, y - b, z - b / 2); teil(0.025, b, 0.025, S, x, y - b, z + b / 2);
      teil(0.025, 0.025, b, S, x, y - 0.03, z); teil(0.025, 0.025, b, S, x, y - b, z);
    }
  }
  // Traversenturm mit Bodenplatte
  function turm(x, z, h) {
    teil(0.9, 0.05, 0.9, 0x555555, x, 0, z);
    const S = 0xc9ccd0;
    for (const dx of [-0.13, 0.13]) for (const dz of [-0.13, 0.13]) teil(0.045, h, 0.045, S, x + dx, 0, z + dz);
    for (let y = 0.3; y < h; y += 0.5) { teil(0.3, 0.025, 0.025, S, x, y, z - 0.13); teil(0.3, 0.025, 0.025, S, x, y, z + 0.13); }
    ctx.sperre(x - 0.45, z - 0.45, x + 0.45, z + 0.45);
  }
  // Stehleiter, Oberkante h, die beiden Seiten stehen in z-Richtung auseinander
  function leiter(x, z, h) {
    const g = gruppe(x, 0, z);
    const holm = 0xd9a400;
    for (const s of [-1, 1]) {
      const seite = gruppe(0, 0, s * (h * Math.tan(0.2) + 0.1), g); seite.rotation.x = -s * 0.2;
      for (const dx of [-0.22, 0.22]) teil(0.05, h / Math.cos(0.2), 0.05, holm, dx, 0, 0, seite);
      for (let y = 0.3; y < h; y += 0.3) teil(0.44, 0.03, 0.06, 0x9a9a9a, 0, y, 0, seite);
    }
    teil(0.5, 0.06, 0.34, 0x9a9a9a, 0, h - 0.03, 0, g);
    return g;
  }
  // Kabel als Linie aus dünnen Quadern
  function kabel(punkte, farbe = 0x1a1a1a) {
    for (let i = 1; i < punkte.length; i++) {
      const a = new THREE.Vector3(...punkte[i - 1]), b = new THREE.Vector3(...punkte[i]);
      const l = a.distanceTo(b);
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, l), mat(farbe));
      m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b); G.add(m);
    }
  }
  // Stromverteiler auf Ständer, Front nach Süden. Leitungsschutzschalter (schwarzer Hebel) und FI (blauer Hebel, Prüftaste).
  function verteiler(x, z) {
    ctx.box(0.12, 0.9, 0.12, 0x555555, x, 0, z);
    ctx.box(0.8, 0.7, 0.3, 0x9aa0a6, x, 0.9, z);
    teil(0.7, 0.04, 0.02, 0x666666, x, 1.32, z + 0.16);
    const hebel = (gx, farbe, eltern) => {
      const piv = gruppe(gx, 1.33, z + 0.2, eltern);
      teil(0.035, 0.07, 0.035, farbe, 0, 0, 0, piv);
      return piv;
    };
    teil(0.09, 0.17, 0.05, 0xf2f2f2, x - 0.18, 1.25, z + 0.17);
    const ls = hebel(x - 0.18, 0x222222, G);
    const fiGruppe = gruppe(0, 0, 0);
    teil(0.2, 0.17, 0.05, 0xf2f2f2, x + 0.12, 1.25, z + 0.17, fiGruppe);
    teil(0.04, 0.03, 0.02, 0xf2c200, x + 0.19, 1.29, z + 0.2, fiGruppe);
    const fi = hebel(x + 0.08, 0x1d5fbf, fiGruppe);
    const umlegen = (piv, aus, sofort) => {
      const ziel = aus ? Math.PI * 0.85 : 0;
      if (sofort) { piv.rotation.x = ziel; return Promise.resolve(); }
      const von = piv.rotation.x;
      return tween(0.15, p => { piv.rotation.x = von + (ziel - von) * p; });
    };
    return {
      x, z,
      aus: (welcher) => umlegen(welcher === 'fi' ? fi : ls, true),
      zuruecksetzen(mitFi) { umlegen(ls, false, true); umlegen(fi, false, true); fiGruppe.visible = mitFi; },
    };
  }
  // Pult mit Klemmbrett, öffnet die Aufgabe der Station
  function pult(x, z) {
    ctx.box(0.6, 1.0, 0.4, 0x6b4a2b, x, 0, z);
    const brett = teil(0.7, 0.04, 0.5, 0x8a6236, x, 1.0, z); brett.rotation.x = 0.3;
    const papier = teil(0.4, 0.01, 0.32, 0xffffff, x, 1.04, z + 0.02); papier.rotation.x = 0.3;
  }
  // Lichtkegel, Spitze im Ursprung, öffnet sich entlang +z (achse 'z') oder -y (achse 'y')
  function kegel(eltern, laenge, radius, farbe = 0xfff2c0, achse = 'z') {
    const geo = new THREE.ConeGeometry(radius, laenge, 20, 1, true);
    if (achse === 'z') { geo.rotateX(-Math.PI / 2); geo.translate(0, 0, laenge / 2); }
    else geo.translate(0, -laenge / 2, 0);
    const m = new THREE.Mesh(geo, lichtMat(farbe)); eltern.add(m); return m;
  }

  // ---------- Effekte ----------
  function funken(pos, dauer) {
    const g = gruppe(pos.x, pos.y, pos.z);
    const teile = [];
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: i % 3 ? 0xffe14d : 0xffffff }));
      g.add(m); teile.push(m);
    }
    const f = () => teile.forEach(m => { m.position.set((Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.35); m.visible = Math.random() > 0.3; });
    laufend.add(f);
    return warte(dauer).then(() => { laufend.delete(f); G.remove(g); });
  }
  // Rauch oder Nebel: Kugeln steigen auf, wachsen und verblassen. Rückgabe: Stopp-Funktion
  function wolken(pos, { farbe = 0x777777, takt = 0.15, hoch = 0.6, seit = [0, 0], leben = 2 } = {}) {
    const g = gruppe(); let bis = 0; let an = true;
    const kugeln = [];
    const f = (dt) => {
      bis -= dt;
      if (an && bis <= 0) {
        bis = takt;
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshLambertMaterial({ color: farbe, transparent: true, opacity: 0.7, depthWrite: false }));
        m.position.set(pos.x + (Math.random() - 0.5) * 0.1, pos.y, pos.z + (Math.random() - 0.5) * 0.1);
        m.userData.t = 0; g.add(m); kugeln.push(m);
      }
      for (const m of [...kugeln]) {
        m.userData.t += dt;
        const p = m.userData.t / leben;
        m.position.y += hoch * dt; m.position.x += seit[0] * dt; m.position.z += seit[1] * dt;
        m.scale.setScalar(1 + p * 4); m.material.opacity = 0.7 * (1 - p);
        if (p >= 1) { g.remove(m); kugeln.splice(kugeln.indexOf(m), 1); }
      }
      if (!an && !kugeln.length) { laufend.delete(f); G.remove(g); }
    };
    laufend.add(f);
    return () => { an = false; };
  }
  // Regenwolke über einem Bereich. Rückgabe: Stopp-Funktion
  function regen(x, z, breite, tiefe) {
    const g = gruppe(x, 0, z);
    for (let i = 0; i < 9; i++) {
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.5 + Math.random() * 0.3, 10, 8), mat(0x7d838c));
      k.position.set((Math.random() - 0.5) * breite, 4.4 + Math.random() * 0.2, (Math.random() - 0.5) * tiefe); g.add(k);
    }
    const tropfenMat = new THREE.MeshBasicMaterial({ color: 0x8fb8e8, transparent: true, opacity: 0.7 });
    const tropfen = [];
    for (let i = 0; i < 90; i++) {
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.25, 0.02), tropfenMat);
      t.position.set((Math.random() - 0.5) * breite, Math.random() * 4.2, (Math.random() - 0.5) * tiefe); g.add(t); tropfen.push(t);
    }
    const f = (dt) => { for (const t of tropfen) { t.position.y -= 9 * dt; if (t.position.y < 0) t.position.y = 4.2; } };
    laufend.add(f);
    return () => { laufend.delete(f); G.remove(g); };
  }
  function sterne(pos, dauer = 2.2) {
    const form = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.05 : 0.12, a = i * Math.PI / 5 - Math.PI / 2;
      i ? form.lineTo(Math.cos(a) * r, Math.sin(a) * r) : form.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const g = gruppe(pos.x, pos.y + 0.25, pos.z);
    for (let i = 0; i < 5; i++) {
      const s = new THREE.Mesh(new THREE.ShapeGeometry(form), new THREE.MeshBasicMaterial({ color: 0xffd23f, side: THREE.DoubleSide }));
      const a = i * Math.PI * 2 / 5; s.position.set(Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35); g.add(s);
    }
    return tween(dauer, (p, dt) => { g.rotation.y += dt * 5; }).then(() => G.remove(g));
  }

  // ---------- Veranstaltungswichtel ----------
  function namensschild(text) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = 'rgba(29,107,42,.9)'; x.beginPath(); x.roundRect(4, 4, 248, 56, 14); x.fill();
    x.fillStyle = '#fff'; x.font = 'bold 36px Segoe UI, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 34);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx })); s.scale.set(0.6, 0.15, 1); s.position.y = 1.62; s.visible = false;
    return s;
  }
  const alleWichtel = [];
  function baueWichtel(name) {
    const w = gruppe();
    const teile = [];
    const t = (geo, farbe, x, y, z, eltern = w) => { const m = new THREE.Mesh(geo, mat(farbe)); m.position.set(x, y, z); eltern.add(m); teile.push(m); return m; };
    const beinL = t(new THREE.BoxGeometry(0.13, 0.3, 0.14), 0x1d5f26, -0.08, 0.15, 0);
    const beinR = t(new THREE.BoxGeometry(0.13, 0.3, 0.14), 0x1d5f26, 0.08, 0.15, 0);
    t(new THREE.BoxGeometry(0.36, 0.36, 0.24), 0x2ea043, 0, 0.48, 0);
    t(new THREE.BoxGeometry(0.38, 0.05, 0.26), 0x5a3a1a, 0, 0.36, 0);
    // Arme drehen an der Schulter
    const arm = (x) => { const piv = gruppe(x, 0.64, 0, w); const m = t(new THREE.BoxGeometry(0.1, 0.3, 0.1), 0x2ea043, 0, -0.14, 0, piv); return piv; };
    const armL = arm(-0.24), armR = arm(0.24);
    t(new THREE.BoxGeometry(0.28, 0.26, 0.26), 0xf0c8a0, 0, 0.8, 0);
    t(new THREE.BoxGeometry(0.05, 0.05, 0.02), 0x111111, -0.06, 0.83, 0.135);
    t(new THREE.BoxGeometry(0.05, 0.05, 0.02), 0x111111, 0.06, 0.83, 0.135);
    t(new THREE.ConeGeometry(0.18, 0.42, 4), 0x1a7a30, 0, 1.13, 0).rotation.y = Math.PI / 4;
    t(new THREE.SphereGeometry(0.05, 8, 6), 0xf2f2f2, 0, 1.36, 0);
    w.userData = { teile, beinL, beinR, armL, armR, phase: Math.random() * 6 };
    if (name) { w.userData.schild = namensschild(name); w.add(w.userData.schild); }
    alleWichtel.push(w);
    return w;
  }
  ctx.jedesBild(() => {
    for (const w of alleWichtel) if (w.userData.schild) {
      const p = w.getWorldPosition(new THREE.Vector3());
      w.userData.schild.visible = Math.hypot(ctx.spieler.x - p.x, ctx.spieler.z - p.z) < 2;
    }
  });
  function stelle(w, x, y, z, blick) {
    w.position.set(x, y, z); w.rotation.set(0, blick, 0);
    for (const k of ['beinL', 'beinR', 'armL', 'armR']) w.userData[k].rotation.set(0, 0, 0);
    for (const m of w.userData.teile) m.material.emissive?.set(0);
  }
  function gehe(w, x, z, tempo = 1.6) {
    const a = w.position.clone();
    const dauer = Math.hypot(x - a.x, z - a.z) / tempo + 0.01;
    w.rotation.y = Math.atan2(x - a.x, z - a.z);
    return tween(dauer, (p, dt) => {
      w.position.x = a.x + (x - a.x) * p; w.position.z = a.z + (z - a.z) * p;
      w.userData.phase += dt * 12;
      const s = p < 1 ? Math.sin(w.userData.phase) * 0.6 : 0;
      w.userData.beinL.rotation.x = s; w.userData.beinR.rotation.x = -s;
      w.userData.armL.rotation.x = -s; w.userData.armR.rotation.x = s;
    });
  }
  const arm = (w, seite, ziel, dauer = 0.4) => {
    const a = w.userData[seite], von = a.rotation.x;
    return tween(dauer, p => { a.rotation.x = von + (ziel - von) * glatt(p); });
  };
  // Stromschlag: Zittern und gelbes Aufblitzen. Rückgabe: Stopp-Funktion (bei verkrampft bis zum Stopp)
  function zucken(w, staerke = 0.03) {
    const basis = w.position.clone(), rot = w.rotation.clone();
    const f = () => {
      w.position.set(basis.x + (Math.random() - 0.5) * staerke, basis.y + (Math.random() - 0.5) * staerke, basis.z + (Math.random() - 0.5) * staerke);
      w.rotation.z = rot.z + (Math.random() - 0.5) * staerke * 3;
      const hell = Math.random() > 0.5 ? 0x806a00 : 0;
      for (const m of w.userData.teile) m.material.emissive?.set(hell);
    };
    laufend.add(f);
    return () => { laufend.delete(f); w.position.copy(basis); w.rotation.z = rot.z; for (const m of w.userData.teile) m.material.emissive?.set(0); };
  }
  async function zuckenFuer(w, dauer, staerke) { const stopp = zucken(w, staerke); await warte(dauer); stopp(); }
  // Hinfallen (rückwärts) von der aktuellen Position nach (x, y, z)
  async function fallen(w, x, y, z, dauer = 0.6) {
    const a = w.position.clone(), r0 = w.rotation.x;
    await tween(dauer, p => {
      w.position.set(a.x + (x - a.x) * p, a.y + (y + 0.12 - a.y) * p + Math.sin(p * Math.PI) * 0.4, a.z + (z - a.z) * p);
      w.rotation.x = r0 + (-Math.PI / 2 - r0) * p;
    });
    w.updateMatrixWorld();
    await sterne(w.localToWorld(new THREE.Vector3(0, 0.85, 0)));
  }
  async function schulterzucken(w) {
    await Promise.all([arm(w, 'armL', 0, 0.2), arm(w, 'armR', 0, 0.2)]);
    w.userData.armL.rotation.z = -0.9; w.userData.armR.rotation.z = 0.9;
    await warte(0.8);
    w.userData.armL.rotation.z = 0; w.userData.armR.rotation.z = 0;
  }

  // ---------- Bühnenflächen ----------
  for (const p of Object.values(POS)) {
    teil(9, 0.02, 8.4, 0x3b3b40, p.x, 0, p.z + 0.4);
    teil(9, 0.025, 0.12, 0xf2c200, p.x, 0, p.z + 4.55);
  }

  // ---------- Stationen bauen ----------
  const AUFBAU = {};

  // 1. Stufenlinse an der Traverse, Schutzleiter unterbrochen
  {
    const { x: ox, z: oz } = POS.stufenlinse;
    turm(ox - 3, oz, 3.2); turm(ox + 3, oz, 3.2);
    traverse(ox - 3, ox + 3, 3.3, oz);
    const lampe = gruppe(ox, 2.95, oz);
    teil(0.05, 0.3, 0.05, 0x222222, 0, -0.05, 0, lampe);
    const koerper = gruppe(0, -0.15, 0, lampe); koerper.rotation.x = 0.55;
    const k = zyl(0.2, 0.2, 0.5, 0x262626, 0, 0, 0, koerper); k.rotation.x = Math.PI / 2;
    const linse = zyl(0.16, 0.16, 0.03, 0xfff0b0, 0, 0, 0.26, koerper, 20, { emissive: 0xffe08a });
    linse.rotation.x = Math.PI / 2;
    const strahl = kegel(koerper, 3.2, 1.0);
    teil(0.45, 0.05, 0.05, 0x222222, 0, -0.05, 0, koerper).position.y = 0.25;
    leiter(ox + 0.45, oz + 0.55, 1.6);
    const vt = verteiler(ox + 3.4, oz + 2.4);
    kabel([[vt.x, 0.95, vt.z], [vt.x, 0.02, vt.z - 0.3], [ox + 3.2, 0.02, oz + 0.3], [ox + 3.2, 3.0, oz + 0.2], [ox, 3.0, oz + 0.15]]);
    const w = baueWichtel('Hand 3');
    const licht = (an) => { linse.material.emissive.set(an ? 0xffe08a : 0); strahl.visible = an; };
    AUFBAU.stufenlinse = {
      reset() { licht(true); vt.zuruecksetzen(false); stelle(w, ox + 0.45, 1.6, oz + 0.55, Math.PI * 1.15); },
      async versuch(teil) {
        await warte(0.6);
        await Promise.all([arm(w, 'armR', -Math.PI * 0.9), arm(w, 'armL', -Math.PI * 0.75)]);
        if (teil === 0) {
          funken(new THREE.Vector3(ox + 0.15, 2.75, oz + 0.2), 1.8);
          await zuckenFuer(w, 1.8, 0.05);
          await fallen(w, ox + 0.9, 0, oz + 2.0);
          await warte(0.5);
        } else {
          await funken(new THREE.Vector3(ox + 0.15, 2.75, oz + 0.2), 0.25);
          await vt.aus('ls'); licht(false);
          await warte(0.6);
          await Promise.all([arm(w, 'armR', 0), arm(w, 'armL', 0)]);
          w.rotation.y = Math.atan2(vt.x - w.position.x, vt.z - w.position.z);
          await warte(1.0);
        }
      },
    };
  }

  // 2. Nebelmaschine an der korrodierten Kabeltrommel
  {
    const { x: ox, z: oz } = POS.trommel;
    const vt = verteiler(ox + 3.4, oz - 1.5);
    // Kabeltrommel (Achse in x-Richtung)
    const tr = gruppe(ox + 1.2, 0, oz - 0.6);
    for (const dx of [-0.17, 0.17]) { const s = zyl(0.32, 0.32, 0.03, 0xc0392b, dx, 0.36, 0, tr, 20); s.rotation.z = Math.PI / 2; }
    const kern = zyl(0.2, 0.2, 0.32, 0x1a1a1a, 0, 0.36, 0, tr, 16); kern.rotation.z = Math.PI / 2;
    for (const dx of [-0.2, 0.2]) teil(0.03, 0.04, 0.5, 0x888888, dx, 0, 0, tr);
    teil(0.22, 0.12, 0.18, 0x222222, 0, 0.68, 0, tr);
    const klemme = teil(0.08, 0.06, 0.06, 0x6b5a3a, 0.2, 0.7, 0.05, tr);
    // Nebelmaschine
    const nm = gruppe(ox - 1.4, 0, oz + 0.3);
    teil(0.6, 0.32, 0.34, 0x2b2b2b, 0, 0, 0, nm);
    teil(0.62, 0.03, 0.36, 0x8a8f96, 0, 0.32, 0, nm);
    const duese = zyl(0.04, 0.05, 0.12, 0x555555, -0.34, 0.16, 0, nm, 10); duese.rotation.z = Math.PI / 2;
    kabel([[vt.x, 0.95, vt.z], [vt.x, 0.02, vt.z + 0.2], [ox + 1.2, 0.02, oz - 0.6 + 0.25]]);
    kabel([[ox + 1.2, 0.02, oz - 0.6 + 0.25], [ox - 1.1, 0.02, oz + 0.3]]);
    const w = baueWichtel('Hand 4');
    let nebelStopp = null, rauchStopp = null;
    const nebel = (an) => {
      if (an && !nebelStopp) nebelStopp = wolken(new THREE.Vector3(ox - 1.8, 0.16, oz + 0.3), { farbe: 0xf2f2f2, takt: 0.12, hoch: 0.15, seit: [-0.8, 0], leben: 2.5 });
      if (!an && nebelStopp) { nebelStopp(); nebelStopp = null; }
    };
    AUFBAU.trommel = {
      reset() {
        nebel(false); if (rauchStopp) { rauchStopp(); rauchStopp = null; }
        klemme.material.emissive = new THREE.Color(0); vt.zuruecksetzen(false);
        stelle(w, ox - 3.0, 0, oz + 2.0, Math.PI / 2);
      },
      async versuch(teil) {
        const mitFi = teil === 1;
        vt.zuruecksetzen(mitFi);
        nebel(true);
        await warte(1.2);
        await funken(new THREE.Vector3(ox - 1.4, 0.3, oz + 0.3), 0.3);
        if (mitFi) {
          await vt.aus('fi'); nebel(false);
          await gehe(w, ox - 1.4, oz + 0.75);
          w.rotation.y = Math.PI;
          await arm(w, 'armR', -Math.PI / 2);
          await warte(0.6);
          await schulterzucken(w);
          return;
        }
        // Klemme wird heiß, Rauch steigt auf
        tween(2.5, p => { klemme.material.emissive = new THREE.Color(0.9 * p, 0.25 * p, 0); });
        rauchStopp = wolken(new THREE.Vector3(ox + 1.4, 0.75, oz - 0.55), { farbe: 0x666666, takt: 0.2, hoch: 0.7, leben: 2.2 });
        await gehe(w, ox - 1.4, oz + 0.75);
        w.rotation.y = Math.PI;
        await arm(w, 'armR', -Math.PI / 2, 0.3);
        funken(new THREE.Vector3(ox - 1.35, 0.35, oz + 0.5), 1.2);
        await zuckenFuer(w, 1.2, 0.05);
        await fallen(w, ox - 1.4, 0, oz + 1.9);
        await warte(2.0);
        await vt.aus('ls'); nebel(false);
        await warte(1.0);
      },
    };
  }

  // 3. Aktivlautsprecher Schutzklasse II am Bühnenrand
  {
    const { x: ox, z: oz } = POS.lautsprecher;
    ctx.box(6, 0.6, 3, 0x2f2f33, ox, 0, oz - 1.6);
    const box = gruppe(ox + 0.3, 0.6, oz - 0.5);
    box.rotation.y = Math.PI / 2;                   // Front nach Osten, Aluminiumplatte nach Westen
    teil(0.5, 0.8, 0.45, 0x1c1c1c, 0, 0, 0, box);
    teil(0.42, 0.7, 0.02, 0x3a3a3a, 0, 0.05, 0.23, box);
    teil(0.36, 0.5, 0.02, 0xb0b4b8, 0, 0.15, -0.235, box);
    for (let i = 0; i < 5; i++) teil(0.02, 0.45, 0.04, 0xb0b4b8, -0.14 + i * 0.07, 0.17, -0.26, box);
    const vt = verteiler(ox + 3.4, oz + 2.4);
    kabel([[vt.x, 0.95, vt.z], [vt.x, 0.02, vt.z - 0.3], [ox + 1, 0.02, oz + 0.2], [ox + 0.3, 0.62, oz - 0.5]]);
    const w = baueWichtel('Hand 5');
    const helfer = baueWichtel('Hand 1');
    let regenStopp = null;
    AUFBAU.lautsprecher = {
      reset() {
        if (regenStopp) { regenStopp(); regenStopp = null; }
        vt.zuruecksetzen(true); box.rotation.y = Math.PI / 2;
        stelle(w, ox - 0.45, 0.6, oz - 0.5, Math.PI / 2);
        stelle(helfer, ox + 2.4, 0, oz + 2.8, Math.PI);
      },
      async versuch(teil) {
        if (teil === 0) {
          await warte(0.5);
          await arm(w, 'armR', -Math.PI / 2); await arm(w, 'armL', -Math.PI / 2);
          await tween(0.8, p => { box.rotation.y = Math.PI / 2 + 0.25 * glatt(p); });
          await warte(0.4);
          await Promise.all([arm(w, 'armR', 0), arm(w, 'armL', 0)]);
          w.rotation.y = 0;
          await warte(1.0);
          return '';
        }
        regenStopp = regen(ox, oz - 0.5, 5, 3);
        await warte(1.8);
        await arm(w, 'armR', -Math.PI / 2, 0.3);
        funken(new THREE.Vector3(ox - 0.15, 1.2, oz - 0.5), 0.5);
        const stopp = zucken(w, 0.04);
        const fiLoest = Math.random() < 0.5;
        if (fiLoest) {
          await warte(0.7);
          await vt.aus('fi');
        } else {
          await warte(1.0);
          await gehe(helfer, vt.x, vt.z + 0.7, 2.6);
          helfer.rotation.y = Math.PI;
          await arm(helfer, 'armR', -Math.PI / 2, 0.25);
          await vt.aus('ls');
          await arm(helfer, 'armR', 0, 0.25);
        }
        stopp();
        await fallen(w, ox - 1.2, 0.6, oz - 0.5);
        await warte(0.8);
        return fiLoest ? ' Diesmal hat der FI ausgelöst.' : ' Diesmal hat der FI nicht ausgelöst. Hand 1 musste den Stromkreis abschalten.';
      },
    };
  }

  // 4. PAR-Scheinwerfer Schutzklasse I im Regen
  {
    const { x: ox, z: oz } = POS.scheinwerfer;
    const vt = verteiler(ox + 3.4, oz + 2.4);
    const lampen = [];
    for (const dx of [-2, 0, 2]) {
      const sx = ox + dx, sz = oz - 0.8;
      for (let i = 0; i < 3; i++) {
        const a = i * Math.PI * 2 / 3;
        const bein = teil(0.04, 0.9, 0.04, 0x222222, sx + Math.sin(a) * 0.25, 0, sz + Math.cos(a) * 0.25);
        bein.rotation.set(Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35);
      }
      teil(0.05, 1.8, 0.05, 0x222222, sx, 0, sz);
      const kopf = gruppe(sx, 1.9, sz); kopf.rotation.set(-0.6, Math.PI, 0);
      const dose = zyl(0.17, 0.17, 0.4, 0x2a2a2a, 0, 0, 0, kopf); dose.rotation.x = Math.PI / 2;
      const front = zyl(0.15, 0.15, 0.02, 0xffeec0, 0, 0, 0.21, kopf, 20, { emissive: 0xffd77a }); front.rotation.x = Math.PI / 2;
      const strahl = kegel(kopf, 3.5, 0.9);
      lampen.push({ front, strahl });
      kabel([[vt.x, 0.95, vt.z], [sx, 0.02, oz + 0.6], [sx, 0.02, sz]]);
    }
    const licht = (an) => lampen.forEach(l => { l.front.material.emissive.set(an ? 0xffd77a : 0); l.strahl.visible = an; });
    const w = baueWichtel('Hand 6');
    let regenStopp = null;
    AUFBAU.scheinwerfer = {
      reset() {
        if (regenStopp) { regenStopp(); regenStopp = null; }
        licht(true); vt.zuruecksetzen(true);
        stelle(w, ox - 1.0, 0, oz + 2.2, Math.PI);
      },
      async versuch(teil) {
        const mitFi = teil === 0;
        vt.zuruecksetzen(mitFi);
        regenStopp = regen(ox, oz - 0.5, 6, 3);
        await warte(1.6);
        if (mitFi) {
          await funken(new THREE.Vector3(ox, 1.9, oz - 0.8), 0.25);
          await vt.aus('fi'); licht(false);
          await gehe(w, ox, oz - 0.35);
          w.rotation.y = Math.PI;
          await arm(w, 'armR', -Math.PI / 2);
          await warte(0.5);
          await tween(1.2, p => { w.rotation.y = Math.PI + Math.sin(p * Math.PI * 2) * 0.6; });
          return;
        }
        await gehe(w, ox, oz - 0.35);
        w.rotation.y = Math.PI;
        await arm(w, 'armR', -Math.PI / 2, 0.3);
        funken(new THREE.Vector3(ox, 0.8, oz - 0.6), 1.8);
        await zuckenFuer(w, 1.8, 0.06);
        await fallen(w, ox, 0, oz + 0.7);
        await warte(1.2);
      },
    };
  }

  // 5. Moving Heads an der Traverse, durchgeschleift an einem FI
  {
    const { x: ox, z: oz } = POS.movingheads;
    const zt = oz - 1;
    turm(ox - 5.8, zt, 3.9); turm(ox + 5.8, zt, 3.9);
    traverse(ox - 5.8, ox + 5.8, 4.0, zt);
    const koepfe = [];
    for (let i = 0; i < 8; i++) {
      const mx = ox - 4.375 + i * 1.25;
      teil(0.34, 0.12, 0.3, 0x1c1c1c, mx, 3.58, zt);
      const buegel = gruppe(mx, 3.58, zt);
      teil(0.04, 0.3, 0.06, 0x1c1c1c, -0.15, -0.3, 0, buegel); teil(0.04, 0.3, 0.06, 0x1c1c1c, 0.15, -0.3, 0, buegel);
      const kopf = gruppe(0, -0.3, 0, buegel);
      teil(0.24, 0.26, 0.24, 0x262626, 0, -0.26, 0, kopf);
      const linse = zyl(0.09, 0.09, 0.02, 0xd8ecff, 0, -0.27, 0, kopf, 16, { emissive: 0x9fd0ff });
      const strahl = kegel(kopf, 3.4, 0.55, 0xbfe3ff, 'y'); strahl.position.y = -0.27;
      koepfe.push({ buegel, kopf, linse, strahl, phase: i * 0.7 });
    }
    let show = false;
    ctx.jedesBild(dt => {
      if (!show) return;
      const t = performance.now() / 1000;
      for (const k of koepfe) { k.buegel.rotation.y = Math.sin(t * 0.9 + k.phase) * 0.8; k.kopf.rotation.x = -0.5 + Math.sin(t * 1.3 + k.phase) * 0.35; }
    });
    const licht = (an) => koepfe.forEach(k => { k.linse.material.emissive.set(an ? 0x9fd0ff : 0); k.strahl.visible = an; });
    const lx = ox + 4.375;
    leiter(lx, zt + 0.45, 2.45);
    const vt = verteiler(ox - 5.4, oz + 2.4);
    kabel([[vt.x, 0.95, vt.z], [vt.x, 0.02, vt.z - 0.3], [ox - 5.6, 0.02, zt + 0.3], [ox - 5.6, 3.7, zt + 0.15], [ox + 4.5, 3.7, zt + 0.15]]);
    const w = baueWichtel('Hand 2');
    let regenStopp = null;
    AUFBAU.movingheads = {
      reset(teil) {
        if (regenStopp) { regenStopp(); regenStopp = null; }
        show = false; licht(true); vt.zuruecksetzen(true);
        koepfe.forEach(k => { k.buegel.rotation.y = 0; k.kopf.rotation.x = -0.5; });
        if (teil === 1) stelle(w, lx, 2.45, zt + 0.45, Math.PI);
        else stelle(w, lx - 1.2, 0, oz + 1.8, Math.PI);
      },
      async versuch(teil) {
        show = true;
        await warte(2.0);
        if (teil === 0) {
          regenStopp = regen(ox, zt, 11, 2.5);
          await warte(1.8);
          await vt.aus('fi'); show = false; licht(false);
          await warte(0.8);
          await schulterzucken(w);
          return;
        }
        await arm(w, 'armR', -Math.PI * 0.95, 0.5);
        funken(new THREE.Vector3(lx, 3.35, zt + 0.1), 0.8);
        await zuckenFuer(w, 0.8, 0.06);
        await fallen(w, lx + 0.2, 0, zt + 2.2, 0.7);
        await warte(1.2);
      },
      stopp() { show = false; },
    };
  }

  // 6. Lichtpult Schutzklasse II auf dem Bühnenpodest
  {
    const { x: ox, z: oz } = POS.lichtpult;
    ctx.box(4, 0.8, 2.6, 0x2f2f33, ox, 0, oz - 1.1);
    const pz = oz - 1.6;
    teil(1.3, 0.35, 0.6, 0x1a1a1a, ox, 0.8, pz);
    const pultKoerper = teil(1.3, 0.22, 0.62, 0x2a2a2a, ox, 1.15, pz);
    const front = teil(1.2, 0.02, 0.4, 0xb8bcc2, ox, 1.37, pz + 0.05); front.rotation.x = 0.25;
    for (let i = 0; i < 10; i++) teil(0.04, 0.03, 0.1, i % 2 ? 0x222222 : 0xd0d0d0, ox - 0.45 + i * 0.1, 1.38, pz + 0.12);
    const bildschirm = teil(0.6, 0.35, 0.04, 0x111111, ox, 1.39, pz - 0.25, G, { emissive: 0x2a6fbf });
    const vt = verteiler(ox + 2.9, oz + 2.4);
    kabel([[vt.x, 0.95, vt.z], [vt.x, 0.02, vt.z - 0.3], [ox + 1.2, 0.02, oz + 0.25], [ox + 0.5, 0.82, pz]]);
    const w = baueWichtel('Hand 8');
    const helfer = baueWichtel('Hand 1');
    AUFBAU.lichtpult = {
      reset() {
        vt.zuruecksetzen(true); bildschirm.material.emissive.set(0x2a6fbf);
        stelle(w, ox, 0.8, oz - 0.85, Math.PI);
        stelle(helfer, ox + 2.0, 0, oz + 2.9, Math.PI);
      },
      async versuch(teil) {
        await warte(0.6);
        await arm(w, 'armR', -Math.PI / 2, 0.4);
        if (teil === 0) {
          funken(new THREE.Vector3(ox + 0.15, 1.4, pz + 0.2), 0.4);
          await zuckenFuer(w, 0.5, 0.04);
          await arm(w, 'armR', 0, 0.15);
          // Schritt zurück über die Podestkante
          const a = w.position.clone();
          await tween(0.35, p => { w.position.z = a.z + 0.9 * p; });
          await fallen(w, ox, 0, oz + 1.0, 0.5);
          await warte(1.0);
          return;
        }
        funken(new THREE.Vector3(ox + 0.15, 1.4, pz + 0.2), 0.5);
        const stopp = zucken(w, 0.04);
        await warte(1.2);
        await gehe(helfer, vt.x, vt.z + 0.7, 2.6);
        helfer.rotation.y = Math.PI;
        await arm(helfer, 'armR', -Math.PI / 2, 0.25);
        await vt.aus('ls'); bildschirm.material.emissive.set(0);
        await arm(helfer, 'armR', 0, 0.25);
        stopp();
        await fallen(w, ox, 0.8, oz - 0.1, 0.5);
        await warte(0.8);
      },
    };
  }

  // ---------- Zustand je Station ----------
  // stufe: 0 Teil 1 offen, 1 Teil 1 richtig, 2 Versuch 1 gesehen, 3 Teil 2 richtig, 4 Versuch 2 gesehen (fertig)
  const zustand = (st) => ctx.fortschritt.lesen('r3_' + st.id, { stufe: 0, werte: {}, extra: '' });
  const speichere = (st, z) => ctx.fortschritt.schreiben('r3_' + st.id, z);
  const aktuellerTeil = (z) => (z.stufe >= 2 ? 1 : 0);
  for (const st of R3.STATIONEN) AUFBAU[st.id].reset(aktuellerTeil(zustand(st)));

  // ---------- Aufgabenfenster ----------
  const zahl = (s) => parseFloat(String(s).replace(/\s/g, '').replace(',', '.'));
  function bewerte(f, v) {
    if (v === undefined || v === null || String(v).trim() === '') return 'leer';
    if (f.typ === 'text') return String(v).trim().length >= 20 ? 'ok' : 'leer';
    if (f.typ === 'zahl') {
      const x = zahl(v); if (isNaN(x)) return 'falsch';
      const tol = f.tol ?? 0.05;
      return Math.abs(x - f.wert) <= tol * Math.abs(f.wert) + 1e-9 ? 'ok' : 'falsch';
    }
    if (f.typ === 'bereich') return v === f.wert ? 'ok' : 'falsch';
    return Number(v) === f.richtig ? 'ok' : 'falsch';
  }
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function feldHtml(t, f, wert) {
    const name = `${t}_${f.id}`;
    let eingabe;
    if (f.typ === 'zahl') eingabe = `<input type="text" inputmode="decimal" data-f="${name}" value="${esc(wert)}"> ${f.einheit}`;
    else if (f.typ === 'text') eingabe = `<textarea data-f="${name}">${esc(wert)}</textarea>`;
    else {
      const opt = f.typ === 'bereich' ? ['AC-1', 'AC-2', 'AC-3', 'AC-4'].map(a => [a, a]) : f.optionen.map((o, i) => [String(i), o]);
      eingabe = `<select data-f="${name}"><option value="">bitte wählen</option>${opt.map(([v, o]) => `<option value="${v}"${String(wert) === v ? ' selected' : ''}>${o}</option>`).join('')}</select>`;
    }
    return `<div class="r3-feld"><label>${f.text}</label>${eingabe}</div>`;
  }

  function oeffne(st) {
    const el = document.createElement('div');
    el.className = 'r3';
    const zeichne = () => {
      const z = zustand(st);
      let h = `<h2>${st.titel.replace(/^Versuch: /, '')}</h2>${st.lage}<p class="r3-allg">${R3.ALLGEMEIN}</p>`;
      st.teile.forEach((tl, t) => {
        if (t === 1 && z.stufe < 2) return;
        h += `<h3>Teil ${t + 1}${t === 0 ? ': Was passiert?' : ': Was ändert sich?'}</h3>`;
        if (tl.aufgabe) h += `<p>${tl.aufgabe}</p>`;
        h += tl.felder.map(f => feldHtml(t, f, z.werte[`${t}_${f.id}`])).join('');
        h += `<details><summary>Hinweis</summary><p>${tl.hinweis}</p></details>`;
        if (tl.felder.some(f => f.typ === 'bereich')) h += `<details><summary>Zeit-Strom-Diagramm</summary>${R3.diagramm.html()}</details>`;
        h += `<div class="r3-knoepfe"><button data-pruefen="${t}">Prüfen</button>`;
        if (z.stufe >= 2 * t + 1) h += `<button class="r3-versuch" data-versuch="${t}">${z.stufe >= 2 * t + 2 ? 'Versuch noch einmal starten' : 'Versuch starten'}</button>`;
        h += `<span class="r3-status" data-status="${t}"></span></div>`;
        if (z.stufe >= 2 * t + 2) h += `<div class="r3-beob">${tl.beobachtung}${t === 1 && st.id === 'lautsprecher' ? esc(z.extra || '') : ''}</div>`;
      });
      el.innerHTML = h;
      el.querySelectorAll('[data-f]').forEach(inp => {
        inp.addEventListener('input', () => {
          const z2 = zustand(st); z2.werte[inp.dataset.f] = inp.value; speichere(st, z2);
          inp.classList.remove('r3-ok', 'r3-falsch', 'r3-leer');
        });
      });
      el.querySelectorAll('[data-pruefen]').forEach(b => { b.onclick = () => pruefe(Number(b.dataset.pruefen)); });
      el.querySelectorAll('[data-versuch]').forEach(b => { b.onclick = () => starteVersuch(st, Number(b.dataset.versuch)); });
    };
    const pruefe = (t) => {
      const z = zustand(st);
      let alle = true, leer = false;
      const marken = {};
      for (const f of st.teile[t].felder) {
        const r = bewerte(f, z.werte[`${t}_${f.id}`]);
        marken[`${t}_${f.id}`] = r;
        if (r !== 'ok') alle = false;
        if (r === 'leer') leer = true;
      }
      if (alle && z.stufe < 2 * t + 1) { z.stufe = 2 * t + 1; speichere(st, z); zeichne(); }
      for (const [k, r] of Object.entries(marken)) el.querySelector(`[data-f="${k}"]`)?.classList.add('r3-' + r);
      const s = el.querySelector(`[data-status="${t}"]`);
      if (s) s.textContent = alle ? 'Alles richtig. Starte jetzt den Versuch.' : 'Noch nicht alles richtig.' + (leer ? ' Gelb markierte Felder fehlen noch.' : '');
    };
    zeichne();
    ctx.zeigePanel(el, () => {});
    return el;
  }

  let versuchLaeuft = false;
  async function starteVersuch(st, t) {
    if (versuchLaeuft) return;
    versuchLaeuft = true;
    ctx.schliessePanel();
    const A = AUFBAU[st.id];
    A.reset(t);
    const p = POS[st.id];
    // Spielfigur unsichtbar vor den Aufbau stellen, Kamera schaut von Süden auf die Station
    ctx.spieler.x = p.x; ctx.spieler.z = p.z + 2.0; ctx.spieler.y = 0; ctx.spieler.richtung = Math.PI;
    ctx.figur.gruppe.visible = false;
    window.LF2.spiel?.kamera(0, 0.22, 6);
    ctx.steuerung(false);
    let extra = '';
    try { extra = (await A.versuch(t)) || ''; } catch (e) { console.error(e); }
    ctx.steuerung(true);
    ctx.figur.gruppe.visible = true;
    window.LF2.spiel?.kamera(0, 0.45, 7);
    A.stopp?.();
    const z = zustand(st);
    z.stufe = Math.max(z.stufe, 2 * t + 2);
    if (t === 1) z.extra = extra;
    speichere(st, z);
    versuchLaeuft = false;
    const el = oeffne(st);
    // Fenster schließt: Aufbau für den nächsten Versuch zurücksetzen
    ctx.zeigePanel(el, () => A.reset(aktuellerTeil(zustand(st))));
    setTimeout(() => { const b = el.querySelectorAll('.r3-beob'); b[b.length - 1]?.scrollIntoView({ block: 'center' }); }, 30);
    if (!ctx.fortschritt.istErledigt('raum3') && R3.STATIONEN.every(s => zustand(s).stufe >= 4)) {
      ctx.fortschritt.erledigt('raum3');
      melde('Du hast alle Versuche abgeschlossen.', 6);
    }
  }

  // Pulte mit Interaktion
  for (const st of R3.STATIONEN) {
    const p = POS[st.id];
    const px = p.x + PULT.dx, pz = p.z + PULT.dz;
    pult(px, pz);
    ctx.interaktion({ x: px, z: pz + 0.55, titel: st.titel, reichweite: 1.6, aktiv: () => !versuchLaeuft, aktion: () => oeffne(st) });
  }

  // Zugriff für Tests in der Browserkonsole
  R3.test = {
    loesen(id) {
      const st = R3.STATIONEN.find(s => s.id === id); const z = zustand(st);
      st.teile.forEach((tl, t) => tl.felder.forEach(f => {
        z.werte[`${t}_${f.id}`] = f.typ === 'zahl' ? String(f.wert).replace('.', ',') : f.typ === 'bereich' ? f.wert : f.typ === 'text' ? 'Testantwort mit genug Zeichen.' : String(f.richtig);
      }));
      speichere(st, z);
    },
    versuch: (id, t) => starteVersuch(R3.STATIONEN.find(s => s.id === id), t),
    oeffne: (id) => oeffne(R3.STATIONEN.find(s => s.id === id)),
    POS, PULT,
  };
}

window.LF2.raeume.raum3 = { aufbauen };
})();
