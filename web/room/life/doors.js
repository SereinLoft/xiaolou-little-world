import * as T from '../../vendor/three/three.module.min.js';
import {rooms} from '../roam/plan.js';
import {sheet,driftingWhale} from '../pigment/paper.js';

// Sliding pocket doors. Two cropped copies of the same joinery print slide
// behind the jambs, revealing a softly lit threshold between rooms.
function joinery(to){
 const p=sheet(512,1024,2000,44711);
 const {c,shade,line,star,glow,oval}=p;
 c.fillStyle=shade(0,2000,['#316069','#44837e','#27535c']);c.fillRect(0,0,1000,2000);
 for(const x of [12,514]){
   c.fillStyle='#183e45';c.fillRect(x+14,99,440,1768);
   c.fillStyle='#72a195';c.fillRect(x+32,117,409,1739);
   c.fillStyle=to==='bedroom'?'#705465':to==='study'?'#435d4d':to==='balcony'?'#346677':'#345d62';c.fillRect(x+38,123,397,1727);
   c.strokeStyle='#debb7d';c.lineWidth=5;c.strokeRect(x+50,137,373,1700);
   for(const y of [250,1536]){
     star(x+233,y,y===250?45:110,'#ffd68a');
     star(x+233,y+122,12);star(x+233,y-122,12);
   }
 }
 for(const [r,color] of [[371,'#1f3c45'],[363,'#b3774f'],[346,'#fbd596'],[332,'#221f32']])oval(500,670,r,r,color);
 c.save();c.beginPath();c.arc(500,670,322,0,Math.PI*2);c.clip();
 c.fillStyle=shade(366,973,['#192248','#3c779b','#eeb68a']);c.fillRect(0,0,1000,1000);
 glow(574,789,341,'#ffcd9799');
 driftingWhale(p,473,671,.57,-.263);
 star(526,464,39);star(633,531,19);star(313,509,27);
 c.restore();
 line([[500,0],[500,2000]],'#152937',11);line([[509,0],[509,2000]],'#f8d793',5);
 for(const x of [399,601]){
   oval(x,1161,34,104,'#173137');oval(x,1161,29,94,'#e0ad76');
   oval(x,1161,20,69,'#5f4636');
 }
 p.texture(46000);
 const label=sheet(512,144,280);
 label.c.fillStyle='#284b51';label.c.fillRect(0,0,1000,280);
 label.c.strokeStyle='#efc888';label.c.lineWidth=10;label.c.strokeRect(12,12,976,256);
 label.star(132,140,46);label.star(868,140,46);
 label.c.fillStyle='#fff2c1';label.c.font='bold 172px KaiTi,serif';label.c.textAlign='center';
 label.c.fillText(rooms[to].name,500,196);
 return {leaves:p.image,sign:label.image};
}
export function thresholds(home){
 const cache={},doors=[];
 const wood=new T.MeshStandardMaterial({color:'#965634'});
 const brass=new T.MeshStandardMaterial({color:'#f5bd74',roughness:.4,metalness:.18});
 const geometry=new T.BoxGeometry(1,1,1),paper=new T.PlaneGeometry();
 const veil=sheet(256,512,2000,3029);
 veil.c.fillStyle=veil.shade(0,2000,['#455482','#e89473','#ffe3a8','#ffecbe','#edac65']);
 veil.c.fillRect(0,0,1000,2000);
 // Receding floorboards and a second arch behind the sliding leaves.
 const hall=veil.c;
 for(let j=0;j<8;j++){
   const y=1214+13*j*j;
   hall.fillStyle=j%2?'#ba7b51':'#cf9568';hall.fillRect(0,y,1000,13+26*j);
 }
 for(let j=-6;j<=6;j++)veil.line([[500+j*44,1214],[500+j*236,2020]],'#885040',4);
 hall.fillStyle='#74433a';hall.fillRect(308,574,384,667);
 hall.fillStyle='#2b5558';hall.fillRect(342,606,316,635);
 veil.oval(500,829,114,114,'#f5bb71');veil.oval(500,829,104,104,'#448593');
 veil.star(500,829,82,'#ffeda9');
 for(const x of [82,886]){
   hall.fillStyle='#774835';hall.fillRect(x-29,0,66,1556);
   veil.oval(x,458,78,126,'#ffe8af');
 }
 const mat=(image)=>{
   const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   return new T.MeshBasicMaterial({map,toneMapped:false});
 };
 const light=mat(veil.image);
 function add(id,to,x,z,yaw,width=1){
   const {leaves,sign}=cache[to]??=joinery(to);
   const group=new T.Group();group.position.set(x,0,z);group.rotation.y=yaw;
   home.add(group);group.visible=false;group.scale.x=width;
   function part(geo,m,w,h,d,x,y,z){
     const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);group.add(o);return o;
   }
   part(paper,light,1,2,1,0,1,.001);
   const pair=[];
   for(const side of [-1,1]){
     pair.push([side,part(paper,mat(leaves),.5,2,1,.25*side,1,.011)]);
     part(geometry,wood,.099,2.136,.118,.549*side,1.068,.025);
     part(geometry,brass,.016,2.11,.012,.522*side,1.055,.091);
   }
   part(geometry,wood,1.273,.154,.148,0,2.061,.025);
   part(geometry,brass,1.29,.022,.159,0,2.142,.025);
   part(paper,mat(sign),.585,.164,1,0,2.075,.112);
   doors.push({group,pair,id,x,z});
 }
 const half=Math.PI/2;
 add('living','study',7.474,1.121,-half,.91);
 add('living','bedroom',7.474,4.302,-half,.89);
 add('living','balcony',5.509,5.146,Math.PI,.849);
 add('study','living',7.917,2.906,half,.89);
 add('study','studio',11.477,2.745,-half,.923);
 add('study','bedroom',10.523,3.4,Math.PI,.94);
 add('bedroom','living',8.01,4.452,half,.86);
 add('bedroom','study',10.838,3.887,0,.88);
 add('bedroom','studio',11.371,6.66,-half,.84);
 add('studio','study',11.977,2.902,half,.86);
 add('studio','bedroom',11.926,6.978,half,.86);
 return (place,her,camera)=>{
   for(const {group,pair,id,x,z} of doors){
     const eye=camera.position;
     const inside=(eye.x-x)*Math.sin(group.rotation.y)+(eye.z-z)*Math.cos(group.rotation.y)>.095;
     group.visible=id===place&&inside;
     if(!group.visible)continue;
     const d=Math.hypot(her.pos[0]-x,her.pos[1]-z);
     const open=her.moving&&(her.location===id||her.passing)?1-T.MathUtils.smoothstep(d,.39,1.233):0;
     for(const [s,panel] of pair){
       const w=.5*(1-.98*open);
       panel.scale.x=w;panel.position.x=s*(.5-.5*w);
       const map=panel.material.map;
       map.repeat.x=w;map.offset.x=s<0?.5-w:.5;
     }
   }
 };
}
