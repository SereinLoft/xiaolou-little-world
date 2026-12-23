import {plate} from './plates.js';
import {tau} from '../pigment/paper.js';

// The image, dark barrel, reticle and brass distance scale have separate
// coordinate systems. Zooming and panning only move the painted field.
export function glass(canvas){
 const images=new Map(),c=canvas.getContext('2d',{alpha:false});
 let bucket='',zoom=1,x=0,y=0,pointer,size;
 const bound=(u,n)=>Math.max(-n,Math.min(n,u));
 function draw(){
   if(!bucket)return;
   const rect=canvas.getBoundingClientRect(),scale=Math.min(2,window.devicePixelRatio||1);
   const W=Math.round(rect.width*scale),H=Math.round(rect.height*scale);
   if(!W||!H)return;
   if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
   const field=images.get(bucket),k=Math.min(W,H)/1076;
   size=k/scale;
   c.save();c.translate(W/2,H/2);c.scale(k,k);
   c.fillStyle='#071424';c.fillRect(-W/k,-H/k,W*2/k,H*2/k);
   c.save();c.globalAlpha=.19;c.filter='blur(24px)';
   const box=Math.max(W,H)/k;c.drawImage(field,-box*.56,-box*.56,box*1.12,box*1.12);c.restore();
   const circle=(r,col,w=0)=>{
     c.beginPath();c.arc(0,0,r,0,tau);
     if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
     else{c.fillStyle=col;c.fill()}
   };
   const metal=c.createLinearGradient(-470,-465,470,460);
   ['#78492d','#ffdd94','#e6a452','#f9dc96','#66321c','#d7a362','#eaca78','#74442e'].forEach((v,i)=>metal.addColorStop(i/7,v));
   for(const [r,hue] of [[529,'#0a111b'],[523,metal],[517,'#172e37'],[474,metal],[467,'#172435'],[457,'#050916']])circle(r,hue);
   c.save();
   for(let i=0;i<180;i++){
     c.rotate(tau/180);c.fillStyle=metal;
     if(i%15)c.fillRect(-1,-512,2,i%5?12:23);
     else{
       c.beginPath();c.moveTo(0,-476);c.lineTo(-7,-508);c.lineTo(0,-502);c.lineTo(7,-508);c.fill();
     }
   }
   c.restore();
   c.save();circle(451,'#060b25');c.clip();
   x=bound(x,500*zoom-452);y=bound(y,500*zoom-452);
   c.drawImage(field,x-500*zoom,y-500*zoom,1000*zoom,1000*zoom);
   const vig=c.createRadialGradient(0,0,304,0,0,457);
   vig.addColorStop(0,'#02123700');vig.addColorStop(.69,'#0016381c');vig.addColorStop(.963,'#000c31a1');vig.addColorStop(1,'#030717');
   circle(452,vig);
   c.strokeStyle='#fff6b880';c.lineWidth=1.8;
   for(let j=0;j<4;j++){
     c.rotate(Math.PI/2);c.beginPath();c.moveTo(0,450);c.lineTo(0,355);c.stroke();
     for(let i=0;i<7;i++){c.beginPath();c.moveTo(-6,376+i*10);c.lineTo(6,376+i*10);c.stroke()}
   }
   c.restore();
   for(const sign of [-1,1]){
      c.save();c.translate(sign*593,0);c.fillStyle='#ffdfa7';c.textAlign='center';
      c.font='28px KaiTi,serif';
      const label=sign<0?'星岛观星亭':({day:'云海旅行记',dusk:'晚霞的光环',night:'星海里的家'})[bucket];
      for(let j=0;j<label.length;j++)c.fillText(label[j],0,j*44-78);
      for(let j of [-1,1]){
        c.fillStyle=metal;c.fillRect(-1,130*j,2,96*j);
        c.beginPath();c.moveTo(0,237*j);c.lineTo(-5,254*j);c.lineTo(0,271*j);c.lineTo(5,254*j);c.fill();
      }c.restore();
   }
   c.restore();canvas.style.cursor=pointer?'grabbing':zoom===1?'zoom-in':'grab';
 }
 function reset(){zoom=1;x=y=0;pointer=null;draw()}
 function set(key){
    canvas.hidden=!key;
    if(!key){bucket='';return}
    if(!images.has(key))images.set(key,plate(key));
    bucket=key;reset();
 }
 canvas.addEventListener('pointerdown',e=>{
   if(pointer)return;
   canvas.setPointerCapture(e.pointerId);pointer={id:e.pointerId,x:e.clientX,y:e.clientY,left:x,top:y};
 });
 canvas.addEventListener('pointermove',e=>{
   if(!pointer||pointer.id!==e.pointerId)return;
   x=pointer.left+(e.clientX-pointer.x)/size;y=pointer.top+(e.clientY-pointer.y)/size;draw();
 });
 canvas.addEventListener('pointerup',e=>{
   if(pointer?.id!==e.pointerId)return;
   if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<4){
     if(zoom>1)reset();
     else{
       const rect=canvas.getBoundingClientRect();zoom=1.84;
       x=zoom*(x-(e.clientX-rect.left-rect.width/2)/size);y=zoom*(y-(e.clientY-rect.top-rect.height/2)/size);
     }
   }
   pointer=null;draw();
 });
 canvas.addEventListener('lostpointercapture',()=>{pointer=null;draw()});
 canvas.addEventListener('wheel',e=>{
    e.preventDefault();const a=zoom;zoom=clampZoom(a*Math.exp(-e.deltaY*.00116));
    const rect=canvas.getBoundingClientRect();
    x=x*zoom/a+(1-zoom/a)*(e.clientX-rect.left-rect.width/2)/size;
    y=y*zoom/a+(1-zoom/a)*(e.clientY-rect.top-rect.height/2)/size;
    if(zoom===1)x=y=0;
    draw();
 },{passive:false});
 function clampZoom(a){return Math.max(1,Math.min(2.45,a))}
 new ResizeObserver(draw).observe(canvas);
 return {set,reset,get zoom(){return zoom}};
}
