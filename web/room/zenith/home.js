import * as T from '../../vendor/three/three.module.min.js';
import {craft} from '../craft.js';
import {flight} from '../pigment/flight.js';
import {seed,tau} from '../pigment/paper.js';
const V=T.Vector3, smooth=T.MathUtils.smoothstep;
const light='#fff2a5',blue='#206278',cream='#ffdfae',ink='#733a4a';
function house(w,g){
 const base=w.group(g,-.258,.262,0);
 const b=craft(base,'A house with one light on'),warm=craft(base,'Windows'),r=seed(36);
 b.ball('#997053',[0,.006,0],[.373,.068,.237]);b.ball('#689a7a',[0,.045,0],[.362,.058,.218]);
 // Coral tiled gable, attic, chimney, balcony, and a miniature flowering tree.
 b.block(cream,[0,.221,0],[.283,.286,.207]);b.block('#f9b883',[-.168,.159,.012],[.15,.144,.206]);
 for(let j=-1;j<=1;j+=2){
   b.block('#b74d49',[j*.087,.422,0],[.248,.038,.262],[0,0,-j*.704]);
   b.block(ink,[j*.181,.345,0],[.019,.034,.27]);
   for(let i=0;i<5;i++)b.rod('#f78355',[0,.515,i*.053-.106],[j*.18,.364,i*.053-.106],.009);
   b.block('#d37342',[j*.136,.224,.109],[.014,.282,.02]);
 }
 b.add(new T.CylinderGeometry(.157,.157,.204,4),cream,[0,.354,0],[1,1,1],[Math.PI/2,0,0]);
 b.block(blue,[-.193,.247,0],[.159,.032,.24],[0,0,.211]);
 b.block('#c26847',[.11,.462,-.044],[.054,.187,.062]);
 b.block('#953c39',[.11,.555,-.044],[.069,.035,.078]);
 for(const [x,y,z,s] of [[-.076,.296,.112,.068],[.065,.296,.112,.068],[.075,.165,.112,.072],[-.179,.17,.131,.061]]){
   b.block(ink,[x,y,z],[s+.018,s+.025,.011]);
   warm.block('#fff6bb',[x,y,z+.009],[s,s+.008,.009]);
   b.block('#ad5829',[x,y,z+.016],[.007,s+.01,.004]);
   b.block('#ad5829',[x,y,z+.016],[s+.012,.007,.004]);
 }
 b.block(blue,[-.042,.139,.119],[.053,.123,.022]);
 b.block(ink,[0,.238,.14],[.291,.014,.096]);
 for(let i=-4;i<=4;i++)b.rod('#aa5538',[i*.034,.24,.187],[i*.034,.281,.187],.004);
 b.block('#e48756',[0,.282,.187],[.3,.009,.009]);
 const tree=[.244,.283,.037];
 b.rod('#754446',[.206,.067,.055],tree,.027,.012);
 for(let k=0;k<34;k++){
   const x=r()-.5,y=r()-.5,z=r()-.5;
   b.ball(['#f995ad','#ffcbce','#d96788','#f5a8ca'][k%4],[tree[0]+x*.163,tree[1]+y*.154-.063*x*x,tree[2]+z*.14],.04+r()*.029);
 }
 for(let j=0;j<18;j++){
   const a=j*tau/18;
   b.ball('#3b8056',[.29*Math.cos(a),.088,.174*Math.sin(a)],[.048,.04,.029]);
   warm.ball('#ffd769',[.292*Math.cos(a),.12,.185*Math.sin(a)],.009);
 }
 b.finish();warm.finish({emissive:'#ffd56a',emissiveIntensity:2.198});
 const glow=w.glow(base,[.05,.272,.175],.47,'#ffbd38',1.44);
 const chimney=Array.from({length:5},()=>w.mesh(w.star,new T.MeshBasicMaterial({color:'#ffe08c',transparent:true,depthWrite:false}),0,0,0,base));
 return (t,scale)=>{
    base.scale.setScalar(Math.max(.001,scale));
    glow.material.opacity=scale*.792;
    chimney.forEach((o,i)=>{
      const k=(t*.00037+i*.2)%1;
      o.position.set(.11+k*.257,.564+k*.24+.036*Math.sin(k*4),-.051);
      o.scale.setScalar(.013+.028*Math.sin(k*3.14));o.rotation.z=5*k;o.material.opacity=Math.sin(k*3.14);
    });
 };
}
export function voyage(garden,root,w){
 const route=new T.CatmullRomCurve3([[.541,2.23,-2.79],[.223,1.72,-1.58],[.273,1.544,-.86],[.295,1.291,-.195],[.341,1.104,.327]].map(p=>new V(...p)));
 const swimmer=flight(w,null,{terraceSky:true,route,swim(g,a,beat,later){
    const drift=smooth(later,1,3.26),q=Math.max(later-3.26,0);
    route.getPoint(a,g.position);
    g.scale.setScalar(.08+.226*a+.069*drift);
    g.rotation.set(.043*Math.sin(beat*.63),-.236+.275*a-.064*Math.cos(beat*.524),.028+.052*Math.sin(beat*.42));
    g.position.x+=drift*(.044+.026*Math.cos(q*.723));
    g.position.y+=drift*(-.042+.029*Math.sin(q*1.599));
    g.position.z+=drift*(.197+.026*Math.cos(1.394*q));
 }});
 const settle=house(w,swimmer.body);
 const pendant=w.group(root),bulb=w.mesh(w.star,new T.MeshStandardMaterial({color:'#fffcae',emissive:'#ffb32d',emissiveIntensity:2.12}),0,0,0,pendant);
 const halo=w.glow(pendant,[0,0,0],5.6,'#ffb737',1.48);
 const lamp=w.point(root,[0,0,0],'#ffa93b',.071,1.21);
 const palm=new V(),origin=new V(),axis=new V(0,1,0);
 let active=false,since=null,elapsed=0,amount=0,pass=0;
 function tick(t){
   if(since===null)since=t;
   elapsed=active?(t-since)*.001:0;
   amount=smooth(elapsed,.04,1.486);pass=smooth(elapsed,2.761,4.163);
   swimmer.set(active,'night');swimmer.tick(t);
   settle(t,smooth(elapsed,3.671,4.924));
   bulb.rotation.z=elapsed*2.31;
   pendant.visible=active&&pass<.999;
 }
 function pose(vrm,actor,time,yaw,align,seat){
   const bone=k=>vrm.humanoid.getRawBoneNode(k),neck=bone('neck');
   const base=neck.parent.getWorldQuaternion(new T.Quaternion());
   const q=new T.Quaternion().setFromAxisAngle(axis,.459*amount);
   neck.quaternion.premultiply(base.clone().invert().multiply(q).multiply(base));neck.updateWorldMatrix(false,true);
   const v=(x,y,z)=>new V(x,y,z).applyAxisAngle(axis,yaw);
   const upper=bone('leftUpperArm'),lower=bone('leftLowerArm'),hand=bone('leftHand'),middle=bone('leftMiddleProximal');
   align(upper,lower,v(.117,-.084,.094),amount*seat);
   align(lower,hand,v(.092,.094+.016*Math.sin(elapsed*2),.135),amount*seat);
   align(hand,middle,v(.057,.034,.043),amount*seat);
   middle.getWorldPosition(palm);
 }
 function after(){
    lamp.visible=active&&pass<.989;if(!active)return;
    root.worldToLocal(origin.copy(palm));origin.y+=.057;
    const end=swimmer.body.localToWorld(new V(-.197,.54,.148));root.worldToLocal(end);
    pendant.position.copy(origin).lerp(end,pass);pendant.position.y+=.157*Math.sin(pass*Math.PI);
    pendant.scale.setScalar(.064*amount*(1-.93*pass));lamp.position.copy(pendant.position);
    halo.material.opacity=amount*.81;
 }
 garden.zenith={pose};
 return {set(flag){if(active!==flag){active=flag;since=null;if(!flag)swimmer.set(false,'night')}},tick,after};
}
