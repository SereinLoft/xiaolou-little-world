import * as T from '../../vendor/three/three.module.min.js';
import {craft} from '../craft.js';
import {pottery} from './fixtures.js';
import {seed} from '../pigment/paper.js';
const {sin,cos,PI}=Math,V=T.Vector3,Q=T.Quaternion,smooth=T.MathUtils.smoothstep;
const tin='#2c9698',edge='#ffce80',cream='#fff5c9',dark='#193e55',gold='#d28a44';
export const seedAt=[-.363,.439,.624];
function wateringCan(root,w){
 const b=craft(root,'Watering can • enamel and brass');
 b.rod(tin,[0,-.286,0],[0,-.114,0],.103,.091,32);
 b.rod(dark,[0,-.115,0],[0,-.11,0],.079,.079,24);
 for(const [y,a,r] of [[-.279,.104,.007],[-.256,.101,.003],[-.136,.094,.003],[-.113,.091,.008]])b.ring(edge,[0,y,0],a,r);
 b.ring(tin,[0,-.111,0],.11,.013,[0,0,0],PI);
 b.ring(gold,[0,-.111,0],.112,.0136,[0,0,1.11],.91);
 b.ring(tin,[.094,-.189,0],.074,.011,[0,0,-PI*.5],PI);
 b.add(w.star,cream,[0,-.199,.098],[.036,.036,.009],[0,0,-.15]);
 for(const d of [-1,1])for(let i=1;i<=3;i++)b.ball(edge,[.059*d,-.224+.02*i,.079],i===1?.006:.004);
 b.rod(tin,[-.076,-.245,0],[-.247,-.088,.019],.028,.014,16);
 b.rod(edge,[-.131,-.127,0],[-.055,-.158,0],.005);
 b.rod(gold,[-.237,-.096,.019],[-.268,-.065,.019],.018,.044,24);
 b.rod(edge,[-.268,-.065,.019],[-.274,-.059,.019],.044,.044,24);
 for(let i=0;i<17;i++){
   const a=i*2.399,r=.034*Math.sqrt(i/17);
   b.ball(dark,[-.275+r*cos(a)*.707,-.058+r*cos(a)*.707,.019+r*sin(a)],.003);
 }
 b.finish({roughness:.315,metalness:.204});return b.group;
}
function stand(root,w){
 const b=craft(root,'A cradle for the seed'),[x,y,z]=seedAt;
 for(const dx of [-1,1])for(const dz of [-1,1])b.rod('#803735',[x+dx*.11,.046,z+dz*.11],[x+dx*.087,.213,z+dz*.087],.016,.019);
 b.rod('#ac5537',[x,.196,z],[x,.24,z],.181,.181,24);
 b.ring(edge,[x,.224,z],.181,.005);
 pottery(b,x,.24,z,.151,'#365772',1.31);
 b.add(w.star,edge,[x,.345,z+.133],[.049,.049,.028]);
 b.finish();
}
export function ritual(root,w,garden){
 const can=wateringCan(root,w);stand(root,w);
 const axis=new V(0,1,0),grip=new V(),end=new V(...seedAt),r=seed(9265);
 const water=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshStandardMaterial({color:'#bbf9ff',emissive:'#3584b9',roughness:.13}),96);
 const drops=Array.from({length:water.count},()=>[r(),r()-.5,r()-.5,r()*.003+.002]);
 root.add(water);water.frustumCulled=false;
 let start=null,active=false,dt=0,pour=0,raise=0;
 function pose(vrm,actor,time,yaw,align){
   const bone=k=>vrm.humanoid.getRawBoneNode(k),neck=bone('neck'),base=neck.parent.getWorldQuaternion(new Q());
   const tilt=new Q().setFromEuler(new T.Euler(.28-.242*raise,-.052-.16*raise,-.041,'YXZ'));
   neck.quaternion.premultiply(base.clone().invert().multiply(tilt).multiply(base));neck.updateWorldMatrix(false,true);
   const v=(x,y,z)=>new V(x,y,z).applyAxisAngle(axis,yaw);
   const upper=bone('rightUpperArm'),elbow=bone('rightLowerArm'),hand=bone('rightHand'),tip=bone('rightMiddleProximal');
   const forward=smooth(dt,0,.537)*(1-smooth(dt,3.136,3.84));
   align(upper,elbow,v(-.074+.041*forward,-.227+.081*forward,.144+.09*forward),1);
   align(elbow,hand,v(.092-.068*forward,-.016+.014*pour,.232),1);
   align(hand,tip,v(.065,-.05,.022),1);
   tip.getWorldPosition(grip);
   can.rotation.set(0,.109-.542*pour,.093+.927*pour,'YXZ');
   align(bone('leftUpperArm'),bone('leftLowerArm'),v(.069,-.212,.024),1);
   align(bone('leftLowerArm'),bone('leftHand'),v(-.119,-.07+.218*raise,.151),1);
   align(bone('leftHand'),bone('leftMiddleProximal'),v(-.061,-.024+.059*raise,.066),1);
   // Keep the supporting hand on the moving bail until she lifts it in surprise.
   const weight=1-raise;
   if(weight>0){
     const shoulder=bone('leftUpperArm'),el=bone('leftLowerArm'),wrist=bone('leftHand'),finger=bone('leftMiddleProximal');
     const world=b=>b.getWorldPosition(new V());
     const reach=new V(-.054,-.033,.015).normalize(),goal=grip.clone().add(new V(.091,-.048,.009).applyQuaternion(can.quaternion));
     const a=world(shoulder),u=a.distanceTo(world(el)),l=world(el).distanceTo(world(wrist));
     const ray=goal.sub(a).addScaledVector(reach,-world(wrist).distanceTo(world(finger)));
     const d=T.MathUtils.clamp(ray.length(),Math.abs(u-l)+.001,u+l-.0001);
     ray.normalize();
     const m=(u*u+d*d-l*l)/(2*d),bend=new V(.639,-1,.375);
     bend.addScaledVector(ray,-bend.dot(ray)).normalize();
     const elbowDelta=ray.clone().multiplyScalar(m).addScaledVector(bend,Math.sqrt(Math.max(0,u*u-m*m)));
     align(shoulder,el,elbowDelta.clone(),weight);
     align(el,wrist,ray.multiplyScalar(d).sub(elbowDelta),weight);
     align(wrist,finger,reach,weight);
   }
 }
 const dummy=new T.Object3D();
 function after(){
   can.position.copy(root.worldToLocal(grip.clone()));

   water.visible=active&&dt>.65&&dt<2.78;
   if(water.visible){
     const p=root.worldToLocal(can.localToWorld(new V(-.274,-.059,.019)));
     drops.forEach(([phase,x,z,r],i)=>{
       const t=(phase+dt*2.09)%1;
       dummy.position.lerpVectors(p,end,t);dummy.position.y+=.087*sin(PI*t);
       dummy.position.x+=x*(.045+t*.072)-.036*sin(PI*t);
       dummy.position.z+=z*(.054+t*.076);
       dummy.scale.set(r,r*(1.12+t*2.93),r).multiplyScalar(smooth(dt,.65,.84)*(1-smooth(dt,2.41,2.78)));
       dummy.updateMatrix();water.setMatrixAt(i,dummy.matrix);
     });water.instanceMatrix.needsUpdate=true;
   }
 }
 garden.sprout={pose};
 return {after,show(held){can.visible=held},set(flag){if(flag!==active){active=flag;start=null}},tick(t){
    if(start===null)start=t;
    dt=active?(t-start)/1000:0;
    pour=smooth(dt,.25,.903)*(1-smooth(dt,2.59,3.344));raise=smooth(dt,3.05,4.63);
    return dt;
 }};
}
