import {sheet,tau,balloon,driftingWhale,cloud} from '../pigment/paper.js';
import {sky,sea,coast} from '../pigment/sky.js';

function rings(p){
 const {c,r,line,glow,oval,polygon,shade}=p;
 c.save();c.translate(506,402);c.rotate(-.382);
 glow(0,0,477,'#ee9bcf9a');
 const stripes=[];
 for(let j=0;j<305;j++){
   const radius=235+164*r();
   if(radius>337&&radius<352||radius>273&&radius<278)continue;
   stripes.push([radius,r()*2+.62,r()*.5+.094,radius<270?'#ffeac2':radius<338?'#ffcb84':r()>.6?'#ffedc2':'#f9b0b9']);
 }
 function pass(front){
    c.save();c.scale(1,.246);
    for(const [u,w,t,col] of stripes){
      c.beginPath();c.arc(0,0,u,front?0:-Math.PI,front?Math.PI:0);
      c.globalAlpha=t;c.strokeStyle=col;c.lineWidth=w;c.stroke();
    }
    c.restore();
 }
 pass(false);
 const radius=187;
 c.save();c.scale(1,.91);c.beginPath();c.arc(0,0,radius,0,tau);c.clip();
 c.fillStyle=shade(-radius,radius,['#692e73','#cc626c','#fea671','#e67c56','#f3b474','#ffe5ae','#af676e']);c.fillRect(-200,-200,400,400);
 for(let i=0;i<740;i++){
   const v=r()*411-204;
   c.strokeStyle=['#8f498f','#ffbb94','#ffdc96','#ffede4'][i%4];
   c.globalAlpha=r()*.34;c.lineWidth=i%6?r()*1.3:r()*7;
   c.beginPath();c.moveTo(-210,v);c.quadraticCurveTo(-4,v+61,210,v+1);c.stroke();
 }
 c.globalAlpha=1;
 for(let j=0;j<900;j++)oval(r()*380-190,r()*380-190,r()*6,.6,r()>.5?'#823978':'#fff5af',.203);
 const g=c.createRadialGradient(50,92,19,39,117,291);
 g.addColorStop(0,'#fffda466');g.addColorStop(.445,'#ffdd6a14');g.addColorStop(.756,'#64428582');g.addColorStop(1,'#262967e3');
 c.fillStyle=g;c.fillRect(-205,-205,410,410);
 c.restore();
 c.beginPath();c.ellipse(0,0,radius,radius*.91,0,.03,Math.PI+.31);c.strokeStyle='#ffdfac';c.lineWidth=3;c.stroke();
 pass(true);c.restore();
 for(const [x,y,s] of [[666,167,18],[248,316,29],[784,456,11]]){
   oval(x,y,s,s,'#a34771');oval(x+6,y+4,s*.93,s*.91,'#ffc799');
   glow(x+4,y+3,s*2,'#ffdb935f');
 }
}
function cottage(p,x,y){
 const {c,oval,polygon,line,star,r,glow}=p;
 c.save();c.translate(x,y);
 oval(0,2,116,22,'#25495f');oval(0,-5,110,19,'#436c63');
 c.fillStyle='#f29962';c.fillRect(-48,-91,92,89);
 c.fillStyle='#ffc979';c.fillRect(-89,-52,53,48);
 c.fillStyle='#753652';c.fillRect(12,-135,18,55);
 polygon([[-53,-89],[0,-139],[47,-89]],'#ffe19c');
 polygon([[-63,-83],[0,-148],[61,-83],[44,-83],[0,-126],[-45,-83]],'#ed6156');
 polygon([[-101,-48],[-56,-82],[-32,-48]],'#d65654');
 for(const [a,b] of [[-68,-32],[-26,-68],[16,-68],[16,-29],[0,-99]]){
   c.fillStyle='#7c3844';c.fillRect(a-11,b-13,22,26);
   c.fillStyle='#fffcc2';c.fillRect(a-8,b-11,16,21);
   line([[a,b-10],[a,b+11]],'#bc5a40',2);line([[a-9,b],[a+9,b]],'#bc5a40',2);
   glow(a,b,36,'#ffed7981');
 }
 c.fillStyle='#245075';c.fillRect(-36,-38,23,36);
 line([[77,-8],[72,-58],[54,-83]],'#5e3459',7);
 for(let i=0;i<84;i++){const a=r()*tau,s=r()*39;oval(81+Math.cos(a)*s,-66+Math.sin(a)*s,5+r()*14,5+r()*12,['#e67bab','#e994ac','#ffb098','#b95178'][i%4],.79)}
 for(let i=0;i<7;i++)star(25+i*16,-151-i*12-13*Math.sin(i*.81),3+r()*8,'#ffed94');
 c.restore();
}
function sail(p,x,y,s){
 const {polygon,c,line}=p;c.save();c.translate(x,y);c.scale(s,s);
 polygon([[-27,0],[27,0],[16,9],[-20,9]],'#433258');
 line([[0,0],[0,-59]],'#543459',2);polygon([[3,-47],[24,-4],[3,-4]],'#d76369');
 polygon([[-4,-57],[-27,-5],[-4,-5]],'#ffefb0');c.restore();
}
export function plate(bucket){
 const p=sheet(1900,1900,1000,32733),{c,r,star,line,glow,oval,path}=p;
 const day=bucket==='day',night=bucket==='night',H=night?767:day?641:712;
 const sun=day?657:night?671:464;
 sky(p,bucket,H,sun,day?316:night?188:648,day?62:night?65:34);
 sea(p,bucket,H,sun);
 if(day){
   coast(p,bucket,572,1.037,true);
   c.save();c.translate(1000,0);c.scale(-1,1);coast(p,bucket,617,.43,false);c.restore();
   balloon(p,471,406,2.129,'#dc4246','#ffffcf');balloon(p,704,516,.87,'#91506e');
   balloon(p,250,273,.646,'#284b75');
   for(const [x,y,s] of [[344,265,15],[536,238,13],[633,473,17],[609,444,11],[519,602,12],[361,551,12]]){
     path('M'+(x-s)+' '+(y-6)+' q'+s+' 1 '+s+' 7 q4 -6 '+s+' -7',null,'#41536d',3);
   }
   sail(p,618,766,1.6);sail(p,469,697,.77);
 }else if(night){
   coast(p,bucket,762,.741,true);
   driftingWhale(p,442,519,.776,-.12);
   cottage(p,276,441);
   for(const [x,y] of [[344,208],[582,322],[142,342],[832,618]]){
     line([[x,y],[x+85,y-35]],'#fff9d994',1.7);star(x,y,8);
   }
   sail(p,486,869,.88);sail(p,569,817,.43);
 }else{
   rings(p);
   cloud(p,845,539,240,66,'#ffd491','#ff9c72','#b75888');cloud(p,171,623,175,55,'#ffbd95','#d66473','#9d4484');
   for(let i=0;i<217;i++)star(80+r()*830,r()*682,1+r()**4*6,'#ffedb3');
   sail(p,509,818,1.86);sail(p,638,765,.74);
   for(let i=0;i<140;i++)oval(436+r()*210,773+r()*63,3+r()*18,.82,'#ffdb9a',r()*.57);
 }
 p.texture(41600);return p.image;
}
