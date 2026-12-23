import { SEAT, chairPlace, platformAt } from './observing.js';
import * as THREE from '../vendor/three/three.module.min.js';
import { updateWithHappyTilt } from '../vendor/xiaolou/happy-tilt.js';
import { studioScale } from '../studio.js';
import { gardenArt, gardenFloorAt } from '../garden.js';
import { seatHeight, bedCoverHeight } from './materials.js';
import { readModelConfig, loadVrm, loadPmx, createVrmMotions, setProgrammaticPose,
  isSeated, createAvatarDebug, expressionNames } from './avatar-assets.js';
import { loadGlb } from './glb.js';
import {plan} from './alcove/plan.js';
import {settle,align} from './hush/rest.js';
import {guideHand} from './alcove/pen.js';

// No scene consumer needs to know the type or rig of the current avatar.
export function createFigure({layout,world,loader,canvas,studio,garden,rig,nib,scheduleFrame,onModelFailure,onModelConfig,
  spriteNames,spriteFor,paintFish,positionAt,isFacingLeft}) {
  let disposed=false;
  const selectShot=rig.selectShot;
  function fishTexture(asleep) {
    const image = document.createElement('canvas');
    image.width = 96; image.height = 64;
    paintFish(image.getContext('2d'), 48, 28, asleep);
    const texture = new THREE.CanvasTexture(image);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }
  const fish = [fishTexture(false), fishTexture(true)];
  const billboard = new THREE.Sprite(new THREE.SpriteMaterial({ alphaTest: .33, transparent: true }));
  billboard.center.set(.5, 0);
  const actor = new THREE.Group();
  actor.visible = false;
  actor.add(billboard);
  actor.name='Room figure'; actor.userData.isFigure=true;
  world.add(actor);
  const sprites = new Map();
  for (const pose of spriteNames) {
    loader.load(new URL('../img/' + pose + '.png', import.meta.url).href, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      sprites.set(pose, texture);
      scheduleFrame();
    }, undefined, () => {});
  }
  let avatarModel, modelConfig, modelPromise, debug, appearance = 'girl', snapshot, heading = 0;
  const debugEnabled = new URLSearchParams(location.search).get('debug') === '1';
  let forcedSit, currentPose = 'idle', sitProgress = 0, modelX, modelZ, modelMove, modelHeading = 0;
  let debugPose = '', debugMotion = '', debugPoseChanged = false;
  let phase = performance.now() / 1000, blinkAt = 0, blinkSeed = 0x584c4f55;
  let waveAt = 0, waveUntil = 0, waveOnPetUntil = 0, waveSeed = 0x57415645;
  rig.observeShot(mode=>debug?.setShot(mode));
  const reactUntil = { happy: 0, surprised: 0 };
  function nextBlink() {
    blinkSeed = (Math.imul(1664525, blinkSeed) + 1013904223) >>> 0;
    return 3 + 3 * blinkSeed / 4294967296;
  }
  blinkAt = phase + nextBlink();
  function nextWave() {
    waveSeed = (Math.imul(1664525, waveSeed) + 1013904223) >>> 0;
    return phase + 540 + 720 * waveSeed / 4294967296;
  }
  waveAt = nextWave();

  function syncAppearance() {
    scheduleFrame();
    if (avatarModel) avatarModel.model.visible = appearance === 'model';
    debug?.setVisible(appearance === 'model');
    if (appearance !== 'model') selectShot('');
    billboard.visible = !avatarModel || appearance !== 'model';
    if (appearance !== 'model' || !modelConfig || modelPromise) return;
    const load = {vrm:loadVrm,pmx:loadPmx,glb:loadGlb}[modelConfig.type];
    modelPromise = load(modelConfig).then((loaded) => {
      if(disposed){release(loaded.model);return}
      avatarModel = loaded;
      // This avatar wears fitted sleeves. Exclude the fully covered elbow
      // triangles from this preview so they cannot poke through a bent sleeve.
      if(loaded.vrm&&garden.veranda)loaded.model.traverse(o=>{
        if(!o.isSkinnedMesh)return;
        const material=Array.isArray(o.material)?o.material[0]:o.material;
        if(!material?.name?.includes('Body_00_SKIN'))return;
        const geo=o.geometry,idx=geo.index,pos=geo.attributes.position;
        if(!idx||!pos)return;
        const keep=[];
        for(let i=0;i<idx.count;i+=3){
          const a=idx.getX(i),b=idx.getX(i+1),c=idx.getX(i+2);
          const x=Math.abs(pos.getX(a)+pos.getX(b)+pos.getX(c))/3;
          const y=(pos.getY(a)+pos.getY(b)+pos.getY(c))/3;
          if(x>.184&&x<.397&&y>.91&&y<1.111)continue;
          keep.push(a,b,c);
        }
        if(keep.length<idx.count)geo.setIndex(keep);
      });
      actor.add(loaded.model);
      // Keep the deepSit morph. The free-swinging layers otherwise sometimes
      // wrap around the legs while the avatar rotates to face the garden.
      loaded.hem=[];
      if(loaded.vrm)loaded.model.traverse(o=>{
        if(/^J_Sec_[LR]_Skirt/.test(o.name))loaded.hem.push([o,o.quaternion.clone()]);
      });
      if (debugEnabled && loaded.vrm) debug = createAvatarDebug(canvas, loaded, {
        selectShot, invalidate: scheduleFrame,
        selectPose(pose) {
          if (debugPose === pose) return;
          debugPose = pose;
          debugPoseChanged = true;
          rig.invalidateShot();
          if (pose) forcedSit = undefined;
        },
        selectMotion(motion) {
          if (debugMotion === motion) return;
          debugMotion = motion;
          debugPoseChanged = true;
          rig.invalidateShot();
          if (motion) forcedSit = undefined;
        },
        forcePose() {
          const seated = debugMotion ? isSeated(debugMotion)
            : debugPose ? ['sofa', 'chair', 'write'].includes(debugPose) : isSeated(currentPose);
          forcedSit = !(forcedSit ?? seated);
          return forcedSit;
        },
      });
      syncAppearance();
    }).catch((error) => {
      console.warn('3D avatar could not be loaded', error);
      onModelFailure();
    });
  }
  void readModelConfig().then((config) => {
    if (!config||disposed) return;
    modelConfig = config;
    onModelConfig();
  }).catch((error) => {
    console.warn('3D avatar configuration could not be loaded', error);
    onModelFailure();
  });

  const head = new THREE.Vector3(), cameraUp = new THREE.Vector3();
  const [bedX, bedZ] = layout.spots.bedroom.bed;
  const [sofaX, sofaZ] = layout.spots.living.sofa;
  const {seatX:writingX,seatZ:writingZ,yaw}=plan(layout.spots);
  const sofaSeat = [sofaX - .55, sofaZ + .46], deskSeat = [writingX,writingZ];
  const shelfPlace=[layout.spots.study.bookshelf[0]-.346,1.427];
  // Take the aisle outside the writing table. Retargeting mid-walk must
  // start at the current foot position, even when changing direction twice.
  function aisle(x,z,end){
    const toSeat=end===deskSeat,toShelf=end===shelfPlace;
    if(!(toSeat||toShelf)||x<8.28||x>11.6||z<1.01||z>3.53)return;
    const corners=[];
    if(toSeat&&x>9.98&&z<3.02)corners.push([10.138,3.086]);
    if(toSeat&&x>8.996)corners.push([8.668,3.129]);
    if(toShelf&&x<9.05&&z<3.02)corners.push([8.668,3.129]);
    if(toShelf&&x<9.98)corners.push([10.138,3.086]);
    if(!corners.length)return;
    return new THREE.CatmullRomCurve3([[x,z],...corners,end].map(([u,v])=>new THREE.Vector3(u,0,v)),false,'catmullrom',.302);
  }
  const previewPoses = { idle: 'stand', sit: 'sofa', write: 'write', sleep: 'sleep', window: 'window', play: 'play', walk: 'walk' };
  // The authored sit is for a straight chair. Settle back onto the sling
  // from its front edge, then leave the mixer pose intact for the next frame.
  const [seatX, seatZ] = chairPlace(), slide = .81, approach = [seatX - slide,seatZ];
  let lounge;
  function restOnSling(humanoid, weight) {
    if(!lounge) {
      const angles = { spine:-.216, chest:-.038, neck:.019, head:-.082,
        leftUpperLeg:-1.68, rightUpperLeg:-1.66, leftLowerLeg:.29, rightLowerLeg:.28,
        leftFoot:.27, rightFoot:.31, leftUpperArm:-.22, rightUpperArm:-.22 };
      lounge=Object.entries(angles).map(([key,angle])=>({
        joint:humanoid.getNormalizedBoneNode(key),angle,saved:new THREE.Quaternion(),
      })).filter(row=>row.joint);
    }
    for(const {joint,angle,saved} of lounge) {
      saved.copy(joint.quaternion);
      joint.rotation.x=THREE.MathUtils.lerp(joint.rotation.x,angle,weight);
    }
  }
  function drawVrm(time, dt) {
    const { vrm, model, motions, standingY, sittingY, lyingY, lyingZ, sleepY, sleepZ } = avatarModel;
    const { her, moodWords, window } = snapshot;
    const desk = her.spot === 'desk', sofa = her.spot === 'sofa' || her.spot === 'tv';
    let pose = 'idle', target = her.pos, facing = modelHeading;
    if (her.asleep && forcedSit === undefined) {
      pose = 'sleep'; target = [9.319,5.133];
    } else if(her.spot==='bed'&&forcedSit===undefined){
      pose='sit';target=[9.472,4.768];facing=2.598;
    } else if (desk || sofa || forcedSit !== undefined) {
      pose = forcedSit === false ? 'idle' : desk && !forcedSit && /写/.test(her.activity) ? 'write' : 'sit';
      target = desk ? deskSeat : sofaSeat;
      facing = desk ? yaw : Math.PI;
    } else if (her.spot === 'bookshelf') {
      target=shelfPlace;facing = Math.PI-.315;
    } else if (her.spot === 'easel') {
      pose = /刚画完|在画画/.test(her.activity) ? 'write' : 'sit';
      facing = studioScale.sitter;
    } else if (her.spot==='observatory') {
      pose='sit'; facing=-Math.PI/2; target=approach;
    } else if (her.spot==='greenhouse' && her.intent==='garden-care') {
      facing=-.622;target=[13.107,8.668];
    } else if (her.room === 'garden' && her.spot === 'bench') {
      pose = 'sit'; facing = garden.benchYaw;
    } else if (her.spot === 'gallery') {
      pose = her.live ? 'idle' : 'sit'; facing = -Math.PI / 2;
    } else if(her.spot==='railing'){
      facing=-1.249;
    } else if (her.spot === 'window') {
      pose = 'window'; facing = -Math.PI / 2;
    } else if (her.spot === 'figures') {
      pose = 'play'; facing = Math.PI;
    }

    let x, z, sitAmount, transitioning = false;
    const preview = debugMotion ? previewPoses[debugMotion] : debugPose;
    if (her.autonomous&&!preview) {
      if(her.moving)pose='walk';
      else if(her.rising)pose='idle';
      [x,z]=her.pos;
      const targetYaw=her.spot==='bench'?garden.benchYaw:her.spot==='easel'?studioScale.sitter:her.yaw;
      const turn=targetYaw-modelHeading;
      modelHeading+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*10);
      facing=modelHeading;
      sitProgress=THREE.MathUtils.clamp(sitProgress+(isSeated(pose)?dt:-dt)/.4,0,1);
      sitAmount=sitProgress;
    } else if (preview) {
      if (preview === 'stand' || preview === 'walk') {
        pose = preview === 'walk' ? 'walk' : 'idle'; target = her.pos; facing = 0;
      } else if (preview === 'sleep') {
        pose = 'sleep'; target = [bedX, bedZ]; facing = 0;
      } else if (preview === 'window') {
        pose = 'window'; target = layout.spots.living.window; facing = -Math.PI / 2;
      } else if (preview === 'play') {
        pose = 'play'; target = layout.spots.living.figures; facing = Math.PI;
      } else {
        pose = preview === 'write' ? 'write' : 'sit';
        target = preview === 'sofa' ? sofaSeat : deskSeat;
        facing = preview === 'sofa' ? Math.PI : yaw;
      }
      [x, z] = target;
      sitAmount = Number(isSeated(pose));
    } else {
      if (modelX === undefined||her.spot==='bed'&&(currentPose==='sleep'||pose==='sleep')) [modelX, modelZ] = target;
      if (modelMove?.target[0] !== target[0] || modelMove?.target[1] !== target[1]) {
        modelMove = { target, x: modelX, z: modelZ, elapsed: 0,path:aisle(modelX,modelZ,target) };
      }
      const moving = Math.hypot(target[0] - modelX, target[1] - modelZ) > .001;
      const seated = !moving && isSeated(pose);
      sitProgress = THREE.MathUtils.clamp(sitProgress + (seated ? dt : -dt) / .6, 0, 1);
      sitAmount = THREE.MathUtils.smoothstep(sitProgress, 0, 1);
      if (moving) {
        pose = sitProgress > 0 ? 'idle' : 'walk';
        if (sitProgress === 0) {
          modelMove.elapsed += dt;
          const step = THREE.MathUtils.smoothstep(modelMove.elapsed, 0, 3);
          if(modelMove.path){
            const p=modelMove.path.getPointAt(step),t=modelMove.path.getTangentAt(step);
            modelX=p.x;modelZ=p.z;facing=Math.atan2(t.x,t.z);
          }else{
            modelX = THREE.MathUtils.lerp(modelMove.x, target[0], step);
            modelZ = THREE.MathUtils.lerp(modelMove.z, target[1], step);
            facing = Math.atan2(target[0] - modelMove.x, target[1] - modelMove.z);
          }
        }
      } else {
        [modelX, modelZ] = target;
      }
      const turn = Math.atan2(Math.sin(facing - modelHeading), Math.cos(facing - modelHeading));
      transitioning = moving || sitProgress !== Number(seated) || (pose !== 'sleep' && Math.abs(turn) > .002);
      if (pose !== 'sleep') modelHeading += turn * Math.min(1, dt * 9);
      facing = modelHeading;
      [x, z] = [modelX, modelZ];
    }
    if (!preview) currentPose = pose;
    phase = time / 1000;
    if (pose !== 'idle' || preview) waveUntil = 0;
    const idleDuration = motions?.idleDuration;
    if (!her.live && pose === 'idle' && !her.rising && her.spot!=='greenhouse' && her.spot!=='railing'&&!preview && idleDuration && phase >= waveUntil && (waveOnPetUntil > time || phase >= waveAt)) {
      waveUntil = phase + idleDuration;
      waveAt = nextWave();
      waveOnPetUntil = 0;
    }
    const motion = motions?.update(pose, debugMotion === 'idle' || phase < waveUntil, dt);
    if (motion?.fallback) {
      setProgrammaticPose(vrm.humanoid, pose, sitAmount, preview && pose !== 'walk' ? 0 : phase);
      vrm.expressionManager.setValue('deepSit', sitAmount);
    } else {
      sitAmount = motion?.seatWeight ?? 0;
    }

    const sleepWeight = motion?.sleepWeight ?? 0;
    if(her.autonomous&&her.seat&&!preview){
      const t=THREE.MathUtils.smoothstep(sitAmount+sleepWeight,0,1);
      x+=(her.seat[0]-x)*t;z+=(her.seat[1]-z)*t;
      if(sleepWeight){x+=(9.319-x)*sleepWeight;z+=(5.133-z)*sleepWeight}
    }
    const seatedHere=!preview && sitAmount>0 && Math.hypot(x-approach[0],z-seatZ)<.002;
    if(seatedHere){
      restOnSling(vrm.humanoid,sitAmount);
      x+=slide*THREE.MathUtils.smoothstep(sitAmount,0,1);
    }
    if (pose === 'sleep' && motion?.fallback) {
      actor.position.set(8.494+lyingZ, lyingY, z);
      model.rotation.set(-Math.PI / 2, Math.PI / 2, 0, 'XYZ');
      model.rotateOnWorldAxis(new THREE.Vector3(0,1,0),Math.PI/2);
    } else {
      const seat = her.spot==='bed'?.597:preview ? seatHeight : seatedHere ? SEAT : her.spot === 'easel' ? studioScale.stoolHeight
        : her.spot === 'gallery' ? studioScale.bench[1] : her.spot === 'bench' ? gardenArt.bench.seat : seatHeight;
      const awakeY = THREE.MathUtils.lerp(standingY, sittingY + seat - seatHeight, sitAmount);
      const platform = her.spot==='greenhouse'?.047:her.spot==='railing'?.024:platformAt(x,z) * (seatedHere?1-sitAmount:1);
      const bridge=(her.moving||her.spot==='bridge')&&Math.abs(x-8.6-.198*(z-11.6))<.39?.176*Math.max(0,1-Math.abs(z-11.6)/.923):0;
      actor.position.set(x - sleepZ*sleepWeight, gardenFloorAt(z,layout) + bridge + platform + THREE.MathUtils.lerp(awakeY, sleepY-.131, sleepWeight), z);
      // The sleep clip already turns her on her side. Align its head with the pillow end.
      const bedTurn = Math.PI - facing;
      facing += Math.atan2(Math.sin(bedTurn), Math.cos(bedTurn)) * sleepWeight;
      model.rotation.set(0, facing, 0);
    }

    if(!preview){
      const offset=({sofa:.217,tv:.217,desk:.20,easel:.293,bench:.237,bed:.154,observatory:.186})[her.spot]||0;
      actor.position.x-=Math.sin(facing)*offset*sitAmount;
      actor.position.z-=Math.cos(facing)*offset*sitAmount;
      actor.position.y-=(her.spot==='desk'?.006:her.spot==='bench'?.02:.012)*sitAmount;
    }
    const blinkPhase = phase - blinkAt;
    if (blinkPhase > .16) blinkAt = phase + nextBlink();
    const weights = {
      blink: pose === 'sleep' ? 1 : blinkPhase >= 0 && blinkPhase <= .16 ? Math.sin(Math.PI * blinkPhase / .16) : 0,
      happy: !her.asleep&&(/心情不错|开心/.test(moodWords)&&!/不开心/.test(moodWords)||reactUntil.happy > time) ? .29 : 0,
      relaxed: her.asleep || window === 'night' || /困|想睡/.test(moodWords) ? .75 : 0,
      surprised: reactUntil.surprised > time ? .85 : 0,
      // 疑惑 → r6 `curious` channel: when she's curious (just saw something interesting) and not already happy.
      curious: 0,
      angry: reactUntil.angry > time ? .7 : 0,
      aa: her.activity.startsWith('在跟你聊天') ? .21 * Math.max(0, Math.sin(phase * 14)) : 0,
    };
    for (const name of expressionNames) {
      if (!vrm.expressionManager.getExpression(name)) continue;
      const weight = weights[name] ?? 0;
      vrm.expressionManager.setValue(name, debug?.expression(name, weight) ?? weight);
    }
    if (debugPoseChanged) {
      vrm.humanoid.update();
      actor.updateMatrixWorld(true);
      vrm.springBoneManager?.reset();
      debugPoseChanged = false;
    }
    updateWithHappyTilt(vrm, dt);
    if (her.spot === 'easel' && pose === 'write' && sitAmount > .85 && !preview) studio.paint(vrm.humanoid,phase);
    if(desk&&pose==='write'&&sitAmount>.01&&!preview&&Math.hypot(x-writingX,z-writingZ)<.003)
      guideHand(vrm.humanoid,phase,writingX,writingZ,sitAmount,nib);
    if(her.spot==='bed'&&!preview&&(pose==='sleep'||pose==='sit'))settle(vrm.humanoid,pose==='sleep'?sleepWeight:sitAmount,pose==='sleep');
    if(garden.pleats)garden.pleats.visible=her.spot==='bench'&&!preview&&sitAmount>.91;
    if(her.spot==='bench'&&!preview&&sitAmount>.05){
      const bone=k=>vrm.humanoid.getRawBoneNode(k);
      const seat=(x,y,z)=>new THREE.Vector3(x,y,z).applyAxisAngle(new THREE.Vector3(0,1,0),facing);
      for(const [node,rest] of avatarModel.hem)node.quaternion.slerp(rest,sitAmount);
      const reach=garden.meet?.amount??0;
      if(reach>0){
       const neck=bone('neck');
       const worldTurn=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),reach*.536);
       const base=neck.parent.getWorldQuaternion(new THREE.Quaternion());
       neck.quaternion.premultiply(base.clone().invert().multiply(worldTurn).multiply(base));
       neck.updateWorldMatrix(false,true);
      }
      for(const side of ['right','left']){
       const sign=side==='right'?-1:1;
       align(bone(side+'UpperLeg'),bone(side+'LowerLeg'),seat(.015*sign,-.044,.31),sitAmount);
       align(bone(side+'LowerLeg'),bone(side+'Foot'),seat(.01*sign,-.31,.009),sitAmount);
       align(bone(side+'UpperArm'),bone(side+'LowerArm'),seat(sign*.04,-.173,.067),sitAmount);
       align(bone(side+'LowerArm'),bone(side+'Hand'),seat(-sign*.11,-.078,.151),sitAmount);
       align(bone(side+'Hand'),bone(side+'MiddleProximal'),seat(-sign*.032,-.027,.058),sitAmount);
       if(side==='left'&&reach>0){
         const v=(x,y,z)=>new THREE.Vector3(x,y,z);
         align(bone('leftUpperArm'),bone('leftLowerArm'),v(.036,-.092,.17),reach);
         align(bone('leftLowerArm'),bone('leftHand'),v(-.049,.127+.009*Math.sin(phase*1.2),.149),reach);
         align(bone('leftHand'),bone('leftMiddleProximal'),v(-.036,.039,.075),reach);
         garden.meet.palm=garden.root.worldToLocal(bone('leftMiddleProximal').getWorldPosition(new THREE.Vector3()));
       }
      }
    }
    if(seatedHere){
      const bone=k=>vrm.humanoid.getRawBoneNode(k);
      for(const [node,rest] of avatarModel.hem)node.quaternion.slerp(rest,sitAmount);
      const neck=bone('neck'),base=neck.parent.getWorldQuaternion(new THREE.Quaternion());
      const turn=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),.317+.052*Math.sin(phase*.816));
      neck.quaternion.premultiply(base.clone().invert().multiply(turn).multiply(base));neck.updateWorldMatrix(false,true);
      garden.zenith?.pose(vrm,actor,time,facing,align,sitAmount);
    }
    if(her.spot==='greenhouse'&&garden.holdingCan&&!preview)garden.sprout?.pose(vrm,actor,time,facing,align);
    if(her.spot==='railing'&&!her.live&&!preview)garden.veranda?.pose(vrm,actor,time,facing,align);
    const tail=avatarModel.tail??=model.getObjectByName('Tail_Root');
      if(tail){
        const rest=avatarModel.tailRest??={pos:tail.position.clone(),rot:tail.quaternion.clone()};
        // A short fin can still project through a hard backrest. Tuck its
        // root sideways under the coat and fold the three links along the cushion.
        const weight=Math.max(sitAmount,sleepWeight);
        tail.position.copy(rest.pos);tail.quaternion.copy(rest.rot);
        if(weight>.001){
          const local=(x,y,z)=>new THREE.Vector3(x,y,z).applyAxisAngle(new THREE.Vector3(0,1,0),facing);
          const pivot=vrm.humanoid.getRawBoneNode('hips').getWorldPosition(new THREE.Vector3());
          const p=pivot.add(sleepWeight>.5?new THREE.Vector3(.036,.039,-.157):local(.132,.006,-.109));
          tail.position.lerp(tail.parent.worldToLocal(p),weight);
          tail.updateMatrixWorld(true);
          for(const key of ['Tail_Root','Tail_01','Tail_02','Tail_03']){
            const joint=model.getObjectByName(key),tip=joint?.children.find(b=>b.isBone);
            if(!tip)continue;
            const old=tip.getWorldPosition(new THREE.Vector3()).sub(joint.getWorldPosition(new THREE.Vector3())).normalize();
            const direction=(sleepWeight>.5?new THREE.Vector3(1,.145,-.056):local(.96,.21,.05)).normalize();
            const w=joint.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
            const q=new THREE.Quaternion().setFromUnitVectors(old.applyQuaternion(w),direction.applyQuaternion(w));
            joint.quaternion.premultiply(new THREE.Quaternion().slerp(q,weight));joint.updateMatrixWorld(true);
          }
        }
      }

    avatarModel.head.getWorldPosition(head);
    if(seatedHere)for(const {joint,saved} of lounge)joint.quaternion.copy(saved);
    head.y += .14;
    if (debug) {
      // The calibrated standing soles define the model's feet origin, which moves with the rig.
      const onSeat = [sofaSeat, deskSeat].some(([sx, sz]) => Math.hypot(x - sx, z - sz) < .01);
      const feetToSeat = onSeat ? seatHeight - (actor.position.y - standingY) : null;
      debug.setPose(pose, feetToSeat, forcedSit, motion);
    }
    if (rig.shot) rig.frameShot({model,hips:avatarModel.hips},pose, sitAmount, facing, sleepWeight);
    return transitioning || motion?.blending || phase < waveUntil || debugMotion ||
      (blinkPhase >= 0 && blinkPhase <= .16 && pose !== 'sleep');
  }

  function drawActor(time, dt) {
    studio.brush.visible = false;
    if (!billboard.visible && avatarModel.vrm) return drawVrm(time, dt);
    if (!billboard.visible && avatarModel.place) {
      const moving=avatarModel.place({actor,head,her:snapshot.her,time,dt,layout,sofaSeat,deskSeat,garden,heading});
      return moving;
    }
    const [x, z] = positionAt(time), { asleep } = snapshot.her;
    const bob = asleep ? 0 : Math.sin(time / 850) * .025;
    const bedHeight = Math.max(0, 1 - Math.hypot(x - bedX, z - bedZ) / .62) * bedCoverHeight;
    const onBench = snapshot.her.spot === 'bench' && Math.hypot(x-snapshot.her.pos[0],z-snapshot.her.pos[1]) < .12;
    const onDeck = snapshot.her.spot==='observatory' && Math.hypot(x-snapshot.her.pos[0],z-snapshot.her.pos[1])<.12;
    actor.position.set(x, gardenFloorAt(z,layout) + bedHeight + bob + (onBench ? gardenArt.bench.seat : onDeck?SEAT:platformAt(x,z)), z);
    head.copy(actor.position);
    if (billboard.visible) {
      const sprite = appearance !== 'fish' ? sprites.get(spriteFor(snapshot.her)) : null;
      const texture = sprite || fish[Number(asleep)], height = sprite ? 1.1 : .59;
      if (texture !== billboard.material.map) {
        if (!billboard.material.map) billboard.material.needsUpdate = true;
        billboard.material.map = texture;
      }
      const flip = isFacingLeft();
      texture.repeat.x = flip ? -1 : 1;
      texture.offset.x = flip ? 1 : 0;
      billboard.scale.set(height * texture.image.width / texture.image.height, height, 1);
      cameraUp.setFromMatrixColumn(rig.camera.matrixWorld, 1);
      head.addScaledVector(cameraUp, height);
    } else {
      avatarModel.model.rotation.y = heading;
      head.y += avatarModel.headHeight;
    }
    return Math.hypot(x - snapshot.her.pos[0], z - snapshot.her.pos[1]) > .001;
  }

  function setPose({appearance:next,expression,duration}){
    if(next){ appearance=next;syncAppearance(); }
    if(expression){
      const until = performance.now() + duration;
      reactUntil[expression] = until;
      if (expression === 'happy') waveOnPetUntil = until;
      scheduleFrame();
    }
  }
  function moveTo(next){
      // A viewer's camera change must not reset a step, turn or seated blend.
      if(!next.her.autonomous&&snapshot?.place!==next.place){
        modelX=modelZ=modelMove=undefined;
        sitProgress=0;modelHeading=0;waveUntil=0;
      }
      const [x, z] = positionAt(performance.now()), [toX, toZ] = next.her.pos || [x,z];
      if (Math.hypot(toX - x, toZ - z) > .01) heading = Math.atan2(toX - x, toZ - z);
      if (snapshot?.her.spot !== next.her.spot) forcedSit = undefined;
      snapshot = next;
      actor.visible = next.her.room !== 'out';
  }
  function update(time,dt){
    if(nib)nib.visible=false;
    const present=snapshot.her.room!=='out';
    actor.visible=present&&!(rig.upward&&snapshot.her.spot==='observatory');
    if(present) drawActor(time,dt);
    const {her,place}=snapshot;
    const outside=['garden','observatory','greenhouse','balcony'];
    const near=place===her.location||outside.includes(place)&&outside.includes(her.location);
    if(her.autonomous&&(!near||her.passing)){
      actor.visible=false;studio.brush.visible=false;
      if(nib)nib.visible=false;
      if(garden.pleats)garden.pleats.visible=false;
    }
    if (present && !billboard.visible && avatarModel.vrm && !avatarModel.motions) {
      avatarModel.motions = createVrmMotions(avatarModel.vrm, modelConfig.motionUrls, scheduleFrame);
    }
    return {visible:actor.visible, head, avatarHeight:billboard.visible?billboard.scale.y:avatarModel.headHeight};
  }
  function release(object){
    const textures=new Set([...sprites.values(),...fish]);
    object.traverse(o=>{
      o.geometry?.dispose();
      for(const m of [o.material].flat().filter(Boolean)){
        for(const t of Object.values(m))if(t?.isTexture)textures.add(t);
        m.dispose();
      }
    });
    for(const t of textures)t.dispose();
  }
  function dispose(){
    disposed=true; actor.removeFromParent(); avatarModel?.dispose?.();
    release(actor);rig.observeShot(null);
  }
  return {setPose,moveTo,update,dispose};
}
