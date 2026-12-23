import {sheet,balloon,driftingWhale,tau} from '../pigment/paper.js';
import {sky,sea,coast} from '../pigment/sky.js';

const letters={
 day:['白天','10:20','我给小鲸鱼画了一张地图。','它看了一眼，就把地图折好了。','它说，去找你的路，','闭着眼睛也认得。'],
 dusk:['黄昏','17:40','今天的晚霞，还是一人一半。','上回那一半，装进了星星瓶。','这一半，我拿来泡了茶。','靠海的那杯，是你的。'],
 night:['深夜','23:09','我问小鲸鱼，','从阳台到你那里有多远。','它摇了两下尾巴，','就把这封信递到了你手里。']
};
function print(bucket){
 const p=sheet(1000,1220,1220,9801),{c,star,polygon,path,line,r,oval}=p;
 const night=bucket==='night',day=bucket==='day',H=858,X=716;
 sky(p,bucket,H,X,night?127:day?570:690,78);sea(p,bucket,H,X);
 coast(p,bucket,820,1.02,true);
 for(const [x,y,s] of [[532,915,1],[836,1058,2.33],[436,1108,.8]]){
    polygon([[x-22*s,y],[x+22*s,y],[x+12*s,y+7*s],[x-15*s,y+7*s]],'#44304b');
    polygon([[x-17*s,y-3*s],[x,y-39*s],[x,y-3*s]],night?'#c2c0f3':'#fffcdd');
    polygon([[x+2*s,y-32*s],[x+17*s,y-3*s],[x+2*s,y-3*s]],night?'#6c89ca':'#ce504e');
 }
 if(!night){balloon(p,196,146,.95,'#e75050');balloon(p,75,254,.45,'#cf596d')}
 for(let i=0;i<45;i++){
   const x=r()*990;
   star(x,286+54*Math.sin(x*.007)-x*.056+r()*183,2+r()*10,'#ffefb8');
 }
 c.save();c.translate(448,413);c.rotate(-.195);c.scale(.807,.807);
 driftingWhale(p,0,0,1);
 // Little brass star and airmail envelope tucked under the smile.
 c.save();c.translate(-373,29);c.rotate(.419);c.translate(-68,0);
 c.fillStyle='#fff3cd';c.fillRect(0,0,136,92);
 for(const y of [0,86])for(let x=4;x<136;x+=11)line([[x,y+5],[x+3,y]],x%2?'#be4c48':'#388da5',4);
 path('M 0 8 L 68 59 L136 8 M0 85 L50 46 M136 85 L86 46',null,'#bd8a52',2.2);
 oval(68,56,14,14,'#b83939');star(68,56,10,'#ffe093');c.restore();
 c.save();c.translate(-242,-137);c.rotate(-.24);
 path('M-90 21 Q-147 41 -138 24 Q-109 9 -50 3 M-80 13 L-121 -57 Q-2 -103 121 -57 L77 13 Z','#163358','#efc070',4);
 line([[-89,-9],[0,-15],[88,-9]],'#ffc065',8);star(-46,-31,26);c.restore();
 c.restore();
 if(night){for(const [x,y] of [[312,135],[465,107],[911,538]]){line([[x,y],[x+88,y-55]],'#feeecb85',3);star(x,y,12)}}
 else for(let i=0;i<6;i++){c.save();c.translate(386+i*38,721-45*Math.sin(i*.72)-i*10);path('M-17 -8 Q-3 -6 0 2 Q4 -6 16 -8',null,'#6d4458',3.5);c.restore()}
 p.texture(37000);return p.image;
}
export function stationery(bucket){
 const [period,time,...lines]=letters[bucket];
 const p=sheet(1800,1080,600,4719),{image,c,star,line,polygon,oval,r}=p;
 const ink='#234954',red='#b34b41',jade='#388089',accent={day:jade,dusk:red,night:'#4f527f'}[bucket];
 c.fillStyle=p.shade(0,600,['#fff2d4','#fff9e6','#f8e7c4']);c.fillRect(0,0,1000,600);
 for(let i=0;i<4200;i++)oval(r()*1000,r()*600,.18+r()*1.4,.17+r()*.45,'#985b36',r()*.22,-.4);
 for(let i=-1;i<34;i++)for(let y of [0,590]){
    const x=i*32;
    polygon([[x,y],[x+21,y],[x+14,y+10],[x-7,y+10]],i%2?red:jade);
 }
 c.drawImage(print(bucket),29,31,441,538);
 c.strokeStyle='#bb9253';c.lineWidth=1;c.strokeRect(24,26,451,548);
 const label=(s,x,y,k,hue=ink,font='KaiTi,STKaiti,serif')=>{c.font=k+'px '+font;c.fillStyle=hue;c.fillText(s,x,y)};
 // Perforations, two concentric postmarks and a wave cancellation.
 c.save();c.translate(908,99);c.rotate(.09);c.fillStyle='#eddcb7';c.fillRect(-53,-60,106,120);
 for(let s of [1,-1]){
    for(let y=-60;y<=60;y+=10)oval(53*s,y,2.6,3.1,'#fff5db');
    for(let x=-50;x<=50;x+=10)oval(x,60*s,2.6,3.1,'#fff5db');
 }
 c.fillStyle=accent;c.fillRect(-45,-52,90,104);star(0,-12,29,'#ffea9b');star(-23,4,6);star(24,-35,7);
 c.textAlign='center';label('星 岛',0,39,17,'#fff3cc');c.restore();
 c.save();c.translate(819,121);c.rotate(-.16);c.strokeStyle=accent;c.lineWidth=1.7;
 for(const k of [45,50]){c.beginPath();c.arc(0,0,k,0,tau);c.stroke()}
 for(let y of [-9,0,9])line(Array.from({length:86},(_,i)=>[i-136,y+4*Math.sin(i*.124)]),accent,1.6);
 c.textAlign='center';label('晚风',0,-14,16,accent);label(time,0,9,18,accent,'Georgia,serif');label('邮局',0,30,15,accent);c.restore();
 label('给你，',524,152,35,accent);
 lines.forEach((s,i)=>{const y=238+60*i;line([[524,y+15],[949,y+15]],'#ccad807c',1);label(s,526,y,28)});
 label(XiaolouConfig.name,819,517,36,ink);star(913,503,14,'#d78b42',.215,false);
 label('星岛  /  '+XiaolouConfig.name+'的阳台',525,550,15,'#987351');p.texture(10960);
 return {src:image.toDataURL('image/png'),name:XiaolouConfig.name+'的阳台 · '+period+'.png',alt:'给你，'+lines.join('')+'  '+XiaolouConfig.name};
}
