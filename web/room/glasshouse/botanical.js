import * as T from '../../vendor/three/three.module.min.js';
import {seed} from '../pigment/paper.js';
import {nursery} from '../bloom/botany.js';
const {PI,cos,sin}=Math,ta=2*PI,green=['#409255','#449863','#14624b','#2c7956','#6fba56','#abca61','#309481'];
const light=['#fcdf7a','#fffbd8','#ffb440','#fff7c8','#ff9461'];
const rose=['#ed4765','#ff7972','#ffadc3','#fff5bf','#dc4373'];
const lilac=['#7687ed','#b387ee','#f6deff','#8170cf','#f5f9ff'];
export function florist(root){
 const {plant,stem,finish}=nursery(root),r=seed(679551),one=a=>a[Math.floor(r()*a.length)];
 function daisy(p,size,palette,tilt=.26+r()*.998,n=9){
   const z=(r()-.5)*1.4,t=new T.Euler(tilt,.5*r()-.25,z,'YXZ');
   const up=new T.Quaternion().setFromEuler(t),c=one(palette);
   for(let i=0;i<n;i++){
     const turn=new T.Quaternion().setFromEuler(new T.Euler(0,ta*i/n,.07*(r()-.5),'YXZ'));
     plant('petal',p,[size,size,size*.975],c,turn.premultiply(up));
   }
   plant('ball',p,[.35*size,.259*size,.35*size],one(['#d57025','#fcc62f','#ffce66']),up);
 }
 function spray(x,y,z,a,h,count,mood=0){
   const pal=[light,rose,lilac][mood];
   for(let j=0;j<count;j++){
     const u=j*2.399,dist=Math.sqrt((j+.35)/count),v=h*(1.102-dist*.34)*(.72+.32*r());
     const dx=cos(u)*a*dist,dz=sin(u)*a*dist;
     const b=[x+dx*.27,y,z+dz*.27],p=[x+dx,y+v,z+dz];
     stem(b,p,.0032,one(green));
     for(let k=0;k<5;k++){
       const m=.085+k*.146;
       const s=(.145+r()*.23)*h*(1-m*.51);
       plant('leaf',b.map((b,i)=>b+(p[i]-b)*m),[s,s,s*1.28],one(green),[.15,u+k*2.4,.15+.6*r()]);
     }
     daisy(p,(.097+.083*r())*h,pal,undefined,mood===2?6:9);
   }
 }
 function vine(start,end,sag,density,scale=.1,blooms=0){
   let last=start;
   for(let i=0;i<=density;i++){
     const t=i/density,f=sin(t*PI);
     let p=start.map((c,k)=>c+t*(end[k]-c)+f*(k===1?-sag:.017*cos(t*15+k)));
     if(i)stem(last,p,.0055,'#557441');
     for(const side of [-1,1]){
       const s=scale*(.456+r()*.761),a=side*1.31+r()*1.82;
       plant('leaf',p,[s,s,s*1.66],one(green),[0,a,-1.2+r()*1.62]);
       if(blooms&&r()<blooms){
          const xyz=[p[0]+s*cos(a)*.74,p[1]-.029,p[2]+.023+s*.66*sin(a)];
          stem(p,xyz,.0034,one(green));
          daisy(xyz,s*.51,rose,.82+r()*.91,5);
       }
     }
     last=p;
   }
 }
 return {vine,daisy,spray,finish,r,one,plant,stem};
}
