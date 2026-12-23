// 所有页面都从这里知道小楼在哪、在做什么。
// Every page asks here where she is. state.json says who decides: a connected AI ("guest"), or she herself
// ("self"). By herself she comes along to the place you are visiting, and goes home again when you do.
import { begin, play } from './outing.js';

const key = 'xiaolou.outing.1', rest = 2 * 60000;
let current = null;

function remember(place) {
  if (current) return;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.place === place && Number.isFinite(saved.startedAt) && Number.isFinite(saved.until) && Number.isInteger(saved.seed)) current = saved;
  } catch {} // Storage is optional.
}

// A static host always serves the same "self" file, so it is read once. The local server marks its answers `live`.
let settled = null;
export async function presence() {
  if (settled) return settled;
  const res = await fetch(new URL('../state.json', import.meta.url), { cache: 'no-store', signal: AbortSignal.timeout(6500) }).catch(e => {
    if (location.protocol === 'file:') return null;
    throw e;
  });
  const state = res?.ok ? await res.json() : { mode: 'self' };
  if (!state.live) settled = state;
  return state;
}
const name = () => globalThis.XiaolouConfig.name;
const labels = { shrine: '星落庭', harbor: '汐见港', island: '星岛' };
export const until = at => new Intl.DateTimeFormat('en-GB', { timeZone: XiaolouConfig.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(at);
export const awayText = outing => `${name()}去${labels[outing.place]}了，大概 ${until(outing.until)} 回家。`;

export async function greet(where) {
  if (!(await presence()).live) return;
  await fetch(new URL('../api/visit', import.meta.url), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ where }) });
}

// { outing } while she is at this place, otherwise { message } to show instead.
export async function outingAt(place, route) {
  const state = await presence();
  if (state.mode === 'guest') {
    if (state.outing?.place === place) return { outing: state.outing };
    return { message: state.outing ? awayText(state.outing) : `${name()}现在在家` };
  }
  const outing = ownOuting(place, route);
  return outing ? { outing } : { message: `${name()}回家歇一会儿，等等再来` };
}

function ownOuting(place, route) {
  const now = Date.now();
  remember(place);
  // She has a short rest at home between two outings to the same place.
  if (!current || now >= current.until + rest || now < current.startedAt) {
    // On a first visit she is already a few steps ahead.
    current = begin(place, current ? now : now - 40000, crypto.getRandomValues(new Uint32Array(1))[0], route);
    try { localStorage.setItem(key, JSON.stringify(current)); } catch {}
  }
  return now < current.until ? play(current, now, route, globalThis.XiaolouConfig) : null;
}

export function comeHome() {
  try { localStorage.removeItem(key); } catch {}
}
