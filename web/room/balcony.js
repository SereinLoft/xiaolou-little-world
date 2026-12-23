import { gardenArt } from '../garden.js';

export function buildBalcony({box,plant},spots,{livingWidth,front,left}) {
  const [railX, railZ] = spots.balcony.railing, railLength = livingWidth - .64, rail = gardenArt.colors.rail;
  // Keep the actual deck clear for the woven rug and planking.
  const railL = railX + .38 - railLength / 2, railR = railL + railLength, gap = gardenArt.steps.gap / 2;
  const railFront = front - gardenArt.steps.railInset;
  for (const y of [.13, .77]) for (const [a,b] of [[railL,railX-gap],[railX+gap,railR]])
    box(b-a, .065, .085, (a+b)/2, y, railFront, rail, .017);
  for (let x = left + .43; x < left + livingWidth - .28; x += .32) {
    if (Math.abs(x-railX) < gap+.0185) continue;
    box(.037, .75, .044, x, .38, railFront, rail, .007);
  }
  plant(left + .75, railZ - .23);
  // The east end is now a sheltered seat.
}
