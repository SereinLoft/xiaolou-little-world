import * as T from '../../vendor/three/three.module.min.js';
import {paper,tau,rng,grid} from '../parlor/workshop.js';
import {lantern} from './dream.js';
import {paperStar} from './keepsake.js';

export function furnish(w,room){
 const {root,small,group,box,pad,mesh,oval,cylinder,rod,lathe,curve,ring,pale,gold,ink,sea,rose,oak,walnut}=w;
 const rand=rng(1187),star=paperStar();
 const bulbs=new T.MeshStandardMaterial({color:'#f8bf64',emissive:'#ffb74b',emissiveIntensity:0});
 const ivory=new T.MeshStandardMaterial({color:'#ffde95',emissive:'#ffb65b',side:T.DoubleSide,emissiveIntensity:0});
 const sparks=[];
 function gleam(p,x,y,z,r=.019){
   const a=mesh(star,bulbs,x,y,z,p);a.scale.set(r*.83,r,r*.34);sparks.push(x,y,z+.026);return a;
 }
 function pot(p,x,y,z,s,leafCount){
   const herb=group(p,x,y,z);herb.scale.setScalar(s);
   lathe(0,0,0,[[0,0],[.084,0],[.11,.137],[.119,.14],[.119,.164],[0,.164]],'#cb6843',herb);
   ring(0,.142,0,.117,.004,pale,herb);cylinder(0,.165,0,.096,.006,walnut,herb);
   for(let i=0;i<leafCount;i++){
    const leaf=oval(0,.21+rand()*.08,0,.037,.146,.026,['#386959','#6d964f','#94af63','#396756'][i%4],herb);
    leaf.rotation.set(.2+rand()*1.46,rand()*tau,0,'YXZ');
    leaf.translateY(.081);
   }
 }

 pot(room.left,-1.802,.705,2.398,.932,28);
 pot(room.left,-1.81,.705,2.08,.585,19);
 // A fluted night-light and a pile of well-thumbed paperbacks.
 const stand=group(small,-1.319,0,.48);
 cylinder(0,.627,0,.265,.051,oak,stand);
 ring(0,.618,0,.263,.007,gold,stand);
 for(let i=0;i<3;i++){
  const a=i*tau/3;
  rod([.205*Math.cos(a),.039,.205*Math.sin(a)],[.127*Math.cos(a),.626,.127*Math.sin(a)],.021,walnut,stand,.034);
 }
 cylinder(0,.673,0,.114,.041,sea,stand);
 ring(0,.69,0,.102,.006,gold,stand);
 lathe(0,.692,0,[[0,0],[.075,0],[.093,.04],[.075,.118],[.027,.154],[.026,.19],[.012,.242],[0,.242]],'#32757a',stand);
 for(const y of [.705,.843,.869])ring(0,y,0,y===.705?.084:.029,.005,gold,stand);
 function folds(u,v){
   const a=tau*u,r=.189-.085*v+.011*Math.cos(28*a);
   return [r*Math.cos(a),.912+.207*v+.012*Math.cos(14*a)*(1.-v),r*Math.sin(a)];
 }
 mesh(grid(168,10,folds),ivory,0,0,0,stand);
 for(const v of [0,.97])curve(Array.from({length:169},(_,i)=>folds(i/169,v)),.005,walnut,stand,true);
 oval(0,1.138,0,.029,.034,.029,gold,stand);

 // Two books, a stem of forget-me-nots, and an old brass alarm clock.
 const sill=group(room.left,-1.769,.707,1.014);
 for(let i=0;i<2;i++){
   const q=group(sill,0,.027+i*.054,0);
   q.rotation.y=.14-i*.29;
   box(.249,.053,.341,0,0,0,i?rose:ink,.006,q);
   box(.236,.033,.328,0,0,.011,pale,.004,q);
   for(const s of [-1,1])box(.002,.053,.008,.126,0,.136*s,gold,0,q);
   box(.004,.016,.071,.126,0,0,gold,0,q);
 }
 const clock=group(sill,0,.248,0);clock.rotation.y=1.14;
 const face=paper(c=>{
   c.fillStyle='#ffe7b8';c.fillRect(0,0,512,512);c.translate(256,256);
   for(let i=0;i<60;i++){
     c.rotate(tau/60);c.fillStyle='#183552';
     c.fillRect(i%5?-2:-6,-216,i%5?4:12,i%5?13:34);
   }
 },256);
 const rim=cylinder(0,0,0,.122,.078,sea,clock);rim.rotation.x=Math.PI/2;
 mesh(new T.CircleGeometry(.109,48),new T.MeshStandardMaterial({map:face}),0,0,.041,clock);
 ring(0,0,.044,.114,.006,gold,clock).rotation.x=0;
 const hand=[.064,.088].map((h,i)=>{
   const g=group(clock,0,0,.046+i*.006);
   box(.008,h,.006,0,h*.45,0,i?walnut:ink,.002,g);return g;
 });
 oval(0,0,.062,.012,.012,.009,gold,clock);
 for(const s of [-1,1]){
   oval(.079*s,.104,0,.055,.032,.041,gold,clock).rotation.z=-s*.46;
   rod([.041*s,-.085,0],[.069*s,-.136,0],.009,walnut,clock);
 }
 const flowers=group(room.left,-1.773,.71,1.907);
 lathe(0,0,0,[[0,0],[.053,0],[.073,.064],[.035,.133],[.033,.18],[.027,.18]],'#8fc1b3',flowers);
 ring(0,.165,0,.035,.004,gold,flowers);
 for(let i=0;i<14;i++){
   const a=i*2.399,h=.254+rand()*.15,r=rand()*.13;
   const b=r*Math.cos(a),d=r*Math.sin(a);
   curve([[0,.13,0],[b*.27,.208,d*.27],[b,h,d]],.0024,'#59804a',flowers);
   oval(b*.33,h*.688,d*.36,.023,.049,.012,'#608f45',flowers).rotation.z=a;
   const head=group(flowers,b,h,d);head.rotation.set(-.63+rand(),a,-.22);
   for(let j=0;j<6;j++)oval(.015*Math.cos(j*tau/6),.015*Math.sin(j*tau/6),0,.012,.011,.007,i%3===0?rose:pale,head);
   oval(0,0,0,.009,.009,.009,gold,head);
 }

 // Plush companion with a stitched mouth and a small patch at the fin.
 const whale=group(root);
 const back='#5f9cbb';
 oval(-.019,.018,0,.131,.095,.096,back,whale);
 oval(-.032,-.02,.001,.114,.066,.092,'#ffedd1',whale);
 oval(.092,.032,0,.076,.05,.058,back,whale).rotation.z=.516;
 for(const s of [-1,1]){
  oval(.155,.094,s*.033,.052,.022,.061,back,whale).rotation.set(-s*.49,-s*.14,.53);
  oval(.032,-.008,s*.08,.048,.023,.035,back,whale).rotation.z=-.59;
  curve([[-.115,.019,s*.063],[-.099,.009,s*.076],[-.083,.017,s*.084]],.003,ink,whale);
  oval(-.076,-.001,s*.082,.017,.006,.004,'#ff957e',whale);
  for(let i=0;i<4;i++)oval(-.029+i*.015,.073-i*.004,s*.074,.004,.005,.004,pale,whale);
 }
 const patch=mesh(star,gold,.031,.027,.091,whale);patch.scale.set(.021,.022,.006);
 w.batch(whale);

 // A mobile like a loose necklace of amber stars. The crescent hangs at its low point.
 const mobile=group(room.back,.0,0,-.072);
 const chain=x=>1.878+.247*Math.abs(Math.sin(x*1.69))-.118*Math.cos(x*3.345);
 const drape=x=>[x,chain(x),-.017+.019*Math.cos(6*x)];
 curve(Array.from({length:101},(_,j)=>drape(-1.825+j*.036)),.005,walnut,mobile);
 for(let i=0;i<43;i++){
   const [x,y,z]=drape(-1.795+i*.083);
   oval(x,y,z,.014,.018,.014,bulbs,mobile);sparks.push(x,y,z+.025);
 }
 for(const [x,h,r] of [[-1.482,.334,.071],[-1.117,.446,.108],[-.753,.334,.069],[-.488,.396,.094],[-.259,.242,.052],[.286,.198,.055],[.524,.314,.098],[.784,.496,.066],[1.124,.312,.104],[1.388,.399,.058],[1.56,.623,.081]]){
   const [,y,z]=drape(x);
   rod([x,y,z],[x,y-h,.012],.003,gold,mobile);
   for(const t of [.34,.76])oval(x,y-h*t,z*(1.-t)+.012*t,.012,.015,.012,gold,mobile);
   gleam(mobile,x,y-h,.012,r).rotation.z=x*.27;
   if(r>.091)ring(x,y-h,.012,r+.007,.004,gold,mobile).rotation.x=0;
 }
 const crescent=new T.Shape();
 crescent.absarc(0,0,.177,.93,tau-.93,false);
 crescent.bezierCurveTo(-.08,-.107,-.061,.11,.177*Math.cos(.93),.177*Math.sin(.93));
 const moon=mesh(new T.ExtrudeGeometry(crescent,{depth:.014,bevelSize:.007,bevelThickness:.007,bevelSegments:4,curveSegments:32}),ivory,0,1.588,.041,mobile);
 moon.rotation.z=.439;
 rod([0,chain(0),0],[0,1.719,.062],.004,gold,mobile);
 gleam(mobile,.061,1.601,.073,.057);
 sparks.push(0,1.615,.061);
 w.batch(mobile);

 // Twin trailing vines attached to the picture rail.
 for(const [cx,sgn] of [[1.794,-1],[-1.631,1]]){
  const frame=group(room.back,cx,2.388,-.103);
  for(let j=0;j<4;j++){
    let a=.463+rand()*.41;
    const anchor=t=>[sgn*(.103*j+.056*Math.cos(t*8.5+j)),-a*t,.036*Math.cos(t*6)+.065*j/3];
    curve(Array.from({length:19},(_,i)=>anchor(i/18)),.0036,'#52744e',frame);
    for(let k=0;k<13;k++){
      const [x,y,z]=anchor(k/12);
      const leaf=oval(x+(k%2?.023:-.023),y-.032,z,.028,.054,.012,['#578451','#739852','#477156','#4c7c53'][Math.floor(4*rand())],frame);
      leaf.rotation.z=k%2?.72:-.77;leaf.rotation.y=rand();
    }
  }
 }
 // Amber glints in front of the mobile and a second layer of moving starlight.
 const soft=paper(c=>{
   const g=c.createRadialGradient(256,256,0,256,256,256);
   for(const [k,a] of [[0,1],[.142,.64],[.33,.161],[.715,.026],[1,0]])g.addColorStop(k,'rgba(255,183,83,'+a+')');
   c.fillStyle=g;c.fillRect(0,0,512,512)
 },128);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(sparks,3));
 const glints=new T.Points(geo,new T.PointsMaterial({map:soft,size:.353,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 glints.position.z=-.064;room.back.add(glints);
 const lamp=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 lamp.position.set(-1.203,1.022,.552);lamp.scale.set(1.117,1.117,1);root.add(lamp);
 const projection=paper(c=>{
   const r=rng(8264);
   for(let j=0;j<540;j++){
    const x=r()*512,y=r()*512,s=.38+r()**5*1.64;
    c.fillStyle=j%3?'#ffeeae':'#accdff';
    c.beginPath();
    for(let i=0;i<8;i++){
     const a=i*tau/8,b=(i%2?.31:1)*s;
     c.lineTo(x+b*Math.cos(a),y+2.16*b*Math.sin(a));
    }
    c.fill();
    if(s>1.7){
      const g=c.createRadialGradient(x,y,0,x,y,6);
      g.addColorStop(0,'#ffce888f');g.addColorStop(1,'#ffbd7500');c.fillStyle=g;c.fillRect(x-6,y-6,12,12);
    }
   }
 },1536,768);
 const sky=mesh(new T.PlaneGeometry(4.31,1.85),new T.MeshBasicMaterial({map:projection,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),-.058,1.69,-.277,room.back);
 const wind=group (room.left,-1.687,2.35,2.201);
 rod([0,0,0],[0,-.419,0],.003,gold,wind);
 lathe(0,-.529,0,[[.101,0],[.093,.06],[.057,.099],[.022,.109],[0,.109]],sea,wind);
 ring(0,-.529,0,.103,.006,gold,wind);
 oval(0,-.546,0,.018,.022,.018,gold,wind);
 rod([0,-.547,0],[0,-.631,0],.0026,gold,wind);
 const tag=group(wind,0,-.632,0);
 box(.062,.157,.004,0,-.078,0,'#f2d29f',.001,tag);
 const med=mesh(star,rose,0,-.081,.006,tag);med.scale.set(.025,.025,.009);
 const projector=lantern(w,room);
 let night=0;
 return {set(bucket,power,decor){
  night=+(bucket==='night');
  projector.set(!!decor.wish);
  if(decor.wish)power=.015;
  const hour={night:[23,9],day:[10,20],dusk:[17,40],dawn:[6,12]}[bucket]||[10,20];
  hand[0].rotation.z=-(hour[0]+hour[1]/60)*tau/12;hand[1].rotation.z=-hour[1]*tau/60;
  bulbs.emissiveIntensity=power*2.7;ivory.emissiveIntensity=power*1.611;glints.material.opacity=power*.87;lamp.material.opacity=power*.95;
  const lap=decor.inBedroom&&!decor.asleep;
  whale.position.set(...(lap?[1.01,.794,1.468]:[-.479,.815,.719]));
  whale.rotation.set(lap?-.07:.055,lap?1.03:.368,lap?.068:-.116);
  whale.scale.setScalar(lap?.911:1.11);
 },tick(t){
  projector.tick(t);
  tag.rotation.y=1.06+.238*Math.sin(t*.00167);tag.rotation.z=.067*Math.sin(t*.0028);
  sky.material.opacity=night*(.715+.158*Math.sin(.0017*t));sky.position.x=.096*Math.sin(t*.00034);
 }};
}
