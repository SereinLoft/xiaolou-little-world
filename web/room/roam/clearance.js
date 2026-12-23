// Viewer geometry in layout metres. A footprint without a top is treated
// as full height. Low objects use distance to their top AND a no-step footprint.
// These limits never apply to resident animation, seat targets or cinematic shots.
import {rooms,free,height,route} from './plan.js';
const shells={
 study:[8.032,.746,11.364,3.282],
 studio:[12.099,.786,15.21,7.408],
 garden:[.574,7.99,15.293,14.034],
 greenhouse:[11.941,8.023,14.16,10.504],
 observatory:[11.207,11.166,14.903,13.808],
 balcony:[.55,5.765,7.307,7.508],
 living:[.56,.53,7.34,5.046],
 bedroom:[8.12,4.01,11.27,7.257],
};
const fittings={
 study:[[7.785,.469,8.269,2.316],[8.303,1.337,10.053,2.617,.948],[10.186,.386,11.561,1.134],
   [8.198,3.157,9.875,3.531,1.019],[8.443,3.161,8.841,3.537,1.43],[9.167,3.192,9.721,3.536,1.263]],
 studio:[[12.307,1.121,14.319,2.869],[11.781,5.217,12.504,6.911],[12.378,6.903,14.967,7.624,1.31],[14.818,1.48,15.431,3.016,1.014]],
 garden:[[5.937,9.761,7.696,10.927],[11.718,7.788,14.419,9.614],[12.125,11.151,15.6,14.236],[2.868,7.682,4.247,8.407,.053]],
 greenhouse:[[11.871,7.839,12.681,9.158],[12.238,8.856,12.907,9.429],[13.238,8.67,14.241,9.448],[12.538,7.784,14.192,8.417],[12.752,8.314,13.39,8.936],[11.82,9.428,12.529,9.611],[13.557,9.424,14.306,9.612]],
 observatory:[[13.164,11.566,14.731,12.673],[13.737,11.254,14.745,11.898],[12.849,11.256,13.468,11.957]],
 balcony:[[2.025,6.727,2.794,7.565,1.01],[3.203,6.456,3.984,7.19,.899],[4.382,5.833,5.189,6.679,.845],[5.11,5.946,6.18,6.951,1.213],[4.026,5.92,4.46,6.569,.782],[5.641,6.654,6.291,7.362,1.05]],
 living:[[.54,.36,2.15,.835],[2.16,.28,4.637,.981,1.521],[4.726,.37,7.206,.83],
   [1.88,3.362,4.827,4.674,1.124],[4.62,3.525,5.385,4.436,.71],[2.324,2.003,4.35,3.054,.764],
   [5.77,1.328,7.055,2.508,.965],[5.511,2.824,7.182,4,.991],[.61,3.639,1.797,5.1],[.58,1.153,1.08,3.543,.715]],
 bedroom:[[8.14,4.531,10.697,6.655,.989],[8.14,4.465,8.955,6.708],[7.957,3.886,8.725,4.473],[7.924,6.064,8.927,7.24],
   [8.31,3.739,10.087,4.15,.983],[9.552,3.82,9.934,4.08,1.274],[11.14,4.471,11.594,5.927],[8.39,7.132,11.55,7.6]],
};
const round={
 garden:[[3,12.8,1.146],[4.419,13.146,.423],[7.1,9.62,.41],[4.81,9.07,.435],[12.285,12.072,.124],[12.197,13.323,.186]],
 greenhouse:[[12.061,9.351,.305],[13.993,9.584,.243]],
 observatory:[[13.492,13.167,.383],[14.168,12.982,.346],[12.498,11.671,.129],[12.291,13.38,.128],[14.664,13.429,.122]],
 balcony:[[1.338,7.565,.112],[5.862,7.565,.112],[1.644,7.236,.313],[3.117,7.454,.221]],living:[[2.315,4.79,.334]]};
