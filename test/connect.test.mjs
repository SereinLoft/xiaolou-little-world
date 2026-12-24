// A connected AI: the rules, both ways in, and what the page does with it.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createWorld, places, spots, token, tools } from '../server/world.mjs';
import { routine } from '../web/room/life/routine.js';
import { stops } from '../web/room/life/routes.js';

const root = fileURLToPath(new URL('..', import.meta.url)), minute = 60000;
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'little-world-'));

test('at home, out and back, then left alone', () => {
  let t = Date.UTC(2026, 5, 10, 9);
  const world = createWorld({ dir: temp(), now: () => t });
  assert.equal(world.view().mode, 'self');
  assert.match(world.go({ spot: '书桌', activity: '在给\n朋友写信' }), /书桌/);
  assert.deepEqual({ ...world.view().home, at: 0 }, { spot: 'desk', activity: '在给 朋友写信', asleep: false, at: 0 });
  assert.match(world.go({ spot: '阳台', activity: '看天色慢慢暗下来。' }), /暗下来。$/, 'one full stop, whoever wrote it');
  assert.throws(() => world.go({ spot: '书桌', asleep: true }), /床/);
  assert.throws(() => world.go({ spot: '__proto__' }), /可以去/);
  assert.throws(() => world.act({ what: '钓鱼' }), /先出门/);
  world.visit({ where: '书房' });
  assert.match(world.look(), /书房跟你打了招呼/);
  const again = world.look();
  assert.match(again, /书房跟你打了招呼/, 'reading is repeatable');
  assert.match(again, /暗下来。\n/);
  t += 46 * minute;
  assert.equal(world.view().mode, 'self', 'a quiet AI hands her back');
  for (const place of Object.keys(places)) {
    assert.throws(() => world.goOut({ place, minutes: 10 }), /分钟/);
    world.goOut({ place, minutes: 60 });
    assert.equal(world.view().outing.place, places[place]);
    assert.throws(() => world.go({ spot: '床' }), /提前回来/);
    t += 50 * minute;
    assert.equal(world.view().mode, 'guest', 'an outing runs to its end');
    assert.match(world.look(), new RegExp(place));
    t += 11 * minute;
    assert.equal(world.view().mode, 'self');
  }
  assert.throws(() => world.note({ text: 'x'.repeat(201) }), /200/);
  world.note({ text: '晚点回来' });
  assert.equal(world.view().note.text, '晚点回来');
});

test('every act works somewhere', () => {
  let t = Date.UTC(2026, 5, 10, 14), dir = temp();
  const world = createWorld({ dir, now: () => t });
  for (const [place, list] of Object.entries({ 星落庭: [['散步', '圆池'], ['抽签'], ['找猫']], 汐见港: [['钓鱼', '堤头'], ['坐船'], ['买饮料']], 星岛: [['看潮池'], ['逛商店', '金平糖']] })) {
    let done = 0;
    for (let n = 0; n < 6 && !done; n++) { // Rain may forbid some of them; another day is dry.
      world.goOut({ place, minutes: 90 });
      done = list.every(([what, target]) => {
        const options = world.look().match(new RegExp(what + '（选一个：([^）]+)）'))?.[1].split('、');
        t += 9 * minute;
        try { return !!world.act({ what, target: options ? (options.includes(target) ? target : options[0]) : undefined }); } catch { return false; }
      });
      t += 91 * minute;
    }
    assert(done, place);
  }
});

test('two processes writing at once lose nothing', async () => {
  const dir = temp(), code = `import {createWorld} from ${JSON.stringify(new URL('../server/world.mjs', import.meta.url).href)};const w=createWorld({dir:process.argv[1]});for(let i=0;i<8;i++)w.note({text:process.argv[2]+i})`;
  await Promise.all(['a', 'b'].map(n => new Promise((ok, no) => spawn(process.execPath, ['--input-type=module', '-e', code, dir, n], { stdio: 'inherit' }).on('exit', c => c ? no(Error('exit ' + c)) : ok()))));
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'world.json'))).notes.length, 16);
});

