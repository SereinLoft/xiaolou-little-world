import * as T from '../../vendor/three/three.module.min.js';
import {height,distance} from './plan.js';
import {walkRooms as rooms,accessible as free,footRoute as route,nearest} from './clearance.js';
const {sin,cos,atan2,hypot,PI}=Math,clamp=T.MathUtils.clamp;
const $=s=>document.querySelector(s);
export function walker(canvas,change,tell){
 const keys=new Set(),p={x:0,z:0},dir=new T.Vector3(),ray=new T.Raycaster();
 const anchors=$('#doors'),mini=$('#radar'),dot=$('#marker'),target=$('#destination');
 let id='',yaw=0,pitch=0,prev=0,step=0,motion=0,camera=null,zoom=64;
 let grip=null,path=[],gate=null,marks=[],held=null,skip=null,crossing=false;
 function stop(){keys.clear();grip=null;path=[];gate=null;held=null;target.hidden=true}
 function exit(){stop();anchors.replaceChildren();id='';camera=null;crossing=false}
 function go(d){
   if(crossing)return;
   stop();crossing=true;
   change(d.to,{x:d.u,z:d.v,from:id});
 }
 function point(x,y,z){
   if(!camera)return;
   dir.set(x,y,z).project(camera);
   if(dir.z>1||dir.z<0||Math.abs(dir.x)>1||Math.abs(dir.y)>1)return;
   return [canvas.offsetLeft+(dir.x+1)*canvas.clientWidth/2,canvas.offsetTop+(1-dir.y)*canvas.clientHeight/2];
 }
 function travel(to,door=null){
   if(!id||crossing)return;
   stop();
   path=route(id,p,to);gate=door;
   if(!path.length){tell('这里走不过去，试试旁边的空地');gate=null;return}
   if(door)tell('前往'+rooms[door.to].name+'　·　按方向键可改道');
 }
 function start(room,entry){
   exit();id=room;
   const data=rooms[id],{eye,look,doors,bounds}=data;
   p.x=entry?.x??eye[0];p.z=entry?.z??eye[2];
   if(!free(id,p.x,p.z))Object.assign(p,nearest(id,p.x,p.z));
   skip=doors.find(d=>distance(p,d)<.56);
   let [x,y,z]=look;
   if(id==='balcony'&&entry){
     [x,y,z]=entry.from==='garden'?[3.247,1.069,6.49]:[3.726,1.06,7.05];
   }
   if(id==='garden'&&entry){
     [x,z]=entry.from==='balcony'?[5.86,10.42]:entry.from==='greenhouse'?[10.694,12.48]:[9.678,12.01];y=.21;
   }
   yaw=atan2(x-p.x,p.z-z);pitch=clamp(atan2(y-height(id,p.x,p.z),hypot(x-p.x,z-p.z)),-.55,.36);
   prev=step=motion=0;zoom=64;
   const [l,t,r,b]=bounds,f=Math.min(129/(r-l),81/(b-t));
   const map=(u,v)=>[79+f*(u-(l+r)/2),50+f*(v-(t+b)/2)];
   const shape=([a,b,c,d],color)=>{const [x,y]=map(a,b);return '<rect x="'+x+'" y="'+y+'" width="'+(c-a)*f+'" height="'+(d-b)*f+'" rx="2" fill="'+color+'"/>'};
   let scene=shape(bounds,'#78b5a655')+data.boxes.map(v=>shape(v,'#10232eaa')).join('');
   for(const [u,v,k] of data.circles||[]){const [x,y]=map(u,v);scene+='<circle cx="'+x+'" cy="'+y+'" r="'+(k*f)+'" fill="#122635"/>'}
   if(id==='garden')scene+='<path d="M'+[[11.45,8.83],[11.75,10],[10.24,10.56],[9.04,11.51],[7.31,11.684],[5.32,12.71],[3.4,12.8]].map(v=>map(...v).join(',')).join(' L')+'" fill="none" stroke="#81cfec" stroke-width="4"/><path d="M'+map(8.472,11.098).join(',')+' L'+map(8.742,12.112).join(',')+'" stroke="#f2cf92" stroke-width="5"/>';
   $('#floorplan').innerHTML=scene;
   mini.place=map;
   $('#passages').replaceChildren();
   marks=doors.map(d=>{
     const btn=document.createElement('button');btn.className='gate';btn.textContent='✧  '+rooms[d.to].name;
     btn.onclick=()=>travel(d,d);anchors.append(btn);
     const tab=document.createElement('button');tab.textContent=rooms[d.to].name+' ↗';tab.onclick=()=>travel(d,d);
     $('#passages').append(tab);
     const [x,y]=map(d.x,d.z);
     const tag=document.createElementNS('http://www.w3.org/2000/svg','circle');
     for(const [k,v] of Object.entries({cx:x,cy:y,r:4,fill:'#ffce7a'}))tag.setAttribute(k,v);
     $('#floorplan').append(tag);return [d,btn];
   });
 }
 function stride(x,z){
   if(free(id,p.x+x,p.z))p.x+=x;
   if(free(id,p.x,p.z+z))p.z+=z;
 }
 function frame(cam,t){
   if(!id)return;
   camera=cam;
   const dt=prev?clamp((t-prev)/1000,0,.054):0;prev=t;
   const down=(...a)=>Number(a.includes(held)||a.some(c=>keys.has(c)));
   const f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),s=down('KeyD')-down('KeyA');
   yaw+=dt*1.809*(down('ArrowRight')-down('ArrowLeft'));
   const prior={...p};
   if(!crossing){
     if(f||s){
       const v=(down('ShiftLeft','ShiftRight')?2.62:1.511)*dt/hypot(f,s);
       stride((f*sin(yaw)+s*cos(yaw))*v,(-f*cos(yaw)+s*sin(yaw))*v);
     }else if(path.length){
       const d=path[0],h=distance(p,d),a=atan2(d.x-p.x,p.z-d.z);
       const delta=atan2(sin(a-yaw),cos(a-yaw));
       yaw+=clamp(delta,-3.86*dt,3.86*dt);
       pitch+=(-.158-pitch)*Math.min(1,dt*4);
       const v=dt*(id==='garden'?2.147:1.547);
       if(h<=v+.001){p.x=d.x;p.z=d.z;path.shift();if(!path.length&&gate)go(gate)}
       else if(Math.abs(delta)<1.2){p.x+=(d.x-p.x)*v/h;p.z+=(d.z-p.z)*v/h}
     }
   }
   if(skip&&distance(skip,p)>.54)skip=null;
   const moved=distance(prior,p);
   if((f||s)&&!crossing){
     const door=rooms[id].doors.find(d=>d!==skip&&distance(p,d)<.324&&distance(p,d)<distance(prior,d));
     if(door)go(door);
   }
   step+=moved*7.4;motion+=((moved>.001?1:0)-motion)*Math.min(1,dt*10);
   cam.position.set(p.x,height(id,p.x,p.z)+motion*.013*sin(step),p.z);
   cam.rotation.set(pitch,-yaw,0,'YXZ');
   const fov=zoom+clamp((1.42-cam.aspect)*23,0,21);
   if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
   cam.updateMatrixWorld();
   const [x,y]=mini.place(p.x,p.z);
   dot.setAttribute('transform','translate('+x+' '+y+') rotate('+(yaw*180/PI)+')');
   for(const [d,btn] of marks){
     const loc=point(d.x,height(id,d.x,d.z)-.624,d.z);
     const show=loc&&loc[0]>54&&loc[0]<canvas.parentElement.clientWidth-54&&loc[1]>32&&loc[1]<canvas.clientHeight-29&&!path.length&&distance(p,d)>.47;
     btn.hidden=!show;
     if(show)btn.style.transform='translate('+loc[0]+'px,'+loc[1]+'px) translate(-50%,-50%)';
   }
   const last=path.at(-1),pos=last&&point(last.x,ground(),last.z);
   target.hidden=!pos;
   if(pos)target.style.transform='translate('+pos[0]+'px,'+pos[1]+'px) translate(-50%,-50%)';
 }
 function ground(){return ['garden','greenhouse','observatory'].includes(id)?-.578:.04}
 function interact(){
   const door=rooms[id].doors.slice().sort((a,b)=>distance(a,p)-distance(b,p))[0];
   if(distance(door,p)<.844)go(door);else travel(door,door);
 }
 function steer(code,on){
   if(on){keys.add(code);path=[];gate=null}else keys.delete(code);
 }
 window.addEventListener('blur',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 for(const b of document.querySelectorAll('[data-step]')){
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held=b.dataset.step;path=[];gate=null};
   b.onlostpointercapture=()=>{held=null};
 }
 canvas.addEventListener('pointerdown',e=>{
   if(!id||grip)return;
   canvas.setPointerCapture(e.pointerId);grip={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,b:pitch};
 });
 canvas.addEventListener('pointermove',e=>{
   if(!grip||e.pointerId!==grip.id)return;
   const scale=2.253/Math.max(canvas.clientWidth*.699,canvas.clientHeight);
   yaw=grip.a-(e.clientX-grip.x)*scale;pitch=clamp(grip.b+(e.clientY-grip.y)*scale,-1.294,1.243);
 });
 canvas.addEventListener('pointerup',e=>{
   if(!grip||grip.id!==e.pointerId)return;
   const {x,y}=grip;grip=null;
   if(hypot(e.clientX-x,e.clientY-y)>4||!camera||e.button!==0)return;
   const rect=canvas.getBoundingClientRect();
   ray.setFromCamera(new T.Vector2(2*(x-rect.left)/rect.width-1,1-2*(y-rect.top)/rect.height),camera);
   if(ray.ray.direction.y>=-.025){tell('按住画面环视，点脚下的空地走过去');return}
   const hit=ray.ray.at((ground()-camera.position.y)/ray.ray.direction.y,dir);
   travel({x:hit.x,z:hit.z});
 });
 canvas.addEventListener('lostpointercapture',()=>{grip=null});
 canvas.addEventListener('wheel',e=>{if(id){zoom=clamp(zoom+e.deltaY*.032,38,89);e.preventDefault()}},{passive:false});
 return {start,exit,frame,steer,interact,stop,travel,get state(){return {id,...p,yaw,pitch,moving:path.length>0,doors:rooms[id]?.doors.map(d=>d.to)}}};
}
