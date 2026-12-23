// 小楼的小世界 · 设置 / Settings
//
// name 她的名字。换成你家鱼的名字，页面上的字会跟着换。/ Her name, used across the pages.
//
// location 决定天色、星空和月相 / drives daylight, stars and the moon:
//   'auto'  跟着打开网页的人自己的时间走，只读浏览器的时区，不联网、不定位。
//           Follows the visitor's own clock. Only the browser time zone is read; nothing is sent anywhere.
//   或者固定一个地方 / or pin a place:
//   { timeZone: 'Asia/Shanghai', lat: 31.23, lon: 121.47 }
(() => {
  if (globalThis.XiaolouConfig) return; // Loaded once as a script and again as a module.
  const settings = {
    name: '小楼',
    location: 'auto',
  };

  function here() {
    const year = new Date().getFullYear();
    // Standard-time offset: summer time moves the clock, not the sun.
    const minutes = Math.min(...[0, 6].map(month => -new Date(year, month, 1).getTimezoneOffset()));
    return { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', lat: 35, lon: minutes / 4 };
  }
  const { timeZone, lat, lon } = settings.location === 'auto' ? here() : settings.location;
  globalThis.XiaolouConfig = Object.freeze({ name: settings.name, timeZone, lat, lon });

  // The pages are written with her first name in them. Another name replaces it as the text appears.
  if (settings.name === '小楼' || typeof document === 'undefined') return;
  const swap = text => text.replaceAll('小楼', settings.name), attributes = ['title', 'aria-label', 'alt', 'label'];
  function rename(node) {
    if (node.nodeType === Node.TEXT_NODE) { if (node.data.includes('小楼')) node.data = swap(node.data); return; }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    for (const a of attributes) if (node.getAttribute(a)?.includes('小楼')) node.setAttribute(a, swap(node.getAttribute(a)));
    if (!['SCRIPT', 'STYLE'].includes(node.tagName)) node.childNodes.forEach(rename);
  }
  rename(document.documentElement);
  new MutationObserver(changes => {
    for (const c of changes) c.type === 'childList' ? c.addedNodes.forEach(rename) : rename(c.target);
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes });
})();
