import * as T from '../../vendor/three/three.module.min.js';
import {craft} from '../craft.js';
import {tau,seed} from '../pigment/paper.js';
import {grid} from '../parlor/workshop.js';
import {paintedTexture} from '../materials.js';

const gold='#efb65d',cream='#ffdb86',pine='#17465b',sea='#20858c',umber='#985335';
const polar=(a,r,y)=>[r*Math.sin(a),y,r*Math.cos(a)];
function fabric(c){
 const r=seed(981);
 const dye=c.createLinearGradient(0,0,0,1024);
 dye.addColorStop(0,'#14345e');dye.addColorStop(.46,'#245b7f');dye.addColorStop(1,'#1d3e6a');
 c.fillStyle=dye;c.fillRect(0,0,512,1024);
 c.strokeStyle='#ffe09b';
 for(const n of [10,20,33]){c.lineWidth=n===20?6:2;c.strokeRect(n,n,512-2*n,1024-2*n)}
 for(let j=0;j<226;j++){
   const x=46+r()*420,y=r()*980,s=r()**4*18+1;
   c.fillStyle=j%2?cream:'#c0efff';c.beginPath();
   for(let i=0;i<8;i++){
     const k=i%2?.194:1;
     c.lineTo(x+s*k*.89*Math.cos(i*tau/8),y+s*k*Math.sin(i*tau/8));
   }c.fill();
 }
}
export function crown(root,w){
 const b=craft(root,'Celestial canopy'),lit=craft(root,'Pierced starlight');
 const tick=[];
 for(const [y,d,r,hue] of [[2.06,1.34,.035,pine],[2.103,1.349,.011,gold],[2.023,1.347,.014,gold],[2.196,1.306,.008,cream],[2.49,.916,.015,gold],[2.521,.871,.032,pine],[2.545,.87,.014,gold],[2.558,.44,.006,gold],[.149,1.414,.016,umber]]){
    b.add(new T.TorusGeometry(d,r,8,112),hue,[0,y,0],[1,1,1],[Math.PI/2,0,0]);
 }
 for(let j=0;j<96;j++){
   const a=j*tau/96;
   const p=polar(a,1.372,2.063);
   if(j%4===0)b.add(w.star,gold,p,[.041,.041,.018],[0,a,0]);
   else b.ball(j%2?gold:cream,p,j%2?.009:.016);
   b.rod(j%8?gold:cream,polar(a,.88,2.494),polar(a,.88-(j%8===0?.097:j%2?.023:.046),2.494),j%8?.004:.007);
   if(j%8===0){
     const q=polar(a,.747,2.49);
     lit.add(w.star,cream,q,[.047,.047,.018],[-Math.PI/2,a,0]);
   }
 }
 for(let j=0;j<16;j++){
   const a=tau*j/16,dir=a+tau/16;
   const peak=polar((a+dir)*.5,1.226,2.304);
   b.rod(gold,polar(a,1.335,2.124),peak,.009);
   b.rod(gold,polar(dir,1.335,2.124),peak,.009);
   b.ball(j%2?sea:gold,peak,.029);
   if(j%2===0){
     b.rod(pine,polar(a,1.344,2.069),polar(a,1.354,1.996),.04,.017);
     b.rod(gold,polar(a,1.354,1.996),polar(a,1.354,1.936),.019,.008);
     lit.ball(cream,polar(a,1.354,1.927),.019);
   }
 }
 for(let j=0;j<8;j++){
    const a=tau*(j+.5)/8+(j===0?.264:j===7?-.264:j===4?.227:0);
    const [x,,z]=polar(a,1.322,0);
    for(const [y,h,r,t,col] of [[.134,.158,.084,.067,pine],[.283,.031,.076,.076,gold],[.31,.21,.06,.034,pine],[.52,.036,.043,.043,gold],[1.733,.053,.034,.04,gold],[1.786,.117,.035,.057,pine],[1.9,.032,.067,.067,gold],[1.93,.133,.052,.092,pine]]){
      b.rod(col,[x,y,z],[x,y+h,z],r,t,14);
    }
    for(let sign of [-1,1]){
      let last=polar(a,1.321,1.654);
      for(let k=1;k<=14;k++){
        const f=k*Math.PI/28,q=polar(a+sign*.298*(1-Math.cos(f)),1.32,1.654+.386*Math.sin(f));
        b.rod(gold,last,q,.011);last=q;
      }
    }
    if(j===3||j===4||j===2||j===5){
      const q=polar(a+.09,1.312,j===4?1.706:1.621);
      b.rod(gold,[q[0],2.03,q[2]],q,.003);
      lit.add(w.star,cream,q,[.046,.046,.019],[0,0,-.16]);
      w.glow(root,q,.323,'#ffd676',.66);
    }
 }
 const cap=craft(root,'Zenith cap'),jewel=craft(root,'Sunstone');
 // Openwork armillary on the apex, crossed ecliptic and meridian.
 for(const [y,r,k,hue] of [[2.584,.174,.023,pine],[2.627,.114,.024,gold],[2.688,.055,.063,sea]]){
   cap.rod(hue,[0,y-k,0],[0,y+k,0],r,r*.89,24);
 }
 cap.rod(gold,[0,2.54,0],[0,3.105,0],.014,.008);
 for(const [a,t,r] of [[0,0,.214],[1.29,.64,.232],[.59,-.35,.206]])cap.ring(gold,[0,2.868,0],r,.009,[a,t,-.57]);
 jewel.ball(cream,[0,2.868,0],.09);
 jewel.add(w.star,cream,[0,3.146,0],[.088,.088,.048]);
 cap.finish({metalness:.34});jewel.finish({emissive:'#ffb234',emissiveIntensity:1.54});
 const glint=w.glow(root,[0,2.868,0],.924,'#ffcd68',1.337);
 const map=paintedTexture(512,1024,fabric);
 for(const side of [-1,1]){
   const cloth=(u,v)=>{
      const t=1-v,k=Math.pow(Math.abs(t-.62),1.28),wave=.5+.5*Math.cos(u*31.4159);
      const reach=.145+1.13*k;
      const x=side*(1.168+wave*.055-(1-u)*reach*.453+.096*Math.sin(Math.PI*t));
      return [x,2.074-t*1.758-.111*(1-u)*Math.sin(Math.PI*t)+.026*t*wave,.192+.35*(1-u)*reach+.045*wave+.106*t];
   };
   const mat=new T.MeshStandardMaterial({map,roughness:.91,side:T.DoubleSide});
   const curtain=w.mesh(grid(66,42,cloth),mat,0,0,0,root);
   const tie=cloth(.19,.368);
   b.ball(gold,tie,[.092,.029,.083]);
   const drop=[tie[0]-.073*side,tie[1]-.176,tie[2]+.054];
   b.rod(gold,tie,drop,.007);
   b.rod(gold,drop,[drop[0],drop[1]-.113,drop[2]],.014,.033);b.ball(cream,drop,.019);
   const pos=curtain.geometry.attributes.position,orig=pos.array.slice();
   tick.push(t=>{
     for(let i=0;i<pos.count;i++){
       const y=orig[i*3+1];
       pos.setZ(i,orig[i*3+2]+.017*(2.05-y)*Math.sin(t*.00141+orig[i*3]*8+y*2)*Math.abs(y-1));
     }
     pos.needsUpdate=true;
   });
 }
 b.finish({metalness:.234,roughness:.491});
 const filigree=lit.finish({emissive:'#ffc862',emissiveIntensity:.7});
 return (t,k,up)=>{cap.group.visible=jewel.group.visible=glint.visible=!up;for(const f of tick)f(t);filigree.material.emissiveIntensity=.38+1.53*k};
}
