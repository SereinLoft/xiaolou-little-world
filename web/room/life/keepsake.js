import {sheet,driftingWhale} from '../pigment/paper.js';
import {rooms} from '../roam/plan.js';

export function messenger(){
 const p=sheet(338,191,564);
 driftingWhale(p,436,322,.94,-.067);
 for(const [x,y,k] of [[876,84,18],[130,139,16],[765,454,11],[803,432,6],[300,53,14]])p.star(x,y,k);
 return p.image.toDataURL();
}

// One light from each room, in the order the visitor found her.
export function memento(met){
 const p=sheet(2000,1500,750,10167);
 const {c,r,oval,path,line,shade,glow,star,texture}=p;
 c.fillStyle=shade(0,750,['#111831','#263f68','#426b91','#d68c85','#efa977']);
 c.fillRect(0,0,1000,750);
 for(let i=0;i<330;i++){
   const x=r()*1000,y=r()*560;
   if(i%11===1)star(x,y,1+r()*2.7,'#ffdf9f',.45);
   else oval(x,y,.35+r(),.35+r()*.52,'#fff0be',.2+r()*.6);
 }
 glow(493,407,486,'#65efff4d');
 for(let i=0;i<36;i++){
   const x=r()*1150,y=416+r()*123;
   oval(x,y,30+135*r(),.7+3*r(),'#ffe2c2',.16,-.03);
 }
 const lights=[[120,259],[205,184],[306,207],[413,133],[527,168],[646,128],[731,207],[877,159]];
 line(lights,'#d0e2e58a',1.09);
 const text=(t,x,y,n,col='#ffebbe')=>{
   c.font='600 '+n+'px KaiTi,serif';c.fillStyle=col;c.textAlign='center';c.fillText(t,x,y);
 };
 [...met].forEach((id,i)=>{
   const [x,y]=lights[i];
   glow(x,y,35,'#ffc68888');star(x,y,10+i%3*2,'#ffe5a8',.08);
   text(rooms[id].name,x,y-23,15);
 });
 driftingWhale(p,453,377,.599,-.12);
 // A little sprout from the greenhouse.
 path('M408 306 Q406 273 414 267 M409 286 Q399 270 385 269',null,'#ffe8a8',2.6);
 path('M411 276 Q403 249 437 252 Q433 274 411 276 M405 282 Q372 294 366 262 Q396 257 405 282',shade(251,289,['#ecf8ad','#68cbb2']),'#dffbcd',1.3);
 for(let i=0;i<17;i++)star(779+r()*150,236+r()*85,1+r()**3*5,'#ffe5a8',.16);
 for(let k=0;k<3;k++){
   c.beginPath();c.moveTo(0,750);
   for(let x=0;x<=1000;x+=4){
     c.lineTo(x,491+k*40+13*Math.sin(x/53+k*2)+16*Math.sin(x/77)-r()*8);
   }
   c.lineTo(1000,750);c.fillStyle=['#466088','#27496b','#16334a'][k];c.fill();
 }
 const roof='#18324c',edge='#ffcc8c';
 for(const [x,y,s] of [[290,536,.74],[558,531,.81],[415,510,1]]){
   c.save();c.translate(x,y);c.scale(s,s);
   path('M0 4 V-56 L82 -104 L166 -56 V51 H0Z',shade(-95,56,['#497890','#142f4b']));
   path('M-16 -42 L82 -115 L182 -42 L154 -47 L82 -93 L6 -45Z',roof,edge,1.5);
   for(let i=0;i<3;i++){
     const a=24+47*i;
     glow(a+11,-7,50,'#ffc57a86');
     c.fillStyle=shade(-29,10,['#ffe9a7','#ee906a']);c.fillRect(a,-25,21,32);
     line([[a+10,-25],[a+10,7]],roof,2);line([[a,-14],[a+21,-14]],roof,2);
   }
   c.restore();
 }
 path('M0 531 Q216 512 409 549 Q540 570 759 533 T1000 529 V750 H0Z',shade(510,750,['#19384b','#0f202f']));
 for(let i=0;i<145;i++){
   const x=r()*1000,y=523+r()*133;
   if(x<244||x>763)star(x,y,.8+r()**4*4,'#ffdd9e');
 }
 texture(73000);
 text('在 家 里 遇 见 你',500,610,31);
 text('你在八个地方找到我。其实，每一次我也都找到了你。',500,656,19,'#ffebcd');
 text([...XiaolouConfig.name].join(' ')+'  ·  星 岛',500,696,15,'#8ed9cb');
 c.strokeStyle='#ffda986b';c.lineWidth=1.1;c.strokeRect(22,22,956,706);
 for(const x of [22,978])for(const y of [22,728])star(x,y,7);
 return p.image.toDataURL('image/png');
}
