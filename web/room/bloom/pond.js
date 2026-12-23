import * as T from '../../vendor/three/three.module.min.js';
import {craft} from '../craft.js';
import {nursery} from './botany.js';
import {tau,seed} from '../pigment/paper.js';
const cos=Math.cos,sin=Math.sin;
export function reeds(root){
 const r=seed(633),b=craft(root,'Lily pads'),{plant,finish}=nursery(b.group);
 for(const [x,z,d,lily] of [
 [3.64,13.089,.157,1],[3.388,13.319,.105,0],[3.68,13.39,.125,0],[3.87,13.202,.094,0],
 [2.804,12.244,.149,0],[2.658,12.278,.113,1],[2.993,12.179,.086,0],[2.398,12.597,.082,0],
 [2.54,13.285,.114,0],[2.36,13.187,.10,0],[2.647,13.407,.139,1],[3.336,12.197,.121,0],
 [6.004,12.431,.107,1],[5.849,12.617,.09,0],[6.238,12.407,.065,0],[7.137,11.905,.081,0],
 [5.441,12.614,.099,1],[5.581,12.683,.081,0],[9.486,11.183,.119,0]
 ]){
   const a=r()*tau;
   b.add(new T.CylinderGeometry(d,d*.93,.008,36,1,false,.247,tau-.27),lily?'#49965b':'#318163',[x,.065,z],[1,1,.92],[0,a,0]);
   for(let j=0;j<9;j++){
     const u=a+.41+j*.679;
     b.rod('#94b368',[x,.069,z],[x+d*.87*sin(u),.07,z+d*.79*cos(u)],.0018,.0005,4);
   }
   if(!lily)continue;
   for(let k=0;k<3;k++)for(let i=0;i<9;i++){
     const h=.076+k*d*.119;
     plant('finger',[x,h,z],d*(.691-k*.107),['#ff90a4','#ffbdc1','#fff4cc'][k],[0,tau*i/9+k*.43,k*.312]);
   }
   b.ball('#ffc955',[x,.081+d*.44,z],d*.19);
 }
 b.finish();const groups=finish();
 const fish=[];
 for(let i=0;i<5;i++){
   const f=craft(root,'Brocade carp'),base=i===0?'#ff9b21':i===1?'#fff2d7':i===2?'#f28345':'#ffe1a4';
   f.ball(base,[0,0,0],[.152,.0109,.051]);
   for(const side of [-1,1]){
     f.ball('#ffcf86',[.008,.001,.052*side],[.052,.004,.021],[0,side*.572,0]);
     f.ball('#312344',[.09,.007,.032*side],[.008,.0037,.007]);
     f.ball('#fefce2',[.091,.01,.032*side],.0028);
   }
   for(let j=0;j<3;j++){
     f.ball((i===2||i===4)&&j===1?'#402a41':'#e94519',[.076-.081*j,.008,r()*.028-.014],[.033+.017*r(),.004,.021+.013*r()],[0,r()*tau,0]);
   }
   f.ball('#ffbe58',[-.064,.012,0],[.048,.003,.008]);
   const fin=craft(f.group,'Flukes');fin.group.position.x=-.114;
   for(const side of [-1,1])fin.ball('#ff995a',[-.051,.001,.021*side],[.062,.006,.023],[0,side*.484,0]);
   for(const obj of [f.finish(),fin.finish()]){
     obj.castShadow=false;obj.material.emissive.set('#ff6014');obj.material.emissiveIntensity=.16;
   }
   f.group.scale.setScalar([1,.86,.717,.594,.58][i]);
   fish.push([f.group,fin.group]);
 }
 return (time,m,bucket)=>{
    const t=time*.001;
    b.group.visible=m.winter<.515;
    for(const {mat} of groups)mat.emissive.set('#cd5874').multiplyScalar(bucket==='night'?.346:.076);
    for(const [i,[body,fin]] of fish.entries()){
       body.visible=m.winter<.94;
       const a=t*(.309+i*.036)+i*2.41;
       if(i<3){
         const rx=.733-i*.157,rz=.386-i*.065;
         body.position.set(3.041+rx*cos(a),.039,12.819+rz*sin(a));
         body.rotation.y=Math.atan2(-rz*cos(a),-rx*sin(a))+.073*sin(a*7.2);
       }else{
         const j=a+(i-3)*.81;
         body.position.set(6.824+.38*cos(j),.039,12.008-.241*cos(j)+.088*sin(j));
         body.rotation.y=Math.atan2(-.241*sin(j)-.088*cos(j),-.38*sin(j));
       }
       fin.rotation.y=.49*sin(5.2*t+i);
    }
 };
}
