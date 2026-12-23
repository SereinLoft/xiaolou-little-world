import * as T from '../../vendor/three/three.module.min.js';
import {nursery} from '../bloom/botany.js';
import {palette as P,tau} from './tools.js';
import {craft} from '../craft.js';
import {seed} from '../pigment/paper.js';
import {grid} from '../parlor/workshop.js';
const sin=Math.sin,cos=Math.cos;
export function flowers(w){
 const {root,c,glow}=w,wood=craft(root,'Flower boxes'),vines=craft(root,'Vine supports'),lamps=craft(root,'Porch lamps');
 const r=seed(1841),pick=a=>a[Math.floor(r()*a.length)],{plant,stem,finish}=nursery(root);
 const greens=['#25575b','#397458','#619445','#456d38','#97ac42','#3d9068','#377663'];
 const buds=['#7274cc','#b293ed','#bb91d3','#7152ae','#9c99f5','#ddbcfa'];
 const red=['#f2594f','#ffab91','#ffd060','#fff4ce','#ffa7b5','#e98444'];
 // Trailing wisteria, with the small unopened buds at the bottom of each raceme.
 function lavender(x,y,z,h){
    let prev=[x,y,z],n=13+Math.floor(35*h),phase=tau*r();
    for(let j=0;j<n;j++){
      const f=j/n,s=.031*(1.24-f*.88),a=phase+j*2.39996;
      const o=[x+.036*f*cos(a*.09+phase),y-f*h,z+.045*f*sin(a*.1+phase)];
      stem(prev,o,.003,'#537d42','vine');prev=o;
      const p=[o[0]+s*.573*cos(a),o[1],o[2]+s*.647*sin(a)];
      const col=f>.687?pick(buds.slice(1,3)):pick(buds);
      for(const k of [-1,1])plant('petal',p,[s*1.22,s*1.47,s*1.81],col,[k*.45,-a+k*.519,-1.139],'purple');
      plant('bead',p,s*.59,f>.7?'#eddaff':'#baa4e8',[.67,-a,.16],'purple');
    }
 }
 function spray(x,y,z,scale=.16){
   for(let j=0;j<8;j++){
     const a=tau*r(),s=scale*(.56+.526*r());
     plant('leaf',[x+.08*cos(a),y+r()*.074,z+.075*sin(a)],[s,s,s*1.384],pick(greens),[.4*r(),-a,-r()*1.43],'vine');
   }
 }
 for(let j=0;j<52;j++){
    const a=j/51,x=3.117+3.458*a,z=7.516+.081*sin(j*.237),y=2.161-.076*cos(j*.33);
    spray(x,y,z);
    if(j%2===0)lavender(x,y-.05,z,.117+r()*.278);
 }
 for(let j=0;j<33;j++){
   const x=5.45+.253*cos(j*1.82),y=2.03+.156*sin(j*.498),z=5.753+1.63*j/32;
   spray(x,y,z,.2);
   if(j%2===0)lavender(x,y-.041,z,.246+r()*.41);
 }
 for(let j=0;j<33;j++){
   const x=4.08+r()*.198,z=6.08+j*.044,y=2.092-.121*sin(j*.409);
   spray(x,y,z,.167);
   if(j%3===0)lavender(x,y-.035,z,.146+r()*.333);
 }
 // The near corner is tucked behind the eye of the close-up camera.
 for(let j=0;j<14;j++){
   const x=1.63+r()*.435,z=7.546+.04*sin(j),y=1.96+r()*.219;
   spray(x,y,z,.163);if(j%2===0)lavender(x,y-.036,z,.23+r()*.348);
 }
 function blossom(x,y,z,s,col){
   for(let j=0;j<7;j++){
    const a=tau*j/7;
    plant('petal',[x,y,z],s,col,[r()*.52,a,.061+r()*.266],'border');
   }
   plant('ball',[x,y+.011,z],[s*.284,s*.179,s*.271],'#f5b750',[0,0,0],'border');
 }
 function posy(x,y,z,count,s,h){
   for(let j=0;j<count;j++){
    const a=tau*r(),v=r()*.147+.89*r();
    const top=[x+s*cos(a)*v,y+h*(.62+r()*.46-.36*v),z+s*sin(a)*v];
    stem([x,y-.056,z],top,.00288,'#358252','vine');
    for(let k=0;k<4;k++){
      const d=.15*k+.21;
      plant('leaf',[x+(top[0]-x)*d,y+(top[1]-y)*d,z+(top[2]-z)*d],.083+r()*.088,pick(greens),[r()*.353,a+2.44*k,r()*.779],'vine');
    }
    blossom(...top,.034+.034*r(),pick(red));
   }
 }
 function pot(x,y,z,s,col){
   wood.rod(col,[x,y,z],[x,y+.251*s,z],.117*s,.178*s,24);
   for(const [f,v] of [[.019,.121],[.214,.174],[.246,.182]])wood.ring(P.honey,[x,y+f*s,z],s*v,.009*s);
   wood.rod('#614337',[x,y+.226*s,z],[x,y+.248*s,z],s*.16,s*.17,22);
 }
 pot(4.279,.019,6.344,1.031,P.sea);posy(4.279,.277,6.344,34,.249,.427);
 pot(4.172,.019,6.756,.675,P.wood);posy(4.172,.196,6.756,13,.148,.216);
 pot(5.931,.019,6.989,1.49,P.nut);posy(5.931,.38,6.989,29,.317,.583);
 pot(1.656,.019,7.237,1.527,P.bay);posy(1.656,.395,7.237,34,.286,.483);
 for(const [x,s] of [[1.842,.584],[4.662,.736],[6.536,1.49]]){
    wood.block(P.wood,[x,.792,7.693],[s,.148,.189]);
    for(const dy of [.74,.856])wood.block(P.gold,[x,dy,7.692],[s+.019,.017,.207]);
    for(let k=0;k<5;k++){
      const a=x+s*(k-2)*.178;
      posy(a,.88,7.67,5,.109,.176);spray(a,.896,7.568,.129);
    }
 }
 // A light gauze panel cinched with two small gold cords.
 const linen=new T.MeshStandardMaterial({color:'#ffe6be',side:T.DoubleSide,roughness:.97,opacity:.851,transparent:true,depthWrite:false});
 for(const sign of [-1,1]){
   const drape=grid(58,46,(u,v)=>{
     const t=1-v,f=t-.608;
     const x=5.519+sign*(.639-.26*f*f+(u-.5)*(.131+1.62*f*f));
     const z=5.998+.066*sin(u*26.41)*(Math.abs(f)+.36)+.103*sin(t*3.99);
     return [x,2.211-t*1.897+.026*t**4*cos(u*27),z];
   });
   w.mesh(drape,linen,0,0,0,root);
   for(const y of [1.029,1.067])wood.ring(P.honey,[5.519+sign*.639,y,6.074],.081,.009);
 }
 const globe=(p,s)=>{
   lamps.ball('#ffcf6a',p,s);
   glow(root,p,s*8.632,'#ffb040',.796);
 };
 function line(a,b,n,h){
   const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*h*t*(1-t),a[2]+(b[2]-a[2])*t];
   for(let j=1;j<=n;j++){
     const p=at(j/n);vines.rod('#73453b',at((j-1)/n),p,.0047,.0047,5);
     vines.rod(P.ink,p,[p[0],p[1]-.042,p[2]],.008);
     globe([p[0],p[1]-.05,p[2]],.023);
   }
 }
 line([5.28,2.181,7.57],[2.86,1.94,7.51],15,.213);
 line([5.182,1.947,5.98],[5.37,1.87,7.371],12,.209);
 // A crescent inside an open brass lantern.
 function moon(x,y,z){
   const p=craft(root,'Moon cradle');
   p.group.position.set(x,y,z);p.group.rotation.y=-1.617;
   p.ring(P.gold,[0,0,0],.146,.006,[0,0,0]);
   p.ring(P.gold,[0,.166,0],.024,.004,[0,0,0]);
   p.rod(P.gold,[0,.184,0],[0,.853,0],.0038);
   p.finish();
   const cut=new T.Shape();cut.moveTo(.07,.086);
   cut.bezierCurveTo(-.148,.176,-.167,-.167,.069,-.093);
   cut.bezierCurveTo(-.039,-.071,-.059,.049,.07,.086);
   const m=w.mesh(new T.ExtrudeGeometry(cut,{depth:.029,bevelSegments:3,bevelSize:.004,bevelThickness:.003}),
    new T.MeshStandardMaterial({color:'#ffe490',emissive:'#ffb530',emissiveIntensity:1.22}),-.006,0,-.015,p.group);
   lamps.add(w.star,'#ffe986',[x,y+.003,z+.05],[.034,.034,.034],[0,-1.62,.141]);
   glow(root,[x-.024,y,z],.648,'#ff9b38',.953);
   return m;
 }
 const moonlight=moon(4.869,1.515,6.408);
 for(let j=0;j<3;j++){
   const x=3.31+.948*j,z=7.371,h=1.619+r()*.185;
   wood.rod(P.gold,[x,2.21,z],[x,h,z],.0032);
   lamps.add(w.star,'#ffdb71',[x,h,z],[.043,.043,.043],[0,-2.071,-.11]);
   glow(root,[x,h,z],.238);
 }
 const foliage=finish();wood.finish();vines.finish();
 const bulbs=lamps.finish();bulbs.material.emissive.set('#ffb857');
 return (mix,k)=>{
   bulbs.material.emissiveIntensity=.4+k*2.62;
   moonlight.material.emissiveIntensity=.18+k*1.43;
   for(const {group,mat} of foliage){
     mat.emissive.set(group==='vine'?'#173d39':group==='purple'?'#9268df':'#eb6a47');
     mat.emissiveIntensity=.024+k*(group==='vine'?.083:.226);
     mat.color.set('#ffffff').lerp(new T.Color(group==='vine'?'#f39851':'#ffaf68'),mix.autumn*.674);
   }
 };
}
