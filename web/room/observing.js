// A single clock for the room, the scheduler and the words returned by the tools.
// The existing island implementation works directly in UTC milliseconds.
import '../config.js';
import '../island/island-config.js';
import {gardenArt} from '../garden.js';

export const SITE=Object.freeze({lat:XiaolouConfig.lat,lon:XiaolouConfig.lon});
export const DECK=.142, SEAT=DECK+.407;
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>x*x*(3-2*x);
export const elevation=now=>globalThis.IslandClock.solarAltitude(now,SITE.lat,SITE.lon);
export function sunlight(now) {
  const angle=elevation(now);
  const stars=smooth(clamp((-.833-angle)/5.167));
  const daylight=smooth(clamp((angle+4)/11));
  const period=angle>=3?'day':angle<=-6?'night':'dusk';
  return {angle,stars,daylight,period,raised:angle<=-5.5};
}
export const afterDark=now=>elevation(now)<-.833&&elevation(now-3600000)<-.833;
export function chairPlace(){
  const [x,z]=gardenArt.path.pad;
  return [x+.213,z-.31];
}
export function platformAt(x,z) {
  const [cx,cz]=gardenArt.path.pad;
  return DECK*smooth(clamp((1.55-Math.hypot(x-cx,z-cz))/.19));
}
