import * as THREE from '../vendor/three/three.module.min.js';
import { seatHeight, bedCoverHeight } from './materials.js';
import { roomSlot, site } from './slots.js';
const motionNames = ['idle', 'sit', 'write', 'sleep', 'window', 'play', 'walk'];
const motionFade = .4;
export const isSeated = (name) => name === 'sit' || name === 'write';
export async function readModelConfig() {
  const slot=await roomSlot();
  if(!slot)return null;
  const { type='pmx', file, scale=type==='pmx' ? .08 : 1, version, motions={} }=slot;
  const extension=({vrm:/\.vrm$/i,pmx:/\.pmx$/i,glb:/\.glb$/i})[type];
  if (!(extension instanceof RegExp) || typeof file !== 'string' || !extension.test(file) || !Number.isFinite(scale) || scale <= 0) {
    throw new Error('Invalid model config');
  }
  const parts = file.split('/');
  if (parts.some((part) => !part || part.startsWith('.') || part.includes('..') || /[\\:]/.test(part))) {
    throw new Error('Invalid model path');
  }
  const revision = typeof version === 'string' && /^[\w.-]{1,40}$/.test(version) ? `?v=${encodeURIComponent(version)}` : '';
  const motionUrls = new Map();
  for (const name of motionNames) {
    const path = motions?.[name];
    if (typeof path === 'string' && /^motions\/[a-z0-9-]+\.vrma$/.test(path)) {
      motionUrls.set(name, `${site('model/')}${path}${revision}${revision && name === 'walk' ? '-walk-r2' : ''}`);
    }
  }
  const url = site('model/') + parts.map(encodeURIComponent).join('/') + (type === 'vrm' ? revision : '');
  if(type==='glb'){
    const {height=1.58,facing=0,clips={},sitOffset=[0,0,0]}=slot;
    if(!Number.isFinite(height)||height<=0||height>5||!Number.isFinite(facing)||!Array.isArray(sitOffset)||
       sitOffset.length!==3||!sitOffset.every(n=>Number.isFinite(n)&&Math.abs(n)<=3))throw Error('Invalid GLB dimensions');
    return { type, url:url+revision, clips:clips||{}, height, facing, sitOffset };
  }
  return { type, scale, version, url, motionUrls };
}

export async function loadPmx({ url, scale }) {
  const { MMDLoader } = await import('../vendor/three/addons/loaders/MMDLoader.js');
  const manager = new THREE.LoadingManager();
  manager.setURLModifier((name) => {
    if (name.startsWith('data:image/png;base64,')) return name;
    const resolved = new URL(name, location.origin);
    if (resolved.origin !== location.origin || !resolved.href.startsWith(site('model/'))) {
      throw new Error('PMX textures must stay inside /model/');
    }
    return resolved.href;
  });
  const model = await new Promise((resolve, reject) => {
    let mesh;
    manager.onError = (name) => reject(new Error('PMX asset could not be read: ' + name));
    manager.onLoad = () => resolve(mesh);
    new MMDLoader(manager).load(url, (loaded) => { mesh = loaded; }, undefined, reject);
  });
  if (!model) throw new Error('Missing PMX model');
  model.scale.setScalar(scale);
  const bounds = new THREE.Box3().setFromObject(model);
  if (bounds.isEmpty()) throw new Error('Empty PMX model');
  model.position.y = -bounds.min.y;
  return { model, headHeight: bounds.max.y - bounds.min.y };
}

// r6 adds `curious` (custom, used for 疑惑) and `angry`; names missing from an older model are skipped.
export const expressionNames = ['blink', 'happy', 'relaxed', 'surprised', 'curious', 'angry', 'aa', 'ih', 'ou', 'ee', 'oh'];

