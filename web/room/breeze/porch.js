import * as T from '../../vendor/three/three.module.min.js';
import {windows} from './casement.js';
import {craft} from '../craft.js';
import {paintedTexture} from '../materials.js';
import {palette as P,tau} from './tools.js';
import {seed} from '../pigment/paper.js';
import {haloMap} from '../bloom/garland.js';

function rug(){
 return paintedTexture(768,768,c=>{
   c.translate(384,384);
   const ring=(r,col,w)=>{c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
   c.fillStyle='#31696c';c.fillRect(-384,-384,768,768);
   for(const [r,col,w] of [[364,'#efd49b',12],[336,'#de795a',27],[311,'#ffdc9e',7],[297,'#f5ce89',3],[232,'#254351',85],[193,'#efcc87',5],[208,'#b48857',2],[266,'#ffcc7c',5],[132,'#e5a35c',4]])ring(r,col,w);
   for(let i=0;i<48;i++){
     c.rotate(tau/48);c.fillStyle=i%2?'#f6c978':'#ffedcf';
     for(const [a,s] of [[337,17],[239,12],[282,5]]){
       c.beginPath();c.moveTo(a-s,0);c.lineTo(a,-s*.83);c.lineTo(a+s,0);c.lineTo(a,s*.83);c.fill();
     }
     if(i%3===0){
       c.beginPath();c.moveTo(0,-13);c.lineTo(i%6?122:184,0);c.lineTo(0,13);c.fill();
     }
   }
   const r=seed(1198);
   for(let j=0;j<74000;j++){
     c.fillStyle=r()>.54?'#ffffea25':'#200e301b';c.fillRect(r()*768-384,r()*768-384,8,1.4);
   }
 });
}

export function porch(w,frame){
 const {root,c,mesh,box,oval,pad,group,batch}=w;
 const b=craft(frame,'Teak and brass'),metal=craft(frame,'Balcony rail'),r=seed(831),TUR=P.bay;
 for(let i=0;i<14;i++){
   const z=5.486+i*.164;
   let start=.305;
   while(start<7.66){
     let span=Math.min(7.688-start,1.24+r()*1.81);
     b.block(['#ae694c','#ba7653','#c47d59','#c98760'][Math.floor(r()*4)],[start+span/2,.005,z],[span-.004,.024,.16]);
     for(let j=0;j<15;j++)b.block(j%2?'#ce8b60':'#ab6246',[start+span*(.16+r()*.68),.0175,z+r()*.135-.069],[span*(.08+r()*.19),.001,.0015+r()*.0028]);
     start+=span;
   }
 }
 b.block('#855646',[3.992,-.036,6.557],[7.473,.067,2.292]);
 const mat=new T.MeshStandardMaterial({map:rug(),roughness:1});
 const carpet=mesh(new T.CircleGeometry(1,112),mat,3.601,.022,6.697,root);
 carpet.rotation.x=-Math.PI/2;carpet.scale.set(.983,.824,1);
 const shadow=haloMap();
 function shade(x,z,width,d,opacity=.8,y=.024){
  const m=mesh(new T.PlaneGeometry(width,d),new T.MeshBasicMaterial({map:shadow,color:'#210f29',transparent:true,opacity,depthWrite:false}),x,y,z,root);
  m.rotation.x=-Math.PI/2;m.renderOrder=3;
 }
 shade(3.58,6.8,1.16,.82);shade(3.60,6.794,.434,.6,.91,.025);shade(2.41,7.041,.97,.93);
 shade(5.313,6.18,2.014,1.348,.91);shade(4.525,6.489,.686,.669);
 for(const [a,end] of [[.596,3.007],[4.188,7.322]]){
   const x=(a+end)/2;
   b.block(P.nut,[x,.823,7.605],[end-a+.114,.069,.124]);
   b.block('#f0ac58',[x,.863,7.605],[end-a+.137,.017,.112]);
   b.block(P.gold,[x,.786,7.554],[end-a,.014,.016]);
   for(const u of [a,end]){
     metal.block(TUR,[u,.435,7.603],[.085,.842,.094]);metal.block(P.gold,[u,.813,7.603],[.117,.029,.128]);
     metal.ball(P.honey,[u,.896,7.603],.05);
   }
   for(const h of [.138,.751])metal.block(P.bay,[x,h,7.597],[end-a,.048,.061]);
   for(let u=a+.167;u<end-.06;u+=.318){
     metal.rod(P.bay,[u,.131,7.601],[u,.763,7.601],.013);
     for(let j=0;j<2;j++)metal.ring(TUR,[u,.283+j*.329,7.585],.132,.009,[0,0,0]);
     metal.add(w.star,P.gold,[u,.469,7.539],[.053,.053,.039]);
   }
 }
 // The glazed reading nook closes the east end of the balcony.
 b.block('#f2d2aa',[7.643,1.245,6.565],[.101,2.503,2.314]);
 for(let i=0;i<10;i++)b.block(P.sea,[7.581,.343,5.57+i*.219],[.064,.669,.207]);
 for(const y of [.09,.673,2.18])b.block(P.wood,[7.495,y,6.593],[.102,.106,2.218]);
 const lighting=windows(frame,b);
 for(const z of [5.881,6.349,6.817,7.285]){
   for(const y of [.981,1.46,1.939]){
     b.block(P.wood,[7.499,y,z+.234],[.056,.502,.042]);
     b.block(P.nut,[7.499,y-.239,z],[.049,.042,.471]);
   }
 }
 b.block(P.bay,[7.453,.642,6.586],[.287,.099,2.247]);
 // Roof spars and carved end caps, with an open centre over the stair.
 for(let i=0;i<12;i++)b.block(i%2?P.wood:P.nut,[.633+i*.612,2.287,6.656],[.094,.16,2.284]);
 for(const z of [6.062,7.44,7.599])b.block(P.nut,[3.954,2.199,z],[7.334,.131,.112]);
 b.block(P.gold,[3.945,2.114,7.51],[7.264,.029,.052]);
 for(const x of [1.338,5.862,7.48]){
   b.block(P.bay,[x,1.094,7.565],[.123,2.162,.121]);
   for(const y of [.109,.861,1.878,2.038,2.122])b.block(P.honey,[x,y,7.565],[.146,.029,.153]);
   for(const sign of [-1,1])b.rod(P.wood,[x,1.848,7.574],[x+.372*sign,2.187,7.574],.044,.039);
 }
 b.finish();metal.finish({metalness:.16,roughness:.641});

 // A cushioned rattan chair and a small stack of books.
 const chair=group(root,5.597,0,6.474);chair.rotation.y=-1.17;
 const cane=craft(chair,'Rattan chair');
 cane.rod(P.wood,[0,.335,0],[0,.433,0],.429,.444,32);
 for(const k of [-1,1])for(const j of [-1,1])cane.rod(P.nut,[.309*k,.023,.301*j],[.249*k,.361,.244*j],.026,.033);
 function fan(a,v){return [.42*Math.sin(a),.381+v*(.327+.46*Math.cos(a)),(-.361-.163*v)*Math.cos(a)]}
 for(let j=0;j<=26;j++){
   const a=(j-13)*.117;cane.rod(P.honey,fan(a,0),fan(a,1),.011);
   if(j)for(const k of [.18,.31,.743,.787,.83,1])cane.rod(k===1?P.nut:P.wood,fan(a-.117,k),fan(a,k),k===1?.028:.008);
 }
 cane.finish();
 pad(.836,.128,.722,.069,.056,0,.486,.022,c.cream,chair);
 const back=pad(.67,.67,.208,.116,.081,0,.77,-.221,c.sea,chair);back.rotation.x=-.33;
 const cushion=pad(.398,.391,.16,.069,.076,-.101,.672,-.038,c.rose,chair);cushion.rotation.z=.182;cushion.rotation.x=-.281;
 const sun=mesh(w.star,c.honey,-.101,.68,.123,chair);sun.scale.setScalar(.108);
 const book=craft(root,'Holiday reading');
 for(let i=0;i<3;i++){
   const x=5.013,z=6.217+.032*i,y=.065+i*.084;
   book.block('#ffedbf',[x,y,z],[.331,.071,.431],[0,i*.121,0]);
   for(const s of [-1,1])book.block([TUR,P.rose,P.honey][i],[x,y+s*.039,z],[.349,.009,.458],[0,i*.121,0]);
 }
 book.finish();
 return lighting;
}
