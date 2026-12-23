import * as T from '../../vendor/three/three.module.min.js';
import {nursery} from './botany.js';
import {tau,seed} from '../pigment/paper.js';
import {gardenLayout} from '../../garden.js';
const sin=Math.sin,cos=Math.cos;
export function meadow(root,layout){
 const {plant,stem,finish}=nursery(root),r=seed(972149),plan=gardenLayout(layout);
 const pick=arr=>arr[Math.floor(r()*arr.length)];
 const leaves=['#318163','#478958','#68954a','#95c346','#599342','#317b6e','#71a747','#2c6652'];
 const pink=['#fff3ce','#ffad9f','#f65275','#ff90ac','#ffe5c1','#ffcec7'];
 const colour=['#fffbd4','#fb9e35','#ff5671','#a18fff','#ff94ba','#68bdf0','#faf0ff','#ffd34a'];
 function flower(p,s,col,style,group='floret'){
    const n=[8,5,6,6][style],a=r()*tau;
    const [x,y,z]=p,lean=r()*.49-.24;
    for(let i=0;i<n;i++){
      const ang=a+i*tau/n;
      plant(['finger','petal','bud','petal'][style],p,s*(.84+.32*r()),col,[0,ang,(style===2?-.06:0)+lean*cos(ang)+.22*r()],group);
    }
    if(style!==2)plant('ball',[x,y+s*.223,z],[s*.31,s*.228,s*.31],style===3?'#fff9a1':'#ffaf26',[0,0,0],group);
 }
 function stems(x,z,h,type,col){
   const a=r()*tau,b=h*(.07+r()*.31),x1=x+b*cos(a),z1=z+b*sin(a);
   stem([x,0,z],[x1,h,z1],.0049,'#4d8643','green');
   for(let j=1;j<4;j++){
     const t=j*.19;
     plant('leaf',[x+(x1-x)*t,h*t,z+(z1-z)*t],(.095+r()*.076)*(1-t*.36),pick(leaves),[0,a+j*2.6,.13+r()*.72]);
   }
   if(type===4) {
     for(let k=0;k<9;k++){
      const t=k/8;
      plant('ball',[x1-.016*cos(k*2.3),h+t*h*.336,z1+.016*sin(k*2.3)],(.023+.013*r())*(1-t*.42),
        t>.7?'#ecc7ff':col,[0,0,.34],'floret');
     }
   }else flower([x1,h,z1],.035+r()*.034,col,type);
 }
 function drift(x,z,w,d,n,h,kind=-1){
   const paint=kind===4?['#8175de','#849aff','#b984ec','#ffb8e7']:kind===2?pink:colour;
   for(let i=0;i<n;i++){
     const a=r()*tau,k=Math.sqrt(r()),u=x+cos(a)*w*k,v=z+sin(a)*d*k;
     const col=pick(paint),ty=kind>=0?kind:pick([0,1,0,3,2,4]);
     for(let j=0;j<3;j++)stems(u+r()*.24-.12,v+r()*.22-.11,h*(.44+.68*r())*(1-.29*k),ty,col);
     for(let j=0;j<6;j++){
       const s=h*(.22+.47*r());
       plant('leaf',[u,.027,v],[s,s,s*1.29],pick(leaves),[r()*.5,j*2.4,r()*.92]);
     }
   }
 }
 function tuft(x,z,s){
   for(let i=0;i<6;i++)plant('grass',[x,.008,z],s*(.57+.66*r()),pick(leaves),[0,r()*tau,r()*.92-.82],'turf');
 }
 // Edges of the stream and crescent pool. Keep the stone crossing and path clear.
 for(const [i,p] of plan.stream.entries()){
   if(i%2||p.x>11.43||p.x<4.08)continue;
   for(const side of [1,-1]){
     const reach=side*(.48+.062*sin(p.s*1.8));
     const u=p.x+p.nx*reach,v=p.z+p.nz*reach;
     if(Math.abs(u-8.6)<.57||Math.hypot(u-6.69,v-10.9)<.67)continue;
     tuft(u,v,.058+r()*.085);
     if(r()<.73)drift(u,v,.145,.118,2,.14+.23*r(),r()<.4?0:-1);
   }
 }
 for(let j=0;j<94;j++){
   const a=tau*j/94;
   const x=3+cos(a)*1.26,z=12.8+sin(a)*.96;
   tuft(x,z,.04+r()*.127);
   if(x>2.12&&r()<.32&&x<3.87)drift(x,z,.134,.112,2,.27+r()*.20);
 }
 for(const row of [
  [5.28,10.02,.62,.30,17,.52,2],[5.79,9.38,.93,.25,21,.69,4],[5.72,9.95,.48,.28,14,.34,0],
  [6.56,9.49,.76,.381,24,.45],[7.44,9.44,.49,.54,19,.56,4],[7.57,10.46,.38,.55,17,.48,2],
  [7.39,10.98,.16,.28,7,.289,0],[8.57,9.53,.9,.51,22,.64],[10.17,9.11,1.41,.68,34,.5],
  [8.14,12.89,.47,.445,17,.45,4],[7.26,13.433,1.16,.47,32,.61],[9.72,13.86,1.48,.22,30,.47,2],
  [10.21,13.47,1.11,.33,23,.59,4],[11.33,13.85,.8,.22,12,.55,0],[5.38,13.34,.9,.48,26,.46],
  [4.88,12.019,.35,.23,6,.26,0],[4.78,11.94,.36,.174,8,.25,4],
  [5.27,10.87,.44,.24,12,.265],[4.972,10.728,.40,.36,12,.49,4],[5.09,10.662,.54,.24,18,.35,2],
  [2.04,11.1,.25,1.239,15,.54],[14.95,10.11,.26,1.24,18,.65],[9.68,10.14,.47,.2,11,.31,2]
 ])drift(...row);
 for(let i=0;i<490;i++){
   const x=1+r()*14,z=8.22+r()*5.75;
   if(plan.paths.some(a=>a.some(p=>Math.hypot(p.x-x,p.z-z)<.38))||plan.stream.some(p=>Math.hypot(p.x-x,p.z-z)<.52)||Math.hypot(x-3,z-12.8)<1.32)continue;
   tuft(x,z,.025+r()*.042);
 }
 // Low, pendulous branches with whorls of five-petalled flowers.
 const rose=['#ff7a9d','#ffb3c7','#f993b2','#ffe4da','#fff0d6','#ffbecc'];
 function spray(x,y,z,size){
    for(let i=0;i<18;i++){
      const a=tau*r(),k=Math.sqrt(r())*size;
      const p=[x+cos(a)*k,y+size*(r()-.68)*.94,z+sin(a)*k];
      const col=pick(rose);
      plant('ball',p,[size*.524,size*.411,size*.417],col,[r(),r(),r()],'blossom');
      for(let j=0;j<4;j++){
        const o=[p[0]-size*(.23+.31*r()),p[1]-size*(.24+r()*.25),p[2]+(r()-.5)*size];
        const h=.033+r()*.043;
        for(let l=0;l<5;l++)plant('petal',o,h,pick(rose),[.05,tau*l/5+r()*.19,-.29-.57*r()],'petals');
        plant('bead',o,.013,'#fff0a9',[0,0,0],'petals');
      }
    }
 }
 for(let i=0;i<14;i++){
   const a=i*2.39,k=.65+.98*r();
   const x=7.1+cos(a)*k,z=9.62+sin(a)*k,y=2.01+r()*.352;
   const fork=[7.07+cos(a)*.55,1.76,9.63+sin(a)*.55];
   stem([7.12,1.26,9.61],fork,.048,'#644039','wood');
   stem(fork,[x,y,z],.037,'#793f47','wood');
   for(let j=-1;j<=1;j++){
     const u=x+cos(a+1.35)*j*.31,v=z+sin(a+1.35)*j*.31,h=y-.03-r()*.2;
     stem([x,y,z],[u,h,v],.014,'#683e45','wood');spray(u,h,v,.169+r()*.16);
   }
 }
 for(let i=0;i<330;i++){
   const a=tau*r(),k=1.66*Math.sqrt(r()),x=6.84+cos(a)*k,z=10.42+sin(a)*k;
   if(z>11.425||z<9.28)continue;
   plant('petal',[x,.033,z],.017+.039*r(),pick(rose),[0,r()*tau,-.17],'petals');
 }
 // Branch ends turn into green fans in summer and russet leaves in autumn.
 for(const [x,z,h] of [[7.1,9.62,2.161],[4.45,13.2,2.346]]){
   for(let j=0;j<1088;j++){
     const a=tau*r(),k=Math.sqrt(r()),cx=x+1.118*k*cos(a),cz=z+1.08*k*sin(a);
     const y=h+.36*(1-k)+.56*(r()-.61)-.165*k;
     const size=.079+.135*r();
     plant('leaf',[cx,y,cz],[size,size,size*1.55],pick(['#d8c84b','#94c874','#8fbc37','#bbd782','#a7ca4b']),[r(),a+r()*2,-1.037+.68*r()],x>5?'cherryLeaf':'mapleLeaf');
   }
 }
 const groups=finish();
 let prev='';
 return function refresh(m,bucket){
  const key=[m.spring,m.autumn,m.winter,bucket].join('/');
  if(prev===key)return;prev=key;
  for(const {m:mesh,group,mat} of groups){
    const blossom=group==='petals'||group==='blossom';
    const foliage=group.endsWith('Leaf');
    const factor=blossom?m.spring:group==='wood'?1:group==='cherryLeaf'?m.summer+m.autumn:1-m.winter;
    mesh.visible=factor>.02;
    if(!mesh.visible)continue;
    const warm=group==='floret'||blossom;
    mat.color.set('#ffffff');
    if(!warm&&group!=='wood')mat.color.lerp(new T.Color('#ff9955'),m.autumn*.79);
    if(foliage)mat.color.set('#a6f4ac').lerp(new T.Color(group==='cherryLeaf'?'#ff641b':'#ff2728'),m.autumn);
    if(group==='floret')mat.color.lerp(new T.Color('#ffb36f'),m.autumn*.85);
    mat.emissive.set(blossom?'#f870aa':warm?'#bca3cb':'#6688ba');
    mat.emissiveIntensity=(bucket==='night'?.143:bucket==='dusk'?.059:.038)*(warm?1:.32);
    // Ordered coverage fades preserve the depth of every flower and leaf.
    if(mat.alphaHash!==(factor<.997)){mat.alphaHash=factor<.997;mat.needsUpdate=true}
    mat.opacity=factor;
  }
 };
}
