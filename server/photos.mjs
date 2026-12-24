// The optional tool and photographer share a closed list of scene names.
import fs from 'node:fs';
import path from 'node:path';
import { dataDirectory } from './world.mjs';
import { rooms } from '../web/room/roam/plan.js';
import { stops } from '../web/room/life/routes.js';
import * as harbor from '../web/harbor/harbor-route.js';
import * as island from '../web/island/island-route.js';

export const tool = {
  name: 'room_see',
  description: '读取当前安排对应的预拍场景参考图。自主活动时位置未知。(Read a saved scene photo, not a live feed.)',
  inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
};

export const photoFolder = () => path.join(dataDirectory(), 'look');
const times = { day: '白天', dusk: '黄昏', night: '夜里' };
const places = {
  shrine: { name: '星落庭', route: globalThis.ShrineRoute, spots: globalThis.ShrineMap.anchors, hours: [14, 16.2, 21.5] },
  harbor: { name: '汐见港', route: harbor, spots: harbor.anchors, hours: [14, 17.5, 21.5] },
  island: { name: '星岛', route: island, spots: island.anchors, hours: [14, 17.5, 21.5] },
};

export function* scenes() {
  for (const [time, when] of Object.entries(times)) {
    for (const [id, room] of Object.entries(rooms)) {
      yield { file: `home-${id}-${time}.jpg`, caption: `家 · ${room.name} · ${when}`, url: `#${id}/${time}` };
    }
    const index = Object.keys(times).indexOf(time);
    for (const [place, { name, spots, hours }] of Object.entries(places)) {
      for (const [id, { label }] of Object.entries(spots)) {
        yield { file: `${place}-${id}-${time}.jpg`, caption: `${name} · ${label} · ${when}`,
          url: `${place}/?eye=${id}&hour=${hours[index]}` };
      }
    }
  }
}
const catalogue = new Map([...scenes()].map(scene => [scene.file, scene]));

export function reference({ home, outing, now }) {
  if (!home && !outing) throw Error('正在自主活动，网页里的实时位置未知。可以先选一个地方。');
  const hour = Number(new Intl.DateTimeFormat('en-GB', {
    timeZone: globalThis.XiaolouConfig.timeZone, hour: '2-digit', hourCycle: 'h23',
  }).format(now));
  const time = hour >= 6 && hour < 16 ? 'day' : hour >= 16 && hour < 19 ? 'dusk' : 'night';
  let place = 'home', spot = stops[home?.spot]?.place;
  if (outing) {
    place = outing.place;
    const { route, spots } = places[place];
    // Some paths cross unnamed waypoints. Only look ahead to the next named stop.
    spot = route.schedule(outing).find(p => p.end > now && Object.hasOwn(spots, p.to))?.to;
  }
  const scene = catalogue.get(`${place}-${spot}-${time}.jpg`);
  if (!scene) throw Error('这一段没有对应的预拍机位。');
  return scene;
}

export function see(world) {
  const { file, caption } = reference(world.view());
  const photo = path.join(photoFolder(), file);
  let data;
  try {
    if (!fs.lstatSync(photo).isFile()) throw Error();
    data = fs.readFileSync(photo);
  } catch {
    throw Error(`没有可读取的预拍图：${caption}（${file}）。`);
  }
  if (data[0] !== 0xff || data[1] !== 0xd8 || data[2] !== 0xff) throw Error('预拍图不是有效的 JPEG。');
  return [
    { type: 'text', text: `预拍参考图 · ${caption}。行进中可能显示下一站。位置、人物和天气可能与实时画面不同。` },
    { type: 'image', data: data.toString('base64'), mimeType: 'image/jpeg' },
  ];
}
