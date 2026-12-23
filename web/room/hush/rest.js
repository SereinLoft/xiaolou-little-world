import {Quaternion,Vector3 as V} from '../../vendor/three/three.module.min.js';

// Follow the authored shoulders. Resolve the last few centimetres in the
// arm chain so the hands come to rest on the pillow or cradle the toy.
export function align(bone,tip,v,amount){
 if(!bone||!tip)return;
 const src=tip.getWorldPosition(new V()).sub(bone.getWorldPosition(new V())).normalize();
 const delta=new Quaternion().setFromUnitVectors(src,v.normalize());
 const frame=bone.parent.getWorldQuaternion(new Quaternion());
 const goal=frame.clone().invert().multiply(delta).multiply(frame).multiply(bone.quaternion);
 bone.quaternion.slerp(goal,amount);
 bone.updateWorldMatrix(false,true);
}
export function settle(person,weight,sleep){
 const bone=k=>person.getRawBoneNode(k);
 if(sleep){
   const s=bone('rightUpperArm'),e=bone('rightLowerArm'),h=bone('rightHand');
   align(s,e,new V(.129,-.046,-.081),weight);
   align(e,h,new V(-.092,-.076,-.107),weight);
   align(h,bone('rightMiddleProximal'),new V(-.046,-.014,-.016),weight);
   return;
 }
 for(const side of ['left','right']){
  const s=bone(side+'UpperArm'),e=bone(side+'LowerArm'),h=bone(side+'Hand');
  const d=side==='left'?1:-1;
  align(s,e,new V(-.042*d,-.15,-.088),weight*.78);
  align(e,h,new V(.075+d*.039,.038,-.135+d*.029),weight*.93);
  align(h,bone(side+'MiddleProximal'),new V(.021+.042*d,-.027,-.021-.021*d),weight);
 }
}
