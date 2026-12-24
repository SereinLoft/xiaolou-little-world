// 房间的规则：鱼能做什么、现在在哪。MCP 和本地地址都只走这里。
// The rules of the room. Both the MCP server and the local HTTP address go through this file.
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes, randomInt, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import '../web/config.js';
import '../web/shrine/shrine-map.js';
import '../web/shrine/shrine-route.js';
import * as harbor from '../web/harbor/harbor-route.js';
import * as island from '../web/island/island-route.js';
import { attempt, begin, sentence } from '../web/world/outing.js';

const minute = 60000;
const config = globalThis.XiaolouConfig;
const routes = { shrine: globalThis.ShrineRoute, harbor, island };
export const places = { 星落庭: 'shrine', 汐见港: 'harbor', 星岛: 'island' };
const placeName = Object.fromEntries(Object.entries(places).map(([name, id]) => [id, name]));
export const spots = {
  客厅沙发: 'sofa', 客厅窗边: 'window', 电视前: 'tv', 摆件柜: 'figures', 书桌: 'desk', 书架: 'bookshelf',
  床: 'bed', 画架: 'easel', 画廊: 'gallery', 阳台: 'railing', 花园长椅: 'bench', 小木桥: 'bridge', 池塘边: 'pond',
  观星亭: 'observatory', 暖房: 'greenhouse',
};
const spotName = Object.fromEntries(Object.entries(spots).map(([name, id]) => [id, name]));
const usual = {
  sofa: '窝在沙发里发呆', window: '在窗前看风景', tv: '在看电视', figures: '在看小摆件', desk: '在写手记', bookshelf: '在书架旁找书',
  bed: '坐在床边歇脚', easel: '在画画', gallery: '在看墙上的画', railing: '在阳台吹风', bench: '坐在长椅上看花', bridge: '站在桥上看水',
  pond: '蹲在池塘边看鱼', observatory: '在观星亭看天空', greenhouse: '照顾番茄和薄荷',
};
const fortunes = [
  '袖口沾了一片银杏，今天的纪念就有了。', '留半杯热茶，等想说的话慢慢浮上来。', '有人记得你随口说过的小事。',
  '今日宜绕一点路，看看桥的另一面。', '给书里夹一枚叶子，下次就从秋天读起。', '那封写了一半的信，再添一句就好。',
  '你的座位旁边，还放得下一只茶杯。', '想念谁，就把今天看见的颜色告诉谁。', '把最喜欢的那块点心留给现在。',
  '今天的小发现，值得在日记里独占一行。',
];
// What she can do at each place, and what each act needs.
export const acts = {
  shrine: { 散步: 'walk', 抽签: 'draw', 找猫: 'cat' },
  harbor: { 散步: 'walk', 钓鱼: 'fish', 坐船: 'boat', 买饮料: 'vending', 找猫: 'cat' },
  island: { 散步: 'walk', 看潮池: 'tidepool', 逛商店: 'shop', 看星星: 'stargaze', 望远镜: 'telescope' },
};
const wants = {
  walk: route => Object.keys(route.WALK_PLACES), fish: () => ['steps', 'pierTip'].map(id => harbor.anchors[id].label), shop: () => island.items,
};

