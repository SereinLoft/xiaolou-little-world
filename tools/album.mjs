// Optional local scene photography. Only the game's canvas is captured.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { photoFolder, scenes } from '../server/photos.mjs';

const folder = photoFolder(), prefixes = process.argv.slice(2);
const base = new URL('http://127.0.0.1:' + Number(process.env.PORT || 8080) + '/');
const list = path.join(folder, 'list.json');
fs.mkdirSync(folder, { recursive: true });
const album = fs.existsSync(list) ? JSON.parse(fs.readFileSync(list, 'utf8')) : {};
const planned = [...scenes()].filter(({ file }) => prefixes.length
  ? prefixes.some(prefix => file.startsWith(prefix))
  : !fs.existsSync(path.join(folder, file)));
if (!planned.length) {
  console.log('没有待拍的照片。检查文件名前缀，或指定前缀重拍。');
  process.exit(0);
}

const browser = await chromium.launch({
  ...(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : { channel: process.platform === 'win32' ? 'msedge' : 'chrome' }),
  args: ['--ignore-gpu-blocklist'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 640 } });
  page.setDefaultTimeout(180000);
  const style = 'body * { visibility: hidden !important } canvas { visibility: visible !important }';
  for (const { file, caption, url } of planned) {
    await page.goto('about:blank');
    await page.goto(new URL(url, base).href);
    if (url.startsWith('#')) {
      await page.waitForFunction(() => window.atelier?.ready);
    } else {
      await page.evaluate(() => (window.H ?? window.I).ready.then(() => {}));
    }
    await page.waitForTimeout(1500);
    const image = await page.locator('canvas').first().screenshot({ type: 'jpeg', quality: 80, style });
    fs.writeFileSync(path.join(folder, file), image);
    album[file] = caption;
    fs.writeFileSync(list, JSON.stringify(album, null, 1));
    console.log(file, caption);
  }
} finally {
  await browser.close();
}
