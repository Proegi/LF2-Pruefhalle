(() => {
const THREE = window.THREE;
// Grundriss: Startraum (Süden), Flur (Ost-West), drei Aufgabenräume (Norden).
// Koordinaten in Metern, y ist oben. Alle Wände achsenparallel.

const WANDHOEHE = 4;
const TUERBREITE = 3;
const TUERHOEHE = 3;
const DICKE = 0.3;

// Räume mit Bereich und Tür (Türmitte auf der Flurseite)
const RAEUME = [
  { id: 'start', name: 'Startraum', farbe: 0x8fd18f, x1: -6,  x2: 6,  z1: 2,   z2: 12, tuer: { x: 0,   z: 2 } },
  { id: 'raum1', name: 'Raum 1',    farbe: 0x7fb2e5, x1: -18, x2: -6, z1: -14, z2: -2, tuer: { x: -12, z: -2 } },
  { id: 'raum2', name: 'Raum 2',    farbe: 0xf3b562, x1: -6,  x2: 6,  z1: -14, z2: -2, tuer: { x: 0,   z: -2 } },
  { id: 'raum3', name: 'Raum 3',    farbe: 0xc39be0, x1: 6,   x2: 18, z1: -14, z2: -2, tuer: { x: 12,  z: -2 } },
];
const FLUR = { id: 'flur', name: 'Flur', farbe: 0xd0d0d0, x1: -18, x2: 18, z1: -2, z2: 2 };

// Wandsegment von (x1,z1) nach (x2,z2) mit Türöffnungen (Liste von Mittelpunkten entlang der Wand)
function wand(welt, x1, z1, x2, z2, tueren = [], farbe = 0xf2f2f2) {
  const horizontal = z1 === z2;
  const a = horizontal ? Math.min(x1, x2) : Math.min(z1, z2);
  const b = horizontal ? Math.max(x1, x2) : Math.max(z1, z2);
  const stuecke = [];
  let start = a;
  for (const t of [...tueren].sort((p, q) => p - q)) {
    stuecke.push([start, t - TUERBREITE / 2, 0, WANDHOEHE, true]);
    stuecke.push([t - TUERBREITE / 2, t + TUERBREITE / 2, TUERHOEHE, WANDHOEHE, false]); // Sturz
    start = t + TUERBREITE / 2;
  }
  stuecke.push([start, b, 0, WANDHOEHE, true]);
  const mat = new THREE.MeshLambertMaterial({ color: farbe });
  for (const [s, e, y0, y1, kollision] of stuecke) {
    const laenge = e - s;
    if (laenge <= 0.01) continue;
    const h = y1 - y0;
    const geo = horizontal
      ? new THREE.BoxGeometry(laenge + DICKE, h, DICKE)
      : new THREE.BoxGeometry(DICKE, h, laenge + DICKE);
    const m = new THREE.Mesh(geo, mat);
    const mitte = (s + e) / 2;
    if (horizontal) m.position.set(mitte, y0 + h / 2, z1);
    else m.position.set(x1, y0 + h / 2, mitte);
    welt.szene.add(m);
    welt.kameraHindernisse.push(m);
    if (kollision) {
      const bb = new THREE.Box3().setFromObject(m);
      welt.kollider.push({ x1: bb.min.x, x2: bb.max.x, z1: bb.min.z, z2: bb.max.z, y2: bb.max.y });
    }
  }
}

function boden(welt, r) {
  const geo = new THREE.BoxGeometry(r.x2 - r.x1, 0.2, r.z2 - r.z1);
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: r.farbe }));
  m.position.set((r.x1 + r.x2) / 2, -0.1, (r.z1 + r.z2) / 2);
  welt.szene.add(m);
}

function schild(text, farbe = '#004993', breite = 2.8, hoehe = 0.7) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = Math.round(512 * hoehe / breite);
  const g = c.getContext('2d');
  g.fillStyle = farbe; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#fff';
  g.font = `bold ${Math.round(c.height * 0.55)}px Segoe UI, Arial`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, c.width / 2, c.height / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(breite, hoehe), new THREE.MeshBasicMaterial({ map: tex }));
}

function baueWelt(szene) {
  const welt = { szene, kollider: [], kameraHindernisse: [] };

  for (const r of [...RAEUME, FLUR]) boden(welt, r);

  const W = 0xf2f2f2;
  // Flur
  wand(welt, -18, -2, 18, -2, [-12, 0, 12], W);  // Nordwand Flur = Südwand der Aufgabenräume
  wand(welt, -18, 2, -6, 2, [], W);
  wand(welt, -6, 2, 6, 2, [0], W);               // Tür zum Startraum
  wand(welt, 6, 2, 18, 2, [], W);
  wand(welt, -18, -2, -18, 2, [], W);
  wand(welt, 18, -2, 18, 2, [], W);
  // Aufgabenräume
  wand(welt, -18, -14, 18, -14, [], W);
  wand(welt, -18, -14, -18, -2, [], W);
  wand(welt, -6, -14, -6, -2, [], W);
  wand(welt, 6, -14, 6, -2, [], W);
  wand(welt, 18, -14, 18, -2, [], W);
  // Startraum
  wand(welt, -6, 2, -6, 12, [], W);
  wand(welt, 6, 2, 6, 12, [], W);
  wand(welt, -6, 12, 6, 12, [], W);

  // Türschilder auf der Flurseite
  for (const r of RAEUME) {
    const s = schild(r.name, '#' + r.farbe.toString(16).padStart(6, '0'));
    // Schild zeigt in den Flur
    if (r.id === 'start') { s.position.set(r.tuer.x, TUERHOEHE + 0.5, r.tuer.z - 0.17); s.rotation.y = Math.PI; }
    else s.position.set(r.tuer.x, TUERHOEHE + 0.5, r.tuer.z + 0.17);
    szene.add(s);
  }
  return welt;
}

function ortVon(x, z) {
  for (const r of [...RAEUME, FLUR]) {
    if (x >= r.x1 && x <= r.x2 && z >= r.z1 && z <= r.z2) return r;
  }
  return FLUR;
}
window.LF2.welt = { WANDHOEHE, TUERBREITE, TUERHOEHE, RAEUME, FLUR, schild, baueWelt, ortVon };
})();
