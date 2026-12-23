import * as T from '../../vendor/three/three.module.min.js';
import {rng,paper,tau} from '../parlor/workshop.js';
import {paperStar} from '../hush/keepsake.js';
export function salon(w,parts){
 const {box,group,curve,rod,ring,mesh,oval,oak,pine,cream,walnut,gold}=w;
 const rand=rng(622),s=group(parts.west,11.795,1.45,5.6);s.rotation.y=Math.PI/2;
 const board=group(s);
 const linen=paper(c=>{
   c.fillStyle='#fff0ce';c.fillRect(0,0,512,512);
   for(let i=0;i<17200;i++){
     c.fillStyle=i%2?'#b6743221':'#fdfbe48e';c.fillRect(rand()*512,rand()*512,rand()*3,.62);
   }
 },512);
 const g=new T.MeshStandardMaterial({map:linen,emissive:'#f3d9b9',emissiveIntensity:.18});
 box(4.089,2.918,.023,0,-.02,-.018,g,.009,board);
 for(const [y,h,d,col] of [[.759,.092,.076,walnut],[.706,.014,.065,gold],[-.774,.284,.07,pine],[-.659,.048,.09,oak],[-.619,.009,.093,gold]])box(3.94,h,d,0,y,d*.35,col,.003,board);
 const bulb=new T.MeshStandardMaterial({color:'#ffcf7e',emissive:'#ffbf61',emissiveIntensity:0});
 const star=paperStar();
 for(const sign of [-1,1]){
   box(.076,1.359,.04,sign*1.29,.034,.022,pine,.011,board);
   box(.009,1.361,.041,sign*1.25,.035,.026,gold,.003,board);
   for(let j=0;j<4;j++){
     const X=sign*(1.295-.073*j);
     const h=.54+rand()*.463;
     const at=v=>[X+sign*.053*Math.sin(v*8+j*1.26),.774-v*h,.093+.039*Math.sin(v*9.4+j)];
     curve(Array.from({length:17},(_,i)=>at(i/16)),.0037,'#47654f',board);
     for(let i=0;i<13;i++){
       const [x,y,z]=at(i/13);
       const a=oval(x+.021*(i%2?-1:1),y-.026,z,.023,.043,.009,['#568942','#407458','#88a455'][i%3],board);
       a.rotation.set(rand()*.4,rand()*.76,(i%2?-.65:.65)+.33*Math.sin(i*.45));
     }
   }
   const x=.956*sign;
   rod([x,.71,.062],[x,-.168,.062],.0029,gold,board);
   for(const y of [.396,.296,.179,-.051])oval(x,y,.065,.012,.012,.012,bulb,board);
   const m=mesh(star,bulb,x,-.181,.062,board);m.scale.set(.038,.051,.018);
   ring(x,-.179,.062,.058,.003,gold,board).rotation.x=0;
 }
 const wash=paper(c=>{
   c.save();c.scale(1.38,2);
   const a=c.createRadialGradient(185,3,0,185,3,188);
   a.addColorStop(0,'#ffe7a2');a.addColorStop(.54,'#ffcb6c65');a.addColorStop(1,'#ffbd5c00');
   c.fillStyle=a;c.fillRect(0,0,382,272);c.restore();
 });
 const aba=new T.MeshBasicMaterial({map:wash,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 for(const x of [-.539,0,.539]){
   for(const k of [-1,1])rod([x+k*.116,.678,0],[x+k*.116,.61,.117],.008,walnut,board);
   rod([x-.173,.606,.121],[x+.173,.606,.121],.021,gold,board);
   rod([x-.158,.588,.12],[x+.158,.588,.12],.008,bulb,board);
   const halo=mesh(new T.PlaneGeometry(.85,1.02),aba,x,.08,.014,s);
   halo.userData.ignoreRoomPick=true;
 }
 w.batch(board);
 return (period,level)=>{
    bulb.emissiveIntensity=2.353*level;aba.opacity=level*.55;g.emissiveIntensity=period==='day'?.637:period==='night'?.159:.273;
 };
}
