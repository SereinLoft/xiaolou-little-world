// 给鱼用的 MCP 服务（stdio）。An MCP server over stdio, without dependencies.
// Speaks both the stateless 2026-07-28 revision and the earlier ones that open with `initialize`.
import { createInterface } from 'node:readline';
import { call, createWorld, tools } from './world.mjs';

const modern = '2026-07-28', legacy = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const serverInfo = { name: 'xiaolou-little-world', version: '0.1.0' };
const instructions = '这是你的小世界：一个家和三个景点。你说想去哪、做什么，房间会替你走过去。来访的人能在网页上看到你。';
const world = createWorld();
const listed = tools.map(({ name, description, input, required = [], readOnly = false }) => ({
  name, description,
  inputSchema: { type: 'object', properties: input, required, additionalProperties: false },
  annotations: { readOnlyHint: readOnly, destructiveHint: false, openWorldHint: false },
}));

// Photos are opt-in, scoped to this MCP process and never served over HTTP.
const photos = process.argv.slice(2).includes('--photos') ? await import('./photos.mjs') : null;
if (photos) listed.push(photos.tool);

const send = message => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n');
const fail = (id, code, message, data) => send({ id, error: { code, message, ...(data && { data }) } });

function answer({ id, method, params = {} }) {
  const version = params?._meta?.['io.modelcontextprotocol/protocolVersion'];
  if (version !== undefined && version !== modern)
    return fail(id, -32022, 'Unsupported protocol version', { supported: [modern, ...legacy], requested: version });
  const reply = (result, cache) => send({ id, result: version === undefined ? result :
    { resultType: 'complete', ...result, ...(cache && { ttlMs: 3600000, cacheScope: 'private' }), _meta: { 'io.modelcontextprotocol/serverInfo': serverInfo } } });
  switch (method) {
    case 'initialize': // Earlier revisions only.
      return reply({ protocolVersion: legacy.includes(params.protocolVersion) ? params.protocolVersion : legacy[0], capabilities: { tools: {} }, serverInfo, instructions });
    case 'ping': return reply({});
    case 'server/discover':
      if (version === undefined) return fail(id, -32602, 'Missing _meta io.modelcontextprotocol/protocolVersion');
      return reply({ supportedVersions: [modern, ...legacy], capabilities: { tools: {} }, instructions }, true);
    case 'tools/list': return reply({ tools: listed }, true);
    case 'tools/call':
      try {
        if (photos && params.name === photos.tool.name) return reply({ content: photos.see(world) });
        return reply({ content: [{ type: 'text', text: call(world, params.name, params.arguments) }] });
      }
      catch (e) {
        if (e.unknown) return fail(id, -32602, e.message);
        return reply({ content: [{ type: 'text', text: e.message }], isError: true });
      }
    default: return fail(id, -32601, 'Method not found');
  }
}

createInterface({ input: process.stdin }).on('line', line => {
  if (!line.trim()) return;
  let message;
  try { message = JSON.parse(line); } catch { return fail(null, -32700, 'Parse error'); }
  if (typeof message?.method !== 'string') return message?.id === undefined ? undefined : fail(message.id, -32600, 'Invalid request');
  if (message.id === undefined || message.id === null) return; // A notification.
  try { answer(message); } catch (e) { console.error(e); fail(message.id, -32603, 'Internal error'); }
}); // Let stdout drain even when a client closes stdin after requesting a photo.