export function setProgrammaticPose(humanoid, pose, sitAmount, phase) {
  humanoid.resetNormalizedPose();
  const angle = (name, x, y, z) => humanoid.getNormalizedBoneNode(name)?.rotation.set(x, y, z);
  // Standing and deep-sit angles.
  const writing = pose === 'write' ? sitAmount : 0;
  angle('leftUpperArm', -.35 * sitAmount - .30 * writing, 0, -.89 - .18 * sitAmount);
  angle('rightUpperArm', -.35 * sitAmount - .43 * writing, 0, .89 + .18 * sitAmount);
  angle('leftLowerArm', 0, -.12, -.07);
  angle('rightLowerArm', -.24 * writing, .12 + .15 * writing, .07);
  const swing = pose === 'walk' ? .24 * Math.sin(phase * 11) : 0;
  angle('leftUpperLeg', -1.41 * sitAmount + swing, 0, .10 * sitAmount);
  angle('rightUpperLeg', -1.41 * sitAmount - swing, 0, -.10 * sitAmount);
  angle('leftLowerLeg', 1.43 * sitAmount + Math.max(0, -swing) * .7, 0, 0);
  angle('rightLowerLeg', 1.43 * sitAmount + Math.max(0, swing) * .7, 0, 0);
  if (pose !== 'sleep') angle('spine', Math.sin(phase * 2.4) * .022 * (1 - sitAmount) + .12 * writing, 0, 0);
  angle('head', .27 * writing, 0, pose === 'window' ? -.13 : 0);
}

export async function loadVrm({ url, scale, version }) {
  const [{ GLTFLoader }, { VRMLoaderPlugin, VRMUtils }] = await Promise.all([
    import('../vendor/three/addons/loaders/GLTFLoader.js'),
    import('../vendor/three-vrm/three-vrm.module.min.js'),
  ]);
  const gltf = await new GLTFLoader().register((parser) => new VRMLoaderPlugin(parser)).loadAsync(url);
  const vrm = gltf.userData.vrm;
  const hips = vrm?.humanoid?.getNormalizedBoneNode('hips');
  const head = vrm?.humanoid?.getNormalizedBoneNode('head');
  if (!hips || !head || !vrm.expressionManager) throw new Error('Missing VRM avatar data');
  if (vrm.meta?.metaVersion === '0') VRMUtils.rotateVRM0(vrm);
  const model = new THREE.Group();
  model.add(vrm.scene);
  setProgrammaticPose(vrm.humanoid, 'idle', 0, 0);
  vrm.humanoid.update();
  const bounds = new THREE.Box3().setFromObject(model, true);
  const height = bounds.max.y - bounds.min.y;
  if (!Number.isFinite(height) || height <= 0) throw new Error('Empty VRM model');
  const meters = 1.45 * scale / height;
  const hipHeight = hips.getWorldPosition(new THREE.Vector3()).y * meters;
  model.scale.setScalar(meters);
  // Use the existing standing calibration, then display the authored rest pose until idle loads.
  vrm.humanoid.resetNormalizedPose();
  vrm.humanoid.update();
  return {
    model, vrm, hips, head, version: version ?? vrm.meta?.version ?? '—', headHeight: height * meters,
    standingY: -bounds.min.y * meters,
    sittingY: seatHeight + .09 - hipHeight,
    lyingY: bedCoverHeight + bounds.max.x * meters,
    lyingZ: (bounds.max.y + bounds.min.y) * meters / 2,
    // The authored side-lying bounds sit .19 below the origin and center .10 toward the head (+X).
    sleepY: bedCoverHeight + .19 * meters,
    sleepZ: .10 * meters,
  };
}