test('MCP: the older handshake and the 2026-07-28 revision', async () => {
  const child = spawn(process.execPath, [path.join(root, 'server/mcp.mjs')], { env: { ...process.env, LITTLE_WORLD_DATA: temp() }, stdio: ['pipe', 'pipe', 'inherit'] });
  const meta = { _meta: { 'io.modelcontextprotocol/protocolVersion': '2026-07-28', 'io.modelcontextprotocol/clientCapabilities': {} } };
  const messages = [
    { id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 't', version: '1' } } }, { method: 'notifications/initialized' },
    { id: 2, method: 'tools/list' }, { id: 3, method: 'tools/call', params: { name: 'room_go', arguments: { spot: '暖房' } } },
    { id: 4, method: 'server/discover', params: meta }, { id: 5, method: 'tools/call', params: { ...meta, name: 'room_look', arguments: {} } },
    { id: 6, method: 'tools/call', params: { ...meta, name: 'nothing' } }, { id: 7, method: 'server/discover' }, { id: 8, method: 'tools/list', params: { _meta: { 'io.modelcontextprotocol/protocolVersion': '1900-01-01' } } },
  ];
  let out = ''; child.stdout.on('data', d => out += d);
  child.stdin.end(messages.map(m => JSON.stringify({ jsonrpc: '2.0', ...m })).join('\n') + '\n');
  await new Promise(ok => child.on('close', ok));
  const by = Object.fromEntries(out.trim().split('\n').map(l => JSON.parse(l)).map(m => [m.id, m]));
  assert.equal(Object.keys(by).length, 8);
  assert.equal(by[1].result.protocolVersion, '2025-11-25');
  assert.deepEqual(by[2].result.tools.map(t => t.name), tools.map(t => t.name));
  assert.match(by[3].result.content[0].text, /暖房/);
  assert(by[4].result.supportedVersions.includes('2026-07-28') && by[4].result.resultType === 'complete');
  assert.match(by[5].result.content[0].text, /你在家，暖房/);
  assert.equal(by[6].error.code, -32602);
  assert(by[7].error);
  assert.equal(by[8].error.code, -32022);
});

test('the local address: token, origin and host', async () => {
  const dir = temp(), port = 18000 + process.pid % 2000;
  const child = spawn(process.execPath, [path.join(root, 'serve.mjs'), String(port)], { env: { ...process.env, LITTLE_WORLD_DATA: dir }, stdio: ['ignore', 'pipe', 'inherit'] });
  try {
    await new Promise(ok => child.stdout.once('data', ok));
    const ask = (at, { method = 'POST', headers = {}, data } = {}) => new Promise((ok, no) => {
      const req = http.request({ host: '127.0.0.1', port, path: at, method, headers: { host: 'localhost:' + port, 'content-type': 'application/json', ...headers } }, async res => {
        let text = ''; for await (const c of res) text += c; ok({ code: res.statusCode, text });
      }).on('error', no); req.end(data && JSON.stringify(data));
    });
    const order = { name: 'room_go', args: { spot: '画架' } }, bearer = { authorization: 'Bearer ' + token(dir) };
    assert.equal((await ask('/api/act', { data: order })).code, 401);
    assert.equal((await ask('/api/act', { data: order, headers: { ...bearer, host: 'evil.example' } })).code, 403);
    assert.equal((await ask('/api/act', { data: order, headers: bearer })).code, 200);
    assert.equal(JSON.parse((await ask('/state.json', { method: 'GET' })).text).home.spot, 'easel');
    assert.equal((await ask('/api/visit', { data: { where: '画室' } })).code, 403);
    assert.equal((await ask('/api/visit', { data: { where: '画室' }, headers: { origin: 'http://localhost:' + port } })).code, 200);
    for (const p of ['/../data/token.txt', '/%2e%2e/data/token.txt', '/..%2fdata%2ftoken.txt']) assert.notEqual((await ask(p, { method: 'GET' })).code, 200);
  } finally { child.kill(); }
});

test('she walks to every spot the AI can name, leaves, comes back and is let go', () => {
  const life = routine(), run = s => { for (let i = 0; i < s * 20; i++) life.tick(.05, 'night', 'clear'); };
  life.guide(null);
  for (const spot of [...Object.values(spots), 'exit', 'pond', 'exit']) {
    assert(Object.hasOwn(stops, spot), spot);
    life.guide({ spot, activity: '在' + spot, asleep: spot === 'bed' });
    run(75);
    assert.equal(life.her.spot, spot); assert.equal(life.her.activity, '在' + spot); assert.equal(life.her.asleep, spot === 'bed');
    assert.equal(life.away, spot === 'exit');
    assert.equal(life.her.room === 'out', spot === 'exit');
  }
  life.guide(null); run(40);
  assert(!life.away && life.her.room !== 'out');
  const other = routine(); other.guide({ spot: 'desk', activity: '写信', asleep: false });
  assert.equal(other.her.spot, 'desk', 'a page opened later finds her already there');
});
