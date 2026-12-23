import { SEAT, platformAt } from './observing.js';
import * as THREE from '../vendor/three/three.module.min.js';
import { seatHeight, bedCoverHeight } from './materials.js';
import { gardenArt, gardenFloorAt } from '../garden.js';
import { studioScale } from '../studio.js';

export async function loadGlb({url,height,facing,clips,sitOffset}) {
  const {GLTFLoader}=await import('../vendor/three/addons/loaders/GLTFLoader.js');
  const data=await new GLTFLoader().loadAsync(url);
  const scene=data.scene, model=new THREE.Group(), pivot=new THREE.Group();
  model.add(pivot);pivot.add(scene);
  scene.traverse(o=>{
    if(!o.isMesh)return;
    o.frustumCulled=false;
    if(/^Closed_lash_/.test(o.name))o.visible=false;
  });
  const box=new THREE.Box3().setFromObject(scene,true);
  const h=box.max.y-box.min.y;
  if(!(Number.isFinite(h)&&h>1e-6))throw Error('GLB has no measurable height');
  const scale=height/h;
  pivot.scale.setScalar(scale);
  pivot.position.y=-scale*box.min.y;
  pivot.rotation.y=facing;
  const mixer=new THREE.AnimationMixer(scene);
  const library=new Map(data.animations.map(c=>[c.name,c]));
  const getClip=k=>library.get(clips[k]||k);
  const idle=getClip('idle')||data.animations.find(a=>/^idle$/i.test(a.name));
  const missing=['idle','walk','sit','sleep','write','window','play'].filter(name=>!getClip(name));
  if(missing.length)console.warn('GLB 缺少动作 '+missing.join('、')+'，用 idle 或原始站姿代替。');
  const sleepBounds=new THREE.Box3(),offset=new THREE.Vector3(),rest=new THREE.Vector3();
  const fit=[];
  scene.traverse(o=>{
    const slot=o.morphTargetDictionary?.SeatedFit;
    if(slot!==undefined)fit.push([o,slot]);
  });
  let current,prevPose,target,origin,elapsed=3,angle=0;
  function place({actor,head,her,dt,layout,sofaSeat,deskSeat,garden,heading}){
    let pose='idle',seat=seatHeight,yaw=heading,p=her.pos;
    if(her.asleep){pose='sleep';p=[9.319,5.133];yaw=Math.PI/2}
    else if(her.spot==='bed'){pose='sit';p=[9.472,4.768];seat=.597;yaw=2.598}
    else if(her.spot==='desk'){pose=/写/.test(her.activity)?'write':'sit';p=deskSeat;yaw=Math.PI/2}
    else if(['sofa','tv'].includes(her.spot)){pose='sit';p=sofaSeat;yaw=Math.PI}
    else if(her.spot==='easel'){pose='sit';seat=studioScale.stoolHeight;yaw=studioScale.sitter}
    else if(her.spot==='gallery'){pose='sit';seat=studioScale.bench[1];yaw=-Math.PI/2}
    else if(her.spot==='observatory'){pose='sit';seat=SEAT;yaw=-Math.PI/2}
    else if(her.spot==='greenhouse'&&her.intent==='garden-care'){yaw=Math.PI+.29}
    else if(her.spot==='bench'){pose='sit';seat=gardenArt.bench.seat;yaw=garden.benchYaw}
    else if(her.spot==='window'){pose='window';yaw=-Math.PI/2}
    else if(her.spot==='figures'){pose='play';yaw=Math.PI}
    if(!target||p[0]!==target[0]||p[1]!==target[1]){
      elapsed=target?0:3;
      origin=target?[actor.position.x,actor.position.z]:p;
      target=[...p];
    }
    elapsed=Math.min(3,elapsed+dt);
    const u=THREE.MathUtils.smoothstep(elapsed,0,3);
    const x=THREE.MathUtils.lerp(origin[0],p[0],u), z=THREE.MathUtils.lerp(origin[1],p[1],u);
    if(u<1){pose='walk';yaw=Math.atan2(p[0]-origin[0],p[1]-origin[1])}
    const clip=getClip(pose);
    const action=clip||idle?mixer.clipAction(clip||idle):null;
    if(current!==action){
      current?.fadeOut(.26);
      if(action){action.reset().play(); if(current)action.fadeIn(.26)}
      current=action;
    }
    mixer.update(dt);
    angle+=Math.atan2(Math.sin(yaw-angle),Math.cos(yaw-angle))*Math.min(1,dt*11);
    const seated=pose==='sit'||pose==='write',sleep=pose==='sleep';
    for(const [m,i] of fit)m.morphTargetInfluences[i]=seated&&clip?(/hair/i.test(m.name)?.194:1):0;
    const [bx,bz]=layout.spots.garden.bridge,bridge=gardenArt.bridge;
    const dx=x-bx,dz=z-bz,c=Math.cos(bridge.yaw),sn=Math.sin(bridge.yaw);
    const onSlabs=Math.abs(dx*c-dz*sn)<bridge.slabWidth+bridge.seam/2&&Math.abs(dx*sn+dz*c)<bridge.span/2;
    const platform = seated&&her.spot==='observatory'?0:platformAt(x,z);
    actor.position.set(x,gardenFloorAt(z,layout)+(onSlabs?bridge.height:platform),z);
    if(sleep&&!clip)model.rotation.set(-Math.PI/2,Math.PI/2,.34,'YXZ');
    else model.rotation.set(0,sleep?Math.PI/2:angle,0,'YXZ');
    if(sleep){
      // Measure the posed geometry once in local bed coordinates. A model without a
      // lying clip keeps its idle rig and turns as a whole so the pillow supports it.
      if(prevPose!==pose){
        model.position.set(0,0,0);actor.updateMatrixWorld(true);
        sleepBounds.setFromObject(model,true);
        const breadth=sleepBounds.max.z-sleepBounds.min.z;
        const settle=Math.min(.138,(sleepBounds.max.y-sleepBounds.min.y)*.267);
        // Put the head on the near pillow. Sink hair and the back of the outfit
        // into the bedding and keep the head clear of the headboard.
        rest.set(8.49-sleepBounds.min.x,bedCoverHeight-sleepBounds.min.y-settle,
          5.60-(sleepBounds.min.z+sleepBounds.max.z)*.5-Math.min(.39,Math.max(0,.9-breadth*.5)));
      }
      model.position.copy(rest);
    }else if(seated){
      offset.fromArray(sitOffset);
      if(!clip)offset.y=0;
      offset.applyAxisAngle(model.up,angle);
      model.position.copy(offset);model.position.y+=seat;
    }else model.position.set(0,her.spot==='bed'&&u===1?bedCoverHeight:0,0);
    head.copy(actor.position).add(model.position);
    head.y+=sleep?height*.34:height*(seated && clip ? .76 : 1);
    prevPose=pose;
    return u<1;
  }
  return {model,place,headHeight:height,dispose(){mixer.stopAllAction();mixer.uncacheRoot(scene)}};
}
