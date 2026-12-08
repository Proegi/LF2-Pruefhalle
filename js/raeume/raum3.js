// Raum 3: Platzhalter. Hier entstehen Aufbau und Aufgabe dieses Raums.
// Alles über ctx bauen (ctx.box, ctx.station, ctx.schild, ctx.zeigePanel, ctx.fortschritt).
export function aufbauen(ctx) {
  const { mitte } = ctx;
  ctx.station({
    x: mitte.x, z: mitte.z, titel: 'Raum 3 untersuchen',
    aktion() {
      ctx.zeigePanel('<h2>Raum 3</h2><p>Dieser Raum ist noch im Bau.</p>');
    },
  });
}
