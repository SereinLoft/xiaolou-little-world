import * as T from '../../vendor/three/three.module.min.js';
import {grid} from '../parlor/workshop.js';
import {paintedTexture} from '../materials.js';
import {tau,seed} from '../pigment/paper.js';
import {craft} from '../craft.js';

function wool(c){
 const rand=seed(98),ink='#13305b',gold='#ffd492',cream='#fff4cc';
 const dye=c.createLinearGradient(0,0,0,768);dye.addColorStop(0,'#206380');dye.addColorStop(.52,'#2d527f');dye.addColorStop(1,ink);
 c.fillStyle=dye;c.fillRect(0,0,1024,768);
 for(let i=0;i<20;i++){
   const k=rand()*620+42;
   c.beginPath();c.moveTo(0,k);c.bezierCurveTo(300,k+200,690,k-130,1024,k+72);c.lineWidth=rand()*47+8;
   c.strokeStyle=i%2?'#45bde232':'#8588fc2f';c.stroke();
 }
 const star=(x,y,r,col=gold,side=4)=>{
   c.fillStyle=col;c.beginPath();
   for(let j=0;j<side*2;j++){
     const a=tau*j/(2*side),s=r*(j%2?.36:1);
     c.lineTo(x+Math.sin(a)*s,y-Math.cos(a)*s);
   }c.fill();
 };
 for(let i=0;i<182;i++)star(rand()*1024,rand()*768,1+rand()**3*13,i%3?cream:'#9bbfe0');
 const dots=[[257,337],[334,306],[405,314],[485,369],[533,487],[675,473],[730,397],[485,369]];
 c.lineWidth=4;c.strokeStyle='#f9cf72';c.setLineDash([14,7]);c.beginPath();for(const [x,y] of dots)c.lineTo(x,y);c.stroke();
 for(const [x,y] of dots)star(x,y,28,cream,5);
 for(let j=0;j<2;j++){
   c.save();c.translate(0,j?768:0);c.scale(1,j?-1:1);
   for(const [y,h,f] of [[0,23,cream],[24,14,'#c07441'],[38,59,ink],[97,6,gold],[109,7,gold]]){
     c.fillStyle=f;c.fillRect(0,y,1024,h);
   }
   for(let k=0;k<25;k++)star(k*44,68,k%2?20:8,k%2?gold:cream);
   c.restore();
 }
 for(let j=0;j<3;j++){
   c.fillStyle=[cream,'#da834a',gold][j];
   for(const x of [j*15,1024-j*15-12])c.fillRect(x,0,12,768);
 }
 for(let i=0;i<52000;i++){
   c.fillStyle=i%2?'#ffedbe22':'#21163529';c.fillRect(rand()*1024,rand()*768,rand()*5+1,1.33);
 }
}
export function quilt(root){
 const group=new T.Group();root.add(group);group.position.set(-.31,.151,-.213);
 // Surface measured along the sling, then folded down over either edge.
 function cloth(u,v){
   const a=u*2-1,t=1-v,b=Math.abs(a);
   const s=T.MathUtils.smoothstep(b,.49,.98);
   const edge=T.MathUtils.smoothstep(t,.584,.998);
   const z=.043+t*.555+.012*Math.cos(12*a+t*4)-.072*s;
   const x=a*(.309-.05*s+.034*t);
   const fold=.009*Math.cos(18*a+5*t)+.004*Math.cos(38*a+3*t);
   const y=.611-.051*t-.124*edge-(.186+.057*t)*s+.024*Math.cos(a*8)*t+fold;
   return [x,y,z];
 }
 const cover=new T.Mesh(grid(90,64,cloth),new T.MeshStandardMaterial({map:paintedTexture(1024,768,wool),side:T.DoubleSide,roughness:1}));
 cover.castShadow=cover.receiveShadow=true;group.add(cover);
 const hem=craft(group,'Silk fringe');
 for(let i=0;i<=54;i++){
   const point=cloth(i/54,0),[x,y,z]=point;
   hem.rod(i%3?'#ffd89d':'#dd8554',point,[x+.007*Math.sin(i),y-.033-.004*Math.sin(2*i),z+.01],.0029,.0016,5);
 }
 hem.finish();
}
