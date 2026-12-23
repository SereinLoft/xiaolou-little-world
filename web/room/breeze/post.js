import * as T from '../../vendor/three/three.module.min.js';
import {craft} from '../craft.js';
import {flight} from '../pigment/flight.js';
import {palette as P,tau} from './tools.js';
import {paintedTexture} from '../materials.js';
const V=T.Vector3,smooth=T.MathUtils.smoothstep;

// Personal stationery with a folded cream flap and a gold star pressed into the wax.
function envelope(w){
 const b=craft(w.root,'A letter from the terrace');
 b.block('#eace9f',[0,0,0],[.208,.143,.008]);
 const map=paintedTexture(640,440,c=>{
   c.fillStyle='#fff1cc';c.fillRect(0,0,640,440);
   for(let i=-1;i<20;i++){
      c.fillStyle=i%2?'#ce5350':'#277686';
      for(const y of [0,418]){
        c.beginPath();c.moveTo(i*36,y);c.lineTo(i*36+24,y);c.lineTo(i*36+10,y+22);c.lineTo(i*36-14,y+22);c.fill();
      }
   }
   c.lineWidth=3;c.strokeStyle='#b38357';c.beginPath();c.moveTo(0,431);c.lineTo(320,172);c.lineTo(640,431);c.stroke();
   c.save();c.shadowColor='#9b684b';c.shadowBlur=13;c.shadowOffsetY=6;
   c.fillStyle='#fff6dc';c.beginPath();c.moveTo(0,24);c.lineTo(640,24);c.lineTo(335,254);c.quadraticCurveTo(320,265,305,254);c.fill();c.restore();
   c.fillStyle='#ab814d';c.font='bold 42px KaiTi,serif';c.textAlign='center';c.fillText('✦  星 岛  ✦',320,113);
 });
 const front=w.mesh(new T.PlaneGeometry(.208,.143),new T.MeshStandardMaterial({map,emissive:'#ffd59c',emissiveIntensity:.111}),0,0,.0044,b.group);
 b.ball('#b3333d',[0,-.007,.006],[.024,.023,.004]);
 b.ring('#eb7359',[0,-.007,.009],.02,.0018,[0,0,0]);
 b.add(w.star,'#ffcf56',[0,-.007,.011],[.015,.015,.007]);
 b.finish();return b.group;
}

function uniform(w,g){
 const hat=craft(g,'Postmaster cap');
 hat.group.position.set(-.452,.288,0);hat.group.rotation.z=.171;
 for(const [y,h,r,l,k] of [[0,.062,.145,.175,P.ink],[.055,.02,.172,.189,P.gold],[.068,.085,.192,.229,P.bay],[.151,.021,.234,.224,'#3e8791']]){
   hat.rod(k,[0,y,0],[0,y+h,0],r,l,32);
 }
 hat.ball('#132846',[-.144,.005,0],[.143,.024,.184],[0,0,.156]);
 hat.ball('#f6b55d',[0,.178,0],[.049,.024,.049]);
 for(const u of [-1,1]){
   hat.ball('#ffc86b',[-.143,.101,u*.136],[.064,.058,.038],[0,-u*.74,0]);
   hat.add(w.star,P.cream,[-.164,.108,u*.159],[.044,.044,.047],[0,u===1?-.803:-2.317,0]);
 }
 const brass=hat.finish();brass.material.emissive.set('#361d17');brass.material.emissiveIntensity=.332;
 // A red leather strap and a tiny messenger bag on the near side.
 const bag=craft(g,'Airmail satchel');
 bag.block('#96402e',[.079,.001,.182],[.226,.151,.079],[0,.18,.02]);
 bag.block('#d57139',[.079,.029,.228],[.229,.094,.017],[0,.18,.02]);
 bag.block(P.gold,[.079,-.013,.242],[.038,.039,.014]);
 bag.block('#773025',[.079,-.012,.251],[.019,.017,.009]);
 bag.rod('#b45632',[.062,.057,.215],[-.163,.285,0],.016);
 bag.rod('#b45632',[-.163,.285,0],[.114,.032,-.159],.016);
 bag.finish();
}