export function createVrmMotions(vrm, urls, onReady) {
  const mixer = new THREE.AnimationMixer(vrm.scene);
  const clips = new Map(), playing = new Map();
  const deepSit = `${vrm.expressionManager.getExpression('deepSit')?.name}.weight`;
  const hipsPosition = `${vrm.humanoid.getNormalizedBoneNode('hips').name}.position`;
  let loader, current, elapsed = motionFade;

  function request(name) {
    const url = urls.get(name);
    clips.set(name, url ? undefined : null);
    if (!url) return;
    loader ??= Promise.all([
      import('../vendor/three/addons/loaders/GLTFLoader.js'),
      import('../vendor/three-vrm-animation/three-vrm-animation.module.min.js'),
    ]).then(([{ GLTFLoader }, { VRMAnimationLoaderPlugin, VRMLookAtQuaternionProxy, createVRMAnimationClip }]) => {
      if (vrm.lookAt) vrm.scene.add(new VRMLookAtQuaternionProxy(vrm.lookAt));
      return { load: new GLTFLoader().register((parser) => new VRMAnimationLoaderPlugin(parser)), createVRMAnimationClip };
    });
    void loader.then(async ({ load, createVRMAnimationClip }) => {
      const data = await load.loadAsync(url);
      const animation = data.userData.vrmAnimations?.[0];
      if (!animation) throw new Error('Missing VRMA animation');
      const clip = createVRMAnimationClip(animation, vrm);
      if (name === 'walk') {
        clip.tracks = clip.tracks.filter((track) => track.name !== hipsPosition &&
          track.name !== '.position' && track.name !== `${vrm.scene.name}.position`);
      }
      if (!clip.tracks.length || !(clip.duration > 0)) throw new Error('Empty VRMA clip');
      if (isSeated(name) && vrm.expressionManager.getExpression('deepSit') &&
          !clip.tracks.some((track) => track.name === deepSit)) {
        // A constant track lets the mixer blend this weight with any authored deepSit curves.
        clip.tracks.push(new THREE.NumberKeyframeTrack(deepSit, [0, clip.duration], [1, 1]));
      }
      const loop = mixer.clipAction(clip);
      let held;
      if (name === 'idle') {
        const firstFrame = new THREE.AnimationClip('idle (frame 0)', 0,
          clip.tracks.map((track) => track.clone().trim(0, 0)));
        held = mixer.clipAction(firstFrame).setLoop(THREE.LoopOnce, 1);
        held.clampWhenFinished = true;
      }
      clips.set(name, { loop: { name, action: loop }, held: held && { name, action: held } });
    }).catch((error) => {
      clips.set(name, null);
      console.warn(`3D motion ${name} could not be loaded`, error);
    }).finally(onReady);
  }

  for(const name of ['idle','sit','walk','write','window','sleep'])request(name);
  return {
    get idleDuration() { return clips.get('idle')?.loop.action.getClip().duration; },
    update(name, wave, dt) {
      if (clips.get('idle') !== undefined && !clips.has(name)) request(name);
      const clip = clips.get(name);
      if (clip === null) {
        mixer.stopAllAction();
        playing.clear();
        current = undefined;
        return { fallback: true };
      }
      const next = (name === 'idle' && !wave ? clip?.held : clip?.loop) ?? current ?? clips.get('idle')?.held;
      if (!next) return {};
      if (next !== current) {
        if (!playing.size) {
          vrm.humanoid.resetNormalizedPose();
          vrm.expressionManager.setValue('deepSit', 0);
        }
        // Start from the live weights so switching again mid-fade stays continuous.
        for (const [motion] of playing) playing.set(motion, motion.action.getEffectiveWeight());
        if (!playing.has(next)) {
          next.action.reset().play();
          playing.set(next, 0);
        }
        current = next;
        elapsed = playing.size === 1 ? motionFade : 0;
      }
      elapsed += dt;
      const blend = Math.min(1, elapsed / motionFade);
      let seatWeight = 0, sleepWeight = 0;
      for (const [motion, from] of playing) {
        const weight = THREE.MathUtils.lerp(from, Number(motion === current), blend);
        if (!weight && motion !== current) {
          motion.action.stop();
          playing.delete(motion);
          continue;
        }
        motion.action.setEffectiveWeight(weight);
        if (isSeated(motion.name)) seatWeight += weight;
        if (motion.name === 'sleep') sleepWeight = weight;
      }
      mixer.update(dt);
      return { seatWeight, sleepWeight, name: current.action === clips.get('idle')?.held.action ? 'idle (第 0 帧)' : current.name,
        time: current.action.time, blending: blend < 1 };
    },
  };
}

