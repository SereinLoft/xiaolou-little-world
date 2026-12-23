import * as T from '../../vendor/three/three.module.min.js';
import {grid,paper,rng,tau} from '../parlor/workshop.js';

function quiltPrint(){
 const map=paper(c=>{
  const grad=c.createLinearGradient(0,0,0,512);
  for(const [k,v] of [[0,'#32668c'],[.43,'#357b9c'],[.94,'#184365']])grad.addColorStop(k,v);
  c.fillStyle=grad;c.fillRect(0,0,512,512);
  const rnd=rng(197);
  // Silvery thread, tufting and the moon on the tide.
  for(let i=0;i<6;i++){
   const y=119-18*i;
   c.beginPath();c.moveTo(-6,0);
   for(let x=-6;x<522;x+=1.75)c.lineTo(x,y+13*Math.sin(x*.059+i*.98)+14*Math.cos(.023*x+i*.52));
   c.lineTo(520,0);c.closePath();
   c.fillStyle=['#92c0bd','#478e9f','#3d7891','#31647c','#3d9c9f','#1a4667'][i];c.fill();
   c.strokeStyle=i%2?'#aec9ad':'#ffe2ac';c.lineWidth=i%2?.92:1.86;c.stroke();
  }
  c.save();c.translate(251,265);c.rotate(-.49);
  c.beginPath();c.arc(0,0,58,-.9,Math.PI+.90);c.bezierCurveTo(-64,11,41,19,58*Math.cos(.9),-58*Math.sin(.9));c.fillStyle='#f3bf6b';c.fill();c.strokeStyle='#ffebb8';c.lineWidth=3;c.stroke();c.restore();
  for(let i=0;i<238;i++){
   const x=33+rnd()*443,y=125+rnd()*375,r=.85+rnd()**8*7;
   if(Math.hypot(x-251,y-265)<68)continue;
   c.fillStyle=i%4?'#ffdf9b':'#def1db';c.beginPath();
   for(let j=0;j<8;j++){
    const a=j*tau/8,b=j%2?r*.29:r;
    c.lineTo(x+b*Math.cos(a),y+1.24*b*Math.sin(a));
   }c.fill();
  }
  for(let x of [19,25,486,492]){c.fillStyle='#ffd288';c.fillRect(x,0,1.8,512)}
  for(let i=-8;i<10;i++)for(const sign of [-1,1]){
    c.beginPath();c.moveTo(i*74,0);c.lineTo(i*74+sign*512,512);
    c.lineWidth=2.3;c.strokeStyle='#07274442';c.stroke();
    c.setLineDash([1.6,2.2]);c.strokeStyle='#ffeec87a';c.lineWidth=.66;c.stroke();c.setLineDash([]);
  }
  for(let i=0;i<36500;i++){c.fillStyle=rnd()<.5?'#1421441a':'#fff0c525';c.fillRect(rnd()*512,rnd()*512,1.6,.4)}
 },1536,1024);
 map.anisotropy=8;return map;
}

