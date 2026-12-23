// 没有连接 AI 时，小楼自己出门逛的安排。
// Her own outings when no AI is connected. Everything follows from the seed and the start time,
// so reloading a page shows the same walk. No DOM and no wall clock here.
const minute = 60000;
// An AI writes its own words, with or without a full stop.
export const sentence = text => /[。.！!？?…~～]$/.test(text) ? text : text + '。';
const lengths = { shrine: [40, 55], harbor: [40, 60], island: [50, 70] };
export const places = Object.keys(lengths);

function dice(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
function shuffle(list, roll) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const pick = (list, roll) => list[Math.floor(roll() * list.length)];

export function begin(place, startedAt, seed, route, minutes) {
  const [least, most] = lengths[place];
  minutes ??= least + Math.floor(dice(seed ^ 0x51ed270b)() * (most - least + 1));
  const outing = { place, startedAt, until: startedAt + minutes * minute, seed: seed >>> 0, routeVersion: 3 };
  if (place !== 'shrine') outing.actions = [];
  outing.weather = route.rainFor(outing);
  return outing;
}

// What she feels like doing, in order, with the minute she decides on each.
export function wishes(outing, route) {
  const { place, seed, startedAt } = outing, roll = dice(seed);
  let kinds;
  if (place === 'harbor') kinds = shuffle(['vending', 'boat', 'cat', 'fish', 'fish'], roll);
  else if (place === 'shrine') kinds = shuffle(['draw', 'cat', 'walk', 'walk'], roll);
  else {
    const night = route.periodAt(startedAt + 8 * minute) === 'night';
    kinds = night ? shuffle(['stargaze', 'stargaze', 'telescope', 'shop'], roll) : shuffle(['tidepool', 'shop', 'telescope', 'walk'], roll);
  }
  // The crossing to the island takes the first minutes.
  let after = (place === 'island' ? 4 : 1.5) + roll() * 2;
  return kinds.map(kind => {
    const wish = { kind, at: startedAt + Math.round(after * minute), args: {} };
    if (kind === 'fish') wish.args.spot = route.anchors[pick(['steps', 'pierTip'], roll)].label;
    if (kind === 'walk') wish.args.place = pick(Object.keys(route.WALK_PLACES), roll);
    if (kind === 'shop') wish.args.item = pick(route.items, roll);
    after += 6 + roll() * 4;
    return wish;
  });
}

// The shrine keeps its visits as separate fields rather than one list of actions.
function atShrine(c, { kind, at, args }, route, random) {
  if (at >= c.until - 3 * minute) throw Error('快到回家的时间了，来不及了。');
  if (kind === 'draw') {
    if (c.omikuji) throw Error('这次已经抽过签了。');
    const n = random() * 100, rank = n < 12 ? '大吉' : n < 34 ? '吉' : n < 56 ? '中吉' : n < 82 ? '小吉' : '末吉';
    return { outing: { ...c, omikuji: { rank, at } }, text: rank };
  }
  if (kind === 'cat') {
    if (c.cat) throw Error('这次已经陪过三花了。');
    const next = { ...c, cat: { at } };
    if (!route.schedule(next).some(p => p.action === 'cat' || p.rainCat)) throw Error('快到回家的时间了，今天来不及去找三花了。');
    return { outing: next, text: '三花从廊柱后面探出头来。你往它那边走去，它会挨着你坐一会儿。' };
  }
  const id = route.WALK_PLACES[args.place], walks = c.walks ?? [];
  if (!id) throw Error('请选一个能去的地方。');
  if (walks.length >= 4) throw Error('这一趟已经改过 4 次路了，剩下的就跟着路线慢慢走吧。');
  if (route.raining(c, at) && !route.SHELTERS.includes(route.SHELTER_FOR[id] ?? id)) throw Error('外面还在下雨，先去檐廊或画室躲一会儿吧。');
  const next = { ...c, walks: [...walks, { at, place: id }] };
  if (!route.schedule(next).some(p => p.walkIndex === walks.length)) throw Error('走到那里再回来就来不及了。');
  return { outing: next, text: '你往' + args.place + '走去，会在那里待一会儿。' };
}

// One thing she does on the way. Throws, with a reason to tell her, when it cannot be done.
export function attempt(outing, wish, route, { random, location }) {
  if (outing.place === 'shrine') return atShrine(outing, wish, route, random);
  const next = structuredClone(outing);
  const { text } = route.request(next, wish.kind, wish.args, wish.at, location);
  return { outing: next, text };
}

// The outing as it stands at `now`: only wishes that have already happened are part of it.
export function play(outing, now, route, location) {
  let c = structuredClone(outing);
  const random = dice(outing.seed ^ 0x2c1b3c6d);
  for (const wish of wishes(outing, route)) {
    if (wish.at > now || wish.at >= c.until) break;
    // Rain, closing time or a star below the horizon: she simply drops that idea.
    try { c = attempt(c, wish, route, { random, location }).outing; } catch {}
  }
  return c;
}
