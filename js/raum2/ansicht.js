(() => {
const THREE = window.THREE;
// Prüfhalle: Geräteansicht. Gerät drehen und untersuchen, mit Messgerät messen.

const CSS = `
.gv{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:16px}
.gv-bild{position:relative;background:linear-gradient(#e9eef3,#c9d2da);border-radius:8px;overflow:hidden;height:min(68vh,600px);cursor:grab}
.gv-bild canvas{display:block;width:100%;height:100%}
.gv-info{position:absolute;left:10px;top:10px;max-width:58%;background:rgba(255,255,255,.92);border-left:5px solid #004993;border-radius:4px;padding:8px 10px;font-size:13px;pointer-events:none}
.gv-info b{display:block;color:#004993;font-size:15px;margin-bottom:4px}
.gv-info ul{margin:0;padding-left:18px}
.gv-tipp{position:absolute;pointer-events:none;background:#202020;color:#fff;font-size:12px;padding:3px 6px;border-radius:3px;display:none;white-space:nowrap}
.gv-status{position:absolute;left:10px;bottom:10px;right:10px;background:rgba(32,32,32,.85);color:#fff;border-radius:4px;padding:6px 10px;font-size:13px;pointer-events:none}
.gv-hilfe{position:absolute;right:10px;top:10px;font-size:11px;color:#333;background:rgba(255,255,255,.7);padding:3px 6px;border-radius:3px;pointer-events:none}
.gv-rechts{display:flex;flex-direction:column;gap:10px}
.gv-box{border:1px solid #dadada;border-radius:6px;padding:8px 10px;font-size:13px}
.gv-box h4{margin:0 0 6px;color:#004993;font-size:14px}
#panel .gv-box button{background:#004993;color:#fff;border:0;border-radius:5px;padding:6px 8px;margin:2px 2px 2px 0;font-size:12px;cursor:pointer}
#panel .gv-box button.an{background:#f39100;color:#000}
#panel .gv-box button.aus{background:#888}
.gv-ohne{background:#fff4d6;border:1px solid #f39100;border-radius:6px;padding:10px;font-size:13px}
@media (max-width:900px){.gv{grid-template-columns:1fr}}
`;

function oeffne(ctx, g, z, { hatMessgeraet, beiSchliessen }) {
  const R2 = window.LF2.r2;
  if (!document.getElementById('gv-css')) {
    const st = document.createElement('style'); st.id = 'gv-css'; st.textContent = CSS; document.head.appendChild(st);
  }
  const el = document.createElement('div');
  el.className = 'gv';
  el.innerHTML = `
    <div class="gv-bild">
      <div class="gv-info"><b>${g.name}</b><ul>${g.info.map(i => `<li>${i}</li>`).join('')}</ul></div>
      <div class="gv-hilfe">Ziehen: drehen · Mausrad: zoomen · Klick: Teil benutzen</div>
      <div class="gv-tipp"></div>
      <div class="gv-status"></div>
    </div>
    <div class="gv-rechts"></div>`;
  const bild = el.querySelector('.gv-bild');
  const rechts = el.querySelector('.gv-rechts');
  const statusEl = el.querySelector('.gv-status');
  const tipp = el.querySelector('.gv-tipp');

  // ---------- 3D ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  bild.prepend(renderer.domElement);
  const szene = new THREE.Scene();
  szene.add(new THREE.HemisphereLight(0xffffff, 0x777788, 2.4));
  const licht = new THREE.DirectionalLight(0xffffff, 1.4); licht.position.set(2, 4, 3); szene.add(licht);
  const licht2 = new THREE.DirectionalLight(0xffffff, 0.6); licht2.position.set(-3, 2, -3); szene.add(licht2);
  const teller = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.04, 48), new THREE.MeshLambertMaterial({ color: 0x5a6a5a }));
  teller.position.y = -0.02; szene.add(teller);
  const modell = R2.baueModell(g);
  szene.add(modell.gruppe);
  const kam = new THREE.PerspectiveCamera(40, 1, 0.05, 50);
  let yaw = 0.6, pitch = 0.35, abstand = 2.4;
  const ziel = new THREE.Vector3(0, 0.3, 0);

  // Prüfspitze: rote Spitze mit Leitung nach oben
  const spitze = new THREE.Group();
  const sp1 = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.05, 10), new THREE.MeshLambertMaterial({ color: 0xc0c0c0 }));
  sp1.rotation.x = Math.PI; sp1.position.y = 0.025;
  const sp2 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 10), new THREE.MeshLambertMaterial({ color: 0xcc1111 }));
  sp2.position.y = 0.13;
  spitze.add(sp1, sp2); spitze.visible = false; szene.add(spitze);
  function setzeSpitze(punkt, normale) {
    spitze.position.copy(punkt);
    spitze.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normale.clone().normalize());
    spitze.visible = true;
  }
  if (z.sonde && z.sondePunkt) {
    // Prüfspitze nach erneutem Öffnen wiederherstellen (gleiches Teil im neuen Modell suchen)
    let neu = null;
    modell.gruppe.traverse(o => { if (!neu && o.isMesh && o.userData.name === z.sonde.userData.name) neu = o; });
    if (neu) { z.sonde = neu; setzeSpitze(new THREE.Vector3(...z.sondePunkt), new THREE.Vector3(...z.sondeNormale)); }
    else z.sonde = null;
  }

  function groesse() {
    const w = bild.clientWidth, h = bild.clientHeight;
    renderer.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix();
  }
  const ray = new THREE.Raycaster();
  function treffer(e) {
    const r = renderer.domElement.getBoundingClientRect();
    const p = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(p, kam);
    return ray.intersectObjects(modell.gruppe.children, true).find(t => t.object.userData.teil);
  }
  let zug = null;
  const cv = renderer.domElement;
  cv.addEventListener('pointerdown', e => { zug = { x: e.clientX, y: e.clientY, weg: 0 }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (zug) {
      const dx = e.clientX - zug.x, dy = e.clientY - zug.y;
      zug.weg += Math.abs(dx) + Math.abs(dy);
      yaw -= dx * 0.01; pitch = Math.min(1.4, Math.max(-0.3, pitch + dy * 0.008));
      zug.x = e.clientX; zug.y = e.clientY;
      tipp.style.display = 'none';
      return;
    }
    const t = treffer(e);
    if (t) {
      const r = bild.getBoundingClientRect();
      tipp.textContent = t.object.userData.name; tipp.style.display = 'block';
      tipp.style.left = (e.clientX - r.left + 14) + 'px'; tipp.style.top = (e.clientY - r.top + 10) + 'px';
    } else tipp.style.display = 'none';
  });
  cv.addEventListener('pointerup', e => {
    const war = zug; zug = null;
    if (war && war.weg < 5) klick(e);
  });
  cv.addEventListener('pointerleave', () => { tipp.style.display = 'none'; });
  cv.addEventListener('wheel', e => { e.preventDefault(); abstand = Math.min(4.5, Math.max(0.7, abstand + e.deltaY * 0.0015)); }, { passive: false });

  function klick(e) {
    const t = treffer(e);
    if (!t) return;
    const u = t.object.userData;
    if (u.teil === 'schalter') { status(R2.schalten(g, z)); z.anzeige = null; aktualisiere(); return; }
    if (!hatMessgeraet) { status(u.name + '. Ohne Messgerät kannst du hier keine Prüfspitze anlegen.'); return; }
    const normale = t.face ? t.face.normal.clone().transformDirection(t.object.matrixWorld) : new THREE.Vector3(0, 1, 0);
    z.sonde = t.object; z.sondePunkt = t.point.toArray(); z.sondeNormale = normale.toArray();
    setzeSpitze(t.point, normale);
    z.anzeige = null;
    status('Prüfspitze liegt an: ' + u.name);
    aktualisiere();
  }

  let letzterStatus = '';
  function status(t) { letzterStatus = t; zeigeStatus(); }
  function zeigeStatus() {
    const steck = { aus: 'Stecker ausgesteckt', pruefdose: 'Stecker in der Prüfsteckdose', netz: 'Stecker in der Netzsteckdose' }[z.stecker];
    const lauf = R2.imBetrieb(g, z) ? 'Gerät läuft' : 'Gerät ist aus';
    statusEl.textContent = (letzterStatus ? letzterStatus + '  |  ' : '') + steck + ', ' + lauf;
  }

  // ---------- rechte Spalte ----------
  let bedien = null;
  if (hatMessgeraet) {
    const mgBox = document.createElement('div'); rechts.appendChild(mgBox);
    bedien = R2.baueBedienfeld(mgBox, g, z, { beiAenderung: zeigeStatus });
  } else {
    rechts.insertAdjacentHTML('beforeend', '<div class="gv-ohne">Du hast kein Messgerät dabei. Du kannst das Gerät ansehen und die Sichtprüfung machen. Zum Messen holst du dir das Messgerät von der Wandhalterung.</div>');
  }
  const anschluss = document.createElement('div');
  anschluss.className = 'gv-box';
  anschluss.innerHTML = `<h4>Netzstecker des Prüflings</h4>
    <button type="button" data-s="pruefdose">In die Prüfsteckdose</button>
    <button type="button" data-s="netz">In die Netzsteckdose</button>
    <button type="button" data-s="aus">Ausstecken</button>
    <h4 style="margin-top:10px">Prüfspitze</h4>
    <div class="sondeText"></div>
    <button type="button" class="sondeWeg">Prüfspitze abnehmen</button>`;
  rechts.appendChild(anschluss);
  anschluss.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
    const ziel = b.dataset.s;
    if (ziel === 'netz' && g.sk === 3) { status('Der Hohlstecker passt nicht in die Netzsteckdose. Das Gerät wird über ein externes Netzteil versorgt.'); return; }
    if (ziel === 'pruefdose' && !hatMessgeraet) { status('Ohne Messgerät gibt es keine Prüfsteckdose.'); return; }
    R2.steckeUm(g, z, ziel); z.anzeige = null;
    status(ziel === 'pruefdose' && g.sk === 3 ? 'Über den Prüfadapter an die Prüfsteckdose angeschlossen.' : '');
    aktualisiere();
  });
  anschluss.querySelector('.sondeWeg').onclick = () => { z.sonde = null; spitze.visible = false; z.anzeige = null; status('Prüfspitze abgenommen.'); aktualisiere(); };

  function aktualisiere() {
    anschluss.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('an', b.dataset.s === z.stecker));
    anschluss.querySelector('.sondeText').textContent = z.sonde ? 'liegt an: ' + z.sonde.userData.name
      : (hatMessgeraet ? 'nicht angelegt. Klicke am Gerät auf die Stelle, an die du sie hältst.' : 'Nur mit Messgerät.');
    modell.setzeBetrieb(R2.imBetrieb(g, z));
    bedien?.aktualisiere();
    zeigeStatus();
  }

  // ---------- Schleife ----------
  let offen = true;
  function bildchen() {
    if (!offen) return;
    kam.position.set(ziel.x + Math.sin(yaw) * Math.cos(pitch) * abstand, ziel.y + Math.sin(pitch) * abstand, ziel.z + Math.cos(yaw) * Math.cos(pitch) * abstand);
    kam.lookAt(ziel);
    renderer.render(szene, kam);
    requestAnimationFrame(bildchen);
  }
  ctx.zeigePanel(el, () => {
    offen = false;
    removeEventListener('resize', groesse);
    renderer.dispose(); renderer.forceContextLoss();
    beiSchliessen?.();
  }, { breit: true });
  addEventListener('resize', groesse);
  groesse();
  aktualisiere();
  bildchen();
}

window.LF2.r2 = window.LF2.r2 || {};
Object.assign(window.LF2.r2, { ansicht: { oeffne } });
})();