export function createAvatarDebug(canvas, avatar, { selectShot, selectPose, selectMotion, forcePose, invalidate }) {
  const panel = document.createElement('section');
  panel.className = 'avatar-debug';
  for (const event of ['input', 'change', 'click']) panel.addEventListener(event, invalidate);
  panel.setAttribute('aria-label', '3D 模型调试');
  const content = document.createElement('div');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.textContent = '隐藏面板';
  toggle.setAttribute('aria-expanded', 'true');
  toggle.addEventListener('click', () => {
    content.hidden = !content.hidden;
    toggle.textContent = content.hidden ? '显示面板' : '隐藏面板';
    toggle.setAttribute('aria-expanded', String(!content.hidden));
  });
  panel.append(toggle, content);

  const shots = document.createElement('div');
  shots.className = 'avatar-debug-shots';
  shots.setAttribute('role', 'group');
  shots.setAttribute('aria-label', '截图机位');
  const shotButtons = new Map();
  for (const [key, name] of [['front', '正面'], ['left', '侧面'], ['back', '背面'], ['above', '俯视'], ['', '退出机位']]) {
    const shot = document.createElement('button');
    shot.type = 'button';
    shot.textContent = name;
    shot.disabled = !key;
    shot.setAttribute('aria-pressed', 'false');
    shot.addEventListener('click', () => selectShot(key));
    shotButtons.set(key, shot);
    shots.append(shot);
  }
  const poseLabel = document.createElement('label');
  const poses = document.createElement('select');
  for (const [key, name] of [['', '跟随房间'], ['stand', '站立'], ['sofa', '沙发深坐'],
    ['chair', '书桌椅深坐'], ['write', '写字'], ['sleep', '睡']]) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = name;
    poses.append(option);
  }
  poses.addEventListener('change', () => {
    motions.value = '';
    selectMotion('');
    selectPose(poses.value);
  });
  poseLabel.append('姿势', poses);

  const motionLabel = document.createElement('label');
  const motions = document.createElement('select');
  for (const name of ['', ...motionNames]) {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name || '跟随房间';
    motions.append(option);
  }
  motions.addEventListener('change', () => {
    poses.value = '';
    selectPose('');
    selectMotion(motions.value);
  });
  motionLabel.append('动作', motions);

  const status = document.createElement('p'), action = document.createElement('p'), sit = document.createElement('p');
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = '强制坐下';
  button.addEventListener('click', () => {
    const seated = forcePose();
    poses.value = '';
    motions.value = '';
    selectPose('');
    selectMotion('');
    button.textContent = seated ? '强制站立' : '强制坐下';
  });
  content.append(shots, poseLabel, motionLabel, status, action, sit);
  const sliders = new Map();
  for (const name of expressionNames) {
    const label = document.createElement('label'), input = document.createElement('input');
    const value = document.createElement('output');
    input.type = 'range'; input.min = 0; input.max = 1; input.step = .01; input.value = 0;
    const slider = { input, value, override: null };
    input.addEventListener('input', () => { slider.override = Number(input.value); });
    label.append(name, input, value);
    content.append(label);
    sliders.set(name, slider);
  }
  content.append(button);
  canvas.parentElement.append(panel);
  return {
    setVisible(visible) { panel.hidden = !visible; },
    setShot(key) {
      for (const [mode, shot] of shotButtons) shot.setAttribute('aria-pressed', String(!!key && key === mode));
      shotButtons.get('').disabled = !key;
    },
    setPose(pose, feetToSeat, forced, motion) {
      const { humanoid, expressionManager } = avatar.vrm;
      const knee = (name) => THREE.MathUtils.radToDeg(humanoid.getNormalizedBoneNode(name).rotation.x).toFixed(1);
      const seat = feetToSeat === null ? '—' : `${feetToSeat.toFixed(2)} m`;
      const deepSit = expressionManager.getValue('deepSit');
      status.textContent = `${avatar.version} · ${pose} · 座高 ${seatHeight.toFixed(2)} m`;
      action.textContent = motion?.name ? `动作 ${motion.name} · ${motion.time.toFixed(2)} s`
        : motion?.fallback ? `动作 ${pose}（备用姿势）` : '动作载入中';
      sit.textContent = `座面相对脚部原点 ${seat} · 膝角 左 ${knee('leftLowerLeg')}° / 右 ${knee('rightLowerLeg')}° · deepSit ${deepSit?.toFixed(2) ?? '—'}`;
      button.textContent = (forced ?? isSeated(pose)) ? '强制站立' : '强制坐下';
    },
    expression(name, automatic) {
      const slider = sliders.get(name);
      const weight = slider.override ?? automatic;
      if (slider.override === null) slider.input.value = weight;
      slider.value.textContent = weight.toFixed(2);
      return weight;
    },
  };
}
