// Spielkern: Szene, Spielfigur, Steuerung, Kamera, Interaktion, Fortschritt.
// Räume liegen in js/raeume/*.js und werden über ctx (siehe erstelleCtx) aufgebaut.
import * as THREE from 'three';
import { baueWelt, ortVon, RAEUME, schild } from './welt.js';
import * as startraum from './raeume/startraum.js';
import * as raum1 from './raeume/raum1.js';
import * as raum2 from './raeume/raum2.js';
import * as raum3 from './raeume/raum3.js';

const RAUM_MODULE = { start: startraum, raum1, raum2, raum3 };
const SPEICHER = 'lf2spiel_';

// ---------- Fortschritt (localStorage) ----------
export const fortschritt = {
  lesen(k, std = null) { try { const v = localStorage.getItem(SPEICHER + k); return v === null ? std : JSON.parse(v); } catch { return std; } },
  schreiben(k, v) { try { localStorage.setItem(SPEICHER + k, JSON.stringify(v)); } catch {} },
  istErledigt(raumId) { return !!this.lesen('erledigt_' + raumId, false); },
  erledigt(raumId) { this.schreiben('erledigt_' + raumId, true); zeigeStand(); },
  allesLoeschen() { Object.keys(localStorage).filter(k => k.startsWith(SPEICHER)).forEach(k => localStorage.removeItem(k)); zeigeStand(); },
};

// ---------- Renderer, Szene ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const szene = new THREE.Scene();
szene.background = new THREE.Color(0x9fc7e8);
szene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 2.2));
const sonne = new THREE.DirectionalLight(0xffffff, 1.2);
sonne.position.set(10, 20, 8);
szene.add(sonne);

const kamera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 200);
addEventListener('resize', () => {
  kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

const welt = baueWelt(szene);

// ---------- Spielfigur (Klötzchen-Avatar) ----------
function klotz(w, h, d, farbe) {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: farbe }));
}
const figur = new THREE.Group();
const torso = klotz(0.8, 0.8, 0.4, 0x1d4e9e); torso.position.y = 1.2;
const kopf = klotz(0.5, 0.5, 0.5, 0xf5c542); kopf.position.y = 1.85;
const gesicht = klotz(0.3, 0.08, 0.02, 0x202020); gesicht.position.set(0, 1.78, 0.26);
const armL = klotz(0.3, 0.8, 0.3, 0xf5c542); armL.position.set(-0.55, 1.2, 0);
const armR = armL.clone(); armR.position.x = 0.55;
const beinL = klotz(0.38, 0.8, 0.38, 0x3a7d44); beinL.position.set(-0.2, 0.4, 0);
const beinR = beinL.clone(); beinR.position.x = 0.2;
for (const t of [armL, armR, beinL, beinR]) { t.geometry = t.geometry.clone(); t.geometry.translate(0, -0.35, 0); t.position.y += 0.35; }
figur.add(torso, kopf, gesicht, armL, armR, beinL, beinR);
szene.add(figur);

const spieler = { x: 0, y: 0, z: 8, vy: 0, richtung: Math.PI, radius: 0.45 };

// ---------- Eingabe ----------
const tasten = new Set();
let kamYaw = 0, kamPitch = 0.45, kamAbstand = 7;
let panelOffen = false;
addEventListener('keydown', e => {
  if (panelOffen) { if (e.key === 'Escape') schliessePanel(); return; }
  tasten.add(e.code);
  if (e.code === 'KeyE') benutze();
  if (e.code === 'Space') e.preventDefault();
});
addEventListener('keyup', e => tasten.delete(e.code));
let ziehen = null;
renderer.domElement.addEventListener('pointerdown', e => { ziehen = { x: e.clientX, y: e.clientY }; });
addEventListener('pointerup', () => { ziehen = null; });
addEventListener('pointermove', e => {
  if (!ziehen || panelOffen) return;
  kamYaw -= (e.clientX - ziehen.x) * 0.006;
  kamPitch = Math.min(1.2, Math.max(0.05, kamPitch + (e.clientY - ziehen.y) * 0.004));
  ziehen = { x: e.clientX, y: e.clientY };
});
renderer.domElement.addEventListener('wheel', e => { kamAbstand = Math.min(12, Math.max(3, kamAbstand + e.deltaY * 0.005)); }, { passive: true });

