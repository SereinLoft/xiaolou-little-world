'use strict'
function shide(g,x,y,z,k=1){
 let p=group(g,x,y,z);p.scale.setScalar(k);sway(p,.092,'z',.15)
 for(let j=0;j<4;j++)box(p,rice,j%2*.08,-.08-j*.116,0,.132,.205,.015,[0,0,j%2?.59:-.47])
}
function rope(g,x,y,z,w,d){
 let pt=t=>[x+(t-.5)*w,y-.1*w*sin(t*P),z]
 wire(g,0xc68c47,[0,.25,.5,.75,1].map(pt),d,30,10)
 for(let i=0;i<51;i++){let [a,b,c]=pt(i/50);oval(g,choose([0xf8ca71,0xdeb369]),a,b,c,w*.012,d*1.1,d*1.04,[0,0,.42-.24*cos(i/50*P)],8)}
 for(let j=1;j<=9;j++){let p=pt(j/10)
 if(j%2)shide(g,...p,clamp(w*.2,.65,1.35));else cyl(g,0xe6b253,p[0],p[1]-.26,z,.105,.52,.046,10)}
}
function paper(g,x,y,z,k=1,i=.6){
 let p=group(g,x,y,z);p.scale.setScalar(k);sway(p,.048,'z',i*1.63)
 line(p,black,[0,0,0],[0,-.14,0])
 oval(p,source(p,0,-.39,0,i),0,-.39,0,.219,.302,.219,null,20)
 for(let y of [-.11,-.665])cyl(p,ink,0,y,0,.131,.082)
 for(let j=-3;j<=3;j++)ring(p,0xbf6b32,0,-.39+j*.062,0,.22*sqrt(1-(j*.205)**2),.006)
 for(let s of sides)oval(p,red,0,-.39,.217*s,.077,.082,.008)
}
function torii(g,x,y,z,k,main=false){
 let p=group(g,x,y,z);p.scale.setScalar(k)
 for(let s of sides){
 line(p,verm,[s*2.3,0,0],[s*2.05,5.66,0],.303,.258,28)
 cyl(p,coal,2.284*s,.41,0,.351,.82,.321,24);ring(p,brass,2.26*s,.8,0,.328,.025)
 cyl(p,rock,2.3*s,.085,0,.423,.17);cyl(p,coal,2.05*s,5.55,0,.38,.12)
 obstacle(x+2.26*s*k,z,.69*k,.69*k,y,y+5.7*k,'鸟居柱')
 }
 box(p,verm,0,4.62,0,6.18,.28,.255)
 for(let i=-14;i<=14;i++){
 let a=i/14,b=.34*a**4
 for(let [c,y,h,d] of [[verm,5.69,.28,.57],[black,5.94,.28,.73],[slate,6.1,.07,.8]])
 box(p,c,i*.247,y+b,0,.264,h,d,[0,0,.36*a**3])
 }
 box(p,verm,0,5.1,0,.43,.96,.21)
 if(main){sign(p,'星見宮',0,5.12,.334,.557,1.161,'#fbd271',ink,true);rope(p,0,4.42,0,4.32,.095)}
 else box(p,gold,0,5.17,.28,.36,.58,.04)
}
function roof(g,x,y,z,w,d,rise,shrine=false){
 let n=Math.ceil(w/.2)
 for(let i=0;i<n;i++){
 let u=(i+.5)/n*2-1,a=x+u*w/2
 for(let s of sides){
 let prev
 for(let j=0;j<=6;j++){
 let v=j/6,b=y+rise*(1-v)**1.65+(u**6)*min(.49,w*.047)*(.5+v*.5),p=[a,b,z+v*d*s*.5]
 if(j){let len=hypot(p[1]-prev[1],p[2]-prev[2])
 box(g,slate,...blend(p,prev,.5),w/n+.014,.14,len+.046,[Math.atan((prev[1]-p[1])/(p[2]-prev[2])),0,0])
 line(g,tile,[prev[0],prev[1]+.095,prev[2]],[p[0],p[1]+.095,p[2]],.058)
 }
 prev=p
 }
 box(g,wood,a,prev[1]-.17,prev[2],w/n+.018,.24,.24)
 box(g,cedar,a,prev[1]-.157,prev[2]+.12*s,w/n+.013,.085,.041)
 }
 }
 cyl(g,slate,x,y+rise+.141,z,.175,w+.25,.175,16,[0,0,P/2])
 if(shrine){
 for(let i=-2;i<=2;i++)cyl(g,brass,x+i*.68,y+rise+.34,z,.112,1.31,.112,12,[P/2,0,0])
 for(let s of sides)for(let v of sides){
 box(g,cedar,x+s*w*.363,y+rise+.27,z,.157,.18,3.48,[v*.76,0,0])
 box(g,gold,x+s*w*.363,y+rise+1.35,z+v*1.136,.171,.195,.24,[-v*.76,0,0])}
 }
}
function guardian(g,x,y,z,fox=false,k=1,porcelain=false){
 let p=group(g,x,y,z);p.scale.setScalar(k)
 let c=porcelain?rice:rock,b=porcelain?0xdf9158:stone
 if(!porcelain){slab(p,stone,0,.12,0,.94,.24,.86,12);slab(p,rock,0,.38,0,.73,.41,.76);slab(p,stone,0,.65,0,.91,.16,.9,12)}
 let Y=porcelain?0:.73
 if(fox){stoneFox(p,x,Y,c,porcelain);if(!porcelain)obstacle(x,z,.92*k,.85*k,y,y+2*k,'守像');return}
 oval(p,c,0,Y+.34,-.08,.254,.38,.27);oval(p,c,0,Y+.64,.045,.228,.325,.21)
 for(let s of sides){oval(p,c,s*.145,Y+.27,.174,.086,.29,.115);oval(p,c,s*.15,Y+.068,.213,.116,.069,.136)
 oval(p,c,s*.191,Y+.229,-.141,.146,.21,.186)}
 if(!fox)for(let i=0;i<13;i++)oval(p,b,.29*cos(i*.485),Y+.95+.28*sin(i*.485),-.025,.128,.148,.156)
 oval(p,c,0,Y+.935,.117,fox?.261:.32,.256,.247,null,18)
 for(let s of sides){
 cyl(p,c,.171*s,Y+1.146,.106,.124,fox?.308:.174,.014,10,[0,0,-s*.27])
 oval(p,ink,.111*s,Y+.957,.341,.061,.021,.018,[0,0,.18*s])
 if(!fox)oval(p,b,s*.121,Y+1.031,.333,.118,.05,.051,[0,0,s*.27])
 }
 oval(p,c,0,Y+.86,.333,.142,.093,.131);oval(p,ink,0,Y+.894,.444,.056,.043,.044)
 oval(p,red,0,Y+.605,.239,.214,.2,.049)
 ring(p,red,0,Y+.704,.05,.23,.035);oval(p,gold,0,Y+.622,.29,.048,.053,.041)
 wire(p,c,[[0,Y+.117,-.22],[.24,Y+.33,-.39],[.31,Y+.72,-.34],[.23,Y+.84,-.22]],.095)
 if(!porcelain)obstacle(x,z,.92*k,.85*k,y,y+2*k,'守像')
}
function sacred(){
 let g=H.groups.shrine
 torii(g,9,0,13.84,1,true)
 slab(g,rock,12.86,1.39,13.75,.726,2.78,.78,12)
 sign(g,'星見宮',12.86,1.53,14.14,.441,1.97,'#352737',rock,true)
 obstacle(12.86,13.75,.78,.81,0,3,'社名石')
 for(let s of sides)lantern(g,9+s*2.39,0,10.93,1.05,.012)
 for(let z of [8.24,1.95,-3.24]){
 let y=stairY(z)
 for(let s of sides)cyl(g,wood,9+2.17*s,y+1.92,z,.064,3.84)
 wire(g,bark,[[6.83,y+3.83,z],[9,y+3.46,z],[11.17,y+3.83,z]],.021)
 for(let j=-3;j<=3;j++)paper(g,9+j*.566,y+3.47+.218*(j/3)**2,z,.86,.15+y*.19)
 }
 let p=group(g,9,high,-11.73)
 obstacle(9,-12.05,5.28,4.72,high,8,'社殿')
 slab(p,stone,0,.148,0,5.63,.296,4.45,14)
 box(p,verm,0,.456,0,5.35,.32,4.36);box(p,wood,0,.658,0,5.68,.12,4.5)
 for(let s of sides){
 box(p,wine,s*2.37,1.99,0,.17,2.77,4.19)
 for(let z of [-2,0,2]){cyl(p,verm,s*2.41,1.99,z,.172,2.89)
 for(let j=0;j<3;j++)box(p,j===1?cedar:verm,s*2.41,3.06+j*.161,z,.49+j*.224,.152,.49+j*.241)}
 for(let j=0;j<8;j++)box(p,verm,s*(.994+j*.171),1.89,2,.072,2.41,.15)
 for(let y of [.85,1.43,2.79])box(p,wood,s*1.69,y,2,1.62,.115,.2)
 paper(p,s*2.18,3,2.46,1.13,.78)
 }
 box(p,wood,0,1.98,-2,4.89,2.77,.23)
 box(p,verm,0,3,2.2,5.47,.281,.31);box(p,oak,0,3.34,0,5.8,.222,4.93)
 roof(p,0,3.54,.34,6.59,5.76,1.75,true)
 roofArea(5.7,-14.26,12.29,-8.49,high+3.43)
 rope(p,0,2.95,2.5,4.65,.135)
 box(p,wood,0,1.015,1.15,2,.61,.76)
 cyl(p,metal,0,1.91,1.1,.44,.086,.44,32,[P/2,0,0]);ring(p,gold,0,1.91,1.16,.456,.044,[0,0,0])
 for(let s of sides){shide(p,s*.66,2,1.3);oval(p,peach,s*.51,1.429,1.39,.11,.113,.113)}
 let bell=H.props.bell=group(g,9,high+2.53,-9.045)
 oval(bell,brass,0,-.083,0,.21,.203,.21);ring(bell,gold,0,-.116,0,.219,.027)
 for(let i=0;i<29;i++)cyl(bell,[red,rice,0x4566a1,peach][i%4],0,-.276-i*.062,0,.052,.076)
 cyl(bell,gold,0,-2.14,0,.124,.32,.052)
 box(g,wood,9,high+.376,-8.73,1.94,.75,.719)
 for(let i=0;i<15;i++)box(g,cedar,8.08+i*.132,high+.786,-8.73,.064,.083,.686)
 for(let y of [.095,.647])box(g,oak,9,high+y,-8.352,2.03,.093,.08)
 sign(g,'奉 納',9,high+.387,-8.33,.63,.325)
 obstacle(9,-8.74,2.02,.796,high,high+.85,'赛钱箱')
 for(let s of sides)guardian(g,9+s*2.49,high,-7.76,false,.96)
 for(let i=0;i<9;i++){
 let x=5.48+(i%3)*.68,y=high+.36+floor(i/3)*.71
 cyl(g,rice,x,y,-11.58,.326,.697,.33,20)
 for(let k of sides)ring(g,oak,x,y+.247*k,-11.58,.333,.029)
 sign(g,['月桂','紅葉','秋星'][i%3],x,y,-11.23,.45,.31,i%2?'#a62c22':'#222338',rice)
 }
 obstacle(6.15,-11.58,2.08,.68,high,6,'酒樽')
 let o=H.props.omikuji=group(g,11.83,high,-6.34)
 for(let s of sides)box(o,wood,.796*s,.849,0,.099,1.71,.13)
 for(let i=0;i<3;i++){
 box(o,bark,0,.65+i*.41,0,1.65,.032,.039)
 for(let j=0;j<17;j++){
 let x=-.727+j*.09,y=.65+i*.41+rnd(-.031,.031)
 box(o,rice,x,y,0,.064,.16,.07,[.15,0,rnd(-.47,.48)])
 for(let s of sides)box(o,white,x+.022*s,y,.018,.083,.142,.042,[.36,0,s*.76])
 }}
 obstacle(11.83,-6.34,1.71,.17,high,5,'神签')
 // The water pavilion opens onto the votive plaques.
 let h=group(g,2.3,high,-6.18)
 for(let x of [-1.59,1.59])for(let z of [-1.29,1.29]){cyl(h,wood,x,1.44,z,.104,2.88);obstacle(2.3+x,-6.18+z,.21,.21,high,6,'手水舍柱')}
 roof(h,0,2.94,0,3.91,3.32,1.01);roofArea(.34,-7.84,4.26,-4.52,6.1)
 paper(h,1.53,2.79,-.97,.91,.69)
 slab(h,rock,-.56,.427,0,1.61,.856,1.75,12)
 for(let s of sides){box(h,stone,-.56+.73*s,.871,0,.135,.14,1.64);box(h,rock,-.56,.871,.77*s,1.47,.14,.117)}
 box(h,aqua,-.56,.899,0,1.4,.044,1.46)
 obstacle(1.74,-6.18,1.59,1.73,high,4.23,'水盆')
 let bamboo=0x90a142
 cyl(h,bamboo,-1.29,1.1,-.33,.081,.91)
 line(h,bamboo,[-1.42,1.521,-.33],[-.73,1.433,-.33],.074)
 wire(h,[0x99ecff,9],[[-.72,1.42,-.33],[-.577,1.324,-.33],[-.51,.93,-.33]],.021)
 for(let j=0;j<4;j++){
 let z=.096+j*.168;line(h,oak,[-.55,1.014,z],[.39,.967,z],.018);vessel(h,-.488,.976,z,.079,cedar)
 }
 for(let j=0;j<28;j++)burst(h,choose([rice,peach,red,0xff92ba,0x936ad8]),rnd(-1.1,-.05),.937,rnd(-.68,.6),rnd(.061,.115))
 fall(h,-.6,.942,0,.61,.61,9);lantern(g,4.61,high,-5.29,.929,.62)
 buildEma()
 let a=H.groups.inari
 for(let z of [-5.35,-6.93,-8.26,-9.42,-10.46]){
 torii(a,14,high,z,.446)
 for(let s of sides){
 let x=14+1.44*s;line(a,black,[x,high,z],[x,high+2.48,z],.027)
 let flag=group(a,x,high+2.31,z);sway(flag,.069)
 box(flag,red,0,-.758,0,.433,1.516,.024)
 sign(flag,'奉納稲荷',0,-.75,.018,.38,1.29,'#fff2d3',red,true)
 }}
 for(let j=0;j<13;j++)slab(a,rock,14,high,-4.72-j*.72,1.89,.064,.794)
 let f=group(a,14,high,-13.78)
 box(f,verm,0,1.25,0,2.284,2.49,1.6);box(f,ink,0,1.53,.806,1.516,1.367,.085)
 box(f,0x652f24,0,1.52,.862,1.49,1.344,.023)
 for(let i=-4;i<=4;i++)box(f,brass,i*.156,1.52,.882,.018,1.32,.022)
 box(f,wood,0,1.073,.973,1.39,.103,.456)
 ring(f,gold,0,1.667,.943,.283,.044,front,48)
 cyl(f,[0xffdb88,40],0,1.667,.938,.263,.031,.263,40,[P/2,0,0])
 cyl(f,brass,0,1.248,.942,.102,.251,.057)
 for(let s of sides){
 let a=group(f,s*.752,1.557,.901,-s*.419)
 for(let i=0;i<5;i++)box(a,verm,-s*i*.083,0,0,.041,1.412,.054)
 for(let j of [-.65,-.34,.12,.65])box(a,wood,-s*.164,j,0,.386,.058,.08)
 vessel(f,.266*s,1.136,1.033,.089)
 }
 roof(f,0,2.73,.03,3.16,2.97,1.129)
 roofArea(12.4,-15.27,15.6,-12.25,high+2.68)
 for(let j=0;j<3;j++)box(f,j===2?verm:wood,0,.138+j*.26,1.19-.153*j,2.62,.274,.834)
 for(let s of sides){guardian(a,14+s*.976,high,-11.88,true,.735);paper(f,s*.93,2.55,.97,.766,.87)
 vessel(f,s*.45,.837,1.102,.092);oval(f,rice,s*.469,.91,1.102,.097,.07,.097)}
 for(let j=-4;j<=4;j++)guardian(a,14+.255*j,high+.528,-12.424,true,rnd(.127,.188),true)
 for(let j of sides)box(a,peach,14+.27*j,high+.314,-12.225,.237,.094,.162)
 obstacle(14,-13.61,2.59,2.85,high,6,'狐祠')
 lantern(a,12.97,high,-10.97,.79,.81)
 let tiny=group(a,-.09,high,-5.08);box(tiny,rock,0,.493,0,.79,.987,.78);box(tiny,ink,0,.62,.397,.43,.49,.02);roof(tiny,0,1,0,1.17,1.1,.49)
}
function buildEma(){
 let rack=group(H.groups.shrine,4.69,high,-8.72,.34),slots=[],mine=[],all=[]
 for(let s of sides)box(rack,wood,1.83*s,1.155,0,.13,2.31,.19)
 roof(rack,0,2.27,0,4.15,.93,.41)
 obstacle(4.69,-8.72,3.72,1.3,high,5.7,'绘马架')
 for(let j=0;j<4;j++){
 let y=2.05-j*.426
 box(rack,oak,0,y,0,3.67,.091,.13)
 for(let i=0;i<12;i++){
 let x=(i-5.5)*.291,isMine=j===1
 let p=group(rack,x,y,.116)
 cyl(rack,brass,x,y,.108,.021,.143,.021,8,[P/2,0,0])
 for(let s of sides)line(p,wine,[0,0,0],[s*.069,-.148,0],.007)
 let shape=new T.Shape()
 shape.moveTo(0,-.099);shape.lineTo(.117,-.163);shape.lineTo(.117,-.359);shape.lineTo(-.117,-.359);shape.lineTo(-.117,-.163);shape.closePath()
 add(p,geo('ema',()=>new T.ExtrudeGeometry(shape,{depth:.019,bevelEnabled:false})),isMine?0xffe1a4:choose([0xc0804a,0xac632e,0xe1a161]))
 let tex=canvasMap((ctx,w,h)=>{
 ctx.fillStyle='#642d25';ctx.textAlign='center'
 if(isMine){
 for(let a=0;a<4;a++)for(let b=0;b<8;b++){ctx.fillStyle=choose(['#52332a','#2f1e27','#855c41']);ctx.fillRect(21+a*32+rnd(-4,4),56+b*14,rnd(3,19),rnd(2,6))}
 ctx.fillStyle='#e1930a';ctx.beginPath();ctx.moveTo(144,160);ctx.arc(144,160,21,-2.74,-.43);ctx.fill();ctx.fillRect(142,157,4,13)
 }else if(i%3===0){ctx.font='bold 40px "Yu Mincho",serif';ctx.fillText('星 願',86,140);ctx.fillStyle='#de2319';ctx.fillText('★',89,92)}
 else{
 ctx.fillStyle=i%2?'#fff6d8':'#e87932';ctx.beginPath();ctx.moveTo(32,65);ctx.lineTo(78,89);ctx.lineTo(133,61);ctx.lineTo(145,123);ctx.lineTo(86,166);ctx.lineTo(26,121);ctx.fill()
 ctx.fillStyle='#412333';for(let x of [59,111]){ctx.beginPath();ctx.arc(x,115,11,0,P);ctx.stroke()}ctx.fillRect(81,128,10,7)
 ctx.fillStyle='#e33626';ctx.font='27px serif';ctx.fillText('★',142,165)}
 },180,200)
 let face=print(p,tex,0,-.229,.021,.234,.26)
 if(isMine){slots.push({pos:world(face).toArray(),yaw:.34,width:.234,height:.26});p.visible=false;face.userData.slot=i;mine.push(face)}
 all.push(p)
 }}
 let still=false
 H.ema={slots,rack,all,setMine(n){mine.forEach((o,i)=>o.parent.visible=i<n)},still(v){still=v},pick(x,y){
 let r=new T.Raycaster(),b=canvas.getBoundingClientRect();r.layers.enable(1);r.setFromCamera({x:(x-b.x)/b.width*2-1,y:1-(y-b.y)/b.height*2},camera)
 return r.intersectObjects(mine.filter(o=>o.parent.visible),false)[0]?.object.userData.slot??null}}
 tick(t=>all.forEach((p,i)=>{p.rotation.z=still?0:(.044+.28*gustAt(t-1))*sin(2*t+.17*i)+ (H.ema.tilt||0);p.rotation.x=still?0:.085*cos(2*t+i*.93)}))
}

