import {sheet,driftingWhale,cloud,balloon,tau} from './paper.js';
import {sky,sea,beacon,coast} from './sky.js';
const titles=['天空也有潮汐','从灯塔寄出的早安','风吹过星岛','云上慢车','给你的一半晚霞','守灯人的月亮','晚安，小鲸鱼'];
function painting(p,empty=false){
 const {c,r,oval,line,path,polygon,star,glow,shade}=p;
 c.fillStyle=shade(0,1240,[[0,'#17225f'],[.23,'#485ab8'],[.46,'#a779cc'],[.615,'#f28184'],[.75,'#ffbd73'],[1,'#432569']]);
 c.fillRect(0,0,1000,1270);
 for(let i=0;i<1450;i++){
    const x=r()*1000,y=r()*683;
    if(i%47===0)star(x,y,3+r()*11);else oval(x,y,1+2*r(),1+r(),r()<.7?'#fffacd':'#9cd1fc',r()*.86);
 }
 glow(300,260,300,'#7dffff50');
 const palette=['#ffddb3','#e888ae','#8e599e'];
 for(const q of [[102,418,188,141],[823,262,197,135],[493,169,123,46],[826,501,209,66],[80,727,196,141],[871,785,202,207]])cloud(p,...q,...palette);
 glow(679,806,341,'#fff161cb');oval(679,806,72,72,'#fff5b7');
 sea(p,'dusk',908,683);
 coast(p,'dusk',830,1.255,true);
 for(let i=0;i<55;i++)oval(r()*900+36,844+r()*42,r()*83,r()*2,'#fff297',.41);
 for(let j=0;j<6;j++){
   const x=r()*466+373,y=678+r()*91;
   line([[x-11,y-6],[x,y],[x+9,y-7]],'#67437f',4);
 }
 for(let i=0;i<80;i++){
  const t=i/79;
  star(881-98*Math.cos(6.5*t)+13*r(),292+492*t+.65*r(),1+r()*7,'#ffe8ae');
 }
 if(!empty)driftingWhale(p,433,457,.878,-.173);
 for(let i=0;i<87;i++){
   const a=846+r()*160,y=1081+r()*207;
   oval(a,y,11+r()*41,7+r()*19,r()>.45?'#462465':'#214365');
   if(i%3===0)star(a,y,4+r()*14,'#fec15d');
 }
 c.font='bold 39px KaiTi,serif';c.fillStyle='#ffeaba';c.fillText(XiaolouConfig.name,835,1191);
 path('M807 1209 L943 1202',null,'#ffeaac',2.7);
}
function mini(p,i){
 const {h,r,c,oval,glow,line,star,polygon,path,shade}=p;
 const phase=i<=2?'day':i<=4?'dusk':'night';
 const H=.684*h;
 sky(p,phase,H,i===5?405:640,H*.54,58);
 sea(p,phase,H,i===5?405:640);
 if(i===1||i===5){
   coast(p,phase,H-77,1.5);
   for(let j=0;j<130;j++){
    const x=r()*475,y=h-r()*145;
    oval(x,y,16,33,i===1?'#227f73':'#193068');
    if(j%2===0)oval(x,y,4+r()*7,6,r()<.45?'#f8b157':'#fff6c5');
   }
 }else if(i===2){
   balloon(p,262,H*.551,1.06,'#c45643');
   for(const [x,y,k] of [[215,H+149,.88],[413,H+89,.53],[629,H+247,1.6]]){
    c.save();c.translate(x,y);c.scale(k,k);
    polygon([[-82,0],[90,0],[58,23],[-39,23]],'#294578');
    polygon([[-68,-12],[-1,-146],[-1,-12]],'#fff2c4');
    polygon([[8,-127],[65,-12],[8,-12]],'#f3804d');
    c.restore();
   }
 }else if(i===3){
   cloud(p,612,H*1.18,633,H*.4,'#ffeca1','#f47775','#ad5893');
   balloon(p,459,H*.509,2.336,'#bc3e57');
   balloon(p,768,H*.721,.927,'#236881');balloon(p,103,H*.684,.741);
 }else if(i===4){
   c.fillStyle='#57395d';c.fillRect(0,h*.866,1000,h*.15);
   c.translate(0,h*.872-812);
   path('M347 792 Q298 790 299 717 L299 456 Q295 400 393 365 L390 273 L602 273 L602 363 Q696 392 693 455 L693 729 Q697 795 646 795Z','#86cee254','#ffe9b6',10);
   for(let j=0;j<51;j++)star(r()*297+351,r()*285+465,r()*25+8,j%3?'#ffd063':'#fff5a6',r()*1.75);
   c.fillStyle='#8c4443';c.fillRect(367,223,265,71);line([[365,318],[635,318]],'#ad3748',18);
   path('M337 503 L334 691 Q344 733 357 734',null,'#ffedb7',12);
   c.setTransform(p.image.width/1000,0,0,p.image.height/h,0,0);
 }else if(i===6){
   driftingWhale(p,401,H*.59,.848,.177);
 }
}
export function prints(){
 const rows=[];
 for(const [i,title] of titles.entries()){
   const h=[1266,1266,776,1192,1000,792,771][i];
   const p=sheet(i?752:1200,Math.round(h*(i?.752:1.2)),h,1973+i);
   if(i)mini(p,i);else painting(p);
   p.texture(i?13004:39732);
   const name='island-'+i+'.png';
   rows.push({title,name,at:Date.UTC(2026,11,19-i),w:p.image.width,h:p.image.height,image:p.image});
 }
 const light=sheet(1200,1519,1266,1973);painting(light,true);light.texture();
 return {rows,light:light.image};
}
