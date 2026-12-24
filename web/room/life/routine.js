import '../../config.js';
import {localStops as stops,stops as every,trail,passages} from './routes.js';
import {rooms,distance} from '../roam/plan.js';
import {sentence} from '../../world/outing.js';
export {stops,trail,passages};
const magical=new Set(['bed','easel','railing','bench','observatory','greenhouse']);
const yard=['garden','observatory','greenhouse'];
// Drawing a new angle must never consume a choice from her itinerary.
function personalRandom(){
 let state=(Math.random()*4294967296)>>>0;
 return ()=>((state=Math.imul(1664525,state)+1013904223|0)>>>0)/4294967296;
}
export function routine(random=personalRandom()){
 const her={autonomous:true,pos:[],location:'',activity:'',spot:'',room:'',yaw:0,seat:null,moving:false,asleep:false,rising:false,passing:false};
 const visits={},met=new Set();
 let current='sofa',next='',phase='',elapsed=0,stay=0,wish=false,magicAt=Infinity;
 let wanted=null,told=false;
 let rev=0,count=0,leg=0,along=0,steps=[],tired=0,inspired=0,hello=false;
 function phaseTo(value){phase=value;elapsed=0;rev++}
 function locate(id){
   if(her.location!==id)rev++;
   her.location=id;her.room=yard.includes(id)?'garden':id;
 }
 // Pick a purpose, not a sequence of cameras. Give neglected rooms a turn.
 function choose(bucket,weather){
   const here=her.location,t=['day','dusk','night'].indexOf(bucket);
   const choices=[];let sum=0;
   for(const [id,s] of Object.entries(stops)){
     if(id===current||s.place===here)continue;
     const ago=count-(visits[s.place]??-1);
     let w=s.odds[t]*(visits[s.place]===undefined?3.4:Math.min(4,ago*.38));
     if(ago===1)w*=.12;
     if(weather==='rain'||weather==='snow'){
       if(['bench','railing','observatory'].includes(id))w*=.19;
       if(['desk','window','bookshelf','sofa'].includes(id))w*=1.8;
     }
     if(['desk','easel'].includes(id))w*=1+inspired;
     if(id==='bed')w*=1+tired;
     if(ago>=9)w*=6;
     if(count===1&&!['railing','desk','bed','easel'].includes(id))continue;
     sum+=w;choices.push([id,sum]);
   }
   const n=random()*sum;
   return choices.find(([,total])=>n<total)[0];
 }
 function settle(id,bucket){
   current=id;const s=every[id],out=id==='exit';
   locate(out?'out':s.place);her.pos=[...(s.stand||s.near)];her.seat=s.seat||null;
   her.yaw=s.yaw;her.spot=id;her.intent=id==='greenhouse'?'garden-care':'';
   her.moving=her.passing=her.rising=her.asleep=false;her.activity=s.what||'';
   wish=hello=false;count++;visits[s.place]=count;
   tired=id==='bed'?0:tired+.27;
   inspired=['desk','easel'].includes(id)?0:Math.min(2,inspired+.42);
   stay=count===1?10:26+random()*19;
   if(id==='bed'&&bucket==='night')stay+=27;
   magicAt=magical.has(id)&&random()<.72?6+random()*4:Infinity;
   if(wanted?.spot===id)obey();
   phaseTo('rest');
 }
 // A connected AI has asked for this. She stays until it asks for something else.
 function obey(){
   her.activity=wanted.activity;her.asleep=!!wanted.asleep;her.passing=current==='exit';
   wish=false;magicAt=stay=Infinity;rev++;
 }
 // null hands her back to herself.
 function guide(order){
   const first=!told;told=true;
   if(JSON.stringify(order)===JSON.stringify(wanted))return;
   wanted=order;rev++;
   if(first){settle(order.spot,'');return}
   if(phase!=='rest')return;
   if(!order)stay=elapsed+(current==='exit'?1:9);
   else if(order.spot===current)obey();
 }
 function leave(){
   steps=trail(current,next);leg=along=0;
   her.spot='path';her.seat=null;her.intent='';her.rising=false;
   her.activity='在路上';her.moving=true;phaseTo('travel');
 }
 function travel(dt,bucket){
   while(dt>0&&leg<steps.length){
     const s=steps[leg],door=s.kind==='door';
     const span=s.kind==='sill'?s.length/.93:door?.46:s.length/(s.kind==='stairs'?.78:s.kind==='walk'?1.06:.75);
     locate(s.place);
     if(her.passing!==door){her.passing=door;rev++}
     const used=Math.min(dt,span-along);
     along+=used;dt-=used;
     const f=Math.min(1,along/span);
     const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z;
     her.yaw=Math.atan2(dx,dz);
     her.pos[0]=s.a.x+dx*f;her.pos[1]=s.a.z+dz*f;
     if(along>=span-1e-8){leg++;along=0}
   }
   if(leg===steps.length)settle(next,bucket);
 }
 function sleep(){
   her.asleep=true;her.activity='睡着了';rev++;
 }
 function tick(dt,bucket,weather){
   elapsed+=dt;
   if(phase==='travel')travel(dt,bucket);
   else if(phase==='waking'){if(elapsed>.69){her.rising=true;phaseTo('rise')}}
   else if(phase==='rise'){if(elapsed>.67)leave()}
   else if(phase==='rest'){
     const called=wanted&&wanted.spot!==current;
     if(wanted&&!called)return;
     if(!called&&current==='bed'&&!her.asleep&&bucket==='night'&&elapsed>2.9)sleep();
     if(her.asleep&&bucket!=='night')stay=Math.min(stay,elapsed+13);
     if(elapsed>magicAt&&(current!=='bed'||her.asleep)){
       magicAt=Infinity;wish=true;rev++;
     }
     if(called||elapsed>=stay){
       next=called?wanted.spot:choose(bucket,weather);wish=false;
       if(current==='exit')leave();
       else if(her.asleep){her.asleep=false;her.activity='刚刚睡醒';phaseTo('waking')}
       else{her.rising=true;phaseTo('rise')}
     }
   }
 }
 function linger(seconds){stay=Math.max(stay,elapsed+seconds)}
 function surprise(on){
   if(phase!=='rest'||!magical.has(current))return;
   magicAt=Infinity;wish=on;
   if(on&&!wanted){if(current==='bed'&&!her.asleep)sleep();linger(21)}
   rev++;
 }
 function greet(){
   if(phase!=='rest')return '';
   met.add(her.location);
   if(!hello){stay+=18;hello=true}
   rev++;
   if(her.asleep)return XiaolouConfig.name+'睡得很香，枕边还给你留了一小块月光。';
   if(wanted)return sentence(her.activity)+'看见你来了，'+XiaolouConfig.name+'朝你挥了挥手。';
   return stops[current].reply;
 }
 function clue(){
   if(phase!=='rest')return her.passing?'门刚刚轻轻合上了。再听一听……':
     '哒，哒，哒。她正往一个地方去……'+(every[next].clue||'');
   if(her.asleep)return '呼——小鲸鱼在替她守着一场梦。';
   if(current==='exit')return wanted?.activity||XiaolouConfig.name+'出门了。';
   if(wanted)return XiaolouConfig.name+'在'+rooms[every[current].place].name+'，'+sentence(her.activity);
   return stops[current].clue;
 }
 settle('sofa','dusk');
 return {her,tick,greet,clue,surprise,met,guide,get away(){return her.location==='out'},
   get revision(){return rev},get resting(){return phase==='rest'},get wish(){return wish},
   get goal(){return every[phase==='rest'?current:next].place},
   info(){return {place:her.location,spot:her.spot,activity:her.activity,position:[...her.pos],phase,asleep:her.asleep,wish,met:[...met]}}
 };
}
