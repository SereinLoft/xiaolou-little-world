import * as THREE from '../vendor/three/three.module.min.js';
import { paintedTexture } from './materials.js';
export const daylight = {
  dawn: { sky: '#dbb6a7', ground: '#927f76', fill: 1.05, sun: '#ffce9e', direct: 2, position: [-7, 6, 3] },
  day: { sky: '#e6edf1', ground: '#b59d79', fill: 1.35, sun: '#fff1d7', direct: 2.6, position: [-5, 11, -4] },
  dusk: { sky: '#d6a9a0', ground: '#997b77', fill: .9, sun: '#ffc291', direct: 1.75, position: [13, 5, -2] },
  night: { sky: '#a6bae8', ground: '#8d8a9c', fill: .42, sun: '#b9caff', direct: .23 },
};

function paintedSkyName(bucket, weather) {
  if (bucket === 'night') return weather === 'rain' ? 'night-rain' : 'night';
  if (['cloudy', 'rain', 'snow'].includes(weather)) return 'day-' + weather;
  return bucket;
}

// The living-room window shows view-*.jpg. Put your own photos there to change the view (1600 x 965).
// Rain and snow stay as the glass effect; grey daytime weather uses the overcast picture.
export function apartmentViewName(bucket, weather, hour) {
  if (bucket === 'night') return 'night';
  if (bucket === 'dawn') return 'morning';
  if (bucket === 'dusk') return 'dusk';
  if (['cloudy', 'rain', 'snow'].includes(weather)) return 'overcast';
  return Number.isFinite(hour) && hour >= 13 ? 'afternoon' : 'day';
}

// Sky materials are shared by windows using the same view. A new request waits for the previous
// load or fade to finish, so a burst of weather updates cannot retain extra maps.
export function windowSky(loadTexture, prefix = 'sky-', choose = paintedSkyName) {
  const base = new THREE.MeshBasicMaterial({ color: '#a9cbdb', toneMapped: false, side: THREE.DoubleSide });
  const blend = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false,
    visible: false, toneMapped: false, side: THREE.DoubleSide });
  let current, incoming, wanted, fadeStart;

  function loadWanted() {
    if (incoming || current === wanted) return;
    const name = incoming = wanted;
    const map = loadTexture(prefix + name + '.jpg', () => {
      if (name !== wanted) {
        map.dispose();
        incoming = undefined;
        loadWanted();
      } else if (!base.map) {
        base.map = map;
        base.color.set('#ffffff');
        base.needsUpdate = true;
        current = name;
        incoming = undefined;
      } else {
        blend.map = map;
        blend.opacity = 0;
        blend.visible = blend.needsUpdate = true;
        fadeStart = performance.now();
      }
    }, () => {
      map.dispose();
      incoming = undefined;
      if (wanted !== name) loadWanted();
    });
  }

  return {
    base, blend,
    select(bucket, weather, hour) {
      wanted = choose(bucket, weather, hour);
      loadWanted();
    },
    animate(time) {
      if (fadeStart === undefined) return;
      blend.opacity = THREE.MathUtils.clamp((time - fadeStart) / 3000, 0, 1);
      if (blend.opacity < 1) return true;
      base.map.dispose();
      base.map = blend.map;
      current = incoming;
      blend.map = null;
      blend.visible = false;
      fadeStart = incoming = undefined;
      loadWanted();
    },
  };
}


export function weatherOnGlass(glassWeather,weatherPanes) {
  const precipitation = new Map();

  function setWeather(kind) {
    const wet = kind === 'rain' || kind === 'snow';
    for (const pane of weatherPanes) pane.visible = wet;
    if (!wet) return;
    if (!precipitation.has(kind)) {
      const snow = kind === 'snow';
      const map = paintedTexture(256, 256, (paint) => {
        for (let i = 0; i < (snow ? 58 : 86); i++) {
          const x = (i * 97 + 23) % 256, y = (i * i * 31 + i * 13) % 256;
          paint.beginPath();
          if (snow) {
            paint.fillStyle = i % 4 ? '#fffcf1ba' : '#fffcf16c';
            paint.arc(x, y, 1 + i % 3 * .7, 0, Math.PI * 2); paint.fill();
          } else {
            paint.strokeStyle = i % 3 ? '#dfefff8e' : '#edfaffb8'; paint.lineWidth = i % 3 ? 1 : 1.6;
            paint.moveTo(x, y); paint.lineTo(x - 3, y + 9 + i % 11); paint.stroke();
          }
        }
      });
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      precipitation.set(kind, map);
    }
    glassWeather.map = precipitation.get(kind);
    glassWeather.opacity = kind === 'rain' ? .62 : .82;
    glassWeather.needsUpdate = true;
  }

  return setWeather;
}