export function linen(w){
 const {box,group,root,small,pad,mesh,oval,cylinder,rod,ring,curve,lathe,pale,ink,sea,blue,oak,walnut,gold}=w;
 box(2.028,.229,2.373,0,.261,1.259,walnut,.06);
 box(2.074,.055,2.43,0,.254,1.26,oak,.02);
 box(2.074,.009,2.415,0,.282,1.26,gold,.003);
 for(const s of [-1,1])for(const z of [.146,2.325]){
   cylinder(s*.89,.118,z,.068,.199,walnut,small,.055);
   ring(s*.89,.063,z,.057,.006,gold);
 }
 pad(1.98,.218,2.355,.093,.012,0,.448,1.269,'#ffefd5',small);
 // An upholstered scallop headboard in a curved oak surround.
 box(2.16,.74,.119,0,.654,.037,walnut,.055);
 for(let i=-4;i<=4;i++){
   const x=.216*i,h=.68+.141*Math.cos(x*2.85);
   pad(.221,h,.126,.06,.025,x,.478+h*.5,.133,i%2?'#598f87':'#659b90',small);
   oval(x,.806+.058*Math.cos(2.85*x),.225,.018,.018,.012,gold);
 }
 const top=x=>1.174+.146*Math.cos(x*2.86);
 for(const [a,r,z,m] of [[0,.049,.067,oak],[-.012,.011,.115,gold],[-.037,.017,.145,walnut]])curve(Array.from({length:47},(_,j)=>{const x=j/22.4-1.025;return [x,top(x)+a,z]}),r,m);
 for(const x of [-1.038,1.038]){
  lathe(x,.043,.068,[[0,0],[.065,0],[.065,.9],[.088,.935],[.063,.981],[.061,1.022],[.033,1.081],[0,1.09]],oak);
  oval(x,1.144,.068,.078,.097,.078,gold);
  ring(x,1.022,.068,.072,.008,pale);
 }
 for(const [x,y,z,a,hue] of [[-.535,.801,.369,.18,'#f1bb96'],[.46,.823,.323,-.04,'#f2d5ad'],[-.42,.653,.589,.025,'#f9ddbb'],[.42,.633,.694,-.026,'#fff3d6']]){
   const flat=z>.52;
   const p=group(small,x,y,z);p.rotation.y=a;p.rotation.x=flat?(x>0?-.087:-.16):-.34;
   pad(.864,flat?.131:.514,flat?.564:.212,flat?.061:.104,flat?.037:.038,0,0,0,hue,p);
   const seam=Array.from({length:64},(_,i)=>{
     const u=i*tau/64,sp=t=>Math.sign(t)*Math.abs(t)**.42;
     return [.444*sp(Math.cos(u)),flat?0:.281*sp(Math.sin(u)),flat?.302*sp(Math.sin(u)):0];
   });
   curve(seam,.007,flat?'#dfad87':pale,p,true);
 }
 const texture=new T.MeshStandardMaterial({map:quiltPrint(),side:T.DoubleSide});
 const turned=new T.MeshStandardMaterial({color:'#f7dfb8',side:T.DoubleSide});
 function duvet(asleep){
   const g=group(root);
   // The curl of the duvet is fitted around the shoulder, bent knees and feet.
   const fall=q=>q<=0?0:q*q*(1.65-.65*q);
   const at=(u,v)=>{
     const s=2*u-1,b=Math.abs(s),a=Math.max(0,(b-.783)/.217);
     const x=s*1.23-Math.sign(s)*a*a*.168;
     const start=asleep?.977-.058*Math.cos(4*x):1.057+.645*Math.exp(-(((x-.89)/.53)**2));
     const z=2.786-(2.786-start)*v;
     const foot=Math.max(0,(z-2.289)/.497);
     const belly=asleep?.321*Math.exp(-(((x-.534)/.562)**4)-(((z-1.392)/.58)**4))+.214*Math.exp(-(((x-.533)/.446)**2)-(((z-1.425)/.318)**2)):0;
     const fold=.013*Math.sin(29*x+3*z)+.011*Math.cos(12.1*x+4.6*z)+.014*Math.cos(17.2*z+4*x);
     const edge=Math.max(a,foot);
     const y=.649+belly-.343*fall(edge)-.06*Math.min(a,foot)+fold*(.56+edge)+.027*Math.sin(v*8+x);
     return [x+Math.sign(s)*a*.026*Math.sin(31*z),y,z-.284*foot*foot+foot*.024*Math.sin(27*x)];
   };
   // grid has +u to the right, +v towards the head.
   mesh(grid(128,72,at),texture,0,0,0,g);
   const hem=(u,v)=>{
     const a=at(u,.883+.119*v);
     a[1]+=.015+.041*Math.sin(Math.PI*v)**.63;
     return a;
   };
   mesh(grid(128,20,hem),turned,0,0,0,g);
   function stitch(c,r,m){curve(Array.from({length:107},(_,j)=>c(j/106)),r,m,g)}
   stitch(t=>hem(t,.99),.024,pale);stitch(t=>hem(t,.07),.011,gold);
   stitch(t=>hem(t,.15),.005,sea);
   for(const u of [0,1])stitch(t=>at(u,t),.013,blue);
   stitch(t=>at(t,0),.014,ink);
   // Tassels hang from the woven border.
   for(let i=0;i<31;i++){
    const [x,y,z]=at(.022+i*.956/30,0);
    for(const dx of [-.008,0,.008])rod([x,y,z],[x+.013+dx,y-.063-.018*Math.cos(i),z+.005],.004,i%4?gold:pale,g);
   }
   return g;
 }
 return [duvet(false),duvet(true)];
}