export function clearance(id,x,z,eye=height(id,x,z)){
 const [a,b,c,d]=shells[id]||[-10,-10,30,30];
 // Allow for the full 13 mm walking bob.
 const y=eye-.013;
 let min=Math.min(x-a,z-b,c-x,d-z);
 if(id==='garden'){
   const u=(x-8.6)*.980067-(z-11.6)*.198669,v=(x-8.6)*.198669+(z-11.6)*.980067;
   min=Math.min(min,Math.hypot(Math.abs(u)-.543,Math.max(0,Math.abs(v)-.926),Math.max(0,y-.409))-.044);
 }
 if(id==='living')min=Math.min(min,Math.hypot(Math.max(6.082-x,0),Math.max(4.715-z,0)));
 for(const [l,t,r,s,h=4] of fittings[id]||[])
   min=Math.min(min,Math.hypot(Math.max(l-x,x-r,0),Math.max(t-z,z-s,0),Math.max(0,y-h)));
 for(const [u,v,k] of round[id]||[])min=Math.min(min,Math.hypot(x-u,z-v)-k);
 return min;
}
// At a door leave enough space to see the jambs, even when the geometry
// alone would admit the eye. These soft stops are independent of the hinge.
const approaches={
 living:[[7.474,1.121,0,.41,.827],[7.474,4.302,0,.351,.779],[5.509,5.146,.38,0,.688]],
 study:[[7.917,2.906,0,.282,.818],[10.523,3.4,.252,0,.836],[11.477,2.745,0,.319,.78]],
 studio:[[11.977,2.902,0,.33,.822],[11.926,6.978,0,.337,.741]],
 bedroom:[[10.838,3.887,.294,0,.668],[11.371,6.66,0,.299,.688]],
};
export function accessible(id,x,z){
 if(!free(id,x,z)||clearance(id,x,z)<.38)return false;
 if(id==='balcony'&&x<1.294)return false;
 if(id==='studio'&&(x>14.434||z>6.433))return false;
 if(id==='bedroom'&&(z>6.691||z<4.264))return false;
 for(const [u,v,rx,rz,d] of approaches[id]||[]){
   if(Math.hypot(Math.max(Math.abs(x-u)-rx,0),Math.max(Math.abs(z-v)-rz,0))<d)return false;
 }
 return true;
}
export const footRoute=(id,a,b)=>route(id,a,b,accessible);
const preferred={study:[9.654,2.683],studio:[13.584,4.019],greenhouse:[13.017,9.945],observatory:[12.447,12.642],balcony:[1.723,6.358],living:[4.993,1.846],bedroom:[10.695,5.852]};
export const walkRooms={};
const cache={};
// Use only the connected component containing the entrance. A corner in a
// bookcase is projected onto the closest reachable patch of floor.
export function floor(id){
 if(cache[id])return cache[id];
 const {bounds:[l,t,r,b],eye}=rooms[id],step=.065;
 const [cx,cz]=preferred[id]||[eye[0],eye[2]];
 let best=Infinity,key;
 const grid=new Map(),stride=512;
 for(let i=0;l+i*step<=r;i++)for(let j=0;t+j*step<=b;j++){
   const x=l+i*step,z=t+j*step;
   if(!accessible(id,x,z))continue;
   const k=i+j*stride,d=(x-cx)**2+(z-cz)**2;
   grid.set(k,{x,z});
   if(d<best){best=d;key=k}
 }
 if(key===undefined)throw Error('No safe floor in '+id);
 const q=[key],seen=new Set(q);
 for(let i=0;i<q.length;i++)for(const s of [-1,1,stride,-stride]){
   const v=q[i]+s;
   if(grid.has(v)&&!seen.has(v)){q.push(v);seen.add(v)}
 }
 return cache[id]=q.map(k=>grid.get(k));
}
export function nearest(id,x,z){
 let best=Infinity,p;
 for(const a of floor(id)){
   const d=(a.x-x)**2+(a.z-z)**2;
   if(d<best){best=d;p=a}
 }
 return p;
}
// Keep separate approach points for adjacent thresholds in the study.
function landing(id,to,x,z){
 if(id==='study'&&to==='studio')return nearest(id,10.639,1.956);
 if(id==='study'&&to==='bedroom')return nearest(id,10.013,2.631);
 return nearest(id,x,z);
}
for(const [id,data] of Object.entries(rooms)){
 walkRooms[id]={...data,
   get eye(){
     if(!shells[id])return data.eye;
     const {x,z}=floor(id)[0];return [x,height(id,x,z),z];
   },
   get doors(){
     return data.doors.map(({to,x,z,u,v})=>{
       const a=landing(id,to,x,z),b=landing(to,id,u,v);
       return {to,...a,u:b.x,v:b.z};
     });
   }
 };
}