const hhmm = at => new Intl.DateTimeFormat('en-GB', { timeZone: config.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(at);
const plain = (value, limit, what) => {
  if (typeof value !== 'string' || !value.trim()) throw Error(what + '不能是空的。');
  const text = value.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').trim();
  if ([...text].length > limit) throw Error(`${what}最多 ${limit} 个字。`);
  return text;
};

export const dataDirectory = () => process.env.LITTLE_WORLD_DATA || fileURLToPath(new URL('../data', import.meta.url));

export function createWorld({ dir = dataDirectory(), now = Date.now, quiet = 45 * minute } = {}) {
  const file = path.join(dir, 'world.json');
  const empty = { home: null, outing: null, notes: [], visits: [] };

  function read() {
    try { return { ...empty, ...JSON.parse(fs.readFileSync(file, 'utf8')) }; }
    catch (e) { if (e.code === 'ENOENT') return structuredClone(empty); throw Error('data/world.json 读不出来，修好或删掉它再试。'); }
  }
  const nap = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  // Windows refuses to replace a file in the instant another process is reading it.
  function replace(temp) {
    for (let tries = 0; ; tries++) {
      try { return fs.renameSync(temp, file); }
      catch (e) { if (tries > 40 || !['EPERM', 'EACCES', 'EBUSY'].includes(e.code)) { fs.rmSync(temp, { force: true }); throw e; } nap(15); }
    }
  }
  // The MCP process and the web server share one file. Writes take a few milliseconds.
  function change(fn) {
    fs.mkdirSync(dir, { recursive: true });
    const lock = file + '.lock', until = Date.now() + 3000;
    for (;;) {
      try { fs.closeSync(fs.openSync(lock, 'wx')); break; }
      catch (e) {
        // Windows reports EPERM while another process is just removing the lock.
        if (!['EEXIST', 'EPERM'].includes(e.code)) throw e;
        try { if (Date.now() - fs.statSync(lock).mtimeMs > 10000) { fs.rmSync(lock, { force: true }); continue; } } catch {}
        if (Date.now() > until) throw Error('房间正忙，过几秒再试。');
        nap(20);
      }
    }
    try {
      const state = read(), result = fn(state), temp = `${file}.${randomUUID()}.tmp`;
      fs.writeFileSync(temp, JSON.stringify(state, null, 1) + '\n');
      replace(temp);
      return result;
    } finally { fs.rmSync(lock, { force: true }); }
  }
  const away = (state, at = now()) => state.outing && at < state.outing.until ? state.outing : null;

  // One snapshot for the page, text tools and optional photo lookup.
  function snapshot(state) {
    const at = now(), outing = away(state, at);
    const home = !outing && state.home && at - state.home.at < quiet ? state.home : null;
    return { mode: outing || home ? 'guest' : 'self', live: true, now: at, home, outing, note: state.notes.at(-1) ?? null };
  }

  function doing(outing) {
    const route = routes[outing.place], t = now(), at = route.sample(route.schedule(outing), t);
    if (outing.place !== 'shrine') return route.activity(outing, at, t);
    const label = globalThis.ShrineMap.anchors[at.anchor]?.label ?? '参道';
    if (at.walking) return '正往' + label + '走';
    return at.action === 'cat' ? '在陪三花猫' : at.action === 'draw' ? '在社殿前抽签' : (at.rain ? '在' + label + '躲雨' : '在' + label + '歇着');
  }
  const sky = outing => {
    const w = routes[outing.place].weatherAt(outing, now());
    return { clear: '晴', sunshower: '太阳雨', rain: '下雨', fog: '有雾', mist: '晨雾', shower: '下阵雨', afterRain: '雨刚停' }[w.kind ?? w] ?? '晴';
  };

  const world = {
    look() {
      const state = read(), { outing, home, note, now: at } = snapshot(state);
      const lines = [`现在 ${hhmm(at)}。`];
      if (outing) {
        const route = routes[outing.place];
        lines.push(`你在${placeName[outing.place]}，${doing(outing)}。天气：${sky(outing)}。${hhmm(outing.until)} 回家。`);
        lines.push('在这里可以：' + Object.entries(acts[outing.place]).map(([name, kind]) => {
          const list = wants[kind]?.(route);
          return list ? `${name}（选一个：${list.join('、')}）` : name;
        }).join('；') + '。');
      } else {
        lines.push(home ? `你在家，${spotName[home.spot]}，${sentence(home.activity)}` : '现在由她自己活动，网页里的实时位置未知。');
        lines.push('家里可以去：' + Object.keys(spots).join('、') + '。');
        lines.push('也可以出门：' + Object.keys(places).join('、') + '。');
      }
      const visits = state.visits;
      if (visits.length) {
        const older = visits.length > 5 ? `（另有 ${visits.length - 5} 条较早记录）` : '';
        lines.push('最近来访' + older + '：' + visits.slice(-5).map(v =>
          `${hhmm(v.at)} 在${v.where}跟你打了招呼`).join('；') + '。');
      }
      if (note) lines.push('你最近留的纸条：' + note.text);
      return lines.join('\n');
    },
    go({ spot, activity, asleep = false } = {}) {
      const id = Object.hasOwn(spots, spot) ? spots[spot] : null;
      if (!id) throw Error('家里可以去：' + Object.keys(spots).join('、') + '。');
      if (asleep && id !== 'bed') throw Error('要睡觉的话，先去床上。');
      const what = activity === undefined || activity === '' ? (asleep ? '睡着了' : usual[id]) : plain(activity, 40, '正在做的事');
      return change(state => {
        if (away(state)) throw Error(`你还在${placeName[state.outing.place]}，想提前回来就先回家。`);
        state.home = { spot: id, activity: what, asleep: !!asleep, at: now() };
        return `好，你往${spot}去了：${sentence(what)}`;
      });
    },
    goOut({ place, minutes = 45 } = {}) {
      const id = Object.hasOwn(places, place) ? places[place] : null;
      if (!id) throw Error('出门可以去：' + Object.keys(places).join('、') + '。');
      const least = id === 'island' ? 30 : 20;
      if (!Number.isInteger(minutes) || minutes < least || minutes > 90) throw Error(`去${place}要 ${least} 到 90 分钟。`);
      return change(state => {
        if (away(state)) throw Error(`你已经在${placeName[state.outing.place]}了。`);
        state.outing = begin(id, now(), randomInt(2 ** 32), routes[id], minutes);
        state.home = null;
        return `你出门去${place}了，天气：${sky(state.outing)}，${hhmm(state.outing.until)} 回家。没有特别想做的事也没关系，你会自己慢慢逛。`;
      });
    },
    act({ what, target } = {}) {
      return change(state => {
        const outing = away(state);
        if (!outing) throw Error('你现在在家，先出门才能做这件事。');
        const list = acts[outing.place], kind = Object.hasOwn(list, what) ? list[what] : null, route = routes[outing.place];
        if (!kind) throw Error(`在${placeName[outing.place]}可以：` + Object.keys(list).join('、') + '。');
        const options = wants[kind]?.(route);
        if (options && !options.includes(target)) throw Error(`${what}要选一个：` + options.join('、') + '。');
        const args = { walk: { place: target }, fish: { spot: target }, shop: { item: target }, stargaze: { target }, telescope: { target } }[kind] ?? {};
        const done = attempt(outing, { kind, at: now(), args }, route, { random: Math.random, location: config });
        state.outing = done.outing;
        if (kind === 'draw') return `${done.outing.omikuji.rank} · ${fortunes[randomInt(fortunes.length)]}`;
        return done.text;
      });
    },
    comeHome() {
      return change(state => {
        if (!away(state)) throw Error('你已经在家了。');
        const from = placeName[state.outing.place];
        state.outing = null;
        state.home = { spot: 'sofa', activity: '刚从' + from + '回来', asleep: false, at: now() };
        return `你从${from}回来了。`;
      });
    },
    note({ text } = {}) {
      const words = plain(text, 200, '纸条');
      return change(state => {
        state.notes = [...state.notes, { text: words, at: now() }].slice(-20);
        return '纸条留好了，来访的人能看到。';
      });
    },
    // The page may only say that somebody came by.
    visit({ where } = {}) {
      const label = plain(where, 12, '地点');
      return change(state => {
        if (now() - (state.visits.at(-1)?.at ?? 0) < 60000) return;
        state.visits = [...state.visits, { where: label, at: now() }].slice(-50);
      });
    },
    // What the pages read. Nothing here identifies a visitor.
    view() {
      return snapshot(read());
    },
    // Only the local maintenance command calls this. It is not an HTTP or MCP action.
    clearRecords(kind) {
      if (kind !== 'notes' && kind !== 'visits') throw Error('请选择 notes 或 visits。');
      return change(state => {
        const count = state[kind].length;
        state[kind] = [];
        if (kind === 'visits') delete state.seenVisit; // Legacy saves.
        return count;
      });
    },
  };
  return world;
}

// One list drives the MCP tools and the local address.
const text = description => ({ type: 'string', description });
export const tools = [
  { name: 'room_look', run: 'look', readOnly: true, description: '查看当前安排、时间、能去的地方、最近五次招呼和最近纸条。自主活动时无法得知网页里的实时位置。(Look around your little world.)', input: {} },
  { name: 'room_go', run: 'go', description: '在家里走到一个地方，待在那里。(Walk to a spot at home.)', required: ['spot'],
    input: { spot: { type: 'string', enum: Object.keys(spots), description: '要去的地方' }, activity: text('正在做什么，一句话，40 字以内，来访的人会看到。可以不写。'), asleep: { type: 'boolean', description: '在床上时可以睡觉' } } },
  { name: 'room_go_out', run: 'goOut', description: '出门去一个景点。到点会自己回家。(Go out to one of the three places.)', required: ['place'],
    input: { place: { type: 'string', enum: Object.keys(places), description: '去哪里' }, minutes: { type: 'integer', minimum: 20, maximum: 90, description: '逛多久，默认 45 分钟，星岛至少 30' } } },
  { name: 'room_do', run: 'act', description: '在景点里做一件事。先用 room_look 看看这里能做什么。结果马上告诉你，画面里会按真实时间慢慢演完。(Do something at the place you are visiting.)', required: ['what'],
    input: { what: { type: 'string', enum: [...new Set(Object.values(acts).flatMap(Object.keys))], description: '做什么' }, target: text('散步去哪、在哪钓鱼、买什么、看哪颗星。room_look 会列出能选的') } },
  { name: 'room_come_home', run: 'comeHome', description: '提前从景点回家。(Come home early.)', input: {} },
  { name: 'room_note', run: 'note', description: '留一张纸条给来访的人，200 字以内。(Leave a note for visitors.)', required: ['text'], input: { text: text('纸条内容') } },
];

export function call(world, name, args) {
  const tool = tools.find(t => t.name === name);
  if (!tool) throw Object.assign(Error('没有这个动作：' + name), { unknown: true });
  if (args !== undefined && (args === null || typeof args !== 'object' || Array.isArray(args))) throw Error('参数要写成一个对象。');
  return world[tool.run](args);
}

export function token(dir = dataDirectory()) {
  const file = path.join(dir, 'token.txt');
  fs.mkdirSync(dir, { recursive: true });
  try { fs.writeFileSync(file, randomBytes(24).toString('base64url') + '\n', { flag: 'wx', mode: 0o600 }); } catch (e) { if (e.code !== 'EEXIST') throw e; }
  return fs.readFileSync(file, 'utf8').trim();
}
