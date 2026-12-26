// Handy- und Tabletsteuerung: Joystick links, Knöpfe rechts, Protokoll und Diagramm oben links.
// Der Joystick gibt Richtung und Stärke stufenlos an main.js weiter (window.LF2.stick), er erscheint dort, wo der Daumen
// links unten aufsetzt. Die Knöpfe schicken dieselben Tastenereignisse wie die Tastatur (Space, KeyE, Tab, KeyQ ...).
// Die Kamera dreht man durch Ziehen im übrigen Bild. Erscheint erst, wenn das Gerät einen Touchscreen als Hauptzeiger hat
// oder der erste Finger den Bildschirm berührt.
(() => {
  const css = `
  #handy{display:none}
  body.handy #handy{display:block}
  body.handy #steuerung{display:none}
  #handy .hb{position:fixed;z-index:5;border-radius:50%;background:rgba(255,255,255,.28);border:2px solid rgba(255,255,255,.75);
    color:#fff;font:600 13px "Segoe UI",Arial,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center;
    touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:0 2px 10px rgba(0,0,0,.25);text-shadow:0 1px 3px rgba(0,0,0,.6)}
  #handy .hb.an{background:rgba(243,145,0,.75)}
  #handyZone{position:fixed;left:0;bottom:0;width:45%;height:60%;z-index:4;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
  #handyStick{left:22px;bottom:22px;width:130px;height:130px;box-sizing:border-box;pointer-events:none}
  #handyKnauf{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:rgba(255,255,255,.85)}
  #handyE{right:20px;bottom:24px;width:88px;height:88px;box-sizing:border-box;opacity:.55}
  #handyE.bereit{opacity:1;background:#F39100;border-color:#fff}
  #handyE.an{background:#b86d00}
  #handySprung{right:120px;bottom:24px;width:66px;height:66px;box-sizing:border-box;font-size:12px}
  body.handy #hinweis{z-index:6;box-sizing:border-box;width:max-content;max-width:calc(100vw - 32px);text-align:center;touch-action:manipulation;user-select:none;-webkit-user-select:none}
  @media (max-width:700px){body.handy #hinweis{bottom:172px}}
  #handy .oben{position:fixed;top:8px;z-index:25;border-radius:8px;background:rgba(0,73,147,.85);color:#fff;border:0;
    font:600 13px "Segoe UI",Arial,sans-serif;padding:8px 12px;touch-action:manipulation}
  #handyTab{left:8px} #handyQ{left:104px} #handyG{left:200px}
  canvas{touch-action:none}`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
  document.body.insertAdjacentHTML('beforeend', `<div id="handy">
    <div id="handyZone"></div>
    <div class="hb" id="handyStick"><div id="handyKnauf"></div></div>
    <div class="hb" id="handyE">Benutzen</div>
    <div class="hb" id="handySprung">Springen</div>
    <button type="button" class="oben" id="handyTab">Protokoll</button>
    <button type="button" class="oben" id="handyQ">Diagramm</button>
    <button type="button" class="oben" id="handyG">Glossar</button>
  </div>`);

  const zeigen = () => document.body.classList.add('handy');
  if (matchMedia('(pointer: coarse)').matches) zeigen();
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') zeigen(); }, true);

  // Taste drücken und loslassen wie auf der Tastatur
  const gedrueckt = new Set();
  const runter = code => { if (gedrueckt.has(code)) return; gedrueckt.add(code); dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true })); };
  const hoch = code => { if (!gedrueckt.delete(code)) return; dispatchEvent(new KeyboardEvent('keyup', { code, key: code, bubbles: true })); };
  const setze = (code, an) => an ? runter(code) : hoch(code);

  // Ereignisse der Bedienelemente nicht an die Kamerasteuerung weitergeben (Fenster-Listener in main.js)
  function abschirmen(el) {
    for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) el.addEventListener(t, e => e.stopPropagation());
  }

  // Joystick: Richtung und Stärke stufenlos, ganz ausgelenkt wird gerannt (Tempo rechnet main.js)
  const zone = document.getElementById('handyZone'), stick = document.getElementById('handyStick'), knauf = document.getElementById('handyKnauf');
  const RADIUS = 65, WEG = 50, TOT = 0.12;
  let stickId = null, mx = 0, my = 0;
  function stickSetzen(e) {
    let dx = e.clientX - mx, dy = e.clientY - my;
    const l = Math.hypot(dx, dy);
    if (l > WEG) { dx *= WEG / l; dy *= WEG / l; }
    knauf.style.transform = `translate(${dx}px,${dy}px)`;
    const roh = Math.min(1, l / WEG), staerke = roh < TOT ? 0 : (roh - TOT) / (1 - TOT);
    window.LF2.stick = staerke ? { seit: dx / (roh * WEG) * staerke, vor: -dy / (roh * WEG) * staerke } : null;
  }
  function stickLos() {
    stickId = null; window.LF2.stick = null;
    knauf.style.transform = ''; stick.style.left = stick.style.top = stick.style.bottom = '';
  }
  abschirmen(zone);
  zone.addEventListener('pointerdown', e => {
    if (stickId !== null) return;
    stickId = e.pointerId;
    try { zone.setPointerCapture(e.pointerId); } catch (_) {}
    // Mittelpunkt unter den Daumen legen, aber ganz im Bild lassen
    mx = Math.max(RADIUS + 6, e.clientX); my = Math.min(innerHeight - RADIUS - 6, e.clientY);
    stick.style.left = mx - RADIUS + 'px'; stick.style.top = my - RADIUS + 'px'; stick.style.bottom = 'auto';
    stickSetzen(e);
  });
  zone.addEventListener('pointermove', e => { if (e.pointerId === stickId) stickSetzen(e); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(t, e => { if (e.pointerId === stickId) stickLos(); });
  addEventListener('blur', stickLos);
  document.addEventListener('contextmenu', e => { if (e.target.closest?.('#handy, body > canvas')) e.preventDefault(); });

  // Halteknöpfe (gedrückt halten = Taste gedrückt halten)
  function knopf(id, code) {
    const el = document.getElementById(id);
    abschirmen(el);
    el.addEventListener('pointerdown', e => { try { el.setPointerCapture(e.pointerId); } catch (_) {} el.classList.add('an'); runter(code); });
    const los = () => { el.classList.remove('an'); hoch(code); };
    el.addEventListener('pointerup', los); el.addEventListener('pointercancel', los); el.addEventListener('lostpointercapture', los);
  }
  knopf('handySprung', 'Space');
  knopf('handyE', 'KeyE');
  // Protokoll, Diagramm und Glossar wirken auch bei offenem Fenster, deshalb liegen sie über den Fenstern
  for (const [id, code] of [['handyTab', 'Tab'], ['handyQ', 'KeyQ'], ['handyG', 'KeyG']]) {
    const el = document.getElementById(id);
    abschirmen(el);
    el.addEventListener('click', () => { runter(code); hoch(code); });
  }
  // Der orange Hinweis "Benutzen: ..." lässt sich auch antippen
  const hinweis = document.getElementById('hinweis');
  if (hinweis) hinweis.addEventListener('click', () => { runter('KeyE'); hoch('KeyE'); });

  // Fenster offen: Joystick loslassen, sonst läuft die Figur nach dem Schließen weiter
  setInterval(() => {
    const offen = ['panel', 'ebene'].some(id => { const el = document.getElementById(id); return el && el.style.display === 'flex'; });
    if (offen && stickId !== null) stickLos();
  }, 200);
})();
