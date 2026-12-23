import * as T from '../../vendor/three/three.module.min.js';
// All viewpoints share a fixed number of shader light slots. Retain authored
// lamp colour, falloff and animation. Distant rooms do not require a different
// WebGL program for every combination of light sources and materials.
export function lightBank(scene){
 const sources=[],slots=[],ahead=new T.Vector3(),near=new T.Vector3();
 scene.traverse(node=>{
   if(!node.isPointLight)return;
   sources.push({node,pos:new T.Vector3(),weight:0,priority:0});
   node.layers.set(23);
 });
 for(let i=0;i<12;i++){
   const light=new T.PointLight(0xffffff,0);slots.push(light);scene.add(light);
 }
 return cam=>{
   cam.getWorldDirection(ahead);
   near.copy(ahead).multiplyScalar(1.45).add(cam.position);
   ahead.multiplyScalar(3.85).add(cam.position);
   for(const lamp of sources){
     const {node,pos}=lamp;
     let visible=node.intensity>0;
     for(let g=node;visible&&g;g=g.parent)visible=g.visible;
     lamp.weight=0;
     if(!visible)continue;
     node.getWorldPosition(pos);
     const d=Math.min(pos.distanceTo(near),pos.distanceTo(ahead)*1.19,pos.distanceTo(cam.position)*1.211);
     lamp.weight=(.134+Math.min(1.2,node.intensity))*(.718+Math.min(4,node.distance)*.212)/(1+d*d)*(1+lamp.priority);
   }
   sources.sort((a,b)=>b.weight-a.weight);
   for(let i=0;i<sources.length;i++){
     const source=sources[i],light=slots[i],{node,pos}=source;
     source.priority=light?.09:0;
     if(!light)continue;
     light.position.copy(pos);light.color.copy(node.color);
     light.decay=node.decay;light.distance=node.distance;
     light.intensity=source.weight?node.intensity:0;
   }
 };
}
