import {Vector3 as V,Quaternion} from '../../vendor/three/three.module.min.js';
import {tableTop} from './plan.js';

// Work on the posed skeleton only. The animation mixer still supplies the
// breathing, hair, fingers and changes of posture for each frame.
const xyz=joint=>joint.getWorldPosition(new V());
function point(bone,child,toward,amount){
  const start=xyz(bone);
  const a=xyz(child).sub(start).normalize(),b=toward.clone().sub(start).normalize();
  const rot=new Quaternion().setFromUnitVectors(a,b);
  const parent=bone.parent.getWorldQuaternion(new Quaternion());
  const next=parent.clone().invert().multiply(rot).multiply(parent).multiply(bone.quaternion);
  bone.quaternion.slerp(next,amount);
  bone.updateWorldMatrix(false,true);
}
function reach(person,side,end,amount){
  const joint=k=>person.getRawBoneNode(side+k);
  const arm=joint('UpperArm'),fore=joint('LowerArm'),hand=joint('Hand');
  if(!arm||!hand||!fore)return;
  const shoulder=xyz(arm),mid=xyz(fore),wrist=xyz(hand);
  const a=shoulder.distanceTo(mid),b=mid.distanceTo(wrist);
  const line=end.clone().sub(shoulder);
  const d=Math.min(line.length(),a+b-.001);
  if(d<.001)return;
  line.normalize();
  const along=(a*a-b*b+d*d)/(2*d);
  const bend=new V(-.42,-1,side==='right'?.81:-.81);
  bend.addScaledVector(line,-bend.dot(line)).normalize();
  const elbow=shoulder.addScaledVector(line,along).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-along*along)));
  point(arm,fore,elbow,amount);point(fore,hand,end,amount);
  const finger=joint('MiddleProximal')||joint('IndexProximal');
  if(finger)point(hand,finger,xyz(hand).add(new V(.048,-.011,side==='right'?-.024:.012)),amount);
}
export function guideHand(humanoid,time,seatX,seatZ,amount,nib){
  const penZ=seatZ+.069+.038*Math.sin(time*1.54)+.004*Math.sin(time*16);
  const penX=seatX+.326+.009*Math.sin(time*11)+.007*Math.cos(time*7);
  reach(humanoid,'right',new V(penX-.058,tableTop+.105,penZ+.029),amount);
  reach(humanoid,'left',new V(seatX+.254,tableTop+.081,seatZ-.122),amount);
  if(!nib)return;
  const t=humanoid.getRawBoneNode('rightIndexProximal');
  const along=Math.min(1,Math.abs((penZ-seatZ+.012)/.2445));
  const target=new V(penX,tableTop+.033+.011*Math.sin(along*Math.PI)+.0012*Math.sin(time*10),penZ);
  nib.position.copy(target);
  if(t){
    const grip=xyz(t).add(new V(.005,.003,-.007));
    const base=humanoid.getRawBoneNode('rightThumbMetacarpal');
    const thumb=humanoid.getRawBoneNode('rightThumbDistal');
    if(base&&thumb)point(base,thumb,grip,amount*.86);
    const tip=humanoid.getRawBoneNode('rightIndexDistal');
    if(tip)point(t,tip,grip.clone().add(new V(.019,-.022,.017)),amount*.7);
  }
  const dir=t?xyz(t).sub(target).add(new V(-.007,.003,-.01)):new V(-.019,.045,.025);
  dir.y=Math.max(.036,dir.y);
  nib.quaternion.setFromUnitVectors(new V(0,1,0),dir.normalize());
  nib.visible=amount>.84;
}
