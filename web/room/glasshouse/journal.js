import * as T from '../../vendor/three/three.module.min.js';
import {craft,surface} from '../craft.js';
import {sheet,driftingWhale} from '../pigment/paper.js';
import {stages} from '../../garden-state.js';
const {PI,cos,sin}=Math;
const diary={
 day:['01','捡到一颗星','早上，薄荷底下有颗星。','我替它擦掉了烟囱灰。','它在我手心里','轻轻翻了个身。'],
 dusk:['02','花开的时候','我拿晚霞泡了壶水。','刚浇到第三滴，','花瓣就偷偷掀起一角，','露出一小截蓝尾巴。'],
 night:['03','第一场小雨','我给小鲸鱼浇了水。','它想了想，','也给我的番茄浇了水。','还多浇了一小截彩虹。']
};
function pages(period,stage){
 const p=sheet(1920,1184,617,749),{c,oval,line,path,glow,star,texture,r,shade}=p;
 const [n,label,...lines]=diary[period]||diary.day,ink='#2c4f50',red='#ad5231',ochre='#d29e50';
 c.fillStyle=shade(0,610,['#f8e9ca','#fff9df','#ffeac6']);c.fillRect(0,0,1000,620);
 for(const i of [0,500]){
   const g=c.createLinearGradient(i,0,i+500,0);
   g.addColorStop(0,i?'#8e4a2077':'#f5d39868');g.addColorStop(.07,'#fff9e700');
   g.addColorStop(.91,'#fff1d700');g.addColorStop(1,i?'#bb7f4339':'#7f472c6d');
   c.fillStyle=g;c.fillRect(i,0,500,620);
   line([[i+41,82],[i+459,82]],'#c9834db2',1.7);
   line([[i+41,553],[i+459,553]],'#c9834da1',1.7);
 }
 function text(str,x,y,s,col=ink,align='left',maxWidth=1000){
   c.font='bold '+s+'px KaiTi,STKaiti,serif';c.textAlign=align;c.fillStyle=col;c.fillText(str,x,y,maxWidth);
 }
 text([...XiaolouConfig.name].join(' ')+' 的 暖 房 手 记',49,61,26,ink,'left',300);
 text('3月20日',454,60,23,red,'right');
 text('№ '+n,550,62,24,red);text(label,941,61,32,ink,'right');
 function leaf(x,y,rot,s,col){
   c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
   path('M0 0 Q4 -34 24 -25 L23 -30 Q45 -43 73 -29 Q55 -28 51 -11 L42 -14 Q31 13 0 0Z',col);
   path('M1 0 Q20 -16 59 -27',null,'#f7e18fbc',1.75);
   for(let i=0;i<4;i++)line([[10+10*i,-7-i*4],[14+10*i,-19-i*4]],'#ffe9a4a1',1.35);
   c.restore();
 }
 function fruit(x,y,s,colour){
   oval(x+3,y+4,s,s*.965,'#8e481d',.19);
   oval(x,y,s,s*.965,colour,.92);oval(x+5,y+5,s*.761,s*.705,colour,.71);
   oval(x-10,y-9,7,3,'#fff4c7',.83,-.697);
   for(let j=0;j<5;j++){
     const a=j*PI*.4;
     oval(x+cos(a)*10,y-s*.847+sin(a)*4,15,3,'#517b40',.95,a);
   }
 }
 for(let j=0;j<12;j++)oval(253+r()*52,264+r()*41,117+r()*57,134+r()*63,'#90bd8a',.064,r()-.5);
 path('M176 301 Q217 334 205 387 M201 353 Q152 345 146 397 M185 326 Q237 300 275 328 M201 355 Q274 348 298 408 M255 272 Q311 236 355 302 M332 281 Q380 258 394 318',null,'#758533',5);
 path('M209 461 Q268 394 235 306 Q191 200 308 127',null,'#477a49',9);
 for(let j=0;j<15;j++){
   const a=j*.081+.08;
   const x=234+28*cos(a*4.25),y=420-j*19;
   leaf(x,y,j%2?-1.03+r()*.917:3.34+r()*.913,.816+r()*.914,j%3?'#528957cc':'#88a344ee');
 }
 for(const [x,y,s,col] of [[342,318,33,'#b6b047'],[394,331,27,'#8ba957'],[273,345,35,'#ec9236'],[295,413,39,'#e55a32'],[190,382,35,'#d83224'],[143,405,37,'#f65936']])fruit(x,y,s,col);
 c.save();c.rotate(-.085);text('薄荷',27,183,22);c.restore();
 path('M91 195 Q113 183 129 159',null,ink,1.2);
 leaf(112,161,-.47,.664,'#4b9777');leaf(112,161,3.817,.513,'#5bb478');
 for(let i=0;i<6;i++){
   const x=70+i*71;
   if(i===stage){oval(x,519,34,22,ink);star(x,488,7,red,0,false)}
   text(stages[i],x,526,23,i===stage?'#fff6d6':ink,'center');
 }
 text('番茄　·　今天长到这里了',250,591,22,red,'center');
 for(let j=0;j<4;j++){
   line([[552,168+56*j],[947,168+56*j]],'#d4c2909c',1.75);
   text(lines[j],558,155+56*j,32);
 }
 for(let i=0;i<22;i++)oval(746+r()*47,447+r()*14,94+r()*74,54+r()*19,period==='night'?'#476798':period==='day'?'#69bdcc':'#fa8e55',.07,.15*r()-.07);
 if(period==='day'){
   glow(754,437,97,'#fff7bd');
   path('M697 453 L808 453 L793 529 L712 529 Z','#428984',ink,2);
   oval(752,455,57,9,'#82422d');
   line([[701,474],[803,474]],'#ffdda1',4);
   leaf(748,442,.321,.894,ink);leaf(742,447,4.147,.961,'#679158');
   star(750,419,47,'#ffbb24',.243);
   star(799,396,12,ink,-.12,false);
   star(752,501,16,pearl);
 }else{
   if(period==='night'){
     for(let j=0;j<5;j++){
       path('M591 487 Q642 '+(328+j*11)+' 744 411',null,['#e65564','#ffa135','#ffda6d','#70cccc','#7a7ac3'][j],6);
     }
     for(let j=0;j<3;j++)line([[588+19*j,493],[584+19*j,509]],ink,3);
   }else{
     oval(667,419,42,42,'#ffcd55');
     for(let i=0;i<8;i++)line([[613+28*r(),471+6*i],[893-53*r(),471+6*i]],i%2?'#f6c463':'#e78760',3);
   }
   driftingWhale(p,period==='night'?808:762,463,period==='night'?.252:.331,.022);
   leaf(750,423,4.445,.526,ink);leaf(750,423,0,.428,'#559d62');
   for(let i=0;i<7;i++)oval(749+12*cos(i*.897),396+12*sin(i*.897),12,5,'#fffbe1',1,i*.897);
   oval(749,396,8,8,'#f59824');
 }
 for(let i=0;i<24;i++)star(571+r()*348,364+r()*170,2+r()*4,'#fffbe4');
 text('星 星 发 芽 的 地 方',748,591,22,ink,'center');
 texture(11592);
 return p.image;
}
const pearl='#fffad6';
export function ledger(root,w){
 const journal=w.group(root,.602,.634,.549);journal.rotation.y=-.061;
 const b=craft(journal,'Field notebook'),ink='#135156',brass='#ffbf55';
 b.block(ink,[0,.004,0],[.504,.008,.328]);
 b.block('#c68843',[0,.009,0],[.493,.002,.316]);
 for(let k=0;k<5;k++)b.block(k%2?'#deb178':'#ffedc2',[0,.011+k*.003,0],[.486-k*.001,.003,.3025-k*.00089]);
 b.block('#cb483a',[-.012,.013,.167],[.018,.004,.101]);
 b.add(w.star,brass,[-.012,.013,.216],[.019,.019,.006],[-PI/2,0,0]);
 b.block('#bb5f36',[-.151,.018,-.166],[.067,.003,.042]);
 b.block('#8eaa57',[.108,.018,-.166],[.056,.003,.042]);
 b.block('#e5a242',[.19,.018,-.17],[.057,.003,.05]);
 const table=craft(root,'Pigments, seed packets and porcelain');
 // Yellow cedar pencil with a tiny brass ferrule.
 const pencil=(a,b,c,s,t=s)=>table.rod(c,[.847+.061*a,.644,.719-.291*a],[.847+.061*b,.644,.719-.291*b],s,t,7);
 pencil(0,.92,'#eba129',.009);pencil(0,.06,ink,.0092);pencil(.054,.081,brass,.0096);
 pencil(.92,.98,'#ffdca5',.009,.002);pencil(.98,1,ink,.002,0);
 for(const [i,v] of ['#b86a37','#437074','#e09556'].entries()){
   const y=.642+i*.022;
   table.block(v,[.477,y,.315],[.211,.022,.082],[0,.073*i,0]);
   table.block('#ffd896',[.476,y+.001,.314],[.209,.013,.081],[0,.073*i,0]);
   for(const z of [.357,.275])table.block('#f4d792',[.507,y,z],[.009,.021,.004]);
   if(i===2)table.block('#f6e9b5',[.472,y+.012,.315],[.093,.001,.048],[0,.143,0]);
 }
 // A pressed sprig of baby's breath and scattered petals.
 for(let i=0;i<9;i++){
   const p=[.516+.046*cos(i*2.4),.712+.013*sin(i*2.4),.314+.033*sin(i*2.4)];
   table.rod('#5c8444',[.367,.698,.322],p,.0017);
   table.ball(i%3?pearl:'#ffaa8e',p,.012);
 }
 for(let i=0;i<8;i++)table.ball(i%2?'#dc7759':'#ffbb8d',[.917+.082*sin(i*2.56),.636,.659+.039*cos(i*2.56)],[.016,.002,.006],[0,2.4*i,0]);
 table.finish();b.finish();
 let key,face;
 return (bucket,stage)=>{
   const id=bucket+stage;if(id===key)return;
   key=id;
   const paper=pages(bucket,stage);
   if(!face)face=surface(journal,paper,[0,.0251,0],.481,.297,[-PI/2,0,0]);
   else {face.material.map.image=paper;face.material.map.needsUpdate=true}
   face.material.color.set(bucket==='night'?'#eccaa7':bucket==='dusk'?'#ffe3bf':'#fff8f1');
 };
}
