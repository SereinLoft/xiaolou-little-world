export const seasons = Object.freeze({ spring: '春天', summer: '夏天', autumn: '秋天', winter: '冬天' });
export const weathers = Object.freeze({ clear: '晴天', cloudy: '阴天', rain: '下雨', snow: '下雪' });
export const gardenDefault = Object.freeze({ season: 'winter', weather: 'snow' });

export function gardenFacts(state) {
  return {
    season: typeof state?.season === 'string' && Object.hasOwn(seasons,state.season) ? state.season : gardenDefault.season,
    weather: typeof state?.weather === 'string' && Object.hasOwn(weathers,state.weather) ? state.weather : gardenDefault.weather,
  };
}

export const DAY = 86400000, HYDRATED = 2.5 * DAY;
export const stages = Object.freeze(['种子', '发芽', '幼苗', '开花', '青果', '红果']);
export const tendActions = Object.freeze(['plant_tomato', 'pick_tomato', 'pinch_mint', 'build_snowman', 'rake_leaves']);
const time = v => Number.isSafeInteger(v) && v >= 0 ? v : null;

// A public view is always built from known fields. The stored document can have
// additional data from other versions. Never round-trip it through this view.
export function gardenView(saved) {
  const view = gardenFacts(saved), p = saved?.plants;
  if (p && typeof p === 'object') {
    const t = p.tomato, m = p.mint;
    view.plants = {
      tomato: { plantedAt: time(t?.plantedAt), wateredAt: time(t?.wateredAt),
        grownMs: time(t?.grownMs) ?? 0, pickedAt: time(t?.pickedAt), harvests: time(t?.harvests) ?? 0 },
      mint: { pinchedAt: time(m?.pinchedAt), wateredAt: time(m?.wateredAt) },
      ownerWateredAt: time(p.ownerWateredAt)
    };
  }
  if (saved && Object.hasOwn(saved, 'snowman')) {
    const stamp = time(saved.snowman?.builtAt);
    view.snowman = stamp !== null && view.season === 'winter' ? { builtAt: stamp } : null;
  }
  if (time(saved?.rakedAt) !== null) view.rakedAt = saved.rakedAt;
  if(Array.isArray(saved?.observatoryNotes))view.observatoryNotes=saved.observatoryNotes.slice(-10)
    .filter(n=>time(n?.at)!==null&&typeof n?.text==='string'&&[...n.text].length<=80)
    .map(n=>({at:n.at,text:n.text}));
  return view;
}

export function plantsAt(saved, now) {
  const g = gardenView(saved), t = g.plants?.tomato, m = g.plants?.mint;
  const planted = t?.plantedAt != null;
  const since = stamp => stamp == null ? Infinity : Math.max(0, now - stamp);
  const dryMs = planted ? since(t.wateredAt ?? t.plantedAt) : 0;
  // Only one open interval. On each watering fold its moist part into grownMs.
  const grownMs = planted ? Math.min(7 * DAY, t.grownMs + Math.min(dryMs, HYDRATED)) : 0;
  const stage = planted ? [1, 2, 4, 5, 7].filter(d => grownMs >= d * DAY).length : -1;
  const pinched = since(m?.pinchedAt);
  return {
    planted, stage, label: stages[stage] ?? (t?.harvests ? '已采摘' : '还没播种'), grownMs,
    wilt: dryMs > HYDRATED, harvests: t?.harvests ?? 0,
    mint: pinched >= 3 * DAY ? 2 : pinched >= DAY ? 1 : 0,
    tea: pinched < 2 * 3600000, dewy: since(m?.wateredAt) < 2 * 3600000,
    snowman: !!g.snowman, raked: g.season === 'autumn' && since(g.rakedAt) < DAY
  };
}

export function plantLine(garden, now) {
  const p = plantsAt(garden, now);
  return '樱桃番茄' + (p.planted ? '到了' + p.label + '期，' + (p.wilt ? '叶子蔫了，生长暂停' : '没有蔫') : p.label)
    + '，一共摘了' + p.harvests + '次。薄荷' + ['剪得矮矮的', '长到盆沿', '冒出盆沿了'][p.mint]
    + (p.dewy ? '，叶子上还有水珠' : '') + '。' + (p.tea ? '桌上有一杯薄荷茶。' : '');
}
export function gardenLine(garden, now) {
  const { season, weather } = gardenFacts(garden), p = plantsAt(garden, now);
  return '院子里是' + seasons[season] + '，' + weathers[weather] + '。' + plantLine(garden, now)
    + (p.snowman ? '雪人在小路旁。' : '院子里没有雪人。') + (p.raked ? '落叶拢成了一堆。' : '');
}
