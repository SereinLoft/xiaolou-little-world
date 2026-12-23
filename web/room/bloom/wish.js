import * as T from '../../vendor/three/three.module.min.js';
import {craft} from '../craft.js';
import {atelier} from '../parlor/workshop.js';
import {flight} from '../pigment/flight.js';
import {tau,seed} from '../pigment/paper.js';
import {haloMap,starGeo} from './garland.js';
import {blade} from './botany.js';
const sin=Math.sin,cos=Math.cos,ease=T.MathUtils.smoothstep;
function whale(root,meet){
 const w=atelier({home:root,mesh(geo,mat,x,y,z,p){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);p.add(o);return o}});
 const voyage={
   route:new T.CatmullRomCurve3([[6.49,.277,12.23],[6.437,.638,12.384],[6.478,1.124,12.114],[6.495,1.304,11.813],[6.379,1.166,11.379]].map(p=>new T.Vector3(...p))),
   swim(g,a,beat,later){
      g.scale.setScalar(.035+.65*a);
      g.rotation.set(.091+.117*sin(beat*.59),-1.214+.095*cos(later*.786),-.857+.956*a+.039*cos(beat*.48));
      g.position.x+=.13*sin(.53*later);g.position.y+=.019*sin(.83*later);
      const contact=ease(a,.654,1);
      if(contact>0&&meet.palm){
        const wave=1-Math.cos(later*1.62);
        g.rotation.y=T.MathUtils.lerp(g.rotation.y,-1.555+.095*sin(.98*later),contact);
        g.rotation.z+=contact*.072;
        const nose=new T.Vector3(-.817,-.042,0).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion);
        const goal=meet.palm.clone().sub(nose).add(new T.Vector3(-.045,.015+.038*wave,-.01+.034*wave));
        g.position.lerp(goal,contact);
      }
   }
 };
 const visitor=flight(w,null,voyage),b=craft(visitor.body,'Cherry blossom garland');
 // A crown of fresh, tiny double cherry flowers.
 for(let j=-4;j<=4;j++){
   const a=j*.263,x=-.421+.08*sin(a*1.56),y=.072+.259*cos(a),z=.276*sin(a),s=.055+.012*cos(j*3.11);
   b.ball('#77c494',[x+.037,y-.005,z],[.068,.019,.026],[a,-.56,.174]);
   for(let i=0;i<5;i++){
     const t=tau*i/5+.53*j;
     b.ball(j%2?'#ffede0':'#ff6795',[x+s*cos(t)*.59,y+s*sin(a)*sin(t)*.69,z+s*cos(a)*sin(t)*.71],[s*.541,s*.313,s*.46],[a,.4,0]);
   }
   b.ball('#ffed67',[x,y+.031*cos(a),z+.034*sin(a)],s*.424);
 }
 const m=b.finish();m.material=new T.MeshBasicMaterial({vertexColors:true});
 return visitor;
}
function flower(p,s,star,halo){
 const g=new T.Group();p.add(g);
 const petals=[],silk=blade(.392,.04,true);
 for(let i=0;i<3;i++){
   const mat=new T.MeshStandardMaterial({color:['#ca4a9d','#ff83a6','#ffd6d9'][i],side:T.DoubleSide,vertexColors:true,emissive:['#bd247d','#e73367','#ff9d81'][i]});
   for(let j=0;j<9;j++){
     const petal=new T.Mesh(silk,mat);petal.rotation.order='YXZ';
     petal.rotation.y=tau*j/9+.31*i;petal.position.y=.011*i;
     petal.scale.setScalar(.299-i*.05);g.add(petal);petals.push([petal,i,j]);
   }
 }
 const bead=new T.Mesh(star,new T.MeshBasicMaterial({color:new T.Color(3.17,1.77,.48)}));
 bead.scale.setScalar(.086);bead.rotation.y=-1.488;g.add(bead);
 const light=new T.Sprite(new T.SpriteMaterial({map:halo,color:'#ffd33b',blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
 light.scale.setScalar(.722);g.add(light);
 return {g,tick(t,k){
   g.scale.setScalar(s*(.04+.96*ease(k,0,.485)));
   for(const [o,i,j] of petals){
     o.rotation.z=1.31-ease(k,.062*i,.766+.092*i)*(1.146-.314*i)+.031*sin(t*.00132+j);
     o.material.emissiveIntensity=.146+k*.759;
   }
   bead.position.y=light.position.y=.124+.197*ease(k,.33,1)+.029*sin(t*.0018);
   bead.rotation.z=.189*sin(t*.002318);
   light.material.opacity=1.71*k;bead.visible=k>.42;
 }};
}
export function wish(root,meet){
 const r=seed(750),halo=haloMap(),star=starGeo(),magic=new T.Group();root.add(magic);
 const blooms=[[6.5,.081,12.203,1.016],[5.82,.071,12.553,.55],[6.948,.075,11.953,.531],[7.492,.081,11.743,.43],[3.14,.085,12.722,1.12],[3.52,.081,12.566,.63],[2.692,.071,12.939,.531]].map(([x,y,z,s])=>{
   const b=flower(magic,s,star,halo);b.g.position.set(x,y,z);return b;
 });
 const guest=whale(root,meet);
 const warm=new T.PointLight('#ffa552',0,1.61,1.85);warm.position.set(6.55,.422,12.216);root.add(warm);
 const sparks=[],sprite=new T.SpriteMaterial({color:'#ffe670',map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 for(let i=0;i<135;i++){
   const f=new T.Sprite(sprite);f.renderOrder=13;
   const near=i%3===0;
   const x=near?2.21+r()*1.58:4.98+r()*4.09,z=near?12.009+r()*1.544:9.727+r()*3.943,h=.09+r()**1.77*1.528;
   sparks.push({f,x,z,h,a:tau*r(),k:.036+r()*.069,phase:r()});root.add(f);
 }
 const light=new T.MeshBasicMaterial({color:new T.Color(2.74,2.12,.773)});
 const motes=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),light,sparks.length);root.add(motes);motes.frustumCulled=false;
 const temp=new T.Object3D();
 // Each wing pivots round its own root as the butterfly bobs through the border.
 const flock=[];
 for(let i=0;i<10;i++){
    const g=new T.Group(),wings=[];
    root.add(g);
    const color=['#54d9fb','#ffbe31','#ffa4c3','#f8f3a2'][i%4];
    for(const k of [1,-1]){
      const w=craft(g,'Silk wing');
      for(const [x,y,z,s] of [[.039,0,.017,.038],[.026,.003,-.024,.027]]){
        w.ball('#463a5d',[k*x,y,z],[s,.004,s*.74],[0,-k*.376,0]);
        w.ball(color,[k*x*.91,y,z],[s*.85,.0045,s*.62],[0,-k*.38,0]);
      }
      w.ball('#fff8c2',[k*.061,.004,.024],.005);
      const o=w.finish();o.material.emissive.set(color);o.material.emissiveIntensity=.315;
      wings.push(w.group);
    }
    flock.push({g,wings,x:[5.74,6.911,7.114,5.547,7.462,8.393,8.448,3.262,3.739,3.001][i],
     z:[10.159,11.39,12.626,12.278,11.19,13.263,10.151,12.814,12.103,13.348][i],h:.315+.095*r(),a:r()*tau});
 }
 let active=false,start=null;
 return (time,m,bucket,state)=>{
   const t=.001*time;
   if(active!==state.wish){active=state.wish;start=t}
   const since=active?t-start:0, k=ease(since,.015,1.95);
   meet.amount=active?ease(since,2.03,3.735):Math.max(0,(meet.amount||0)-.046);
   magic.visible=active;warm.intensity=.57*k;
   if(active)blooms.forEach((b,i)=>b.tick(time,ease(since,(i%4)*.193,1.736+(i%4)*.195)));
   guest.set(!!active&&since>1.58,bucket);guest.tick(time);
   const intensity=Math.max(k,m.night,bucket==='dusk'?.43:0);
   sprite.opacity=1.624*intensity;
   motes.visible=intensity>.001;
   for(const [i,row] of sparks.entries()){
      const {f,x,z,h,a,phase}=row;
      const inPool=i%3===0;
      const beat=.51+.49*sin(t*2.13+11*phase);
      const u=(phase+t*.132)%1, rise=k*Math.sin(u*Math.PI);
      temp.position.set(x+.168*sin(a+t*.478),h+.101*sin(a+t*.981),z+.213*cos(a+t*.646));
      if(i%2===0&&active){
        temp.position.lerp(new T.Vector3(inPool?3.102:6.376,.089+1.11*u,(inPool?12.744:12.113)+.263*sin(a+t)),rise);
      }
      temp.scale.setScalar(.0068*beat*intensity);temp.updateMatrix();motes.setMatrixAt(i,temp.matrix);
      f.position.copy(temp.position);f.scale.setScalar(row.k*(.66+rise)*beat);f.visible=intensity>.014&&beat>.181;
   }
   motes.instanceMatrix.needsUpdate=true;
   for(const {g,wings,x,z,h,a} of flock){
     g.visible=active||((bucket!=='night')&&m.spring+m.summer>.4&&m.clear>.42);
     if(!g.visible)continue;
     g.position.set(x+.161*sin(t+a),h+.127*cos(t*1.443+a)+.772*k,z+.207*cos(t*.91+a));
     g.rotation.set(.33*sin(t+a),a+t*.61,.152*cos(a+t));
     wings[0].rotation.z=.546+.677*sin(17.651*t+3*a);
     wings[1].rotation.z=-wings[0].rotation.z;
   }
 };
}
