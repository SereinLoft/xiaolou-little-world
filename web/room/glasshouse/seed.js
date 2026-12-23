import * as T from '../../vendor/three/three.module.min.js';
import {craft} from '../craft.js';
import {flight} from '../pigment/flight.js';
import {grid} from '../parlor/workshop.js';
import {seed} from '../pigment/paper.js';
import {seedAt} from './water.js';
const {PI,cos,sin}=Math,ta=PI*2,V=T.Vector3,smooth=T.MathUtils.smoothstep;
const leaf='#54c6a2',honey='#ffe692',rose='#fc987b',pearl='#fff6d8';
function flower(w,root){
 const base=w.group(root,...seedAt),stem=craft(base,'A little green shoot');
 const pts=[[0,0,0],[.024,.073,.006],[.004,.162,.01],[-.01,.234,0]];
 stem.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new V(...v))),22,.006,6),leaf,[0,0,0]);
 const blade=grid(16,7,(u,v)=>{
   const m=sin(u*PI);
   return [u,.318*m-.28*u*u-.144*m*Math.abs(2*v-1),.34*(2*v-1)*m**.72];
 });
 for(let j=0;j<7;j++){
   const y=.018+j*.019,a=j*2.401+.35,s=.166-.011*j;
   stem.add(blade,j%2?'#78c663':'#4caf87',[.013,y,.0],[s,s,s],[.24,a,.469+j*.062]);
 }
 for(let i=0;i<19;i++){
   const a=i*2.401,s=.035+.085*Math.sqrt(i/19);
   stem.ball(i%2?'#84d49a':'#a3b56b',[s*cos(a),.004,s*sin(a)],[.026,.012,.018],[0,-a,0]);
 }
 stem.finish({side:T.DoubleSide});
 const heart=w.group(base,-.01,.235,0);
 const petal=grid(18,8,(u,v)=>{
   const breadth=Math.pow(sin(PI*u),.715),d=v*2-1;
   return [u,.18*sin(PI*u)+.29*u*u+.16*d*d*breadth,.5*d*breadth];
 });
 const shades=['#84def2','#fbb1bd','#fff3bc'].map((color,i)=>{
   const gradient=new T.Color(color),c=new T.Color(),col=[];
   const g=petal.clone();
   for(let j=0;j<g.attributes.position.count;j++){
     const u=g.attributes.uv.getX(j);
     c.set(i===0?'#3274d6':i===1?'#e6518d':'#ff9c4b').lerp(gradient,u).lerp(new T.Color('#fffadc'),smooth(u,.612,1));
     col.push(c.r,c.g,c.b);
   }
   g.setAttribute('color',new T.Float32BufferAttribute(col,3));
   const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,emissive:color,roughness:.384});
   return [g,mat];
 });
 const petals=[];
 for(let j=0;j<3;j++)for(let i=0;i<8;i++){
   const m=w.mesh(...shades[j],0,j*.01,0,heart),s=.157-j*.026;
   m.scale.setScalar(s);m.rotation.order='YXZ';m.rotation.y=i*PI/4+j*.412;
   petals.push([j,m,i]);
 }
 const pearlStar=w.mesh(w.star,new T.MeshStandardMaterial({color:pearl,emissive:'#ff9c14',emissiveIntensity:.773}),0,.073,0,heart);
 const b=craft(heart,'Pollen');
 for(let j=0;j<17;j++){
   const a=j*ta/17;
   b.rod(honey,[0,.01,0],[.046*cos(a),.053,.046*sin(a)],.002);
   b.ball(honey,[.046*cos(a),.058,.046*sin(a)],.006);
 }
 b.finish({emissive:'#fbac29',emissiveIntensity:1.03});
 const glow=w.glow(heart,[0,.082,.049],.452,'#ffc543');
 const lamp=w.point(heart,[0,.096,.066],'#ffbb54',.035,.664);
 return (t,dt,k)=>{
   const open=smooth(dt,1.08,3.14);
   base.scale.y=.588+.412*open;
   heart.scale.setScalar(.691+.309*open);
   heart.rotation.x=.286+.038*sin(.0017*t);
   for(const [j,m,i] of petals)m.rotation.z=.656-.973*smooth(dt,1.272+.23*j,2.44+.345*j)+.251*j+.048*sin(t*.0016+i);
   shades.forEach(([,m])=>m.emissiveIntensity=(.062+k*.146)*(.67+open));
   const lift=smooth(dt,2.49,3.684);
   pearlStar.scale.setScalar(.077-.035*open);
   pearlStar.position.y=.204-.103*open+.146*sin(PI*lift);
   pearlStar.rotation.y=.343*sin(t*.0014);pearlStar.rotation.z=.197+ta*lift;
   glow.position.y=pearlStar.position.y;
   lamp.intensity=.007+.009*k+.064*open;
   glow.material.opacity=.289+.097*sin(t*.002)+.51*open;
 };
}
function crown(body){
 const b=craft(body,'Clover and a daisy');
 b.rod(leaf,[-.332,.251,0],[-.291,.521,0],.013,.009);
 for(const d of [-1,1])b.ball(d===1?'#a7ef7a':'#6dd096',[-.321+d*.11,.384,.005],[.14,.056,.047],[0,-.098,d*.541]);
 for(let i=0;i<8;i++){
   const a=ta*i/8;
   b.ball(i%2?pearl:'#ffe1de',[-.29+.085*cos(a),.535+.085*sin(a),-.006],[.078,.041,.022],[0,0,a]);
 }
 b.ball('#ffaf35',[-.29,.535,-.026],[.064,.064,.038]);
 b.finish({emissive:'#ffc758',emissiveIntensity:.23});
}
function shower(root,w){
 const r=seed(7728),pieces=[],c=['#ff777b','#ffb54d','#fff99e','#6df3b0','#62dfff','#95a5ff','#efb6ff'];
 const head=new V(),end=new V(-.747,1.081,-.032),pos=new V();
 function path(t,d,to){
   to.lerpVectors(head,end,t);
   to.y+=(.365+d*.012)*sin(t*PI);
   to.z+=.109*sin(PI*t);
   return to;
 }
 for(let i=0;i<7;i++){
   const geom=grid(55,1,(u,v)=>[u,v,0]);
   const mat=new T.MeshBasicMaterial({color:c[i],side:T.DoubleSide,transparent:true,depthWrite:false});
   const m=w.mesh(geom,mat,0,0,0,root);
   m.frustumCulled=false;pieces.push(m);
 }
 const rain=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial(),107);
 rain.frustumCulled=false;root.add(rain);
 const dummy=new T.Object3D(),beads=Array.from({length:rain.count},(_,i)=>{
   rain.setColorAt(i,new T.Color(i%3?'#fffadc':c[i%7]));
   return [r(),r()-.5,r()-.5,r()*.0038+.0017];
 });
 const sparkle=w.glow(root,[0,0,0],.19,'#95faff',.92);
 return (dt,body)=>{
   const arc=smooth(dt,5.372,6.667),a=.57+.104*sin(dt*3.53);
   sparkle.visible=rain.visible=arc>0;
   for(const p of pieces)p.visible=arc>0;
   if(arc<=0)return;
   root.worldToLocal(body.localToWorld(head.set(-.479,.273,.037)));
   sparkle.position.copy(head);
   pieces.forEach(({geometry:g,material:m},j)=>{
     m.opacity=a*arc;
     const {position:p,uv}=g.attributes;
     for(let i=0;i<p.count;i++){
       const u=uv.getX(i)*arc;
       path(u,3-j+(uv.getY(i)-.5)*1.047,pos);p.setXYZ(i,pos.x,pos.y,pos.z);
     }
     p.needsUpdate=true;
   });
   beads.forEach(([f,x,z,s],i)=>{
     const t=(f+dt*(.47+z*.076))%1;
     if(t<.71){
       path(t/.71*arc,x*8,dummy.position);dummy.position.x+=x*.091;dummy.position.z+=z*.128;
       dummy.scale.set(s,s,s);
     }else{
       const l=(t-.71)/.29;
       dummy.position.copy(end);dummy.position.y-=.271*l*l;dummy.position.x+=x*.277;dummy.position.z+=z*.243;
       dummy.scale.set(s,s*(1.44+l),s).multiplyScalar(smooth(dt,6.35,6.84)*(1-l*l));
     }
     dummy.scale.multiplyScalar(arc);dummy.updateMatrix();rain.setMatrixAt(i,dummy.matrix);
   });
   rain.instanceMatrix.needsUpdate=true;
 };
}
export function seedling(root,w){
 const open=flower(w,root),spray=shower(root,w);
 const route=new T.CatmullRomCurve3([[seedAt[0]-.01,.78,.624],[-.453,1,.658],[-.382,1.154,.572],[-.377,1.239,.401]].map(p=>new V(...p)));
 const baby=flight(w,null,{terraceSky:true,route,swim(g,a,beat,later){
   route.getPoint(a,g.position);g.scale.setScalar(.006+.246*a);
   const h=smooth(later,.0,.612);
   g.rotation.set(.034*cos(beat*.4),PI+.306-.214*a+.164*sin(beat*.22),-.565+.636*a+.065*cos(beat*.48));
   g.position.y+=h*(.032*sin(later*1.73));g.position.z+=h*.038*sin(later*1.395);
   g.position.x+=h*.033*sin(later*.947);
 }});
 crown(baby.body);
 const blue=w.point(root,[0,0,0],'#77e3ff',.025,.914);
 return (t,dt,k)=>{
   open(t,dt,k);
   baby.set(dt>3.044,'night');baby.tick(t);
   blue.position.copy(baby.body.position);blue.intensity=.071*smooth(dt,3.08,4.72);
   spray(dt,baby.body);
 };
}
