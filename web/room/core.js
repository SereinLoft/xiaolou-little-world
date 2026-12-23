import * as THREE from '../vendor/three/three.module.min.js';
import { paintedTexture, seatHeight } from './materials.js';
import { daylight, weatherOnGlass } from './weather.js';
import { buildGarden } from '../garden.js';
import { buildApartment } from './apartment.js';
import { createCameras } from './camera.js';
import { createOutline, lookName } from './ink.js';
import { conservatory } from './glasshouse/index.js';
import { pavilion } from './pavilion.js';
import { observingSky } from './sky.js';
import { SITE, sunlight } from './observing.js';
import { createPlants } from './plants.js';
import {thresholds} from './life/doors.js';
import { createFigure } from './figure.js';
import { veranda } from './breeze/index.js';
import { makeOrchard } from './bloom/index.js';
import { lightBank } from './roam/lights.js';
import { programs } from './programs.js';
import { livingLens } from './parlor/lens.js';

export function createRoom3d({
  layout, town, spriteNames, spriteFor, paintFish, openNotes, openDrawing, positionAt, isFacingLeft,
  canvas, bubble, cameras, context, onLife, onUnavailable, onModelConfig, onModelFailure,
}) {
  const world = new THREE.Scene();
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: false, antialias: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const lens=livingLens(renderer);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // The apartment is static. Moving the camera and the avatar requires no shadow-map rebuild.
  renderer.shadowMap.autoUpdate = false;
  let pixelRatio = Math.min(1.5, window.devicePixelRatio || 1);
  let active = false, frame = 0, width = 0, height = 0, prevTime = 0, average = 0, samples = 0;
  renderer.setPixelRatio(pixelRatio);
  const loader = new THREE.TextureLoader();
  const anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  function loadRoomTexture(file, ready, failed) {
    const url = file.startsWith('/drawings/') ? file : new URL('../img/room/' + file, import.meta.url).href;
    const map = loader.load(url, texture => { ready?.(texture); scheduleFrame(); }, undefined, failed);
    map.colorSpace = THREE.SRGBColorSpace;
    map.generateMipmaps = true;
    map.minFilter = THREE.LinearMipmapLinearFilter;
    map.anisotropy = anisotropy;
    return map;
  }
  let rig, snapshot, lightKey;
  const { home, desk, note, townGlow, townLight, sky, apartmentView, glassWeather, weatherPanes, curtains, ripples, parlor,
    chatSeat, throwBlanket, screen, screenOff, closedBook, openBook, steam, deskLamp, floorLamp, bedLamp, quilts,
    visitors, festive, studio,studyArt,nib,bedroomArt,studioArt } = buildApartment(world, layout, town, loadRoomTexture, () => {
      renderer.shadowMap.needsUpdate = true; rig?.fitGallery(); scheduleFrame();
    });
  const doors=thresholds(home);
  const ambient = new THREE.HemisphereLight();
  const garden = buildGarden(THREE, layout);
  world.add(garden.root);
  const plants=createPlants(garden,desk,layout);
  const lookout=pavilion(garden),haven=conservatory(garden,layout);
  const nightSky=observingSky(THREE,world,SITE,scheduleFrame);
  const drops=garden.root.children.filter(o=>['rain','snow','rings'].includes(o.userData.gardenParticle));
  const sun = new THREE.DirectionalLight();
  sun.target.position.set(layout.width / 2, 0, layout.rooms.garden.rect[1] / 2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  const yardExtent = layout.height;
  Object.assign(sun.shadow.camera, { left: -yardExtent, right: yardExtent, top: yardExtent, bottom: -yardExtent, near: .1, far: 39 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = .026;
  sun.shadow.bias = -.0002;
  world.add(ambient, sun, sun.target);
  const orchard=makeOrchard(garden,world,layout,renderer,sun,ambient);
  const terrace=veranda(world,garden),illuminate=lightBank(world),shading=programs(renderer,world);
  let drawn=false;
  const [windowX, windowZ] = layout.spots.living.window;
  const moonPosition = [windowX - 5, 7.5, windowZ - 1];
  let skyBucket, ink, look='classic';
  const shadowSky=new THREE.Color('#c2d6ef'),shadowFloor=new THREE.Color('#8f9ab5');
  function setLook(name) {
    const next=lookName(name);
    if(look===next)return;
    look=next;
    if(look==='toon-soft'&&!ink)ink=createOutline({home,studio,garden,festive,chatSeat,throwBlanket,quilts,visitors,openBook,closedBook,note});
    lightRoom(snapshot?.window||'day',snapshot?.her.asleep);
    scheduleFrame();
  }
  function lightRoom(bucket, asleep) {
    const { sky, ground, fill, sun: sunColor, direct, position } = daylight[bucket] || daylight.day;
    const night = bucket === 'night';
    world.background = new THREE.Color({ dawn: '#d5b69f', day: '#c9bdb0', dusk: '#b9998d', night: '#22293b' }[bucket]);
    ambient.color.set(sky); ambient.groundColor.set(ground);
    if(look==='toon-soft'){
      ambient.color.lerp(shadowSky,night ? .05:.22);
      ambient.groundColor.lerp(shadowFloor,night ? .12:.32);
    }
    ink?.set(look==='toon-soft',bucket);
    const moonFactor = night && asleep ? .76 : 1;
    ambient.intensity = fill * moonFactor;
    sun.color.set(sunColor); sun.intensity = direct * moonFactor;
    sun.position.set(...(night ? moonPosition : position));
    if (bucket !== skyBucket) { renderer.shadowMap.needsUpdate = true; skyBucket = bucket; }
  }

  const tvCanvas = document.createElement('canvas');
  tvCanvas.width = 384; tvCanvas.height = 204;
  const tvPen = tvCanvas.getContext('2d');
  const tvTexture = new THREE.CanvasTexture(tvCanvas);
  tvTexture.colorSpace = THREE.SRGBColorSpace;
  const screenOn = new THREE.MeshBasicMaterial({ map: tvTexture, toneMapped: false });
  let lastCover, lastTitle, outsideWeather, appliedDecor;
  let catVisit = 0;
  const setWeather=weatherOnGlass(glassWeather,weatherPanes);
  function updateScreen(decor, cover) {
    const wasOn = screen.material === screenOn;
    screen.material = decor.watching ? screenOn : screenOff;
    if (!decor.watching || (wasOn && cover === lastCover && decor.title === lastTitle)) return;
    lastCover = cover; lastTitle = decor.title;
    const { width, height } = tvCanvas;
    tvPen.fillStyle = '#496a72'; tvPen.fillRect(0, 0, width, height);
    if (cover) {
      const scale = Math.min(width / cover.naturalWidth, height / cover.naturalHeight);
      const w = cover.naturalWidth * scale, h = cover.naturalHeight * scale;
      tvPen.drawImage(cover, (width - w) / 2, (height - h) / 2, w, h);
    } else {
      tvPen.fillStyle = '#f5eee0'; tvPen.textAlign = 'center';
      tvPen.font = '25px sans-serif'; tvPen.fillText('正在看视频', width / 2, 90);
      tvPen.font = '17px sans-serif'; tvPen.fillText(decor.title, width / 2, 123, width - 38);
    }
    tvTexture.needsUpdate = true;
  }

  function setLamp(lamp, strength, power) {
    lamp.light.intensity = strength * power;
    lamp.shade.emissiveIntensity = strength * .67;
  }

  function setDecor(decor, bucket, weather, cover, hour) {
    if (festive.group.visible !== decor.festive) {
      festive.group.visible = decor.festive; renderer.shadowMap.needsUpdate = true;
      if (decor.festive) festive.syncScarves();
    }
    studio.lighting(bucket, decor.studioLights, decor.festive, ambient.intensity / daylight.day.fill);
    festive.setCalendar(decor.openCount, decor.today);
    festive.lighting(decor.festive ? decor.treeLight : 0, Number(decor.festive && bucket !== 'day'));
    sky.select(bucket, weather);
    apartmentView.select(bucket, weather, hour);
    if (weather !== outsideWeather) { setWeather(weather); outsideWeather = weather; }
    appliedDecor = decor;
    studioArt.light(bucket,decor,weather);
    studyArt.light(bucket,decor,weather);
    const minute=Number(snapshot?.clock?.slice(3,5));
    parlor.light(bucket,decor,weather,Number.isFinite(minute)?hour+minute/60:hour);
    bedroomArt.light(bucket,{...decor,inBedroom:snapshot?.her.spot==='bed'&&!snapshot.her.rising},weather);
    townGlow.emissiveIntensity = decor.floorLamp ? 1.5 : 0;
    townLight.intensity = decor.floorLamp ? .48 : 0;
    closedBook.visible = !decor.writing;
    steam.visible = openBook.visible = decor.writing;
    chatSeat.position.y = seatHeight - .064 - (decor.chatting ? .006 : 0);
    chatSeat.scale.y = decor.chatting ? .92 : 1;
    throwBlanket.visible = decor.chatting;
    quilts[0].visible = !decor.asleep;
    quilts[1].visible = decor.asleep;
    for (const { panel, side } of curtains) panel.scale.x = -side * (decor.atWindow ? .54 : 1);
    if (!decor.atWindow) {
      for (const ring of ripples) { ring.scale.setScalar(1); ring.material.opacity = .60; }
    }
    updateScreen(decor, cover);
    scheduleFrame();
  }

  function animateProps(time, dt) {
    if (!appliedDecor) return;
    const lightFade = festive.fade(time);
    if (festive.group.visible) festive.snow(time);
    const skyFade = sky.animate(time), windowFade = apartmentView.animate(time);
    if (outsideWeather === 'rain' || outsideWeather === 'snow') {
      const speed = outsideWeather === 'rain' ? .00068 : .00011;
      glassWeather.map.offset.y = (time * speed) % 1;
    }
    if (steam.visible) {
      steam.position.y = .869 + .021 * Math.sin(time / 820);
      steam.material.opacity = .56 + .25 * Math.sin(time / 1030);
    }
    if (appliedDecor.atWindow) {
      ripples.forEach((ring, i) => {
        const phase = (time / 1550 + i / 3) % 1;
        ring.scale.setScalar(.56 + phase * .69);
        ring.material.opacity = .80 * (1 - phase);
      });
    }
    const direction = appliedDecor.cats ? 1 : -1;
    const nextVisit = THREE.MathUtils.clamp(catVisit + direction * dt / 3.2, 0, 1);
    if (nextVisit === catVisit) return catVisit !== Number(appliedDecor.cats) || lightFade || skyFade || windowFade;
    catVisit = nextVisit;
    for (const { cat, points, torso, face, catTail, first } of visitors) {
      const progress = first ? Math.min(1, catVisit / .90) : Math.max(0, (catVisit - .10) / .90);
      const route = progress * (points.length - 1);
      const step = Math.min(points.length - 2, Math.floor(route));
      const from = points[step], to = points[step + 1];
      cat.position.lerpVectors(from, to, route - step);
      if (step === 1 || step === 3) cat.position.y += .10 * Math.sin((route - step) * Math.PI);
      const size = THREE.MathUtils.smoothstep(progress, .20, .66);
      const sitting = THREE.MathUtils.smoothstep(progress, .87, 1);
      cat.scale.setScalar(1 + 5.6 * size);
      cat.rotation.y = progress === 0 ? 0 : sitting > .98 ? -Math.PI / 2
        : Math.atan2(to.z - from.z, from.x - to.x) + (direction < 0 ? Math.PI : 0);
      torso.rotation.z = Math.PI / 2 - .62 * sitting;
      torso.position.y = .012 + .004 * sitting;
      face.position.y = .022 + .009 * sitting + .002 * (1 - sitting) * Math.sin(time / 70);
      catTail.rotation.x = .27 * (1 - sitting) * Math.sin(time / 190);
    }
    if (festive.group.visible) festive.syncScarves();
    return true;
  }

  const viewport={get active(){return active}, get width(){return width}, get height(){return height}};
  rig=createCameras({layout,canvas,cameras,renderer,studio,home,garden,desk,world,scheduleFrame,openNotes,openDrawing,viewport});
  const figure=createFigure({layout,world,loader,canvas,studio,garden,rig,nib,scheduleFrame,onModelFailure,onModelConfig,
    spriteNames,spriteFor,paintFish,positionAt,isFacingLeft});
  let drawingList = [];
  function syncDrawings() {
    if (studio.setDrawings(active ? drawingList : [])) renderer.shadowMap.needsUpdate = true;
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === width && h === height)) return;
    width = w; height = h;
    renderer.setSize(width, height, false);
    rig.resize(width,height);
  }
  const observer = new ResizeObserver(() => { if (active) resize(); });
  observer.observe(canvas);
  function projectBubble({head,avatarHeight}) {
    const {camera,interior,overview}=rig;
    if (camera === interior && interior.userData.room !== snapshot.her.room) {
      bubble.hidden = true;
      return;
    }
    head.project(camera);
    bubble.hidden = Math.abs(head.x) > 1 || Math.abs(head.y) > 1 || Math.abs(head.z) > 1;
    if (bubble.hidden) return;
    const half = bubble.offsetWidth / 2;
    const x = THREE.MathUtils.clamp((head.x + 1) * width / 2, half + 5, width - half - 5);
    // A short avatar stands directly below the miniature in the overview.
    const townGap = camera === overview && snapshot.her.spot === 'figures'
      ? Math.max(0, 1.1 - avatarHeight) * .09 * height : 0;
    const y = Math.max(bubble.offsetHeight + 5, (1 - head.y) * height / 2 - 9 - townGap);
    bubble.style.transform = 'translate(' + (x - half) + 'px,' + (y - bubble.offsetHeight) + 'px)';
  }
  function render(time) {
    frame = 0;
    if (!active || document.hidden) return;
    if (pixelRatio > 1 && prevTime) {
      average = samples === 0 ? time - prevTime : .92 * average + .08 * (time - prevTime);
      if (++samples >= 30 && average > 26) {
        pixelRatio = 1;
        renderer.setPixelRatio(pixelRatio);
      }
    }
    const dt = prevTime ? Math.min(.083, (time - prevTime) / 1000) : 0;
    prevTime = time;
    onLife?.(dt);
    const resident=snapshot?.her;
    garden.holdingLetter=resident?.spot==='railing'&&!resident.rising&&!resident.live;
    const wasTending=garden.holdingCan;
    garden.holdingCan=resident?.spot==='greenhouse'&&!resident.rising&&(!resident.live||/浇水|给.*浇|在浇/.test(resident.activity));
    if(wasTending!==garden.holdingCan&&rig.view==='greenhouse')rig.fitPlants(true);
    const now=snapshot?.at??Date.now(), skyLight=sunlight(now);
    const bucket=rig.pavilion?skyLight.period:snapshot?.window||'day';
    if(skyBucket!==bucket)lightRoom(bucket,snapshot?.her.asleep);
    lookout.update(skyLight,time,rig.upward);
    rig.framePavilion(skyLight);
    rig.tick(time);
    if(snapshot)doors(snapshot.place,snapshot.her,rig.camera);
    parlor.update(rig.view, rig.camera, time, snapshot?.her.spot);
    studioArt.update(rig.view,rig.camera,time);
    studyArt.update(rig.view,rig.camera,time);
    bedroomArt.update(rig.view,rig.camera,time);
    const openYard=snapshot?.orbit==='yard';
    const deck=rig.view==='balcony'||rig.view.startsWith('balcony-');
    const pavilionView=rig.pavilion,throughRoof=rig.upward;
    const glass=rig.view.startsWith('greenhouse');
    // One exterior graph, one render origin. Indoor cutaways never double as exterior walls.
    const yard=!rig.shot&&(glass||pavilionView||deck||rig.view==='garden'||rig.view.startsWith('garden-'));
    home.visible=!yard&&!rig.shot;
    lookout.root.visible=yard;
    garden.orbiting=openYard;
    const mix=!rig.shot&&garden.update(time,rig.camera);
    orchard.update(yard,rig.camera,time,mix,bucket,deck,pavilionView,throughRoof,glass);
    haven.tick(yard,time,bucket,rig.view);
    terrace.tick(yard,rig.camera,time,mix,bucket,deck||openYard,resident);
    if(rig.pavilion)for(const o of drops)o.visible=false;
    nightSky.update(rig.camera,now,throughRoof?skyLight:null);
    if(snapshot){
      const pose=figure.update(time,dt);
      terrace.after(time);lookout.after();haven.after();
      animateProps(time,dt);
      if(!pose.visible||rig.shot)bubble.hidden=true;
      else projectBubble(pose);
    }
    illuminate(rig.camera);
    const libraryView=rig.view==='study'||rig.view==='study-page'||rig.view==='study-shelf';
    const sleepingView=rig.view==='bedroom'||rig.view==='bedroom-jar';
    const artView=rig.view==='studio-easel'||rig.view==='studio-art'||rig.view==='studio-gallery';
    const outdoors=yard&&!rig.shot,indoors=(rig.view==='living'||libraryView||sleepingView||artView)&&!rig.shot;
    if(outdoors||indoors)lens.prepare();
    drawn=shading.ready(rig.projection,!outdoors&&!indoors);
    if(!drawn){scheduleFrame();return;}
    if(outdoors){
      orchard.render(lens,rig.projection,openYard);
    }else if(indoors){
      // The model still uses the house lights. Soften daylight inside the
      // enclosure, then restore both lights before leaving this camera.
      const direct=sun.intensity,fill=ambient.intensity;
      if(bucket==='day'){sun.intensity*=.49;ambient.intensity*=.77;}
      if(bucket==='dusk'){sun.intensity*=.82;ambient.intensity*=.95;}
      try{lens.render(world,rig.projection,artView?studioArt.sunlight:sleepingView?bedroomArt.sunlight:libraryView?studyArt.sunlight:parlor.sunlight);}
      finally{sun.intensity=direct;ambient.intensity=fill;}
    }else {lens.dispose();renderer.render(world,rig.projection);}
    // Never stop on a still frame. Idle clips, blinking and the garden share this clock.
    scheduleFrame();
  }
  function scheduleFrame() {
    if (active && !document.hidden && !frame) frame = requestAnimationFrame(render);
  }
  function pause() {
    cancelAnimationFrame(frame);
    rig.pause();
    frame = prevTime = samples = 0;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else scheduleFrame(); });
  canvas.addEventListener('webglcontextlost', onUnavailable);
  lightRoom('day', false);

  return {
    // Whether the current view is on the canvas, and a head start for the views that are not.
    get drawn(){return drawn},prepareRest(){shading.rest(()=>rig.projection)},
    visitStop(id){rig.visitStop(id)},
    setActive(visible) {
      active = visible;
      rig.enableCurrentControls();
      syncDrawings();
      if (active) { resize(); scheduleFrame(); } else pause();
    },
    setSnapshot(next) {
      if (Boolean(snapshot?.stocking?.filled) !== Boolean(next.stocking?.filled)) this.setStockings(Boolean(next.stocking?.filled));
      if(next.her.autonomous||next.place!==snapshot?.place)renderer.shadowMap.needsUpdate=true;
      figure.moveTo(next);
      snapshot=next;
      bubble.textContent = next.her.activity;
      const key = next.window + '/' + next.her.asleep;
      if (key !== lightKey) { lightRoom(next.window, next.her.asleep); lightKey = key; }
      scheduleFrame();
    },
    meteor:()=>nightSky.streak(rig.camera),trace:show=>nightSky.trace(show),get flying(){return nightSky.flying},
    bookmark:()=>rig.bookmark(),drive:fn=>rig.drive(fn),get plantStage(){return garden.plantStage},setDecor,setLook,ringBell:()=>terrace.strike(),get delivered(){return terrace.delivered},
    setGarden(state, bucket) {
      garden.watering=!!state.sprinkle;
      garden.setState(state,bucket,performance.now());
      orchard.set(state,bucket);terrace.set(state,bucket);
      lookout.set(state,bucket);haven.set(state,bucket);
      if(plants.set(state,bucket,Date.now())) { renderer.shadowMap.needsUpdate=true; rig.fitPlants(); }
      scheduleFrame();
    },
    setDrawings(list) { drawingList = list; syncDrawings(); },
    setStockings(filled) { festive.setStockings(filled); renderer.shadowMap.needsUpdate = true; scheduleFrame(); },
    setNotes(count) { note.visible = count > 0; scheduleFrame(); },
    react(expression,duration){figure.setPose({expression,duration})},
    setAppearance(appearance){figure.setPose({appearance})},
    dispose(){ active=false; pause(); observer.disconnect(); shading.dispose(); figure.dispose();terrace.dispose();orchard.dispose();plants.dispose(); lookout.dispose();haven.dispose(); nightSky.dispose(); ink?.dispose(); lens.dispose();renderer.dispose(); },
  };
}
