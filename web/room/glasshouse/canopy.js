import * as T from '../../vendor/three/three.module.min.js';
import {craft} from '../craft.js';
import {florist} from './botanical.js';
import {pottery} from './fixtures.js';
const {sin,cos,PI}=Math,ta=PI*2;
const brass='#efa552',copper='#9b5637',bay='#234848';
export function canopy(root,w){
 const f=florist(root),{r,vine,spray,plant,stem,one}=f;
 const b=craft(root,'Hanging baskets and fairy lights'),light=craft(root,'Honey drops');
 function tassel(x,y,z,h){
   const n=Math.floor(58*h),dx=r()*.09-.045;
   stem([x,y,z],[x+dx,y-h,z+.025],.003,bay);
   for(let i=0;i<n;i++){
     const a=2.4*i,t=i/n,k=.036*(1.19-t*.77);
     const p=[x+dx*t+cos(a)*k,y-t*h,z+sin(a)*k+.025*t];
     const c=one(t<.5?['#cf65b5','#b070cf','#a23787','#ff94bb']:['#ff90ac','#ffa9c6','#ffe1d5','#f589ca']);
     for(let j=0;j<3;j++)plant('bud',p,k*.696,c,[.13,a+j*2.09,-2.083]);
     plant('ball',p,k*.355,'#ffb268');
   }
 }
 for(const d of [-1,1]){
   for(const z of [-.58,.071,.715]){
     const a=z>.5?.342:.718;
     vine([d*a,2.132,z],[d*1.173,1.611,z],-.029,22,.124,.314);
     for(let i=0;i<10;i++){
       const u=i/10,x=a+(1.116-a)*u;
       tassel(d*x,2.131-.489*u,z+r()*.097,.124+r()*(z>.5?.45:.296));
     }
   }
   vine([d*1.14,d>0?1.65:1.569,-.616],[d*1.126,d>0?1.65:1.56,.778],d>0?.091:.156,33,.139,.284);
   vine([d*1.188,1.546,.741],[d*1.177,.687,.748],.221,19,.126,.17);
   for(const [x,y,z,rad,k] of [[d*.852,1.207,d>0?.702:.492,.112,2],[d*1.041,.961,d>0?-.498:-.093,.114,1]]){
     const top=pottery(b,x,y,z,rad,d===1?'#dc8752':'#61a799',.85);
     for(let i=0;i<3;i++){
       const a=i*2.094;
       b.rod(brass,[x+cos(a)*rad,top,z+sin(a)*rad],[x,top+.396,z],.0035);
       vine([x+cos(a)*rad,top,z+sin(a)*rad],[x+cos(a)*rad*1.26,top-.107-r()*.221,z+sin(a)*rad*1.21],.036,9,.063);
     }
     b.rod(copper,[x,top+.37,z],[x,1.93,z],.005);
     b.ring(brass,[x,top+.395,z],.028,.005,[0,0,0]);
     spray(x,top,z,.132,.136,17,k);
   }
 }
 // Warm festoons follow the curve of the roof. Between them, two fluted glass pendants.
 for(const d of [-1,1]){
   let prev;
   for(let j=0;j<=22;j++){
     const u=j/22;
     const a=[d*(1.168-.875*u),1.692+.351*u-.139*sin(PI*u),-.4+.893*u];
     if(j)b.rod(bay,prev,a,.004);
     prev=a;
     if(j%3===1){
       const [x,y,z]=a;
       b.rod(brass,a,[x,y-.035,z],.012,.017);
       light.ball('#fff8bc',[x,y-.048,z],.0212);
       w.glow(root,[x,y-.052,z],.186,'#ffaf39',1.16);
     }
   }
   const x=d*.688,z=d===1?.606:.298,y=d===1?1.53:1.482;
   b.rod(bay,[x,y,z],[x,2.09,z],.004);
   b.rod(copper,[x,y+.058,z],[x,y+.139,z],.07,.019,10);
   b.ring(brass,[x,y+.069,z],.072,.009);
   light.ball('#fff6aa',[x,y,z],[.076,.096,.076]);
   for(let j=0;j<6;j++){
     const a=j*PI/3,c=cos(a),s=sin(a);
     b.rod(brass,[x+.070*c,y+.072,z+.070*s],[x+.084*c,y,z+.084*s],.003);
     b.rod(brass,[x+.084*c,y,z+.084*s],[x+.043*c,y-.099,z+.043*s],.003);
   }
   b.rod(brass,[x,y-.089,z],[x,y-.128,z],.026,.009);
   b.add(w.star,brass,[x,y-.151,z],[.031,.031,.011]);
   w.glow(root,[x,y,z+.021],.691,'#ffb34e',1.097);
   w.point(root,[x,y-.018,z],'#ffb466',.342,1.543);
 }
 b.finish({metalness:.28});const glow=light.finish({emissive:'#ffa941'});
 f.finish();return (t,k)=>{glow.material.emissiveIntensity=k*2.415};
}
