import * as T from '../../vendor/three/three.module.min.js';
import {paintedTexture,batchStaticParts} from '../materials.js';

export const tau=2*Math.PI, V=T.Vector3;
export function paper(draw,w=512,h=w,repeat=false){
  const t=paintedTexture(w,h,ctx=>{ctx.save();ctx.scale(w/512,h/512);draw(ctx);ctx.restore()});
  if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
  return t;
}
export function rng(seed=1576){return ()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296}
export function grid(nx,ny,point){
  const g=new T.PlaneGeometry(1,1,nx,ny),{position,uv}=g.attributes;
  for(let i=0;i<position.count;i++)position.setXYZ(i,...point(uv.getX(i),uv.getY(i)));
  g.computeVertexNormals();
  return g;
}
export function atelier(kit){
  const {home}=kit;
  const group=(parent=home,x=0,y=0,z=0)=>{
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);g.userData.handFinished=true;return g;
  };
  const root=group(), small=group(root),mats=new Map();
  root.name='鲸鱼与晚灯';
  function mat(key,options={}){
    if(typeof key!=='string')return key;
    if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color:key,roughness:.82,...options}));
    return mats.get(key);
  }
  function mesh(geo,m,x,y,z,parent=small){
    const o=kit.mesh(geo,mat(m),x,y,z,parent);o.castShadow=false;
    return o;
  }
  function box(w,h,d,x,y,z,m,r=0,p=small){
    const o=kit.box(w,h,d,x,y,z,mat(m),r,p);o.castShadow=false;return o;
  }
  const globe=new T.SphereGeometry(1,14,10);
  function oval(x,y,z,w,h,d,m,p=small){
    const o=mesh(globe,m,x,y,z,p);o.scale.set(w,h,d);return o;
  }
  function lathe(x,y,z,profile,m,p=small,seg=40){
    return mesh(new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),seg),m,x,y,z,p);
  }
  function cylinder(x,y,z,r,h,m,p=small,base=r,n=32){
    return mesh(new T.CylinderGeometry(r,base,h,n),m,x,y,z,p);
  }
  function rod(a,b,r,m,p=small,top=r){
    const axis=new V().subVectors(new V(...b),new V(...a));
    const o=cylinder(...a,top,axis.length(),m,p,r,10);
    o.position.addScaledVector(axis,.5);
    o.quaternion.setFromUnitVectors(new V(0,1,0),axis.normalize());return o;
  }
  function curve(coords,r,m,p=small,closed=false,steps=Math.max(8,coords.length*2)){
    const path=new T.CatmullRomCurve3(coords.map(a=>new V(...a)),closed);
    return mesh(new T.TubeGeometry(path,steps,r,6,closed),m,0,0,0,p);
  }
  function ring(x,y,z,r,t,m,p=small){
    const o=mesh(new T.TorusGeometry(r,t,7,40),m,x,y,z,p);
    o.rotation.x=Math.PI/2;return o;
  }
  function pad(w,h,d,r,fat,x,y,z,m,p=root){
    const g=new T.BoxGeometry(w,h,d,16,12,12);
    const {position:q}=g.attributes;
    const size=new V(w,h,d).multiplyScalar(.5),lim=size.clone().addScalar(-r),min=lim.clone().negate();
    for(let i=0;i<q.count;i++){
      const v=new V().fromBufferAttribute(q,i),n=v.clone().divide(size);
      const near=v.clone().clamp(min,lim);
      v.sub(near).normalize().multiplyScalar(r).add(near);
      const [a,b,c]=n.toArray().map(u=>1-u*u);
      v.x+=fat*n.x*b*c;v.y+=fat*n.y*a*c;v.z+=fat*n.z*a*b;
      q.setXYZ(i,...v.toArray());
    }
    // Smooth the boundaries of the six cloth patches together.
    g.computeVertexNormals();
    const normals=new Map(),key=i=>[q.getX(i),q.getY(i),q.getZ(i)].map(a=>Math.round(a*1e5)).join('/');
    for(let i=0;i<q.count;i++){
      const k=key(i);if(!normals.has(k))normals.set(k,new V());
      normals.get(k).add(new V().fromBufferAttribute(g.attributes.normal,i));
    }
    for(let i=0;i<q.count;i++)g.attributes.normal.setXYZ(i,...normals.get(key(i)).normalize().toArray());
    return mesh(g,m,x,y,z,p);
  }
  function batch(p=small){
    p.traverse(o=>{
      if(!o.isMesh)return;
      if(!o.position.toArray().every(Number.isFinite)||!o.geometry.attributes.position.array.every(Number.isFinite))
        throw Error(o.geometry.type+' '+o.position.toArray().join(' ')+' '+o.material.color.getHexString());
    });
    batchStaticParts(p);
    for(const o of p.children)o.castShadow=false;
  }
  return {root,small,group,mat,mesh,box,oval,lathe,cylinder,rod,curve,ring,pad,batch};
}
