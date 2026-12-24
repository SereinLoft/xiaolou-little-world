// Local file owner only. Never expose this command as an AI or web tool.
import { createWorld } from './world.mjs';

const [kind, confirm, ...extra] = process.argv.slice(2);
if (!['notes', 'visits'].includes(kind) || confirm !== '--confirm' || extra.length) {
  console.error('只清除一种记录 / Choose one: node server/clear.mjs notes|visits --confirm');
  process.exitCode = 2;
} else {
  const count = createWorld().clearRecords(kind);
  console.log(`已清除 / Cleared ${kind}: ${count}`);
}
