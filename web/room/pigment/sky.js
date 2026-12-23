import {tau,cloud,balloon,seed} from './paper.js';

export function sky(p,bucket,y=470,sx=421,sy=310,moon=41){
 const {c,h,r,oval,star,shade,polygon,path,glow}=p;
 const day=bucket==='day',dusk=bucket==='dusk',night=bucket==='night';
 const swatches=day?['#276ab6','#49b9ed','#9ee8ef','#fff6ca']:dusk?['#40418c','#a067b1','#fb8a70','#ffdf81']:['#050d34','#182572','#4652aa','#e78c9f'];
 c.fillStyle=shade(0,y,swatches);c.fillRect(0,0,1000,h);
 const T=seed(74201);
 if(!day){
   if(night){
    c.save();c.translate(532,y*.39);c.rotate(-.396);c.scale(2.49,.463);glow(0,0,298,'#b134fc85');c.restore();
    for(let i=0;i<1589;i++){
      const x=T()*1280-158,u=(x-446)*-.32+y*.36+186*(T()+T()-1);
      oval(x,u,T()*2.13,.92+T()*3,i%4?'#a5ceff':'#ffece1',T()*.18);
    }
   }
   for(let j=0;j<(night?2100:240);j++){
     const x=T()*1000,u=T()*y*(night?.955:.471);
     oval(x,u,T()*1.066+.32,T()*1.113+.25,j%4?'#fffdcb':'#d6ffff',.24+T()*.71);
     if(j%51===0)star(x,u,1+T()**2*6,night?'#d7faff':'#ffeedf');
   }
 }
 const b=day?['#fffce9','#fafaed','#8abadf']:dusk?['#ffdd8d','#fb8c8e','#b75e93']:['#6486df','#394aa6','#2d2569'];
 for(const [x,v,l,k] of [[80,.45,176,.29],[891,.53,234,.32],[523,.395,94,.041],[244,.237,136,.136],[803,.13,162,.089],[623,.724,109,.108],[910,.82,213,.133],[107,.746,108,.129],[227,.806,111,.062],[396,.906,198,.043]]){
    cloud(p,x,y*v,l,k*y,...b);
 }
 glow(sx,sy,moon*6.14,day?'#fff1c9d2':night?'#6ca5ffbe':'#ffd26dd4');
 glow(sx,sy,moon*2.1,night?'#c1dbffcb':'#fff9b398');
 if(night){
  c.save();c.translate(sx,sy);c.rotate(.77);
  c.beginPath();c.arc(0,0,moon,-.486,Math.PI+.486);c.bezierCurveTo(-moon*.77,moon*.762,moon*.676,moon*.86,moon*Math.cos(.486),-moon*Math.sin(.486));c.fillStyle='#fffcd8';c.fill();c.restore();
 }else oval(sx,sy,moon,moon,'#fffad5');
 if(dusk)for(let i=0;i<16;i++)oval(sx+T()*136-68,sy+moon*.46+T()*moon,4+T()*62,T()*1.7+.21,'#fff6a5',.452);
 return b;
}

