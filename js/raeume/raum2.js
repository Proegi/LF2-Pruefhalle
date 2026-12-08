(() => {
const THREE = window.THREE;
// Raum 2: Platzhalter. Hier entstehen Aufbau und Aufgabe dieses Raums.
// Alles über ctx bauen (ctx.box, ctx.station, ctx.schild, ctx.zeigePanel, ctx.fortschritt).
function aufbauen(ctx) {
  const { mitte } = ctx;
  ctx.station({
    x: mitte.x, z: mitte.z, titel: 'Raum 2 untersuchen',
    aktion() {
      ctx.zeigePanel('<h2>Raum 2</h2><p>Dieser Raum ist noch im Bau.</p>');
    },
  });
}
window.LF2.raeume.raum2 = { aufbauen };
})();
