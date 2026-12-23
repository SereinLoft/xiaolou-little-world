import * as T from '../../vendor/three/three.module.min.js';
import {craft} from '../craft.js';
import {nursery} from '../bloom/botany.js';
import {seed,tau} from '../pigment/paper.js';
const pine='#1a3b46',copper='#b66c38',gold='#f6bf68',white='#fff6c8';
const {sin,cos}=Math;
export function terrace(root,w){
 const r=seed(5409),pick=a=>a[Math.floor(a.length*r())];
 const b=craft(root,'Terrace library'),bulbs=craft(root,'Firefly lights'),{plant,stem,finish}=nursery(root);
 function book(x,y,z,spin,k,i){
   const leaf=craft(root,'A star atlas');
   leaf.group.position.set(x,y,z);leaf.group.rotation.y=spin;
   const col=['#246365','#a63e3c','#29406c','#da8a45'][i%4];
   for(const h of [-.033,.033])leaf.block(col,[0,h,0],[.332,.009,.227]);
   leaf.block('#fee0b2',[0,0,0],[.319,.064,.214]);
   leaf.block(col,[0,0,.107],[.33,.071,.014]);
   for(const s of [-1,1])for(let j=0;j<2;j++)leaf.block(gold,[s*(.129+j*.016),0,.115],[.008,.069,.002]);
   leaf.block('#ffcc8c',[0,0,.114],[.134,.024,.003]);leaf.block(col,[0,0,.116],[.117,.017,.003]);
   leaf.add(w.star,gold,[0,0,.119],[.026,.027,.006]);
   leaf.finish();leaf.group.scale.setScalar(k);
 }
 for(let i=0;i<4;i++)book(.896,.21+.089*i,.456,.162+i*.51,1.18,[0,1,3,2][i]);
 for(let i=0;i<3;i++)book(-1.016,.199+.073*i,.393,.179-i*.36,.961,i+1);
 const orr=w.group(root,.896,.524,.456);
 const kit=craft(orr,'Orrery');
 kit.rod(pine,[0,0,0],[0,.039,0],.128,.126,28);
 kit.ring(gold,[0,.035,0],.129,.006);kit.ring(gold,[0,.011,0],.128,.004);
 kit.rod(copper,[0,.039,0],[0,.125,0],.041,.02,12);
 kit.rod(gold,[0,.074,0],[0,.247,0],.01,.005);
 kit.finish({metalness:.32});
 const planets=[];
 for(let j=0;j<3;j++){
   const s=.114+.059*j,rad=[.019,.026,.036][j],tilt=[.44,-.33,.42][j];
   const g=w.group(orr,0,.225,0),o=craft(g,'Orbit');g.rotation.z=tilt;
   o.ring(gold,[0,0,0],s,.0034);
   o.rod(gold,[0,0,0],[s,0,0],.0023);
   o.ball(['#7ad7ed','#e3694a','#ffbd70'][j],[s,0,0],rad);
   if(j===2)o.ring(white,[s,0,0],.058,.007,[1.2,.3,.1]);
   o.finish({roughness:.4,emissive:'#673419',emissiveIntensity:.31});
   planets.push(g);
 }
 bulbs.ball(white,[.896,.75,.456],.057);
 w.glow(orr,[0,.226,0],.434,'#ffb241',1.218);
 w.point(orr,[0,.257,.018],'#ffaf51',.322,.886);
 // Perennial border and flowering vines. Only the corner pots sit on the wooden floor.
 const petals=['#fc9a83','#f25856','#ffe67f','#fffad3','#edafd3','#ed8a56'];
 const greens=['#235548','#163c48','#3f854f','#54804d','#67a949','#0d635d'];
 function daisy(p,s,col){
   const [x,y,z]=p,tilt=r()*.35+.23;
   for(let k=0;k<9;k++){
     const a=k*tau/9;
     plant('petal',p,[s,.94*s,1.153*s],col,[tilt,-a,.23*r()+tilt*.73*sin(a)],'daisy');
   }
   plant('ball',[x,y+.009,z],[s*.333,s*.208,s*.333],'#ffaf47',[0,0,0],'daisy');
 }
 function posy(x,y,z,size,count){
   for(let k=0;k<count;k++){
     const a=tau*r(),q=size*r(),s=[x+q*cos(a),y+size*(1.917+r()*.825)-q,z+q*sin(a)];
     stem([x,y,z],s,size*.021,pine,'vine');
     for(let j=0;j<4;j++){
       const v=.22+j*.17;
       plant('leaf',[x+q*cos(a)*v,y+(s[1]-y)*v,z+q*sin(a)*v],size*(.48+.39*r()),pick(greens),[0,a+j*2.39,r()-.18],'vine');
     }
     daisy(s,size*(.147+.113*r()),pick(petals));
   }
 }
 for(const [x,z,k,c] of [[1.105,-.486,.119,'#ce6448'],[1.17,.04,.103,'#327879'],[-1.157,.397,.122,'#2e7082'],[-.93,.681,.106,'#bf644b']]){
    b.rod(c,[x,.15,z],[x,.15+k*1.67,z],.738*k,1.079*k,24);
    for(const t of [.23,1.43,1.61])b.ring(gold,[x,.15+k*t,z],k*(.738+t*.225),k*.062);
    posy(x,.14+1.676*k,z,k*1.48,17);
 }
 for(let j=0;j<24;j++){
   const a=.398+(tau-.785)*j/23,R=1.606+.192*r();
   posy(R*sin(a),.024,R*cos(a),.185+.066*r(),10);
 }
 for(let side of [-1,1]){
    // Clusters drape from the eaves, never across the centre of the sky.
    for(let j=0;j<16;j++){
      const a=side*(1.052+j*.106),n=6+Math.floor(12*r());
      const x=1.315*sin(a),z=1.311*cos(a);
      let prev=[x,2.088,z];
      for(let i=1;i<=n;i++){
        const p=[x+.033*cos(.56*i),2.172-.033*i+.044*sin(j),z+.047*sin(i*.46)];
        stem(prev,p,.005,'#2d6445','vine');prev=p;
        plant('leaf',p,(.052+.069*r())*(1.21-.58*i/n),pick(greens),[r(),i*2.41,-1.12+.98*r()],'vine');
        if(i===n-2&&j%2===0)daisy(p,.043,pick(petals));
      }
    }
 }
 const blooms=finish();
 b.finish();const lamp=bulbs.finish({emissive:'#ffb848',emissiveIntensity:1.52});
 return (t,k)=>{
   planets.forEach((g,i)=>g.rotation.y=t*.000157*(3-i)+i*2.143);
   lamp.material.emissiveIntensity=.56+1.81*k;
   for(const {group,mat} of blooms)mat.emissive.set(group==='vine'?'#102a35':'#975855').multiplyScalar(.126+.285*k);
 }
}
