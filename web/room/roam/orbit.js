import * as T from '../../vendor/three/three.module.min.js';
import {rooms} from './plan.js';
import {initial,solve,fromEye,stops,guardYard,clamp,distanceToScene} from './orbit-space.js';

const ids=['garden','greenhouse','observatory','balcony'];
const pins=[[6.21,1.056,11.41],[13.04,1.96,8.81],[13.61,2.721,12.51],[3.68,2.618,6.82]];
const {hypot,abs,min,max,sin,cos,PI}=Math;
const smooth=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function orbitControl(canvas,her,enter,tell){
 const ui=document.querySelector('#orbitBar'),layer=document.querySelector('#pins');
 const contacts=new Map(),vec=new T.Vector3();
 let mode='',current,pose,flight,mark='',pinch,tap,drag,person=null,camera=null,placed=false;
 const tags=ids.map(id=>{
   const b=document.createElement('button');b.type='button';b.dataset.fly=id;
   b.onclick=()=>{if(id===mark&&!flight){enter(id);return}fly(id)};
   layer.append(b);return b;
 });
 function labels(){
   tags.forEach((b,i)=>{
     const active=ids[i]===mark&&!flight;
     b.textContent=(active?'进入':'')+rooms[ids[i]].name;
     b.setAttribute('aria-pressed',String(active));
   });
   document.querySelector('#orbitLanding').textContent=mode==='balcony'?'回到院子':'近看阳台';
   document.querySelector('#orbitLanding').hidden=!['yard','balcony'].includes(mode);
   for(const id of ['Wide','Slate','Tomato'])document.querySelector('#orbit'+id).hidden=mode!=='yard';
   layer.hidden=mode!=='yard';ui.hidden=!mode;
 }
 function reset(room){
   mode=room;mark='';flight=null;person=null;contacts.clear();tap=pinch=null;
   current=initial(room==='yard'?'garden':room,room==='balcony');pose=solve(mode,current);
   placed=false;labels();
 }
 function exit(){mode='';contacts.clear();flight=pinch=person=tap=null;labels()}
 function change(next){
   if(!mode)return;
   const val=solve(mode,next);
   if(!val||hypot(...val.eye.map((v,i)=>v-val.aim[i]))<.219)return;
   flight=null;current=next;pose=val;
   if(mark){mark='';labels()}
 }
 function lift(n){change({...current,b:current.b+n})}
 function zoom(n){
   const r=hypot(...pose.eye.map((v,i)=>v-pose.aim[i]));
   change({...current,r:(mode!=='yard'&&n<1?min(r,current.r):current.r)*n});
 }
 function pan(p,x,y,scale){
   const k=min(12,p.r)*1.087/Math.max(240,canvas.clientHeight);
   return {...p,x:p.x-(x*cos(p.a)+y*sin(p.a))*k,z:p.z+(x*sin(p.a)-y*cos(p.a))*k,r:p.r*scale};
 }
 function animate(to,next,id,ms){
   flight={from:pose,to,start:null,ms,next};mark=id;labels();
 }
 function fly(id){
   if(mode!=='yard')return;
   const next=fromEye(stops[id]),to=solve('yard',next);
   const span=hypot(...to.eye.map((x,i)=>x-pose.eye[i]));
   animate(to,next,id,clamp(860+span*62,900,1810));
 }
 function seek(){
   if(her.location==='out'){tell(XiaolouConfig.name+'出门了。');return}
   if(!mode)return;
   const exterior=ids.includes(her.location);
   if(mode==='yard'?!exterior:mode!==her.location){tell(XiaolouConfig.name+'在'+rooms[her.location].name+'，可以问问小鲸鱼。');return}
   const [x,z]=her.seat||her.pos,y=(exterior&&her.location!=='balcony'?-.68:0)+(her.asleep?.803:her.seat?.974:1.091);
   let to,next;
   if(mode==='yard'){
     let eye=stops[her.location].slice(3);
     if(her.location==='garden')eye=[x+1.63,1.413,z+2.347];
     next=fromEye([x,y,z,...eye]);to=solve(mode,next);
   }else{
     const focus=[x,y,z],base=initial(mode,true);
     const dir=atan(base.x-x,base.z-z);
     let score=Infinity;
     for(let i=0;i<24;i++){
       const a=dir+i*PI/12;
       for(const r of [1.578,1.071,1.956]){
         const p=[x+sin(a)*r,mode==='balcony'?1.519:1.651,z+cos(a)*r];
         if(distanceToScene(mode,...p)<.38)continue;
         const rank=abs(r-1.578)+.484*(1-cos(dir-a))+.064*hypot(...p.map((v,k)=>v-pose.eye[k]));
         if(rank<score){score=rank;to={eye:p,aim:focus};next=fromEye([...focus,...p])}
       }
     }
     if(!to){to={eye:pose.eye,aim:focus};next=fromEye([...focus,...pose.eye])}
   }
   animate(to,next,'',940);
 }
 function atan(x,z){return Math.atan2(x,z)}
 function step(time){
   if(!flight)return;
   const f=flight;
   if(f.start===null)f.start=time;
   const t=smooth(clamp((time-f.start)/f.ms,0,1));
   let eye=mix(f.from.eye,f.to.eye,t),aim=mix(f.from.aim,f.to.aim,t);
   if(mode==='yard'){
     const d=hypot(f.to.eye[0]-f.from.eye[0],f.to.eye[2]-f.from.eye[2]);
     eye[1]+=sin(t*PI)*min(3.64,d*.466);
     eye=guardYard(...eye);
   }else if(distanceToScene(mode,...eye)<.36)eye=pose.eye;
   pose={eye,aim};
   if(t>=1){pose=f.to;current=f.next;flight=null;labels()}
 }
 function project(p){
   vec.set(...p).project(camera);
   return {x:(1+vec.x)*.5*canvas.clientWidth,y:(1-vec.y)*.5*canvas.clientHeight,z:vec.z};
 }
 function position(){
   const h=canvas.clientHeight,w=canvas.clientWidth;
   person=null;
   if((mode==='yard'?ids.includes(her.location):mode===her.location)&&!her.passing){
     const [x,z]=her.seat||her.pos,base=ids.includes(her.location)&&her.location!=='balcony'?-.68:0;
     const a=project([x,base+.24,z]),b=project([x,base+(her.asleep?.956:her.seat?1.37:1.614),z]);
     if(a.z<1&&b.z<1)person={x:(a.x+b.x)/2,y:(a.y+b.y)/2,rx:Math.max(19,abs(a.y-b.y)*.315),ry:max(24,abs(a.y-b.y)*.635)};
   }
   if(mode!=='yard')return;
   const used=[];
   for(const i of [0,1,2,3]){
     const tag=tags[i],p=project(pins[i]),border=w<560?42:56;
     let x=clamp(p.x,border,w-border),y=clamp(p.y,26,h-76);
     if(p.z>1||p.z<0){x=clamp(w*(i+.5)/4,border,w-border);y=24}
     for(let j=0;j<6&&used.some(t=>abs(x-t.x)<border*1.92&&abs(y-t.y)<35);j++)y=y+37<h-60?y+37:27;
     used.push({x,y});
     tag.style.transform='translate3d('+Math.round(x+canvas.offsetLeft)+'px,'+Math.round(y+canvas.offsetTop)+'px,0) translate(-50%,-50%)';
   }
 }
 function frame(cam,t){
   if(!mode)return;
   camera=cam;step(t);
   const yard=mode==='yard';
   const alt=clamp((pose.eye[1]-7)/5,0,1);
   const f=yard?54+alt*(3+11*abs(sin(current.a))):61;
   const base=f+clamp((1.5-cam.aspect)*24,0,26);
   const zoomFov=mark==='slate'?.47:mark==='tomato'?.66:1;
   const fov=base*(flight?1+(zoomFov-1)*smooth(clamp((t-(flight.start??t))/flight.ms,0,1)):zoomFov*(yard&&current.r<2&&zoomFov===1?clamp(.41+.295*current.r,.594,1):1));
   cam.position.set(...pose.eye);cam.lookAt(...pose.aim);
   cam.far=135;cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
   placed=true;position();
 }
 function interrupt(){
   if(flight){current=fromEye([...pose.aim,...pose.eye]);flight=null;mark='';labels()}
 }
 function pair(){
   const [u,v]=contacts.values();
   return {x:(u.x+v.x)/2,y:(u.y+v.y)/2,d:max(1,hypot(u.x-v.x,u.y-v.y))};
 }
 canvas.addEventListener('pointerdown',e=>{
   if(!mode)return;
   interrupt();e.preventDefault();canvas.setPointerCapture(e.pointerId);
   const xy={x:e.clientX,y:e.clientY};
   contacts.set(e.pointerId,xy);tap=null;
   if(contacts.size===2)pinch={...pair(),p:current};
   else if(contacts.size===1){drag=xy;tap=xy}
 });
 canvas.addEventListener('pointermove',e=>{
   if(!mode||!contacts.has(e.pointerId))return;
   const x=e.clientX,y=e.clientY;contacts.set(e.pointerId,{x,y});
   if(contacts.size>=2){
     const p=pair();
     if(pinch)change(pan(pinch.p,p.x-pinch.x,p.y-pinch.y,pinch.d/p.d));return;
   }
   if(tap&&hypot(x-tap.x,y-tap.y)>4)tap=null;
   const dx=x-drag.x,dy=y-drag.y;drag={x,y};
   if(e.shiftKey||e.buttons===2)change(pan(current,dx,dy,1));
   else change({...current,a:current.a-dx*4.6/max(410,canvas.clientWidth),b:current.b+dy*2.241/max(290,canvas.clientHeight)});
 });
 function release(e){
   if(!contacts.delete(e.pointerId))return;
   if(tap&&e.type==='pointerup'&&person){
     const r=canvas.getBoundingClientRect();
     if(hypot((e.clientX-r.left-person.x)/person.rx,(e.clientY-r.top-person.y)/person.ry)<1.23)seek();
   }
   tap=pinch=null;drag=contacts.values().next().value;
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,release);
 canvas.addEventListener('contextmenu',e=>{if(mode)e.preventDefault()});
 canvas.addEventListener('wheel',e=>{
   if(!mode)return;e.preventDefault();interrupt();
   zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.039:.00155),-.56,.56)));
 },{passive:false});
 document.querySelector('#orbitTomato').onclick=()=>fly('tomato');
 document.querySelector('#orbitSlate').onclick=()=>fly('slate');
 document.querySelector('#orbitWide').onclick=()=>fly('garden');
 document.querySelector('#orbitUp').onclick=()=>lift(.144);
 document.querySelector('#orbitDown').onclick=()=>lift(-.144);
 document.querySelector('#orbitPlus').onclick=()=>zoom(.786);
 document.querySelector('#orbitMinus').onclick=()=>zoom(1.276);
 document.querySelector('#orbitSeek').onclick=seek;
 return {frame,reset,exit,fly,seek,lift,get mode(){return mode},get busy(){return !!flight},
    get state(){return mode&&placed?{mode,...pose,params:{...current},mark,busy:!!flight,person}:null}};
}
