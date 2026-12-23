import * as T from '../../vendor/three/three.module.min.js';
import {paper,rng,tau} from '../parlor/workshop.js';

// The cloud of pinholes in the star bottle casts the toy's silhouette
// against the wall. Paint it once. Only the position of the light changes.
function negative(){
 return paper(c=>{
   c.scale(.5,1);const r=rng(881);
   function path(p,col,line=1){
     c.strokeStyle=col;c.lineWidth=line;c.lineJoin=c.lineCap='round';c.beginPath();
     for(const q of p)c.lineTo(...q);c.stroke();
   }
   function star(x,y,rad,col='#fff7c6'){
     const g=c.createRadialGradient(x,y,0,x,y,rad*4);
     g.addColorStop(0,'#ffe59cd4');g.addColorStop(.28,'#ffc87e55');g.addColorStop(1,'#ffe99a00');
     c.fillStyle=g;c.fillRect(x-rad*4,y-rad*4,rad*8,rad*8);
     c.fillStyle=col;c.beginPath();
     for(let i=0;i<8;i++){
       const a=i*tau/8,R=i%2?.24*rad:rad;
       c.lineTo(x+R*Math.cos(a),y+R*1.33*Math.sin(a));
     }
     c.fill();
   }
   for(const [x,y,size,col] of [[560,247,354,'#3565bb'],[283,233,192,'#5455ba'],[721,237,253,'#802875']]){
     const g=c.createRadialGradient(x,y,0,x,y,size);
     g.addColorStop(0,col+'ba');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(0,0,1024,512);
   }
   for(let i=0;i<590;i++){
     const x=r()*1024,y=60+r()*402;
     if(i%13===0)star(x,y,2+r()*5);
     else{c.fillStyle=i%5?'#ddf9ff':'#ffd298';c.fillRect(x,y,1+r()*2,1+r()*2)}
   }
   // The whale swims to the left. Its flukes and fin are traced separately.
   const whale=new Path2D('M218 267 C206 192 295 118 403 126 C520 131 574 239 659 246 C717 251 744 223 757 186 C721 184 684 166 680 116 C735 113 762 126 772 161 C788 121 828 104 878 111 C868 159 824 186 785 189 C765 300 616 353 462 349 C311 342 233 309 218 267 Z');
   const water=c.createLinearGradient(0,108,0,349);water.addColorStop(0,'#3768c3');water.addColorStop(.6,'#3687cc');water.addColorStop(1,'#b0e7ed');
   c.fillStyle=water;c.fill(whale);c.strokeStyle='#efefbb';c.lineWidth=3.25;c.stroke(whale);
   c.save();c.clip(whale);
   c.fillStyle='#c9effe';c.fill(new Path2D('M211 259 Q407 356 710 287 L720 440 L160 384Z'));
   for(let i=0;i<180;i++){
    const x=210+r()*558,y=147+r()*134;
    if(i%19===0)star(x,y,5+r()*5);
    else{c.fillStyle='#fff2c8af';c.fillRect(x,y,r()*4,r()*4)}
   }
   for(let i=0;i<7;i++)path([[277+i*24,293+i*3],[263+i*25,349]],'#67a8d5aa',2);
   c.restore();
   const flipper=new Path2D('M424 275 Q451 356 579 376 Q556 307 507 289');
   c.fillStyle='#4884cb';c.fill(flipper);c.lineWidth=3;c.strokeStyle='#dbf9f4';c.stroke(flipper);
   c.beginPath();c.moveTo(303,234);c.quadraticCurveTo(329,263,351,231);c.lineWidth=8;c.strokeStyle='#0a2255';c.stroke();
   c.fillStyle='#ffb293';c.beginPath();c.ellipse(373,257,19,7,-.13,0,tau);c.fill();
   const stars=[[354,165],[423,188],[493,164],[533,224],[626,257],[688,279],[749,243]];
   path(stars,'#fff5b9bc',1.89);for(const [x,y] of stars)star(x,y,10);
   for(let i=0;i<3;i++){
     const x=481+i*31;
     c.beginPath();c.moveTo(442,128);c.quadraticCurveTo(447,65-i*8,x,82-i*9);
     c.lineWidth=2;c.strokeStyle='#9ee6ff99';c.stroke();star(x,82-i*9,8+i*2);
   }
   // A trail that leads back to the jar.
   for(let i=0;i<40;i++){
     const a=i/39;
     star(608+386*a,378-85*Math.sin(4.53*a)+r()*14,r()*4+(i%6?2:8));
   }
 },2048,1024);
}
export function lantern(w,room){
 const m=new T.MeshBasicMaterial({map:negative(),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const whale=w.mesh(new T.PlaneGeometry(3.056,1.115),m,.0,1.789,.038,room.back);
 const dots=paper(c=>{
   const grd=c.createRadialGradient(256,256,0,256,256,256);
   for(const [k,a] of [[0,1],[.12,1],[.32,.31],[1,0]])grd.addColorStop(k,'rgba(255,198,96,'+a+')');
   c.fillStyle=grd;c.fillRect(0,0,512,512);c.fillStyle='#fff7cd';
   c.beginPath();c.moveTo(256,80);c.lineTo(276,239);c.lineTo(402,256);c.lineTo(276,271);
   c.lineTo(256,432);c.lineTo(236,271);c.lineTo(110,256);c.lineTo(236,239);c.fill();
 },128);
 const path=new T.CatmullRomCurve3([
  new T.Vector3(1.351,1.063,.424),new T.Vector3(1.399,1.164,.358),
  new T.Vector3(1.473,1.239,.195),new T.Vector3(1.382,1.427,.044),
  new T.Vector3(1.199,1.487,.04),new T.Vector3(.953,1.756,.051)
 ]);
 const particles=w.group(room.back),random=rng(944);
 const motes=Array.from({length:37},(_,i)=>{
   const item=new T.Sprite(new T.SpriteMaterial({map:dots,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
   particles.add(item);
   item.renderOrder=5;
   return {item,offset:random(),size:(i%6===0?.125:.061)*(.75+.5*random()),swing:random()*.042,phase:random()*tau};
 });
 let on=false,start=-1;
 return {set(v){
   if(on!==v)start=-1;
   on=v;whale.visible=v;particles.visible=v;
 },tick(t){
   if(!on)return;
   if(start<0)start=t;
   const elapsed=(t-start)*.001;
   const amount=T.MathUtils.smoothstep(elapsed,.36,1.89);
   for(const {item,offset,size,swing,phase} of motes){
     const f=(elapsed*.313+offset)%1;
     path.getPoint(f,item.position);item.position.x+=swing*Math.cos(f*12+phase);item.position.z+=swing*Math.sin(f*8+phase);
     item.scale.setScalar(size*(1+.14*Math.sin(f*11+phase)));
     item.material.opacity=Math.min(1,Math.sin(Math.PI*f)*2)*T.MathUtils.smoothstep(elapsed-f,.0,.27);
   }
   whale.position.x=.054*Math.sin(t*.0005);whale.position.y=1.826+.020*Math.sin(t*.00107);
   m.opacity=amount*(.842+.073*Math.cos(t*.00136));
 }};
}