// ---------- Panel (Aufgabenfenster) ----------
const panel = document.getElementById('panel');
const panelInhalt = document.getElementById('panelInhalt');
let panelBeimSchliessen = null;
export function zeigePanel(html, beimSchliessen = null) {
  panelInhalt.innerHTML = '';
  if (typeof html === 'string') panelInhalt.innerHTML = html; else panelInhalt.appendChild(html);
  panel.style.display = 'flex';
  panelOffen = true; tasten.clear();
  panelBeimSchliessen = beimSchliessen;
}
export function schliessePanel() {
  panel.style.display = 'none';
  panelOffen = false;
  const f = panelBeimSchliessen; panelBeimSchliessen = null;
  if (f) f();
}
document.getElementById('panelZu').onclick = schliessePanel;

// ---------- Stationen (benutzbare Objekte) ----------
const stationen = [];
const hinweis = document.getElementById('hinweis');
function naechsteStation() {
  let beste = null, bd = Infinity;
  for (const s of stationen) {
    const d = Math.hypot(s.x - spieler.x, s.z - spieler.z);
    if (d < (s.reichweite ?? 1.8) && d < bd) { beste = s; bd = d; }
  }
  return beste;
}
function benutze() { const s = naechsteStation(); if (s) s.aktion(); }

// ---------- Kontext für Raummodule ----------
function erstelleCtx(raum) {
  const gruppe = new THREE.Group();
  szene.add(gruppe);
  const ctx = {
    THREE, raum, gruppe, fortschritt,
    mitte: { x: (raum.x1 + raum.x2) / 2, z: (raum.z1 + raum.z2) / 2 },
    // Quader in Raumkoordinaten (Weltkoordinaten), y = Unterkante
    box(w, h, d, farbe, x, y, z, { kollision = true } = {}) {
      const m = klotz(w, h, d, farbe);
      m.position.set(x, y + h / 2, z);
      gruppe.add(m);
      if (kollision) welt.kollider.push({ x1: x - w / 2, x2: x + w / 2, z1: z - d / 2, z2: z + d / 2, y2: y + h });
      return m;
    },
    schild(text, farbe, breite, hoehe) { const s = schild(text, farbe, breite, hoehe); gruppe.add(s); return s; },
    // Station: Sockel mit schwebendem Würfel, E zum Benutzen
    station({ x, z, titel, farbe = 0xf39100, aktion, reichweite }) {
      ctx.box(0.8, 1, 0.8, 0x545454, x, 0, z);
      const w = klotz(0.45, 0.45, 0.45, farbe); w.position.set(x, 1.6, z); gruppe.add(w);
      const s = { x, z, titel, aktion, reichweite, wuerfel: w };
      stationen.push(s);
      return s;
    },
    zeigePanel, schliessePanel,
  };
  return ctx;
}
for (const r of RAEUME) RAUM_MODULE[r.id]?.aufbauen(erstelleCtx(r));

// ---------- Fortschrittsanzeige ----------
function zeigeStand() {
  const ids = ['raum1', 'raum2', 'raum3'];
  document.getElementById('stand').textContent = ids.filter(i => fortschritt.istErledigt(i)).length + ' / ' + ids.length;
}
zeigeStand();

// ---------- Bewegung und Kollision ----------
const GRAVITATION = 25, SPRUNG = 8, TEMPO = 5.5;
function kollidiert(x, z, y) {
  for (const k of welt.kollider) {
    if (y >= k.y2 - 0.05) continue; // auf dem Objekt stehen
    const nx = Math.max(k.x1, Math.min(x, k.x2));
    const nz = Math.max(k.z1, Math.min(z, k.z2));
    if ((x - nx) ** 2 + (z - nz) ** 2 < spieler.radius ** 2) return true;
  }
  return false;
}
function bodenhoehe(x, z, y) {
  let h = 0;
  for (const k of welt.kollider) {
    if (x > k.x1 - 0.2 && x < k.x2 + 0.2 && z > k.z1 - 0.2 && z < k.z2 + 0.2 && y >= k.y2 - 0.05) h = Math.max(h, k.y2);
  }
  return h;
}

