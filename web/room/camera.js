import * as THREE from '../vendor/three/three.module.min.js';
import {mainView,pageView,shelfView} from './alcove/plan.js';
import { OrbitControls } from '../vendor/three/addons/controls/OrbitControls.js';
import { gardenArt, gardenFloorAt } from '../garden.js';
import { sunlight } from './observing.js';
import { roomAt, studioViews } from '../studio.js';

export function clampCameraTarget(target, [x, z, width, depth], maxY, minY = 0) {
  const clamp = THREE.MathUtils.clamp;
  return target.set(clamp(target.x, x, x + width), clamp(target.y, minY, maxY), clamp(target.z, z, z + depth));
}

function shortSideTangent(fov, aspect) {
  return Math.tan(THREE.MathUtils.degToRad(fov / 2)) * Math.min(1, aspect);
}

export function sphereFramingDistance(radius, fov, aspect) {
  const slope = .60 * shortSideTangent(fov, aspect);
  // The outline of a sphere is the tangent from the eye to its surface.
  return Math.max(.45, radius * Math.hypot(1, 1 / slope));
}

export function pictureFramingDistance(width, height, fov, aspect) {
  return Math.max(width, height) / (2 * .80 * shortSideTangent(fov, aspect));
}

export function overviewFramingDistance(layout, aim, direction, fov, aspect) {
  const across = new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),direction).normalize();
  const vertical = new THREE.Vector3().crossVectors(direction,across);
  const tangent = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const low = gardenArt.base.y - gardenArt.base.soilDepth, high = gardenArt.camera.overviewTop;
  let distance = 0;
  for (const x of [0,layout.width]) for (const y of [low,high]) for (const z of [0,layout.height]) {
    const p = new THREE.Vector3(x,y,z).sub(aim);
    const extent = Math.max(Math.abs(p.dot(across)) / (tangent*aspect), Math.abs(p.dot(vertical)) / tangent);
    distance = Math.max(distance, p.dot(direction) + gardenArt.camera.overviewMargin*extent);
  }
  return distance;
}

