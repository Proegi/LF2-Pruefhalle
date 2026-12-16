(() => {
// Raum 3: Zeit-Strom-Bereiche bei Wechselstrom 50 Hz, vereinfacht nach DIN IEC/TS 60479-1, selbst gezeichnet.
// Logarithmische Achsen: Strom 0,1 mA bis 10 000 mA, Einwirkdauer 10 ms bis 10 000 ms.
// Kurve a: 0,5 mA (Wahrnehmbarkeit), Kurve b: Loslassgrenze, Kurve c1: Beginn Herzkammerflimmern.

const B = 1100, H = 760;
const L = 110, R = 1060, O = 70, U = 670;           // Zeichenfläche
const IMIN = 0.1, IMAX = 10000, TMIN = 10, TMAX = 10000;
const px = (i) => L + (Math.log10(i) - Math.log10(IMIN)) / (Math.log10(IMAX) - Math.log10(IMIN)) * (R - L);
const py = (t) => U - (Math.log10(t) - Math.log10(TMIN)) / (Math.log10(TMAX) - Math.log10(TMIN)) * (U - O);

// Kurvenpunkte [Strom in mA, Zeit in ms]
const KURVE_A = [[0.5, TMIN], [0.5, TMAX]];
const KURVE_B = [[200, TMIN], [100, 60], [50, 200], [25, 500], [15, 1000], [12, 2000], [10.5, 5000], [10, TMAX]];
const KURVE_C1 = [[500, TMIN], [500, 100], [200, 300], [100, 500], [50, 1000], [42, 3000], [40, TMAX]];

function zeichne(c) {
  c.width = B; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, B, H);
  g.font = 'bold 26px Segoe UI, Arial'; g.fillStyle = '#004993'; g.textAlign = 'center';
  g.fillText('Zeit-Strom-Bereiche bei Wechselstrom 50 Hz (vereinfacht nach DIN IEC/TS 60479-1)', B / 2, 40);

  // Flächen
  const flaeche = (links, rechts, farbe) => {
    g.beginPath();
    links.forEach(([i, t], k) => k ? g.lineTo(px(i), py(t)) : g.moveTo(px(i), py(t)));
    [...rechts].reverse().forEach(([i, t]) => g.lineTo(px(i), py(t)));
    g.closePath(); g.fillStyle = farbe; g.fill();
  };
  const RAND_L = [[IMIN, TMIN], [IMIN, TMAX]], RAND_R = [[IMAX, TMIN], [IMAX, TMAX]];
  flaeche(RAND_L, KURVE_A, '#e3f2e1');
  flaeche(KURVE_A, KURVE_B, '#fff6cc');
  flaeche(KURVE_B, KURVE_C1, '#ffe0bf');
  flaeche(KURVE_C1, RAND_R, '#f8c9c4');

  // Gitter
  g.strokeStyle = '#c8c8c8'; g.lineWidth = 1; g.font = '18px Segoe UI, Arial'; g.fillStyle = '#202020';
  for (let e = -1; e <= 4; e++) for (const f of [1, 2, 5]) {
    const i = f * 10 ** e; if (i < IMIN || i > IMAX) continue;
    g.beginPath(); g.moveTo(px(i), O); g.lineTo(px(i), U); g.stroke();
    g.textAlign = 'center'; g.fillText(String(i).replace('.', ','), px(i), U + 24);
  }
  for (let e = 1; e <= 4; e++) for (const f of [1, 2, 5]) {
    const t = f * 10 ** e; if (t < TMIN || t > TMAX) continue;
    g.beginPath(); g.moveTo(L, py(t)); g.lineTo(R, py(t)); g.stroke();
    g.textAlign = 'right'; g.fillText(String(t).replace(/\B(?=(\d{3})+$)/, ' '), L - 8, py(t) + 6);
  }
  g.strokeStyle = '#202020'; g.lineWidth = 2; g.strokeRect(L, O, R - L, U - O);
  g.font = 'bold 20px Segoe UI, Arial'; g.textAlign = 'center';
  g.fillText('Strom durch den Körper in mA', (L + R) / 2, U + 56);
  g.save(); g.translate(30, (O + U) / 2); g.rotate(-Math.PI / 2); g.fillText('Einwirkdauer in ms', 0, 0); g.restore();

  // Kurven
  const kurve = (p, name, beschr) => {
    g.beginPath(); p.forEach(([i, t], k) => k ? g.lineTo(px(i), py(t)) : g.moveTo(px(i), py(t)));
    g.strokeStyle = '#202020'; g.lineWidth = 3; g.stroke();
    const [i, t] = p[p.length - 1];
    g.font = 'bold 20px Segoe UI, Arial'; g.fillStyle = '#202020'; g.textAlign = 'left';
    g.fillText(name, px(i) + 6, py(t) + 22);
  };
  kurve(KURVE_A, 'a'); kurve(KURVE_B, 'b'); kurve(KURVE_C1, 'c1');

  // Bereichsnamen
  g.font = 'bold 30px Segoe UI, Arial'; g.fillStyle = '#202020'; g.textAlign = 'center';
  g.fillText('AC-1', px(0.2), py(400));
  g.fillText('AC-2', px(2.5), py(400));
  g.fillText('AC-3', px(30), py(3000));
  g.fillText('AC-4', px(1500), py(400));

  return c;
}

// Legende unter dem Bild als HTML (gut lesbar, auch auf dem Handy)
const LEGENDE = `<table style="border-collapse:collapse;font-size:14px;margin-top:6px">
  <tr><td style="background:#e3f2e1;width:18px;border:1px solid #999"></td><td style="padding:2px 8px">AC-1: nicht wahrnehmbar</td></tr>
  <tr><td style="background:#fff6cc;border:1px solid #999"></td><td style="padding:2px 8px">AC-2: wahrnehmbar, Loslassen noch möglich</td></tr>
  <tr><td style="background:#ffe0bf;border:1px solid #999"></td><td style="padding:2px 8px">AC-3: Muskelverkrampfung, Loslassen nicht mehr möglich</td></tr>
  <tr><td style="background:#f8c9c4;border:1px solid #999"></td><td style="padding:2px 8px">AC-4: Herzkammerflimmern bis Herz- und Atemstillstand</td></tr></table>`;

let bild = null;
function bildUrl() { if (!bild) bild = zeichne(document.createElement('canvas')).toDataURL('image/png'); return bild; }
function html() { return `<img src="${bildUrl()}" alt="Zeit-Strom-Bereiche" style="width:100%;max-width:900px;border:1px solid #dadada">${LEGENDE}`; }

window.LF2.r3 = window.LF2.r3 || {};
window.LF2.r3.diagramm = { zeichne, html };
})();