export function sea(p,bucket,H,sx){
 const {c,r,oval,polygon,shade,h}=p;
 const day=bucket==='day',dusk=bucket==='dusk';
 const water=day?['#a7ffff','#50bad1','#12688e']:dusk?['#ffbe79','#bb658a','#4e397d']:['#7299d9','#335887','#0d1948'];
 c.fillStyle=shade(H,h,water);c.fillRect(0,H,1000,h-H);
 for(let i=0;i<5360;i++){
   const a=r(),x=r()*1000,y=H+a*(h-H);
   oval(x,y,(.45+a)*(1+14*r()),.24+r()*1.17,i%3?water[2]:'#fffeca',.033+r()*.29);
 }
 for(let j=0;j<1118;j++){
   const u=r(),a=sx+(r()+r()-1)*(41+u*181);
   oval(a,H+(h-H)*u,r()*22+.39,.29+r()*1.38,day?'#ffffd7':dusk?'#ffef9d':'#b5f9ff',.21+.73*r(),r()*.105-.054);
 }
 for(let j=0;j<2;j++){
   const pts=[[0,H+10]];
   for(let x=0;x<1010;x+=4){
     const y=H-28+j*15-19*Math.sin(x*.032+j)-25*Math.cos(x*.0097+1.37*j)+r()*7;
     pts.push([x,H-(H-y)*(1-.911*Math.exp(-(((x-sx)/108)**2)))]);
   }
   polygon([...pts,[1002,H+4+j*7]],day?['#93bcca','#6c98a9'][j]:dusk?['#bc7291','#7a527c'][j]:['#464889','#242664'][j]);
 }
}
export function beacon(p,x,y,size,bucket){
 const {c,r,oval,line,polygon,glow}=p,n=bucket==='night',d=bucket==='dusk';
 c.save();c.translate(x,y);c.scale(size,size);
 const light=n?'#959acc':d?'#ffdda4':'#fff0c4',dark=n?'#262e63':d?'#a55359':'#c95942';
 polygon([[-39,0],[-24,-204],[24,-204],[39,0]],light);
 for(const k of [-63,-149])polygon([[-34,k],[-31,k-27],[31,k-27],[34,k]],dark);
 polygon([[9,-204],[24,-204],[39,0],[7,0]],'#2e224746');
 c.fillStyle='#233554';c.fillRect(-32,-208,64,9);c.fillRect(-23,-249,46,36);c.fillRect(-9,-34,18,34);c.fillRect(-4,-133,7,15);
 c.fillStyle='#ffefaf';c.fillRect(-17,-246,34,32);
 polygon([[-34,-248],[0,-279],[34,-248]],dark);
 line([[0,-279],[0,-300]],'#593557',3);
 if(n||d){glow(0,-231,82,'#ffac4e');glow(0,-231,36,'#ffefd5');}
 c.restore();
}
export function coast(p,bucket,x=326,sz=1,withTower=true){
 const {c,glow,oval,r,polygon}=p;
 const n=bucket==='night',d=bucket==='dusk',color=n?'#141634':d?'#512954':'#214963',leaf=n?'#232853':d?'#984062':'#54814e';
 c.save();c.translate(0,x);c.scale(sz,sz);
 polygon([[0,2],[82,9],[160,40],[242,49],[325,120],[416,150],[262,190],[272,254],[151,333],[0,421]],color);
 for(let i=0;i<114;i++){
    const X=r()*374,Y=25+X*.355+r()*24;
    oval(X,Y,r()*45,r()*27,r()>.53?color:leaf);
 }
 for(let j=0;j<11;j++){
  const X=r()*179+26,Y=X*.38+r()*25+8,W=r()*23+13;
  c.fillStyle=n?'#333460':d?'#ffa469':'#fff2cc';c.fillRect(X-W,Y-W,2*W,W);
  polygon([[X-W*1.27,Y-W],[X-.43*W,Y-W*1.685],[X+.43*W,Y-W*1.685],[X+1.27*W,Y-W]],n?'#231c53':d?'#a2394b':'#b53b38');
  c.fillStyle=d||n?'#ffeca7':color;
  for(let k=-1;k<=1;k++)c.fillRect(X+W*k*.53-3,Y-W*.76,6,W*.51);
  if(n)glow(X,Y,26,'#ffa554a1');
 }
 if(withTower)beacon(p,257,112,.845,bucket);
 for(let i=0;i<93;i++)oval(r()*274,164+r()*128,1+r()*13,r()*4,r()>.47?color:leaf,.64);
 c.restore();
}
export function panorama(p,bucket){
 const {c,r,line,h,polygon,oval}=p;
 const d=bucket==='dusk',n=bucket==='night';
 const H=473,x=298;
 sky(p,bucket,H,x,d?349:n?279:254,d?39:32);
 sea(p,bucket,H,x);
 c.save();c.translate(1000,0);c.scale(-1,1);coast(p,bucket,408,.957,true);c.restore();
 coast(p,bucket,465,.57,false);
 for(const [a,b,s] of [[409,503,.58],[282,522,.429],[481,568,.796]]){
    polygon([[a-19*s,b],[a+18*s,b],[a+13*s,b+6*s],[a-11*s,b+6*s]],'#242944');
    polygon([[a-14*s,b-5*s],[a,b-42*s],[a,b-5*s]],n?'#6ca3b8':'#fff7cb');
    polygon([[a+2*s,b-36*s],[a+14*s,b-5*s],[a+2*s,b-5*s]],d?'#f28459':'#8bd1d9');
 }
 balloon(p,96,304,.437,n?'#aa4b51':'#c5433c');
 balloon(p,267,192,.299,n?'#49668c':'#358484');
 if(!n)for(const [a,b,s] of [[473,341,11],[521,309,7],[453,298,6],[546,352,5]])line([[a-s,b-5],[a-3,b-2],[a,b+1],[a+3,b-3],[a+s,b-6]],'#483453',2.15);
 p.texture(20200);
}