export function createCameras({layout,canvas,cameras,renderer,studio,home,garden,desk,world,scheduleFrame,openNotes,openDrawing,viewport}) {
  let studioView='', onShot,drive=null;
  const yardView = gardenArt.camera;
  const overview = new THREE.PerspectiveCamera(42, 1, .12, 100);
  overview.position.fromArray(yardView.overviewOffset).add(new THREE.Vector3(layout.width/2,yardView.overviewY,layout.height/2));
  const interior = new THREE.PerspectiveCamera(58, 1, .075, 45);
  const controls = new OrbitControls(overview, canvas);
  const interiorControls = new OrbitControls(interior, canvas);
  interiorControls.enabled = false;
  for (const orbit of [controls, interiorControls]) {
    orbit.enablePan = orbit.zoomToCursor = orbit.enableDamping = true;
    orbit.dampingFactor = .12;
    orbit.minPolarAngle = .11;
  }
  controls.target.set(layout.width / 2, yardView.overviewY, layout.height / 2);
  controls.minDistance = 1;
  controls.maxDistance = yardView.overviewMinMax;
  const overviewPolarLimit = Math.PI / 2 - .12;
  controls.maxPolarAngle = overviewPolarLimit;
  interiorControls.minDistance = .35;
  interiorControls.maxPolarAngle = Math.PI / 2;
  controls.update();
  controls.saveState();
  let camera = overview, orbit = controls, currentView = 'overview';
  const houseRect = [0, 0, layout.width, layout.height];
  let targetRect = houseRect, ownerMoved = false, gesture = false, flight, framed;
  let shotMode = '', shotCamera, shotFit;
  const shotHips = new THREE.Vector3(), shotDirection = new THREE.Vector3();
  const shotRotation = new THREE.Quaternion(), shotBounds = new THREE.Box3(), shotPoint = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  function enableCurrentControls() {
    controls.enabled = viewport.active && !drive && !shotMode && camera === overview;
    interiorControls.enabled = viewport.active && !drive && !shotMode && camera === interior;
  }
  function selectShot(mode) {
    if (!shotMode && !mode) return;
    shotMode = mode;
    shotFit = undefined;
    home.visible = garden.root.visible = !mode;
    cameras.hidden = !!mode;
    cancelTaps();
    interruptFlight();
    enableCurrentControls();
    if (!mode) renderer.shadowMap.needsUpdate = true;
    onShot?.(mode);
    scheduleFrame();
  }

  function frameShot({model, hips}, pose, sitAmount, facing, sleepWeight) {
    shotCamera ??= new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 10);
    hips.getWorldPosition(shotHips);
    model.getWorldQuaternion(shotRotation);
    if (shotMode === 'left') shotDirection.set(1, 0, 0);
    else shotDirection.set(0, 0, shotMode === 'back' ? -1 : 1);
    shotDirection.applyQuaternion(shotRotation);
    shotCamera.up.copy(up);
    if (shotMode === 'above') shotDirection.setY(0).normalize().setY(1).normalize();
    else shotCamera.up.applyQuaternion(shotRotation);
    shotCamera.position.copy(shotHips).addScaledVector(shotDirection, 3);
    shotCamera.lookAt(shotHips);
    shotCamera.updateMatrixWorld();

    // Measure the posed model when the view or pose changes, and track the hips every frame.
    const key = `${pose}/${Math.round(sitAmount * 8)}/${Math.round(facing * 8)}/${Math.round(sleepWeight * 8)}`;
    if (shotFit?.key !== key) {
      shotBounds.setFromObject(model, true);
      let left = Infinity, right = -Infinity, bottom = Infinity, top = -Infinity;
      for (const x of [shotBounds.min.x, shotBounds.max.x]) {
        for (const y of [shotBounds.min.y, shotBounds.max.y]) {
          for (const z of [shotBounds.min.z, shotBounds.max.z]) {
            shotPoint.set(x, y, z).applyMatrix4(shotCamera.matrixWorldInverse);
            left = Math.min(left, shotPoint.x); right = Math.max(right, shotPoint.x);
            bottom = Math.min(bottom, shotPoint.y); top = Math.max(top, shotPoint.y);
          }
        }
      }
      shotFit = { key, x: (left + right) / 2, y: (bottom + top) / 2, width: right - left, height: top - bottom };
    }
    const {width,height}=viewport;
    const aspect = width && height ? width / height : 1;
    const halfHeight = Math.max(shotFit.height, shotFit.width / aspect) / 1.6;
    const halfWidth = halfHeight * aspect;
    shotCamera.left = shotFit.x - halfWidth; shotCamera.right = shotFit.x + halfWidth;
    shotCamera.bottom = shotFit.y - halfHeight; shotCamera.top = shotFit.y + halfHeight;
    shotCamera.updateProjectionMatrix();
  }
  const viewpoints = {
    living: [.66, .74, 'window', 0, 1.04],
    study: [.40, .87, 'desk', -.97, .91],
    bedroom: [.16, .88, 'bed', 0, .74],
    balcony: [.82, .24, 'railing', .6, .82],
  };
  const resetButton = cameras.querySelector('[data-camera-reset]');
  const hint = document.getElementById('camera-hint');
  const subviews = { 'studio-easel': {label: '画架'}, 'studio-gallery': {label: '画廊'} };
  const pavilionViews={'observatory-hill':{label:'全亭'},'observatory-scope':{label:'望远镜'},'observatory-deck':{label:'亭内'},'observatory-up':{label:'仰望'},'observatory-board':{label:'黑板'}};
  for (const [room, {label}] of Object.entries({...layout.rooms, greenhouse:{label:'暖房'}, observatory:{label:'观星亭'}, ...pavilionViews, ...subviews})) {
    const button = document.createElement('button');
    button.type = 'button'; button.dataset.room = room; button.textContent = label;
    button.setAttribute('aria-pressed', 'false');
    button.hidden = room in subviews || room in pavilionViews;
    cameras.insertBefore(button, resetButton);
  }
  function dismissHint() {
    hint.setAttribute('aria-hidden', 'true');
  }
  const oldTarget = new THREE.Vector3();
  function floorLimit(aim) {
    return camera === interior && interior.userData.room !== 'garden' ? 0 : gardenFloorAt(aim.z, layout);
  }
  function constrainTarget() {
    oldTarget.copy(orbit.target);
    clampCameraTarget(orbit.target, targetRect, camera === overview ? 2.2 : 2.4, floorLimit(orbit.target));
    // Translate eye and target together at a boundary, preserving the orbit radius and angle.
    camera.position.sub(oldTarget.sub(orbit.target));
  }
  function stopInertia() {
    // One undamped update consumes the pending pan/rotation. Keep the displayed pose.
    const eye = camera.position.clone(), rotation = camera.quaternion.clone(), aim = orbit.target.clone();
    orbit.enableDamping = false;
    orbit.update();
    orbit.enableDamping = true;
    camera.position.copy(eye); camera.quaternion.copy(rotation); orbit.target.copy(aim);
    camera.updateMatrixWorld();
  }
  function interruptFlight() {
    if (!flight) return;
    flight = null;
    const radius = THREE.MathUtils.clamp(camera.position.distanceTo(orbit.target), orbit.minDistance, orbit.maxDistance);
    camera.getWorldDirection(orbit.target).multiplyScalar(radius).add(camera.position);
    constrainTarget();
  }
  for (const control of [controls, interiorControls]) {
    control.addEventListener('start', () => {
      interruptFlight(); gesture = true; dismissHint();
    });
    control.addEventListener('end', () => { gesture = false; });
    control.addEventListener('change', () => {
      if (drive || control !== orbit) return;
      constrainTarget();
      if (gesture) {
        ownerMoved = true; framed = null;
        if (camera === overview) controls.maxPolarAngle = overviewPolarLimit;
      }
      scheduleFrame();
    });
  }
  function fitGallery() {
    if (drive || studioView !== 'gallery' || ownerMoved) return;
    interior.fov = studio.galleryFov(interior.aspect);
    interior.updateProjectionMatrix();
  }
  function setInteriorView(eye, target, fov, room = roomAt(layout,target[0],target[2])) {
    camera = interior; orbit = interiorControls;
    targetRect = layout.rooms[room]?.rect || houseRect;
    interior.userData.room = room;
    interior.far=room==='garden'?135:45;
    interior.position.set(...eye);
    orbit.target.set(...target);
    orbit.maxDistance = 1.6 * interior.position.distanceTo(orbit.target);
    interior.zoom = 1;
    interior.fov = fov;
    interior.updateProjectionMatrix();
    orbit.update();
    enableCurrentControls();
    scheduleFrame();
  }
  let framedStage;
  function fitPlants(force=false) {
    if(drive||!currentView.startsWith('greenhouse')||ownerMoved||shotMode||gesture||flight)return;
    const stage=garden.plantStage??-1;
    if(!force&&framedStage===stage)return;
    framedStage=stage;
    const [eye,aim,fov]=({
      'greenhouse':garden.holdingCan?[[12.075,.80,9.67],[12.89,.153,8.45],66]:[[12.15,.48,9.3],[14.6,.33,8.6],60],
      'greenhouse-wide':[[11.99,1.129,12.665],[13,.471,8.55],43],
      'greenhouse-bed':stage<=2?[[12.593,.272,9.057],[12.278,-.337,8.526],48]:[[12.716,.556,9.452],[12.307,-.058,8.512],59],
      'greenhouse-book':[[13.593,.75,9.296],[13.624,-.028,9.055],31],
      'greenhouse-bloom':garden.watering?[[12.744,.40,10.321],[12.737,.347,9.04],57]:[[12.403,.203,9.85],[12.639,-.178,9.13],36]
    })[currentView];
    const adjust=360/Math.PI*Math.atan(Math.tan(fov*Math.PI/360)*Math.max(1,Math.min(2.45,1.65/interior.aspect)));
    setInteriorView(eye,aim,adjust,'garden');
  }
  let upward=false;
  const inPavilion=()=>!shotMode&&(currentView==='observatory'||currentView in pavilionViews);
  function framePavilion(sun,reset=false){
    if(drive||!inPavilion()||ownerMoved||gesture||flight)return;
    const up=currentView==='observatory-up'||(currentView==='observatory'&&sun.raised);
    if(!reset&&up===upward)return;
    upward=up;
    const [x,z]=gardenArt.path.pad;
    interiorControls.maxPolarAngle=Math.PI-.074;
    const place=currentView.slice(12);
    const [eye,aim,angle]=({
      deck:[[-1.895,.479,.174],[.041,.289,.006],48.4],
      hill:[[-4.494,1.204,-.144],[0,.769,0],48.3],
      board:[[-.127,.554,-.591],[.532,.54,-1.053],48.5],
      up:[[.249,.455,-.198],[-.053,1.942,-.103],81],
      scope:[[-.937,.369,.204],[-.097,.718,.722],42.2]
    })[place]||[[-1.895,.479,.174],[.041,.289,.006],48.4];
    const fov=360/Math.PI*Math.atan(Math.tan(angle*Math.PI/360)*Math.max(1,Math.min(2.34,1.64/interior.aspect)));
    setInteriorView([x+eye[0],eye[1],z+eye[2]],[x+aim[0],aim[1],z+aim[2]],Math.min(119,fov),'garden');
  }
  function selectCamera(room, releaseOwner = true) {
    const keepOwner = !releaseOwner && ownerMoved;
    cancelTaps();
    flight = framed = null;
    canvas.style.cursor = '';
    gesture = ownerMoved = false;
    stopInertia();
    currentView = room;
    upward=false;
    interiorControls.maxPolarAngle=Math.PI/2;
    controls.maxPolarAngle = overviewPolarLimit;
    studioView = room === 'studio' ? 'overview' : room === 'studio-gallery' ? 'gallery'
      : room === 'studio-easel' ? 'easel' : room==='studio-art'?'art':'';
    if (room === 'overview') {
      camera = overview; orbit = controls; targetRect = houseRect;
      controls.reset();
    } else {
      if (studioView) {
        const [eye,target,fov] = studioViews[studioView];
        const k=studioView==='easel'?Math.max(1,Math.min(2.3,1.64/interior.aspect)):studioView==='art'?Math.max(1,.90/interior.aspect):1;
        setInteriorView(eye,target,Math.atan(k*Math.tan(fov*Math.PI/360))*360/Math.PI,'studio');
        fitGallery();
      } else if(inPavilion()) {
        framePavilion(sunlight(Date.now()),true);
      } else if (room.startsWith('greenhouse')) {
        fitPlants(true);
      } else if (room==='balcony'||room.startsWith('balcony-')){
        const [eye,aim,angle]=room==='balcony-view'?[[1.363,2.141,7.984],[6.377,.742,11.656],53.8]:
          room==='balcony-bell'?[[2.124,1.551,6.799],[2.718,1.445,7.439],38.71]:
          [[1.156,1.103,5.999],[3.606,.86,7.51],42.5];
        const k=Math.max(1,Math.min(2.31,1.636/interior.aspect));
        setInteriorView(eye,aim,360/Math.PI*Math.atan(k*Math.tan(angle*Math.PI/360)),room==='balcony-view'?'garden':'balcony');
      } else if (room==='garden' || room.startsWith('garden-')) {
        const [eye,aim,fov]=room==='garden-pond'?[[1.71,.828,13.545],[3.10,-.437,12.753],49]:
          room==='garden-wide'?[[6.91,6.797,22.473],[7.9,.185,10.674],45.83]:
          [[3.917,.679,11.327],[7.125,.249,11.171],44.32];
        const k=Math.max(1,Math.min(2.28,1.62/interior.aspect));
        setInteriorView(eye,aim,360/Math.PI*Math.atan(k*Math.tan(fov*Math.PI/360)),'garden');
      } else if (room === 'study'||room==='study-page'||room==='study-shelf') {
        const [eye,aim,angle]=room==='study'?mainView:room==='study-page'?pageView:shelfView;
        const fov=360/Math.PI*Math.atan(Math.tan(angle*Math.PI/360)*Math.max(1,Math.min(1.95,1.57/interior.aspect)));
        setInteriorView(eye,aim,fov,'study');
      } else if(room==='bedroom'||room==='bedroom-jar'){
        const [eye,aim,angle]=room==='bedroom'?[[11.381,1.946,3.064],[9.132,.977,5.608],46.73]:[[9.52,1.297,3.909],[8.617,.904,4.184],38];
        const fov=360/Math.PI*Math.atan(Math.tan(angle*Math.PI/360)*Math.max(1,Math.min(2.12,1.63/interior.aspect)));
        setInteriorView(eye,aim,fov,'bedroom');
      } else if (room === 'living') {
        const fov=360/Math.PI*Math.atan(Math.tan(22.1*Math.PI/180)*Math.max(1,Math.min(1.82,1.54/interior.aspect)));
        setInteriorView([6.36,1.595,.821],[2.15,.905,3.59],fov,room);
      } else {
        const [x, z, w, d] = layout.rooms[room].rect;
        const [u, v, spot, offset, eyeTarget] = viewpoints[room];
        const [px, pz] = layout.spots[room][spot];
        setInteriorView([x + u*w,1.48,z + v*d],[px,eyeTarget,pz + offset],58,room);
      }
    }
    ownerMoved = keepOwner;
    enableCurrentControls();
    for (const button of cameras.querySelectorAll('button[data-room]')) {
      button.setAttribute('aria-pressed', String(button.dataset.room === room));
      if (button.dataset.room in subviews) button.hidden = !studioView;
      if (button.dataset.room in pavilionViews) button.hidden=!inPavilion();
    }
    scheduleFrame();
  }
  cameras.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || shotMode) return;
    dismissHint();
    selectCamera(button === resetButton ? currentView : button.dataset.room);
  });

  const pictures = new Map([[studio.canvas, studio.easelPicture], [studio.glow, studio.easelPicture],
    [studio.easelPicture.face, studio.easelPicture], ...studio.slots.map(slot => [slot.mount, slot.picture])]);
  function hitAction(object) {
    for (let part = object; part; part = part.parent) {
      if (part === desk) return desk;
      const picture = pictures.get(part);
      if (picture?.drawing) return picture;
    }
  }
  const ray = new THREE.Raycaster(), pointer = new THREE.Vector2();
  const pictureParts = [...pictures.keys()], pickables = [];
  function pick(x, y, picturesOnly = false) {
    const bounds = canvas.getBoundingClientRect();
    pointer.set((x - bounds.left) / bounds.width * 2 - 1, 1 - (y - bounds.top) / bounds.height * 2);
    camera.updateMatrixWorld();
    ray.setFromCamera(pointer, camera);
    ray.near = camera.near; ray.far = camera.far;
    if (picturesOnly && !ray.intersectObjects(pictureParts, true).length) return;
    pickables.length = 0;
    world.traverseVisible(part => { if ((part.isMesh || part.isSprite) && !part.userData.ignoreRoomPick && part.material.visible !== false) pickables.push(part); });
    const hit = ray.intersectObjects(pickables, false).find(({object, face}) =>
      (Array.isArray(object.material) ? object.material[face.materialIndex] : object.material).visible);
    return hit?.object.userData.sky ? undefined : hit;
  }
  function flyTo(aim, direction, requestedDistance, picture) {
    ownerMoved = true; framed = null;
    stopInertia();
    clampCameraTarget(aim, targetRect, camera === overview ? 2.2 : 2.4, floorLimit(aim));
    // A vertical gallery wall needs a level sightline for the duration of its close-up.
    if (camera === overview) controls.maxPolarAngle = picture ? Math.PI / 2 : overviewPolarLimit;
    const offset = new THREE.Spherical().setFromVector3(direction);
    offset.phi = THREE.MathUtils.clamp(offset.phi, orbit.minPolarAngle, orbit.maxPolarAngle);
    offset.radius = THREE.MathUtils.clamp(requestedDistance, orbit.minDistance, orbit.maxDistance);
    const eye = new THREE.Vector3().setFromSpherical(offset).add(aim);
    flight = { start: performance.now(), fromEye: camera.position.clone(), fromAim: orbit.target.clone(),
      fromRotation: camera.quaternion.clone(), fromZoom: camera.zoom, eye, aim,
      rotation: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(eye, aim, up)),
      // Keep small artwork at the requested scale even at the orbit's physical near limit.
      zoom: picture ? offset.radius / requestedDistance : Math.max(1, offset.radius / requestedDistance),
      picture, drawing: picture?.drawing };
    scheduleFrame();
  }
  function updateFlight(time) {
    const f = flight, t = THREE.MathUtils.clamp((time - f.start) / 600, 0, 1);
    const ease = t * t * (3 - 2 * t);
    camera.position.lerpVectors(f.fromEye, f.eye, ease);
    camera.quaternion.slerpQuaternions(f.fromRotation, f.rotation, ease);
    orbit.target.lerpVectors(f.fromAim, f.aim, ease);
    camera.zoom = THREE.MathUtils.lerp(f.fromZoom, f.zoom, ease);
    camera.updateProjectionMatrix();
    if (t < 1) { scheduleFrame(); return; }
    flight = null;
    orbit.update();
    if (f.picture) framed = {picture: f.picture, drawing: f.drawing};
  }
  function focusObject(hit) {
    if (!hit) { selectCamera(currentView, false); return; }
    const {object, instanceId, point} = hit;
    const bounds = object.isSkinnedMesh ? object : object.geometry;
    if (!bounds.boundingSphere || object.isSkinnedMesh) bounds.computeBoundingSphere();
    const sphere = bounds.boundingSphere.clone();
    if (instanceId !== undefined) {
      const instance = new THREE.Matrix4();
      object.getMatrixAt(instanceId, instance);
      sphere.applyMatrix4(instance);
    }
    sphere.applyMatrix4(object.matrixWorld);
    flyTo(point.clone(), camera.position.clone().sub(point), sphereFramingDistance(sphere.radius, camera.fov, camera.aspect));
  }
  function focusPicture(picture) {
    if (!picture.drawing) return;
    if (framed?.picture === picture && framed.drawing.name === picture.drawing.name && framed.drawing.at === picture.drawing.at) {
      openDrawing(picture.drawing);
      return;
    }
    // An explicit click through a doorway can enter the studio. Keep the starting image continuous.
    if (camera === interior && interior.userData.room !== 'studio') {
      const eye = camera.position.clone(), rotation = camera.quaternion.clone(), fov = camera.getEffectiveFOV();
      selectCamera(picture === studio.easelPicture ? 'studio-easel' : 'studio-gallery');
      camera.position.copy(eye); camera.quaternion.copy(rotation);
      camera.zoom = shortSideTangent(camera.fov, 1) / shortSideTangent(fov, 1);
      camera.updateProjectionMatrix();
    }
    const face = picture.face, scale = face.getWorldScale(new THREE.Vector3());
    flyTo(face.getWorldPosition(new THREE.Vector3()), face.getWorldDirection(new THREE.Vector3()),
      pictureFramingDistance(scale.x, scale.y, camera.fov, camera.aspect), picture);
  }

  const pointers = new Set();
  let press, pendingTap, tapTimer, lastDouble, dragged = false;
  function cancelTaps() {
    clearTimeout(tapTimer); pendingTap = null; press = null;
  }
  canvas.addEventListener('pointerdown', e => {
    if(drive)return;
    if (shotMode) return;
    pointers.add(e.pointerId);
    if (pointers.size !== 1 || e.button !== 0 || e.shiftKey || e.metaKey || e.ctrlKey) {
      cancelTaps(); dragged = true; return;
    }
    dragged = false;
    press = {id: e.pointerId, x: e.clientX, y: e.clientY};
  });
  canvas.addEventListener('pointermove', e => {
    if(drive)return;
    if (press?.id === e.pointerId && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 5) {
      cancelTaps(); dragged = true;
    }
    if (e.pointerType === 'touch' || e.buttons || shotMode) return;
    const action = hitAction(pick(e.clientX, e.clientY, true)?.object);
    canvas.style.cursor = action?.drawing ? 'pointer' : '';
  });
  canvas.addEventListener('pointerleave', () => { canvas.style.cursor = ''; });
  canvas.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); cancelTaps(); dragged = true; });
  canvas.addEventListener('wheel', () => { cancelTaps(); }, {passive: true});
  canvas.addEventListener('pointerup', e => {
    if(drive)return;
    pointers.delete(e.pointerId);
    if (shotMode || press?.id !== e.pointerId) return;
    const down = press; press = null;
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) { dragged = true; return; }
    const tap = {x: e.clientX, y: e.clientY, time: e.timeStamp, type: e.pointerType};
    const hit = pick(tap.x, tap.y);
    const delay = tap.type === 'touch' ? 320 : 400;
    const pair = pendingTap && tap.type === pendingTap.type && tap.time - pendingTap.time <= delay &&
      Math.hypot(tap.x - pendingTap.x, tap.y - pendingTap.y) <= (tap.type === 'touch' ? 24 : 5);
    cancelTaps();
    if (pair) { lastDouble = tap; focusObject(hit); return; }
    pendingTap = tap;
    const action = hitAction(hit?.object), drawing = action?.drawing;
    tapTimer = setTimeout(() => {
      pendingTap = null;
      if (action === desk) void openNotes();
      else if (drawing && action.drawing?.name === drawing.name && action.drawing.at === drawing.at) focusPicture(action);
    }, delay);
  });
  canvas.addEventListener('dblclick', e => {
    if(drive)return;
    if (shotMode || dragged) return;
    e.preventDefault();
    // Browsers may also synthesize dblclick after our pointer-up pair.
    if (lastDouble && Math.abs(e.timeStamp - lastDouble.time) < 150 &&
        Math.hypot(e.clientX - lastDouble.x, e.clientY - lastDouble.y) < 24) return;
    cancelTaps(); focusObject(pick(e.clientX, e.clientY));
  });

  function resize(width,height) {
    for (const cam of [overview, interior]) { cam.aspect = width / height; cam.updateProjectionMatrix(); }
    fitGallery(); fitPlants(true); framePavilion(sunlight(Date.now()),true);
    // Reset framing includes the entire plinth at this viewport's actual aspect ratio.
    const aim = controls.target0, direction = new THREE.Vector3(...yardView.overviewOffset).normalize();
    const distance = overviewFramingDistance(layout,aim,direction,overview.fov,overview.aspect);
    const wasDefault = !(camera === overview && ownerMoved) &&
      overview.position.distanceToSquared(controls.position0) < .00001 && controls.target.distanceToSquared(aim) < .00001;
    controls.position0.copy(aim).addScaledVector(direction,distance);
    controls.maxDistance = Math.max(yardView.overviewMinMax,distance * 1.5);
    overview.far = Math.max(100,controls.maxDistance+Math.hypot(layout.width,layout.height));
    overview.updateProjectionMatrix();
    if (wasDefault) { overview.position.copy(controls.position0); controls.update(); }
    scheduleFrame();
  }
  return {
    visitStop(id){
      // Keep the visitor's original room and its controls. Only reset the lens
      // when entering a room or explicitly requesting a close view.
      const p={
        figures:[[4.017,1.567,3.675],[6.135,.805,2.15],50,'living'],
        gallery:[[13.412,1.54,3.391],[12.943,.968,5.952],54,'studio'],
        pond:[[1.484,.981,13.532],[3.607,.026,11.762],48,'garden'],
        bridge:[[6.685,.859,13.556],[8.663,.178,11.593],50,'garden']
      }[id];
      if(!p||drive||shotMode)return;
      const [eye,target,fov,room]=p;
      const k=Math.max(1,Math.min(1.67,1.395/interior.aspect));
      setInteriorView(eye,target,360/Math.PI*Math.atan(k*Math.tan(fov*Math.PI/360)),room);
    },
    get pavilion(){return inPavilion()}, get upward(){return inPavilion()&&upward}, framePavilion,
    get camera(){return camera}, get shot(){return shotMode}, get view(){return currentView},
    get projection(){return (shotMode && shotCamera) || camera}, get overview(){return overview}, get interior(){return interior},
    selectShot, frameShot, enableCurrentControls, fitGallery, fitPlants, resize,
    observeShot(fn){onShot=fn}, invalidateShot(){shotFit=undefined},
    pause(){cancelTaps();pointers.clear()},
    bookmark(){
      const eye=camera.position.clone(),target=orbit.target.clone(),fov=camera.fov,zoom=camera.zoom;
      return ()=>{camera.position.copy(eye);orbit.target.copy(target);camera.zoom=zoom;camera.fov=fov;
        camera.updateProjectionMatrix();orbit.update();camera.updateMatrixWorld();};
    },
    drive(fn){
      cancelTaps();flight=null;framed=null;gesture=false;
      if(!drive)stopInertia();
      drive=fn;ownerMoved=!!fn;
      interior.near=fn?.028:.075;
      interior.updateProjectionMatrix();
      enableCurrentControls();
    },
    tick(time) {
      if(drive)drive(camera,time);
      else if (flight) updateFlight(time);
      else if (!shotMode) orbit.update();
      camera.updateMatrixWorld();
    },
  };
}
