import * as T from '../../vendor/three/three.module.min.js';
import {craft} from '../craft.js';
import {paintedTexture} from '../materials.js';

// Warm interior painted on the back plane of the recess. Sill, jambs, glazing
// bars and handles stand proud of the picture, even viewed along the wall.
function room(style,bucket){
 const night=bucket==='night',day=bucket==='day';
 return paintedTexture(512,512,c=>{
   const fill=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
   const oval=(x,y,r,s,k,a=0)=>{c.beginPath();c.ellipse(x,y,r,s,a,0,Math.PI*2);c.fillStyle=k;c.fill()};
   const round=(x,y,w,h,r,k)=>{c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
   function glow(x,y,d,hot='#ffde89'){
     const g=c.createRadialGradient(x,y,2,x,y,d);
     g.addColorStop(0,hot+'fa');g.addColorStop(.4,hot+'86');g.addColorStop(1,hot+'00');
     fill(x-d,y-d,2*d,2*d,g);
   }
   const sky=c.createLinearGradient(0,0,330,457);
   sky.addColorStop(0,day?'#fff3dc':night?'#322b50':'#f5b384');sky.addColorStop(1,day?'#96aca9':night?'#704349':'#9e5544');
   fill(0,0,512,512,sky);
   for(let i=0;i<30;i++)fill(20*i,0,1,446,'#42183126');
   fill(0,350,512,162,'#315359');fill(0,347,512,7,'#b57746');
   const light=day?'#dfb072':night?'#fff2b7':'#ffdd8c';
   function lamp(x,y){
     fill(x-4,y,8,512-y,'#7e4236');if(!day)glow(x,y,207);
     c.fillStyle=light;c.beginPath();c.moveTo(x-35,y-62);c.lineTo(x+35,y-62);c.lineTo(x+62,y+21);c.lineTo(x-62,y+21);c.fill();
     oval(x,y+21,62,11,day?'#c69159':'#fff5b7');oval(x,y-65,6,8,'#b57a3e');
   }
   if(style===0){
     fill(168,77,247,170,'#713934');fill(176,84,231,155,'#ffd4a5');fill(186,94,211,135,'#895d80');
     oval(306,155,35,35,'#ffd99a');fill(186,168,211,61,'#37667e');
     for(let i=0;i<16;i++)fill(270+i%4*12,170+i*3,35,2,'#ffcb89');
     lamp(114,236);
     for(let j=0;j<3;j++){
       const u=156+104*j;
       round(u,290,112,147,40,'#92533b');round(u+3,293,105,140,35,'#e3a36e');round(u+6,296,96,97,31,'#f4c898');
       round(u-4,388,117,41,20,'#f9d59f');
     }
     c.save();c.translate(216,369);c.rotate(-.24);round(-40,-40,80,80,17,'#bd4a40');oval(0,0,14,14,'#ffcf78');c.restore();
     round(60,426,397,50,24,'#764031');oval(292,422,18,9,'#ffe6bb');
   }else if(style===1){
     // The west bay, clock, citrus tree, and pots beside the living-room window.
     fill(0,52,214,326,'#634337');fill(0,61,201,307,day?'#cfe8ec':night?'#333958':'#ffad78');
     for(let i=0;i<7;i++){
       const y=192+i*29%114;fill(i*32,y,30,370-y,night?'#353451':'#78617a');
       for(let j=0;j<3;j++)fill(i*32+10,y+26*j+5,7,14,light);
     }
     for(const y of [96,248])fill(0,y,212,10,'#7d4432');
     fill(121,60,9,312,'#703622');
     oval(339,121,68,68,'#734333');oval(339,121,59,59,'#fbd9aa');
     fill(336,82,6,44,'#61414a');fill(337,118,33,6,'#61414a');
     fill(0,429,512,33,'#9e5736');
     for(const [x,y,n] of [[122,362,8],[240,326,18],[382,370,9]]){
       round(x-36,y,72,430-y,13,n>10?'#ae5f3e':'#3e7981');
       for(let k=0;k<n;k++){
         const u=x+47*Math.sin(k*2.4),v=y-14-k*7;
         fill(x-2,v,4,y-v,'#425344');oval(u,v,41,13,k%2?'#648257':'#2f6452',Math.cos(k*2.4));
         if(k%3===0)oval(u,v,12,13,'#ffa143');
       }
     }
     if(!day)glow(100,277,184);
   }else if(style===2){
     // The reading cabinet, a brass clock and a cat from the climbing tree.
     fill(52,19,318,448,'#50313a');
     for(let i=0;i<4;i++){
       const y=129+97*i;
       for(let k=0;k<15;k++){
         const h=43+Math.sin(k*16+i)*17+18,u=74+18*k;
         fill(u,y-h,16,h,['#4d7e77','#bc7051','#8b4750','#eebd74','#576b81'][(k*3+i)%5]);fill(u,y-h+7,16,4,'#eab963');
       }
       fill(43,y,334,14,'#c5814f');
     }
     lamp(416,186);
     fill(335,365,134,109,'#ad7749');oval(397,364,83,13,'#f4c98e');
     oval(399,326,43,37,'#5f4247');
     for(const d of [-1,1]){oval(399+d*26,297,12,23,'#5f4247',-d*.51);oval(399+d*16,318,6,8,'#ffc66e')}
   }else if(style===3){
     // East return, facing the bedroom.
     fill(0,0,512,512,'#705a8b6b');
     for(let i=0;i<7;i++)round(40+62*i,216+13*Math.cos(i),61,145,24,i%2?'#528591':'#c6a88f');
     for(const x of [78,229])round(x,251,143,90,26,'#ffe5cd');
     round(10,323,448,216,40,'#234c7d');
     for(let i=0;i<42;i++)oval(55+i*137%378,339+i*43%122,3,4,'#ffe39a');
     lamp(420,194);oval(220,131,46,46,'#ffd580');oval(241,114,45,45,night?'#4b3853':'#bf9183');
   }else{
     // Two halves of a single entrance, with distinct leaded lights.
     const left=style===4;
     fill(0,0,512,512,left?'#32555ea6':'#754d5690');
     if(!day)glow(left?403:77,256,320);
     for(let j=0;j<3;j++){
       const x=(left?368:126)+Math.cos(j*4)*46,y=74+j*158;
       oval(x,y,51,51,'#9a6943');oval(x,y,45,45,'#24565e');
       oval(x,y,11,37,light);oval(x,y,36,9,light);
     }
     if(left)for(let i=0;i<6;i++)oval(148+34*Math.cos(74*i),446-i*31,64,16,'#66875a',i);
     else lamp(372,327);
   }
   if(style<4)for(const sign of [-1,1]){
     c.save();if(sign>0){c.translate(512,0);c.scale(-1,1)}
     for(let j=0;j<5;j++){
       c.fillStyle=(style===3?['#804f67','#c98882','#fac6ac']:['#334454','#496372','#659098'])[j%3];
       c.beginPath();c.moveTo(0,0);c.lineTo(77-j*14,0);c.quadraticCurveTo(59-j*12,167,36-j*7,286);c.lineTo(66-j*11,512);c.lineTo(0,512);c.fill();
     }
     fill(0,276,42,9,'#ecbb76');c.restore();
   }
   fill(0,465,512,47,'#452839');fill(0,0,512,23,'#503238');
   if(!day)for(let i=0;i<11;i++){const y=31+23*Math.sin(i*.56);glow(i*50,y,22);oval(i*50,y,4,5,'#fff3bf')}
   fill(0,0,512,512,night?'#20194244':day?'#deefff18':'#fc945c20');
   c.fillStyle='#f5f8ff1a';c.beginPath();c.moveTo(271,0);c.lineTo(352,0);c.lineTo(96,512);c.lineTo(0,512);c.fill();
 });
}
export function windows(frame,b){
 const cache={},maps=Array.from({length:6},(_,i)=>new T.MeshBasicMaterial({map:room(i,'dusk'),toneMapped:false}));
 cache.dusk=maps.map(m=>m.map);let period='dusk';
 function pane(x,y,z,width,h,yaw,style){
   const p=new T.Mesh(new T.PlaneGeometry(width,h),maps[style]);p.rotation.y=yaw;p.position.set(x,y,z);frame.add(p);return p;
 }
 for(const [cx,span,i] of [[1.76,1.12,1],[3.116,1.175,0],[6.434,1.655,2]]){
   b.block('#2f5458',[cx,1.337,5.575],[span+.106,1.572,.104]);
   pane(cx,1.337,5.632,span,1.45,0,i);
   for(const s of [-1,1]){
     b.block('#734534',[cx+s*span*.5,1.337,5.649],[.058,1.551,.091]);
     b.block('#ba8254',[cx,1.337+s*.736,5.649],[span+.085,.052,.114]);
     b.block('#355758',[cx+s*span*.271,1.337,5.648],[.025,1.465,.039]);
   }
   b.block('#304f54',[cx,1.733,5.659],[span,.034,.037]);
   b.block('#2d5753',[cx,.537,5.664],[span+.173,.091,.256]);
   b.block('#ffa854',[cx,.574,5.733],[span+.18,.014,.118]);
 }
 pane(7.531,1.472,6.585,1.874,1.466,-Math.PI/2,3);
 // Broad sea-green entrance aligned with the free landing beside the rattan chair.
 const cx=4.692,leaves=[];
 b.block('#683935',[cx,1.082,5.582],[1.537,2.164,.113]);
 for(const k of [-1,1]){
   const u=cx+k*.336,leaf=craft(frame,'French door');
   leaves.push([leaf.group,k]);
   leaf.block('#255253',[u,1.023,5.653],[.658,2.034,.062]);
   leaf.block('#ac774a',[u,.424,5.69],[.531,.591,.017]);
   leaf.block('#386969',[u,.424,5.705],[.499,.559,.018]);
   leaf.group.add(pane(u,1.406,5.698,.531,1.119,0,k>0?5:4));
   for(const y of [1.199,1.69])leaf.block('#295156',[u,y,5.711],[.576,.031,.048]);
   leaf.ball('#eeb65a',[u-k*.247,.799,5.746],.048);
   leaf.finish();
 }
 for(const y of [.06,2.168])b.block('#ad653a',[cx,y,5.662],[1.626,.087,.213]);
 return (bucket,her)=>{
    const d=her?.moving?Math.hypot(her.pos[0]-5.013,her.pos[1]-5.6):10;
    const open=1-T.MathUtils.smoothstep(d,.48,1.45);
    for(const [leaf,s] of leaves)leaf.position.x=s*open*.627;
    if(period===bucket)return;period=bucket;
    const set=cache[bucket]??=maps.map((m,i)=>room(i,bucket));
    maps.forEach((m,i)=>m.map=set[i]);
 };
}
