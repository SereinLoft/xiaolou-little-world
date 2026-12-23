import * as T from '../../vendor/three/three.module.min.js';
import {tau} from '../pigment/paper.js';
const Y=new T.Vector3(0,1,0),q=new T.Quaternion(),tmp=new T.Object3D(),tint=new T.Color();
// A folded leaf or petal. Colour fades from a shadow at the stalk to light at the rim.
export function blade(w=.38,rise=.35,round=false){
 const pos=[],col=[],ids=[];
 for(let j=0;j<=4;j++){
   const t=j/4,f=Math.pow(Math.sin(.01+t*3.119),round?.42:.76);
   for(let i=-1;i<=1;i++){
     const b=(.45+.55*Math.sqrt(t))*(i===-1?.91:1);
     pos.push(t, t*rise+.132*f-(i*i)*.088*f,i*w*f*(round?.72+.46*t:1));
     col.push(b,b*(.84+.16*t),b);
     if(i<1&&j<4){const k=3*j+i+1;ids.push(k,k+1,k+3,k+3,k+1,k+4)}
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));
 g.setIndex(ids);g.computeVertexNormals();return g;
}
export function nursery(root){
 const shapes={leaf:blade(.256,.29),grass:blade(.095,1.48),petal:blade(.405,.213,true),bud:blade(.522,1.4,true),
  finger:blade(.229,.224,true),stem:new T.CylinderGeometry(.68,1,1,4),bead:new T.IcosahedronGeometry(1,0),ball:new T.SphereGeometry(1,8,5)};
 const rows=new Map();
 function plant(name,xyz,s,col,tilt=[0,0,0],group='green'){
   const key=name+'-'+group;
   if(!rows.has(key))rows.set(key,{name,group,items:[]});
   tmp.position.fromArray(xyz);if(tilt.isQuaternion)tmp.quaternion.copy(tilt);else tmp.rotation.set(...tilt,'YXZ');
   if(typeof s==='number')tmp.scale.setScalar(s);else tmp.scale.fromArray(s);
   tmp.updateMatrix();rows.get(key).items.push([tmp.matrix.clone(),col]);
 }
 function stem(u,v,size,color,group){
   const a=new T.Vector3(...u),b=new T.Vector3(...v),d=b.clone().sub(a);
   const scale=[size,d.length(),size];
   plant('stem',a.lerp(b,.5).toArray(),scale,color,q.setFromUnitVectors(Y,d.normalize()),group);
 }
 function finish(){
   const out=[];
   for(const {name,group,items} of rows.values()){
    const geom=shapes[name];
    const mat=new T.MeshStandardMaterial({roughness:.87,side:T.DoubleSide,vertexColors:!!geom.attributes.color});
    const m=new T.InstancedMesh(geom,mat,items.length);m.name=group+' '+name;
    m.castShadow=group!=='turf'&&group!=='petals';m.receiveShadow=true;
    items.forEach(([a,c],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,tint.set(c))});
    root.add(m);out.push({m,group,mat});
   }
   rows.clear();return out;
 }
 return {plant,stem,finish};
}
