'use strict'
const PI=Math.PI,{sin,cos,hypot,abs,max,min,pow,floor,atan2}=Math,
   clamp=u=>max(0,min(1,u)), mix=(a,b,t)=>a+(b-a)*t,
   S=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)},
   rotate=([x,z],a)=>[x*cos(a)+z*sin(a),-x*sin(a)+z*cos(a)],
   move=([x,z],[a,b])=>[x+a,z+b], tr=(a,t,p)=>move(a,rotate(p,t)),
   sub=([x,z],[a,b])=>[x-a,z-b], gap=(a,b)=>hypot(...sub(a,b)),
   warp=(x,z)=>.4*sin(x*1.9-z*.41)+.55*sin(x*.61+z*.34)+.68*sin(z*.97-x*.33)+.21*sin(x*3.6+z*2.7);
let rs=101;
function rand(a=0,b=1){return mix(a,b,((rs=Math.imul(1664525,rs)+1013904223)>>>0)/4294967296)}
function pick(a){return a[floor(rand(0,a.length))]}
const names={pier:'星岛码头',shelter:'码头候船亭',street:'坂道小街',shop:'星砂商店',postbox:'红邮筒',beach:'白沙滩',tidepool:'礁石潮池',lighthouse:'岛灯塔',stairs:'上山石阶',meadow:'山顶草地',bench:'观星长椅',glasshouse:'玻璃观星屋',telescope:'天文望远镜'};
const specs=[null,null,
 {key:'c',name:'渡星桥',en:'THE STAR CROSSING',intro:'走过小街尽头的朱红短桥，把村子留在身后，去对岸的草坡上听风铃、等流星。',lane:[-4,10],r:-.31,pier:[-6.6,28.4],shelter:[-10.7,19],lh:[-23,12],beach:[11.5,16.4],pool:[23.4,12.8],crest:[12,-14],h:9.18,az:2.58,stair:[[6.2,-4.9],[10.85,-5.3],[7.6,-8.44],[11,-10.8]],bridge:[[-1.4,1.9],[6.2,-4.9]],lobes:[[-8,11,16,12],[-21,10,8,8],[9,13,17,6],[21,11,7,5],[13,-13,14,14],[22,-11,9,9]],spur:[[-17,8,3.8,7],[17,-7,5,8],[22,-15,4,8]],bounds:[-33,-29,34,32]}
];
function layout(k){
 const d=specs[k],lane=(x,z)=>tr(d.lane,d.r,[x,z]),local=p=>rotate(sub(p,d.lane),-d.r),
 high=(x,z)=>tr(d.crest,d.az,[x,z]),upper=p=>rotate(sub(p,d.crest),-d.az);
 const height=z=>2.28-z*[.119,.084,.093][k];
 const shore=(x,z)=>{
   let val=-100;
   for(const [a,b,w,l] of d.lobes)val=max(val,(1-hypot((x-a)/w,(z-b)/l))*min(w,l));
   return val+warp(x,z)*.48
 }
 const bank=(x,z)=>{
  let p=[x,z], [u,v]=local(p),[a,b]=upper(p),e=shore(x,z);
  let h=.62+.53*S(0,6,e)+.16*warp(x*.7,z*.54),summit=hypot(a*.93,b),jag=warp(x*.68,z*.73);
  for(let [sx,sz,y,r] of d.spur)h=max(h,y*S(r,1,hypot(x-sx,z-sz)+.5*jag)+.61);
  let m=d.h*S(k===1?17:18,5.8,summit+jag*.54);
  h=max(h,m);
  const close=gap(p,d.lh), sand=gap(p,d.beach);
  h=mix(h,.52+.07*jag,S(12,4,sand));
  h=mix(h,1.82,S(6.9,3,close));
  let mask=S(9.2,5.75,abs(u))*S(12,7.7,abs(v));
  if(k===1&&u>1.8)mask*=S(4,2,u);
  h=mix(h,height(v),mask);
  h=mix(h,d.h,S(9,6.2,summit));
  h=mix(-.48,h,S(-1.1,sand<10?4.6:1.55,e));
  if(k===2){let q=gap(p,d.bridge[1]);h=mix(h,3.18,S(3.5,.81,q))}if(summit<17){
   let r=100,grade=0,levels=[[3.36,5.44,8.16,10.2],[3.05,4.42,6.29,7.48],[3.18,5.44,7.65,9.18]][k];
   for(let j=0;j<3;j++){
    let [x0,z0]=d.stair[j],[x1,z1]=d.stair[j+1],dx=x1-x0,dz=z1-z0;
    let f=clamp(((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz)),ds=hypot(x-x0-f*dx,z-z0-f*dz);
    if(ds<r){r=ds;grade=mix(levels[j],levels[j+1],f)}
   }
   h=mix(h,grade,S(3.37,1.08,r))
  }
  const dock=gap(p,d.shelter);h=mix(h,1.18,S(4.2,2.2,dock));
  return h
 };
 const anchors={pier:d.pier,shelter:d.shelter,street:lane(0,3.7),shop:lane(-2,0),postbox:lane(-1.96,3.18),beach:d.beach,tidepool:d.pool,lighthouse:d.lh,stairs:d.stair[1],meadow:high(.2,-.68),bench:high(-2.9,-1.25),glasshouse:high(3.92,-.72),telescope:high(2.92,-1)};
 const homes=[[-4.72,.05,1.22,4.7,3.8,0],[-4.64,5.97,1.48,4.5,4.1,1],[-4.7,-5.82,1.52,4.65,4.15,2]];
 if(k!==1)homes.push([4.78,k===2?5.48:5.73,-1.54,k===2?4.03:4.9,4.65,k===2?6:3],[4.62,.43,-1.61,4.5,4.34,4],...(k===0?[[4.65,-5.39,-1.52,4.64,4.14,5]]:[]));
 
 const others=[[ -17.9,12.58],[-17.66,6.62],[-12.52,4.5],[5.91,12.8],[11.6,11.6]];
 const path=[d.pier,lane(0,8.75),lane(0,3.7),lane(0,-.3),lane(0,-7.5),...(d.bridge?[d.bridge[0]]:[]),...d.stair,anchors.meadow];
 const coast=[
 [d.shelter,lane(0,8.75)],
 [d.shelter,...[[[-15,12.1],[-19,10]],[[-23.1,13]],[[-16,18],[-19,15]]][k],d.lh],
 [k===1?lane(0,-6.7):lane(0,8.75),...[[[2,15],[7,14.3]],[[-2,-3.9],[5,-2.15]],[[-4.22,20.13],[.94,20.25],[5.2,17.2]]][k],d.beach,...[[[18,14],[22,11]],[[15,5.8],[18,11]],[[16,16],[21,14]]][k],d.pool],
 [anchors.postbox,anchors.street],[anchors.shop,lane(0,-.3)],
 [anchors.bench,anchors.meadow,anchors.glasshouse,anchors.telescope]];
 return {...d,k,lane,local,high,upper,height,shore,bank,anchors,homes,others,path,coast}
}
globalThis.IslandLayout=layout(2);
if(typeof module!=='undefined'&&module.exports)module.exports=globalThis.IslandLayout;
