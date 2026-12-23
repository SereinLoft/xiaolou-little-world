import {sheet,tau,driftingWhale} from '../pigment/paper.js';
import {surface} from '../craft.js';

export function notes(root){
 const maps=new Map();
 function draw(period){
   const p=sheet(1400,1060,757,2019),{c,star,r,oval,line,path}=p;
   c.fillStyle=p.shade(0,757,['#132b3c','#1a434f','#24535a']);c.fillRect(0,0,1000,757);
   const pale='#ffe7a8',white='#faf7d6',blue='#96e1ea';
   function write(s,x,y,k,col=white){
     c.textAlign='center';c.font=k+'px KaiTi,STKaiti,serif';c.fillStyle=col;c.fillText(s,x,y,943);
   }
   for(let n=0;n<2;n++){c.strokeStyle=n?blue:pale;c.lineWidth=1.6;c.strokeRect(15+n*9,14+n*9,970-n*18,729-n*18)}
   for(const x of [56,944])for(const y of [55,702])star(x,y,18,pale,0,false);
   const day=period==='day',night=period==='night';
   write('观 星 手 记',500,114,72,pale);
   for(const x of [195,805]){
     line([[x-74,88],[x+74,88]],blue,3);star(x,88,24,pale,.22);
   }
   // A strip of chalk, rubbed thin at either end.
   for(let i=0;i<686;i++){
     const x=r()*896+50;oval(x,153+r()*5,1+5*r(),.4+1.4*r(),white,.59*r());
   }
   for(let i=0;i<122;i++)star(65+r()*877,176+r()*382,r()**3*6+1,i%2?pale:blue,r()-.5,false);
   if(day){
     driftingWhale(p,434,373,.674,-.06);
     path('M 162 460 Q 258 562 425 515 T 901 435',null,'#70cfdc99',2.4);
     star(181,252,30,pale);star(809,413,30,pale);
   }else if(!night){
     const g=p.shade(231,517,['#b04f67','#f0785b','#fea25c','#ffe395']);
     c.save();c.translate(500,368);c.rotate(-.274);c.scale(1,.286);
     for(const k of [232,246,252,288,303,331,337]){
       c.beginPath();c.arc(0,0,k,0,tau);c.lineWidth=k===288?39:k===246?11:4;c.strokeStyle=k===288?pale:blue;c.stroke();
     }c.restore();
     oval(500,368,158,145,g);
     c.save();c.translate(500,368);c.rotate(-.274);c.scale(1,.286);
     for(const k of [232,246,252,288,303,331,337]){
       c.beginPath();c.arc(0,0,k,0,Math.PI);c.lineWidth=k===288?39:k===246?11:4;c.strokeStyle=k===288?pale:blue;c.stroke();
     }c.restore();
     for(const [x,y,s] of [[243,296,24],[789,424,35],[177,263,13],[843,478,12]])star(x,y,s,pale);
   }else{
     const points=[[140,273],[323,475],[498,324],[655,489],[823,247]];
     c.setLineDash([21,8]);line(points,blue,5);c.setLineDash([]);
     for(const [x,y] of points)star(x,y,38,pale,.2);
     write('仙 后 座',492,554,34,blue);
   }
   line([[128,590],[872,590]],'#b1d6c884',2);
   write(day?'小鲸鱼想在天上安个家。':night?'最亮的那扇窗，就是我们家。':'我把剩下的晚霞，装进了一盏灯。',500,685,49);
   p.texture(30922);return p.image;
 }
 return (text,period='dusk')=>{
   if(!maps.has(period)){
     const img=draw(period);
     maps.set(period,surface(root,img,[0,1.02,.022],.7,.529));
   }
   for(const [k,m] of maps)m.visible=k===period&&!text;
 };
}
