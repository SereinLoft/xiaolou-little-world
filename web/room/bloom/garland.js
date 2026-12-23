import * as T from '../../vendor/three/three.module.min.js';
import {craft} from '../craft.js';
import {tau,seed} from '../pigment/paper.js';
import {gardenArt} from '../../garden.js';

export function haloMap(){
 const c=document.createElement('canvas');c.width=c.height=128;
 const q=c.getContext('2d'),g=q.createRadialGradient(64,64,0,64,64,64);
 for(const [s,a] of [[0,1],[.09,.8],[.25,.39],[.52,.122],[1,0]])g.addColorStop(s,'rgba(255,255,255,'+a+')');
 q.fillStyle=g;q.fillRect(0,0,128,128);
 return new T.CanvasTexture(c);
}
export function starGeo(){
 const s=new T.Shape();
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5,k=i%2?.494:1;
  s.lineTo(k*Math.sin(a),k*Math.cos(a));
 }
 s.closePath();
 return new T.ExtrudeGeometry(s,{depth:.225,bevelSegments:2,bevelThickness:.039,bevelSize:.047,steps:1});
}
export function garland(root){
 const b=craft(root,'Garlands'),lit=craft(root,'Firelight'),stars=starGeo(),map=haloMap(),r=seed(511);
 const gold='#f6b753',dark='#214753',halos=[],lamps=[];
 function point(x,y,z,w,c='#ffae55',range=2.6){
   const light=new T.PointLight(c,0,range,1.67);light.position.set(x,y,z);
   root.add(light);lamps.push([light,w]);return light;
 }
 function glow(p,s,k=1){
   const m=new T.SpriteMaterial({map,color:'#ff9a3c',transparent:true,depthWrite:false,blending:T.AdditiveBlending});
   const f=new T.Sprite(m);root.add(f);f.position.fromArray(p);f.scale.set(s,s,1);f.renderOrder=12;halos.push([f,k,r()*tau]);
 }
 function drop(x,y,z,h,s,type){
   const pos=[x,y-h,z];
   b.rod('#ad7639',[x,y,z],pos,.0035,.0035,5);
   if(type==='star'){
     lit.add(stars,'#ffde74',pos,[s,s,s],[0,-1.38,.21]);
     b.ring(gold,pos,1.39*s,.005,[0,-1.38,0]);glow(pos,s*6.25);
   }else{
     b.rod(dark,[x,y-h+s*.6,z],[x,y-h+s*1.29,z],s*.6,s*.54,8);
     lit.ball('#ffe6a1',pos,[s,s*1.154,s]);
     glow(pos,s*9.5);
   }
 }
 function string(a,c,n,sag,stars){
    const path=t=>[a[0]+t*(c[0]-a[0]),a[1]+t*(c[1]-a[1])-4*sag*t*(1-t),a[2]+t*(c[2]-a[2])];
    for(let j=1;j<=n;j++){
       b.rod('#6d4837',path((j-1)/n),path(j/n),.006,.006,6);
       if(j===n)break;
       const star=stars&&j%5===2;
       drop(...path(j/n),star?.14+.057*r():.036+.027*r(),star?.067:.021,star?'star':'bulb');
    }
 }
 const post=[7.685,2.55,14.058];
 b.rod(dark,[post[0],.01,post[2]],post,.049,.032,10);
 b.ball(gold,post,.067);
 for(const h of [.16,1.756,2.394,2.449])b.rod(gold,[post[0],h,post[2]],[post[0],h+.024,post[2]],.051);
 string([6.437,2.195,9.58],post,24,.177,true);
 string([14.633,2.104,11.559],[15.42,2.127,10.67],12,.29,false);
 string([13.3,2.102,11.215],[14.14,2.169,9.151],14,.43,false);
 string([9.181,2.942,7.97],[7.554,2.182,9.714],12,.197,false);
 for(const [x,y,z,h,s] of [[6.24,2.02,9.85,.59,.076],[6.471,2.16,10.203,.438,.059],[7.538,2.033,10.939,.451,.081],[7.942,2.173,11.298,.412,.057]]){
    drop(x,y,z,h,s,'star');
    for(let j=1;j<4;j++)lit.ball('#ffdf7a',[x,y-.169*j*h,z],.01);
 }
 // A little ribbed lantern by the basket, lit from within.
 const lantern=(x,y,z,s)=>{
  b.rod(dark,[x,y,z],[x,y+s*.054,z],s*.113,s*.102,18);
  lit.ball('#ffca65',[x,y+s*.156,z],[s*.088,s*.128,s*.088]);
  for(let j=0;j<6;j++){
    const u=x+s*.088*Math.cos(j*tau/6),v=z+s*.088*Math.sin(j*tau/6);
    b.rod(copper,[u,y+s*.025,v],[u,y+s*.273,v],s*.0065);
  }
  b.rod(dark,[x,y+s*.259,z],[x,y+s*.32,z],s*.124,s*.036,12);
  b.ring(gold,[x,y+s*.263,z],s*.114,.009);
  b.ring(gold,[x,y+s*.345,z],.036*s,.007,[-.17,-1,0]);
  glow([x-.042,y+s*.164,z+.021],s*1.2,1.24);
 };
 const copper='#b66d39';
 lantern(6.176,.047,10.083,1.058);
 lantern(7.461,.032,11.12,.94);
 lantern(2.92,.059,11.684,1.14);
 for(const [u,v] of gardenArt.lanterns.sites)glow([u-.062,.37,v],.83,1.217);
 point(6.386,1.289,10.01,.668,'#ffb96c',2.39);
 

 point(13.42,1.636,12.479,2.058,'#ff9d48',3.68);

 point(9.37,.56,12.42,.612);
 for(let j=0;j<24;j++){
   const a=tau*j/24, pos=[13.7+1.313*Math.cos(a),2.02,12.50+1.313*Math.sin(a)];
   lit.ball('#ffdf98',pos,.037);glow(pos,.34,.833);
 }
 for(const [u,v,s,t] of [[6.8,10.4,2.13,1.42],[6.441,10.669,.409,.309],[6.573,10.799,.416,.338],[8.63,11.62,1.93,2.29],[6.23,10.21,.645,.645],[13.7,12.5,3.61,3.36]]){
   const o=new T.Mesh(new T.PlaneGeometry(s,t),new T.MeshBasicMaterial({map,color:'#241331',transparent:true,opacity:.82,depthWrite:false}));
   o.rotation.x=-Math.PI/2;o.position.set(u,.054,v);root.add(o);o.renderOrder=3;
 }
 b.finish();
 const bulb=lit.finish();bulb.castShadow=false;bulb.material.emissive.set('#ffab43');
 return (t,b)=>{
   const strength=b==='day'?.038:b==='dusk'?.575:1;
   bulb.material.emissiveIntensity=.187+strength*2.386;
   for(const [p,w] of lamps)p.intensity=w*strength;
   for(const [s,k,a] of halos)s.material.opacity=k*strength*(.977+.099*Math.sin(a+t*.00169));
 };
}
