import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createWorld, token, spots, tools } from '../server/world.mjs';
import { reference, scenes } from '../server/photos.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const minute = 60000, start = Date.UTC(2026, 5, 15, 12);
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'little-world-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function run(dir, script, args, input) {
  return spawnSync(process.execPath, [path.join(root, 'server', script), ...args], {
    env: { ...process.env, LITTLE_WORLD_DATA: dir }, encoding: 'utf8', input, timeout: 15000,
  });
}

test('page, text and photos agree at expiry, after restart and while away', t => {
  const dir = fixture(t);
  let at = start;
  const open = () => createWorld({ dir, now: () => at }), world = open();
  assert.throws(() => reference(world.view()), /位置未知/);
  world.go({ spot: '书桌', activity: '小楼在写信' });
  world.note({ text: '小楼的纸条' });
  at += 44 * minute;
  assert.match(world.look(), /书桌，小楼在写信/);
  assert.match(reference(world.view()).file, /^home-study-/);
  for (const n of [45, 46]) {
    at = start + n * minute;
    const next = open();
    assert.equal(next.view().mode, 'self');
    assert.match(next.look(), /位置未知/);
    assert.doesNotMatch(next.look(), /小楼在写信/);
    assert.equal(next.view().note.text, '小楼的纸条');
    assert.throws(() => reference(next.view()), /位置未知/);
  }
  world.goOut({ place: '汐见港', minutes: 60 });
  at += 46 * minute;
  assert.match(world.look(), /你在汐见港/);
  assert.match(reference(world.view()).file, /^harbor-/);
  at += 14 * minute;
  assert.equal(world.view().mode, 'self');
  assert.match(world.look(), /位置未知/);
});

test('two readers never consume a greeting, write a save or create a lock', t => {
  const dir = fixture(t), file = path.join(dir, 'world.json');
  let at = start;
  const first = createWorld({ dir, now: () => at }), second = createWorld({ dir, now: () => at });
  first.look();
  assert.deepEqual(fs.readdirSync(dir), []);
  for (let i = 1; i <= 6; i++) {
    first.visit({ where: '客厅' + i });
    at += 61000;
  }
  const before = fs.readFileSync(file, 'utf8'), result = first.look();
  assert.match(result, /另有 1 条/);
  assert.equal(result.match(/打了招呼/g).length, 5);
  assert.match(result, /客厅6/);
  assert.equal(second.look(), result);
  assert.equal(first.look(), result);
  assert.equal(fs.readFileSync(file, 'utf8'), before);
  assert.equal(JSON.parse(before).visits.length, 6);
});

test('clearing records is explicit, local and limited to the selected category', t => {
  const dir = fixture(t), world = createWorld({ dir }), original = token(dir);
  world.go({ spot: '书架' });
  world.note({ text: '纸条内容' });
  world.visit({ where: '阳台' });
  const clear = (...args) => run(dir, 'clear.mjs', args).status;
  assert.equal(clear('notes'), 2);
  assert.equal(clear('everything', '--confirm'), 2);
  assert.match(world.look(), /纸条内容/);
  assert.equal(clear('visits', '--confirm'), 0);
  assert.doesNotMatch(world.look(), /打了招呼/);
  assert.equal(world.view().note.text, '纸条内容');
  world.visit({ where: '书房' });
  assert.equal(clear('notes', '--confirm'), 0);
  assert.equal(world.view().note, null);
  assert.match(world.look(), /书房跟你/);
  assert.equal(world.view().home.spot, 'bookshelf');
  assert.equal(token(dir), original);
  assert(!tools.some(tool => tool.run === 'clearRecords'));
});

test('photo catalogue covers all home spots and all three destinations', t => {
  const world = createWorld({ dir: fixture(t) });
  const files = new Set([...scenes()].map(scene => scene.file));
  assert.equal(files.size, 150);
  for (const spot of Object.keys(spots)) {
    world.go({ spot });
    const ref = reference(world.view());
    assert(files.has(ref.file));
    assert.match(ref.caption, /^家 · /);
  }
  for (const place of ['星落庭', '汐见港', '星岛']) {
    world.goOut({ place });
    assert(reference(world.view()).caption.startsWith(place));
    world.comeHome();
  }
});

test('MCP defaults to six tools, photos require opt-in and never guess a missing image', t => {
  const dir = fixture(t), world = createWorld({ dir });
  const messages = [
    { id: 1, method: 'tools/list' },
    { id: 2, method: 'tools/call', params: { name: 'room_see', arguments: {} } },
  ].map(m => JSON.stringify({ jsonrpc: '2.0', ...m }) + '\n').join('');
  const ask = (...args) => {
    const child = run(dir, 'mcp.mjs', args, messages);
    assert.equal(child.status, 0, child.stderr);
    return child.stdout.trim().split('\n').map(line => JSON.parse(line));
  };
  const [list, denied] = ask();
  assert.equal(list.result.tools.length, 6);
  assert(denied.error);
  const [enabled, unknown] = ask('--photos');
  assert.equal(enabled.result.tools.length, 7);
  assert.equal(enabled.result.tools.at(-1).annotations.readOnlyHint, true);
  assert.match(unknown.result.content[0].text, /位置未知/);
  world.go({ spot: '电视前' });
  const missing = ask('--photos')[1].result;
  assert(missing.isError);
  assert.match(missing.content[0].text, /home-living-/);
  const folder = path.join(dir, 'look');
  fs.mkdirSync(folder);
  const fixturePhoto = fs.readFileSync(path.join(root, 'docs/images/home.jpg'));
  for (const time of ['day', 'dusk', 'night']) fs.writeFileSync(path.join(folder, 'home-living-' + time + '.jpg'), fixturePhoto);
  const [label, picture] = ask('--photos')[1].result.content;
  assert.match(label.text, /预拍参考图 · 家 · 客厅/);
  assert.equal(picture.mimeType, 'image/jpeg');
  assert.deepEqual(Buffer.from(picture.data, 'base64'), fixturePhoto);
});