export function post(w,garden){
 let active=false,since=null,phase=0,passed=0,unfold=0;
 const note=envelope(w),hands=[new V(),new V()],axis=new V(0,1,0);
 const route=new T.CatmullRomCurve3([[5.85,.312,9.68],[4.24,1.148,9.628],[3.438,1.471,8.63],[3.013,1.197,7.854],[3.119,1.081,7.442]].map(p=>new V(...p)));
 const guest=flight(w,null,{route,swim(g,a,beat,later){
   // Pick up the envelope and circle around so the seal faces the reader.
   const k=smooth(later,.368,2.583),t=Math.max(0,later-2.583);
   const start=new V(3.119,1.069,7.442);
   const end=new V(2.571+.064*Math.sin(t*.711),1.114+.028*Math.sin(t*1.531),7.229+.114*Math.sin(.817*t));
   if(a>=.999)g.position.lerpVectors(start,end,k);
   g.scale.setScalar(.176+.321*a+.035*k);
   g.rotation.set(.074*Math.sin(beat*.39),-2.067-.242*k+.091*Math.cos(t*.87),.048+.065*Math.sin(beat*.525)-.139*k);
 }});
 uniform(w,guest.body);
 function tick(time){
   if(since===null)since=time;
   phase=active?(time-since)*.001:0;
   passed=smooth(phase,2.331,2.969);
   guest.set(active,'night');guest.tick(time);
   unfold=smooth(phase,2.87,3.412);
 }
 function pose(vrm,actor,time,yaw,align){
   const bone=k=>vrm.humanoid.getRawBoneNode(k);
   const seated=(x,y,z)=>new V(x,y,z).applyAxisAngle(axis,yaw);
   const look=smooth(phase,.28,1.921)-.93*smooth(phase,4.14,5.77);
   const nod=.072*Math.sin(time*.0013)-.082;
   const neck=bone('neck'),base=neck.parent.getWorldQuaternion(new T.Quaternion());
   const turn=new T.Quaternion().setFromAxisAngle(axis,.463*look-.081-.161*unfold);
   turn.multiply(new T.Quaternion().setFromAxisAngle(seated(1,0,0),nod*(1-look)));
   neck.quaternion.premultiply(base.clone().invert().multiply(turn).multiply(base));neck.updateWorldMatrix(false,true);
   for(const [i,side] of ['left','right'].entries()){
     const s=i===0?1:-1,shoulder=bone(side+'UpperArm'),elbow=bone(side+'LowerArm'),hand=bone(side+'Hand'),digit=bone(side+'MiddleProximal');
     const give=smooth(phase,.751,2.283);
     const reach=give*(1-unfold);
     const upper=seated(.031*s,-.166+.085*reach,.102+.063*reach);
     const lower=seated(-s*.081+.025*reach,.094-.048*reach+.004*Math.cos(time*.0022),.131+.042*reach);
     const wrist=seated(-s*.055,.022,.041);
     // The hand nearest the water waves as the postmaster departs.
     if(unfold){
       upper.lerp(i===0?seated(.143,-.012,.076):seated(-.068,-.18,.054),unfold);
       lower.lerp(i===0?seated(.027+.05*Math.sin(phase*5.141),.169,.044):seated(-.073,-.131,.068),unfold);
       wrist.lerp(i===0?seated(.025*Math.sin(phase*5.141-.245),.085,.016):seated(-.014,-.073,.052),unfold);
     }
     align(shoulder,elbow,upper,1);align(elbow,hand,lower,1);align(hand,digit,wrist,1);
     digit.getWorldPosition(hands[i]);
   }
 }
 function after(){
   note.visible=!!garden.holdingLetter;
   if(!note.visible)return;
   note.position.copy(hands[0]).lerp(hands[1],.5);
   note.position.add(new V(-.022,.036,.012));
   note.rotation.set(-.123,-1.532,-.037,'YXZ');note.scale.setScalar(1);
   if(!active)return;
   const g=guest.body;
   const chin=new V(-.769,-.077,.047).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion).add(g.position);
   chin.y-=.079;note.position.lerp(chin,passed);
   note.rotation.y-=.738*passed;note.rotation.z+=passed*(.046+.081*Math.sin(phase*2.541));
   note.scale.setScalar(1+.137*passed);
 }
 garden.veranda={pose};
 return {tick,after,set(show){if(show!==active){active=show;since=null}},get ready(){return active&&phase>5.04}};
}