let zuletzt = performance.now(), laufzeit = 0;
const ortAnzeige = document.getElementById('ort');
const strahl = new THREE.Raycaster();

function schritt(dt) {
  // Kamera mit Pfeiltasten
  if (tasten.has('ArrowLeft')) kamYaw += 2 * dt;
  if (tasten.has('ArrowRight')) kamYaw -= 2 * dt;
  if (tasten.has('ArrowUp')) kamPitch = Math.min(1.2, kamPitch + dt);
  if (tasten.has('ArrowDown')) kamPitch = Math.max(0.05, kamPitch - dt);

  let vor = 0, seit = 0;
  if (tasten.has('KeyW')) vor += 1;
  if (tasten.has('KeyS')) vor -= 1;
  if (tasten.has('KeyA')) seit -= 1;
  if (tasten.has('KeyD')) seit += 1;
  const laeuft = vor !== 0 || seit !== 0;
  if (laeuft) {
    const len = Math.hypot(vor, seit);
    // Kamera schaut Richtung -sin(yaw), -cos(yaw)
    const fx = -Math.sin(kamYaw), fz = -Math.cos(kamYaw);
    const rx = -fz, rz = fx;
    const dx = (fx * vor + rx * seit) / len * TEMPO * dt;
    const dz = (fz * vor + rz * seit) / len * TEMPO * dt;
    if (!kollidiert(spieler.x + dx, spieler.z, spieler.y)) spieler.x += dx;
    if (!kollidiert(spieler.x, spieler.z + dz, spieler.y)) spieler.z += dz;
    const ziel = Math.atan2(dx, dz);
    let diff = ziel - spieler.richtung;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    spieler.richtung += diff * Math.min(1, 12 * dt);
  }
  // Springen und Schwerkraft
  const boden = bodenhoehe(spieler.x, spieler.z, spieler.y);
  if (tasten.has('Space') && spieler.y <= boden + 0.001) spieler.vy = SPRUNG;
  spieler.vy -= GRAVITATION * dt;
  spieler.y += spieler.vy * dt;
  if (spieler.y < boden) { spieler.y = boden; spieler.vy = 0; }

  // Figur
  figur.position.set(spieler.x, spieler.y, spieler.z);
  figur.rotation.y = spieler.richtung;
  laufzeit += laeuft ? dt * 10 : 0;
  const schwung = laeuft ? Math.sin(laufzeit) * 0.6 : 0;
  armL.rotation.x = schwung; armR.rotation.x = -schwung;
  beinL.rotation.x = -schwung; beinR.rotation.x = schwung;

  // Kamera hinter der Figur, nicht durch Wände
  const ziel = new THREE.Vector3(spieler.x, spieler.y + 1.6, spieler.z);
  const richtung = new THREE.Vector3(
    Math.sin(kamYaw) * Math.cos(kamPitch), Math.sin(kamPitch), Math.cos(kamYaw) * Math.cos(kamPitch));
  strahl.set(ziel, richtung); strahl.far = kamAbstand;
  const treffer = strahl.intersectObjects(welt.kameraHindernisse, false)[0];
  const abstand = treffer ? Math.max(0.5, treffer.distance - 0.3) : kamAbstand;
  kamera.position.copy(ziel).addScaledVector(richtung, abstand);
  kamera.lookAt(ziel);

  // Stationen drehen, Hinweis zeigen
  for (const s of stationen) { s.wuerfel.rotation.y += dt; s.wuerfel.position.y = 1.6 + Math.sin(performance.now() / 400 + s.x) * 0.08; }
  const s = naechsteStation();
  if (s && !panelOffen) { hinweis.textContent = 'E: ' + s.titel; hinweis.style.display = 'block'; }
  else hinweis.style.display = 'none';

  ortAnzeige.textContent = ortVon(spieler.x, spieler.z).name;
}

function schleife(jetzt) {
  const dt = Math.min(0.05, (jetzt - zuletzt) / 1000);
  zuletzt = jetzt;
  if (!panelOffen) schritt(dt);
  renderer.render(szene, kamera);
  requestAnimationFrame(schleife);
}
document.getElementById('laden').remove();
requestAnimationFrame(schleife);
