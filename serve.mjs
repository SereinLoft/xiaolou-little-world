// 在自己电脑上打开小世界，并让鱼连进来。没有依赖。用法 / Usage: node serve.mjs [port]
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { timingSafeEqual } from 'node:crypto';
import { call, createWorld, token } from './server/world.mjs';

const root = fileURLToPath(new URL('./web', import.meta.url));
const port = Number(process.argv[2] || process.env.PORT || 8080);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.glb': 'model/gltf-binary', '.vrm': 'model/gltf-binary', '.vrma': 'model/gltf-binary',
  '.wasm': 'application/wasm', '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
};

const world = createWorld(), secret = Buffer.from(token());
const local = new Set(['localhost', '127.0.0.1', '[::1]'].map(name => `${name}:${port}`));

const json = (res, code, value) => res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }).end(JSON.stringify(value));
async function body(req) {
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) throw Error('请用 JSON 发送。');
  let text = '';
  for await (const chunk of req) { text += chunk; if (text.length > 4096) throw Error('内容太长了。'); }
  return JSON.parse(text);
}
function allowed(req) {
  const given = Buffer.from((req.headers.authorization || '').replace(/^Bearer /, ''));
  return given.length === secret.length && timingSafeEqual(given, secret);
}
async function api(req, res, path) {
  if (path === '/state.json') return req.method === 'GET' ? json(res, 200, world.view()) : json(res, 405, {});
  if (req.method !== 'POST') return json(res, 405, { ok: false });
  try {
    if (path === '/api/visit') { // From the page itself: somebody said hello.
      if (req.headers.origin !== 'http://' + req.headers.host) return json(res, 403, { ok: false });
      world.visit(await body(req));
      return json(res, 200, { ok: true });
    }
    if (path === '/api/act') { // The same actions as the MCP tools, for software without MCP.
      if (!allowed(req)) return json(res, 401, { ok: false, text: '口令不对。口令在 data/token.txt 里。' });
      const { name, args } = await body(req);
      return json(res, 200, { ok: true, text: call(world, name, args) });
    }
    return json(res, 404, { ok: false });
  } catch (e) { return json(res, 400, { ok: false, text: e.message }); }
}

createServer(async (req, res) => {
  const fail = code => { res.writeHead(code).end(); };
  // Only this computer, and only by its own name: a web page elsewhere cannot point its domain here.
  if (!local.has(req.headers.host)) return fail(403);
  let path;
  try { path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { return fail(400); }
  if (path === '/state.json' || path.startsWith('/api/')) return api(req, res, path).catch(e => { console.error(e.message); if (!res.headersSent) json(res, 500, { ok: false }); });
  if (!['GET', 'HEAD'].includes(req.method)) return fail(405);
  let file = normalize(join(root, path));
  if (path.includes('\0') || (file !== root && !file.startsWith(root + sep))) return fail(403);
  try {
    let info = await stat(file);
    if (info.isDirectory()) {
      if (!path.endsWith('/')) return res.writeHead(301, { location: path + '/' }).end();
      file = join(file, 'index.html');
      info = await stat(file);
    }
    res.writeHead(200, {
      'content-type': types[extname(file)] || 'application/octet-stream',
      'content-length': info.size, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff',
    });
    if (req.method === 'HEAD') return res.end();
    createReadStream(file).on('error', () => res.destroy()).pipe(res);
  } catch { fail(404); }
}).listen(port, '127.0.0.1', () => console.log(`小楼的小世界: http://localhost:${port}/\n让你的鱼连进来 / Connect your AI: README.md`));
