// Her outings without an AI: many seeds and hours, three time zones.
import assert from 'node:assert/strict';
import test from 'node:test';
globalThis.XiaolouConfig = { timeZone: 'Asia/Shanghai', lat: 31.23, lon: 121.47 };
await import('../web/shrine/shrine-map.js');
await import('../web/shrine/shrine-route.js');
const harbor = await import('../web/harbor/harbor-route.js');
const island = await import('../web/island/island-route.js');
const { begin, play, places } = await import('../web/world/outing.js');
const routes = { shrine: globalThis.ShrineRoute, harbor, island };
const minute = 60000, day0 = Date.UTC(2026, 5, 10);

for (const place of places) test(place + ': continuous walks, something to do, home on time', () => {
  const route = routes[place], did = {};
  for (let n = 0; n < 72; n++) {
    const start = day0 + n * 5.3 * 60 * minute, seed = Math.imul(n + 1, 0x9e3779b1) >>> 0;
    const base = begin(place, start, seed, route), late = play(base, base.until, route, XiaolouConfig);
    assert.deepEqual(late, play(base, base.until, route, XiaolouConfig), 'the same seed gives the same outing');
    const list = place === 'shrine' ? [late.omikuji && 'draw', late.cat && 'cat', ...(late.walks ?? []).map(() => 'walk')].filter(Boolean) : late.actions.map(a => a.kind);
    for (const k of list) did[k] = (did[k] ?? 0) + 1;
    assert(list.length, 'an outing with nothing in it: ' + seed);
    const rows = route.schedule(late);
    assert.equal(rows[0].start, start);
    assert(Math.abs(rows.at(-1).end - base.until) < 1);
    for (let i = 1; i < rows.length; i++) assert(Math.abs(rows[i].start - rows[i - 1].end) < 1e-6, 'a gap in time');
    // What the page shows now must not change what it has already shown.
    for (const m of [2, 9, 17, 26]) {
      const t = start + m * minute, seen = route.sample(route.schedule(play(base, t, route, XiaolouConfig)), t), later = route.sample(rows, t);
      const at = p => p.pos ?? [p.x, p.y, p.z];
      assert(Math.hypot(...at(seen).map((v, i) => v - at(later)[i])) < .02, `${place} ${seed} moved at minute ${m}`);
    }
  }
  console.log(place, JSON.stringify(did));
  assert(Object.keys(did).length >= 3);
});
