import * as T from '../../vendor/three/three.module.min.js';
import {seed} from '../pigment/paper.js';
export function air(root,w){
 const g=w.group(root),r=seed(5871);
 // Broken streaks from the panes dissipate towards the soil.
 const mist=document.createElement('canvas');mist.width=256;mist.height=512;
 const c=mist.getContext('2d');
 for(let j=0;j<256;j++){
   const x=j/256,band=Math.pow(Math.sin(x*Math.PI),1.03);
   c.fillStyle='rgba(255,255,255,'+band*(.54+.131*Math.cos(x*6)+.025*Math.sin(x*56)+.015*r())+')';
   c.fillRect(j,0,1,512);
 }
 c.globalCompositeOperation='destination-in';
 const fade=c.createLinearGradient(0,0,0,512);
 for(const [u,k] of [[0,0],[.176,.67],[.285,1],[.586,.71],[1,0]])fade.addColorStop(u,'rgba(255,255,255,'+k+')');
 c.fillStyle=fade;c.fillRect(0,0,256,512);
 const map=new T.CanvasTexture(mist);
 const streaks=[];
 for(const [x,z,width,scale] of [[.811,.039,.41,.206],[.554,.098,.051,.16],[.689,.248,.126,.175],[.194,-.155,.447,.12],[-.248,.302,.16,.082],[-.755,.271,.258,.108]]){
   const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
   const pane=w.mesh(new T.PlaneGeometry(width,2.66),m,x,1.096,z,g);
   pane.rotation.z=-.511;streaks.push([pane,scale]);
 }
 const drops=Array.from({length:99},()=>{
   const s=new T.Sprite(new T.SpriteMaterial({map:w.halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
   g.add(s);
   return [s,(r()-.5)*2.425,.943*r()-.083,r()*6.28,.007+.034*r()**2,.021+.046*r()];
 });
 return (clock,bucket,view)=>{
   const time=clock*.001;
   g.visible=view!=='greenhouse-book';if(!g.visible)return;
   const d=bucket==='day',n=bucket==='night';
   for(const [mesh,k] of streaks){
     mesh.rotation.z=(d?-.464:-.83)+.018*Math.cos(time*.459);
     mesh.material.color.set(d?'#fffedc':n?'#9bafff':'#ffb755');
     mesh.material.opacity=(n?.146:d?.82:1.217)*k;
   }
   for(const [s,x,z,a,size,rate] of drops){
     const t=(a+time*rate)%1;
     s.position.set(x+.053*Math.cos(time*.55+a),.168+t*1.62,z+.048*Math.sin(time*.948+a));
     s.material.color.set(n?'#fcdf88':d?'#fffee5':'#ffcb58');
     s.material.opacity=Math.sin(t*Math.PI)*(.532+.435*Math.cos(time*1.57+3*a))*(n?1.193:.673);
     s.scale.setScalar(size*(1+.31*Math.cos(time*2.376+a)));
   }
 };
}
