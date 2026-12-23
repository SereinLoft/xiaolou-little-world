'use strict'
function animal(){
 let root=group(H.groups.life),body=group(root),head=group(root),tail=group(root),legs=[],ears=[],eyes=[],closed=group(head),mouth=group(head),
 fur=0xfff8ea,pink=0xff9090,orange=0xf08536,dark=0x32272e
 oval(body,[fur,16],0,0,0,.127,.139,.231,null,32)
 oval(body,fur,0,-.017,.128,.111,.132,.128,null,22)
 oval(head,[fur,15],0,0,0,.153,.134,.139,null,40)
 oval(head,fur,0,-.044,.061,.147,.085,.094,null,30)
 for(let s of sides){
 let ear=group(head,s*.094,.072,-.012);ears.push(ear)
 let c=s<0?orange:dark
 cyl(ear,c,0,.062,0,.074,.169,.005,32,[.068,0,-s*.236])
 cyl(ear,pink,0,.062,.019,.055,.125,.008,20,[.061,0,-s*.236])
 oval(ear,fur,-s*.018,.024,.054,.037,.027,.014)
 let eye=group(head,s*.065,-.003,.124,s*.376);eyes.push(eye)
 let w=.029,h=.031
 oval(eye,0x362030,0,.001,0,w*1.12,h*1.11,.011,[0,0,s*.125],24)
 oval(eye,0xb3cb52,0,0,.003,w*.89,h*.94,.011,null,24)
 oval(eye,0x23172c,0,.001,.012,w*.48,h*.92,.007,null,20)
 oval(eye,[white,12],-.006,.009,.019,.006,.006,.004)
 oval(eye,white,.008,-.007,.019,.003,.003,.003)
 wire(closed,ink,[[s*.039,0,.139],[s*.066,-.012,.135],[s*.091,-.002,.113]],.004,9)
 for(let j=0;j<3;j++)wire(head,0xf1e4d9,[[s*.071,-.044-j*.008,.144],[s*.161,-.038-j*.014,.157],[s*.244,-.028-j*.023,.139]],.0016,8,4)
 oval(head,fur,s*.028,-.048,.135,.056,.036,.039,null,24)
 wire(head,0x774237,[[0,-.052,.175],[.021*s,-.065,.172],[.037*s,-.061,.164]],.0028,7)
 for(let j of sides){
 let leg=group(root,.076*s,.209,.139*j)
 oval(leg,fur,0,-.079,0,.043,.116,.051,null,18)
 oval(leg,fur,0,-.177,.022,.048,.034,.062,null,20)
 legs.push({s,j,leg})
 }
 }
 oval(head,pink,0,-.039,.176,.022,.015,.013,null,20)
 oval(mouth,0x652b40,0,-.092,.149,.049,.047,.027)
 oval(mouth,pink,0,-.111,.178,.036,.024,.016)
 let plume=group(tail),upright=group(tail),wrap=group(root)
 for(let i=0;i<13;i++){
 let a=i/12,c=floor(i/2)%2?dark:orange
 for(let [p,x,y,z] of [[plume,-.197*sin(a*P),.02,.442*a],[upright,-.084*a,.476*a,-.13*sin(a*P)+.025*a]])oval(p,c,x,y,z,.039,.05,.052,null,14)
 }
 let sleeping=new T.CatmullRomCurve3([[-.09,.081,-.149],[-.194,.066,-.13],[-.23,.061,.021],[-.153,.056,.183],[.012,.054,.229],[.131,.064,.192],[.173,.085,.14]].map(p=>V(...p)))
 for(let i=0;i<26;i++){
 let c=floor(i/4)%2?dark:orange,p=sleeping.getPoint(i/26),q=sleeping.getPoint((i+1)/26)
 line(wrap,c,p.toArray(),q.toArray(),.041,.041,12)
 oval(wrap,c,...q.toArray(),.041,.04,.041,null,14)
 }
 let longPaws=group(root)
 for(let s of sides){
 let z=.127+s*.079
 sweep(longPaws,fur,[[-.048,.162,.109,.05],[-.229,.143,z,.045],[-.348,.144,z,.038],[-.467,.14,z,.037]],17,12)
 oval(longPaws,fur,-.467,.14,z,.062,.042,.046,null,24)
 for(let k of [-1,0,1])oval(longPaws,fur,-.501,.144,z+.023*k,.032,.031,.016,null,16)
 }
 let lapTail=group(root)
 let path=new T.CatmullRomCurve3([[0,.142,-.152],[-.021,.12,-.292],[-.089,.038,-.372],[-.152,-.12,-.437],[-.221,-.223,-.398],[-.207,-.245,-.312]].map(x=>V(...x)))
 for(let i=0;i<19;i++){
 let a=path.getPoint(i/19),b=path.getPoint((i+1)/19),c=floor(i/3)%2?dark:orange
 line(lapTail,c,a.toArray(),b.toArray(),.038,.038,12);oval(lapTail,c,...b.toArray(),.038,.038,.038,null,12)
 }
 function pose(t,act='watch',d=0,inLap=false){
 let curl=['sleep','curl','lap','yawn','groom'].includes(act),sit=false,
 walking=act==='walk'||act==='hide',stretch=act==='stretch',lap=act==='lap',breath=.005*sin(2.96*t)
 let tilt=act==='lookBack'?-1.42:act==='watch'?.2*sin(t*.9):0
 let h=curl?.13:sit?.266:stretch?.19:.266
 body.position.set(0,h+breath,sit?-.061:0);body.rotation.x=sit?-.846:stretch?.447:0
 body.scale.set(curl?1.17:1,curl?.844:1,stretch?1.16:1)
 head.position.set(curl&&!lap?.046:0,(curl?.174:sit?.477:stretch?.161:.392)+breath,stretch?.254:sit?.091:.189)
 head.rotation.set(act==='yawn'?-.887:lap?-.723:curl?.194:.047+.058*sin(1.37*t),tilt+(curl&&!lap?-.24:0),.046*sin(t*1.49),'XYZ')
 let asleep=curl||mod(t,5.32)>5.14
 if(act==='groom'){head.position.set(.075,.326+breath,.195);head.rotation.set(.76+.217*sin(t*6),.12,-.28)}
 if(act==='reach'||act==='fish')head.rotation.x=.61+.13*sin(3*t)
 eyes.forEach(e=>e.visible=!asleep);closed.visible=asleep;mouth.visible=act==='yawn'
 for(let [i,e] of ears.entries())e.rotation.z=.099*sin(t*2+i)*ramp(.76,1,sin(t*1.59))
 for(let {s,j,leg} of legs){
 let angle=U*d/.394+(s*j>0?P:0)
 leg.position.x=.076*s;leg.rotation.set(0,0,0,'XYZ')
 leg.position.y=.208+(walking?.028*max(0,-sin(angle)):0)
 leg.position.z=j*.139+(stretch&&j>0?.132:0)
 leg.rotation.x=walking?.513*cos(angle):stretch&&j>0?-.93:curl?-.48:0
 if(act==='groom'&&j>0&&s>0){leg.rotation.x=-1.52+.27*sin(t*6);leg.position.y+=.061}
 if(act==='reach'&&j>0&&s>0)leg.rotation.x=-1.19+.34*sin(t*5.2)
 leg.visible=!curl||j>0
 }
 tail.position.set(0,walking?.236:.035,-.191);tail.rotation.y=.126*sin(t*1.67);plume.visible=!walking;upright.visible=walking
 wrap.visible=!inLap&&(act==="sleep"||act==="curl");longPaws.visible=inLap&&stretch;lapTail.visible=inLap;tail.visible=!inLap
 if(wrap.visible){
 tail.visible=false;legs.forEach(l=>l.leg.visible=false)
 body.position.set(-.046,.118,-.074);body.scale.set(1.335,.906,.807)
 body.rotation.set(.081,-.88,0);head.position.set(.096,.184+breath,.087)
 head.rotation.set(.431,-.646,-.093,'YXZ')
 }else body.rotation.y=0
 if(inLap){
 let yawn=act==='yawn'
 lapTail.rotation.y=.041*sin(t*1.8)
 body.scale.set(1,stretch?.96:.84,stretch?1.11:1.05)
 body.position.set(0,(stretch?.167:.116)+breath,-.018)
 body.rotation.x=stretch?.214:.066
 head.position.set(-.01,(stretch?.136:.206)+breath,stretch?.207:.209)
 head.rotation.set(stretch?-1.067:yawn?-1.174:-.968,1.33,.38,'YXZ')
 eyes.forEach(e=>e.visible=false);closed.visible=true
 for(let {leg,s,j} of legs){
 leg.visible=j>0&&!stretch;leg.position.set(.105*s,.131,.122)
 leg.rotation.set(stretch?-1.4:-.94,stretch?-1.32:-.88,0,'YXZ')
 if(yawn&&s>0){leg.rotation.set(-2.318,2.54,0,'YXZ');leg.position.set(.005,.142,-.007)}
 }
 }else for(let {s,leg} of legs){leg.position.x=.076*s;leg.rotation.y=0}
 }
 pose(0)
 return {root,head,body,pose}
}
function bird(crow){
 let root=group(H.groups.life),head=group(root),breast=group(root),wings=[],eyes=[],base=crow?[0x1d1c30,25]:0xb97642,feather=crow?[0x313452,25]:0x79472d,
 belly=crow?[0x242139,25]:0xffe7c7
 root.scale.setScalar(crow?1:.56)
 oval(breast,base,0,.174,-.03,crow?.097:.117,crow?.116:.138,crow?.217:.188,[.34,0,0],28)
 oval(breast,belly,0,.143,.058,crow?.093:.109,.108,.126,null,24)
 oval(head,base,0,0,0,.11,.108,.108,null,32)
 let jaw=group(head,0,-.026,.082)
 if(crow){
 oval(head,base,0,.031,.018,.099,.09,.083,[.155,0,0],32)
 sweep(head,[0x29273d,25],[[0,.004,.05,.054],[0,.008,.124,.045],[0,.006,.19,.034],[0,-.003,.236,.024],[0,-.024,.279,.012],[0,-.049,.291,.002]],22,20,.868)
 sweep(jaw,0x1d192a,[[0,.01,-.028,.039],[0,-.007,.046,.037],[0,-.012,.132,.025],[0,-.012,.194,.002]],18,18,.514)
 oval(jaw,0x873143,0,.007,.109,.023,.005,.055,null,16)
 for(let i=0;i<11;i++)oval(breast,feather,.058*sin(i*2.4),.196+.021*cos(i),.143,.022,.062,.017,[.32,0,.35*sin(i)],12)
 }else{
 line(head,coal,[0,-.012,.09],[0,-.023,.178],.035,.002,14)
 oval(head,black,0,-.075,.075,.057,.049,.039)
 }
 for(let s of sides){
 if(!crow){
 oval(head,rice,s*.066,-.031,.047,.052,.055,.064)
 oval(head,black,s*.106,-.036,.042,.012,.025,.023)
 }
 let eye=group(head,s*.071,.012,.079,s*.688);eyes.push(eye)
 oval(eye,0x161325,0,0,0,.021,.023,.013,null,20)
 oval(eye,[white,12],-.004,.005,.012,.005,.006,.003)
 line(root,ink,[s*.038,.102,.016],[s*.046,.018,.058],.011)
 for(let j=-1;j<=1;j++)line(root,ink,[s*.046,.013,.058],[s*.046+j*.022,.01,.107],.005)
 let wing=group(root,s*.082,.235,.009);wings.push(wing)
 oval(wing,feather,.016*s,-.046,-.074,crow?.036:.047,.084,crow?.204:.17,[-.24,0,0],24)
 for(let i=0;i<7;i++)oval(wing,i%2?base:feather,.039*s,-.046+i*.012,-.123+i*.016,.023,.019,crow?.218:.168,[-.184+i*.013,0,0],14)
 let flight=group(wing)
 for(let i=0;i<10;i++)oval(flight,i%2?feather:base,s*(.206-.009*i),0,-.143+i*.028,.304-i*.009,.018,.039,[0,s*(.49-i*.064),0],16)
 wing.spread=flight
 }
 for(let i=-2;i<=2;i++)oval(breast,feather,i*.027,.099,crow?-.346:-.247,.032,.02,crow?.224:.116,[-.046,i*.134,0],16)
 function pose(t,act='perch',phase=0){
 let h=act==='hunch',f=act==='takeoff',peer=act==='peer'
 let u=t+phase,k=act==='peck'?.51-.49*cos(9.64*u):0,preen=act==='preen',shake=act==='shake'
 root.userData.action=act
 let puff=crow&&S.rain>.42
 breast.scale.set(puff?1.4:1,puff?1.27:1,puff?.876:1)
 if(crow)root.scale.set(.823,.81,.85)
 head.position.set(0,(h?.218:(crow?.323:.303)+.008*sin(3*u))-.175*k-(preen?.068:0),h?.055:.101+.127*k)
 head.rotation.set(h?.224:preen?.38+.23*sin(17*t):k*1.08+(peer?.38:.053*sin(4*u)),preen?1.91+.21*sin(14*u):h?.02:peer?.6:.77*Math.tanh(2.9*sin(u*2.66)),h?0:peer?-.4:.23*sin(u*4.26))
 if(crow){
 if(peer)head.rotation.set(.224,-.173,-.087)
 if(phase&&peer)head.position.y=.282
 if(h)head.position.set(0,.27,.13)
 if(act==='caw')head.rotation.x=-.226
 }
 jaw.rotation.x=f||act==='caw'?.472:0
 for(let [j,b] of wings.entries()){
 if(crow)b.position.y=puff?.221:.193
 b.position.x=(j?1:-1)*(puff?.121:.082);b.spread.visible=f||shake;b.spread.scale.x=shake?.53:1
 b.rotation.x=crow&&!f?-.094:0
 b.rotation.z=(j?1:-1)*(f?.416+.974*sin((crow?17:32)*t+phase):shake?.65+.5*sin(48*u):preen?.4:.074*sin(4*u))
 }
 for(let a of eyes)a.scale.y=h||mod(t,4.1)>4?.074:1
 }
 pose(0);return {root,head,pose}
}
function fish(g,c){
 let p=group(g),tail=group(p,0,0,-.212),mouth=group(p,0,.008,.269)
 oval(p,c,0,0,0,.094,.096,.278,null,28)
 for(let s of sides){
 oval(p,black,.053*s,.039,.205,.013,.013,.017);oval(p,white,.057*s,.043,.217,.005,.005,.005)
 oval(p,rice,.118*s,0,.041,.043,.009,.091,[0,-.77*s,0],14,water)
 oval(tail,c,0,.045*s,-.082,.017,.046,.126,[.53*s,0,0],16)
 }
 ring(mouth,0xf89a61,0,0,0,.033,.009,front);oval(mouth,wine,0,0,0,.03,.03,.003)
 return {p,tail,mouth}
}
function residents(){
 let cat=animal(),fox=whiteFox(),c=cat.root,f=fox.root
 f.scale.setScalar(1.18)
 let fallen=group(H.groups.life);leaf(fallen,0,0,0,.106,0,false,.11,0xeb622c)
 tick(t=>{let v=mod(t,104)-54.8;fallen.visible=!catMode.act&&!catMode.path&&S.rain<.4&&S.night<.57&&v>=0&&v<6
 if(fallen.visible){fallen.position.copy(c.position).add(V(.169+.057*sin(7*v),.04+.61*(1-ramp(0,1.93,v))-.158*ramp(1.94,3.34,v),.361+.21*ramp(2,6,v)));fallen.rotation.y=t*2.5}})
 let gaze=-100,shy=-100,target,catMode={},foxMode={},catHome=[-11.27,.846,-4.04],altar=[14,3.274,-11.43]
 H.cat={...cat,notice(p){if(S.t-gaze>3.8&&!catMode.pos&&!catMode.figure&&!catMode.act){gaze=S.t;target=p}},goTo(id){let near=H.closest(c.position.toArray());catMode={path:[c.position.toArray(),...H.pathTo(near,id)],at:S.t}},curlAt(pos,yaw=0){catMode={pos,yaw,act:'sleep'}},lap(figure){catMode={figure,act:'lap'}},act(act){catMode.act=act},release(){catMode={}},place(pos,yaw,act){catMode={pos,yaw,act}}}
 H.fox={...fox,notice(){if(S.t-shy>8&&!foxMode.act)shy=S.t},act(act,portrait=0){foxMode={act,portrait,at:S.t}},release(){foxMode={}}}
 tick(t=>{
 let slot=catMode.figure,act=catMode.act||'sleep',a=catMode.pos||catHome,yaw=catMode.yaw??.566,d=0
 if(slot){
 slot.updateWorldMatrix(true,false)
 a=slot.localToWorld(V(-.014,.153,.266)).toArray();yaw=slot.rotation.y+1.47;c.scale.setScalar(.548)
 }else{
 c.scale.setScalar(1)
 let path=catMode.path
 if(!path&&!catMode.pos&&!catMode.act)({a,yaw,d,act}=outing(t,catHome))
 if(path){
 if(catMode.path)d=max(0,t-catMode.at)*.48
 let sample=H.along(path,d);a=sample.pos;yaw=sample.yaw;act=sample.done?(catMode.act||'watch'):'walk'
 }
 }
 let noticed=t>=gaze&&t<gaze+2.5&&!slot&&!catMode.act&&!catMode.path
 c.position.set(...a);c.rotation.y=yaw;cat.pose(t,noticed&&act!=='walk'?'watch':act,d,!!slot)
 if(noticed){let v=target.clone().sub(c.position);cat.head.rotation.y=clamp(mod(atan2(v.x,v.z)-yaw+P,U)-P,-1.29,1.29);cat.head.rotation.x=-.51}
 c.userData.action=noticed?'look':act
 let v=mod(t,97),age=t-shy,seen=age>=0&&age<7.8&&!foxMode.act
 let fa=foxMode.act||(S.rain>.46?'curl':S.night>.62?'sit':v>75&&v<87?'walk':v>34&&v<39?'lookBack':mod(v,24)>16&&mod(v,24)<19?'groom':'sit')
 let b=fa==='curl'?[14,3.274,-12.099]:S.night>.64?[13.628,3.274,-11.063]:altar
 f.position.set(...b);f.rotation.y=fa==='lookBack'?1.734:-.257+(foxMode.act?0:.793*(ramp(7,9,v)-ramp(27,29,v))-.69*(ramp(44,46,v)-ramp(62,64,v)))
 if(seen||fa==='walk'||fa==='hide'){
 let hide=seen||fa==='hide',s=seen?age:foxMode.act?t-foxMode.at:v-75
 let r=hide?ramp(0,1.56,s)-(seen?ramp(6.24,7.8,s):0):.5-.5*cos(s*P/6)
 let path=hide?[b,[14.97,3.27,-10.82]]:[b,[14,3.27,-8],[14,3.27,-6.62]]
 let p=travel(path,r);f.position.set(...p.a);f.rotation.y=p.yaw+(s>6?P:0);fa=hide&&r>.999?'sit':'walk'
 d=p.d
 }
 fox.pose(t,fa,d);f.userData.action=fa
 if(fa==='lookBack'&&foxMode.portrait){
 let [torso,neck,tilt]=[[2.365,-1.826,-.079],[-1.579,1.242,.126],[.548,.831,.04]][foxMode.portrait-1]
 if(foxMode.portrait===2&&S.night>.64)f.position.x+=.18
 f.rotation.y=torso;fox.head.rotation.y=neck;fox.head.rotation.z=tilt
 }
 })
 birdhouse([bird(true),bird(true)],Array.from({length:8},()=>bird(false)))
}
function wildlife(){
 let g=H.groups.life,fishes=Array.from({length:12},(_,i)=>fish(g,[[white,17],0xffbb24,0xff8028][i%3]))
 let state='',start=0
 H.koi={fishes,surface(){state='up';start=S.t},scatter(){state='apart';start=S.t},release(){state=''}}
 let ripple=group(g)
 for(let j=1;j<4;j++)ring(ripple,white,0,0,0,j*.116,.008,flat,48)
 tick(t=>{
 fishes.forEach(({p,tail,mouth},i)=>{
 let u=t*(.261-S.night*.127)+i*2.4,front=i<3,r=front?.47+i*.117:1.29+(i%4)*.55
 let x=sin(u)*r,z=cos(u)*r+(front?9.78:12.69)
 if(state==='apart'){let f=sin(P*clamp((t-start)/5.1));x+=sin(u)*1.12*f;z+=cos(u)*.78*f}
 if(i<3&&!state){let f=arc(mod(t,104),53,62);x=mix(x,-.127+.204*i,f);z=mix(z,7.997+.183*i,f)}
 let rise=i===0&&(state==='up'||!state&&mod(t,72)>69)
 p.position.set(x,rise?-.142:-.24-.138*(i%3),z);p.rotation.set(rise?-.994:.031,u+P/2,0,'YXZ')
 tail.rotation.y=.546*sin(6*t+i);mouth.scale.y=.75+.32*sin(6*t)
 if(i===0){ripple.visible=rise;ripple.position.set(x+.124*cos(u),.045,z-.124*sin(u));ripple.scale.setScalar(.78+.28*sin(t*3))}
 })
 })
 for(let j=0;j<3;j++){
 let a=fish(g,0xff3d20);a.p.scale.setScalar(.224)
 tick(t=>{let u=t*.75+j*2.13;a.p.position.set(-11.573+.227*sin(u),.746+.009*sin(t*2+j),3.103+.216*cos(u));a.p.rotation.y=u+P/2;a.tail.rotation.y=.51*sin(t*6)})
 }
 let turtle=group(g),tmode
 H.turtle={root:turtle,act(m){tmode=m},release(){tmode=null}}
 oval(turtle,0x57633e,0,.108,0,.184,.127,.237,null,22)
 for(let i=0;i<7;i++)oval(turtle,0x879645,.121*cos(i),.187,.151*sin(i),.066,.032,.078,null,9)
 oval(turtle,0x99a452,0,.114,.247,.079,.079,.109)
 for(let s of sides){oval(turtle,black,.046*s,.156,.311,.014,.014,.014);for(let j of sides)oval(turtle,0x80953a,s*.15,.036,.141*j,.061,.035,.078)}
 for(let i=0;i<10;i++){
 let x=4.12+.29*sin(i*4),h=1.26-i*.042
 wire(g,0x899036,[[4.51,0,8.73],[4.44,h*.66,8.73],[x,h,8.73+.19*sin(i)]],.012)
 oval(g,0xffe6ad,x+.054,h-.038,8.73+.19*sin(i),.033,.168,.038,[0,0,.66],10)
 }
 let dragon=group(g);line(dragon,red,[0,0,-.134],[0,0,.09],.009,.017)
 for(let s of sides)for(let j of sides){oval(dragon,metal,.091*s,0,.04*j,.103,.004,.026,[0,-.28*s*j,0],14,water);line(dragon,ink,[0,0,0],[.181*s,0,.061*j],.001)}
 tick(t=>{
 let pads=[[-2.31,9.052],[-1.31,10.93],[.604,11.53],[1.932,9.02]],n=mod(floor(t/27),4)
 let v=mod(t,27),slide=tmode==='slide'?1:tmode?0:ramp(12,13,v)*(1-ramp(20,22,v))
 turtle.visible=dragon.visible=S.night<.43&&S.rain<.4
 let a=pads[n],b=pads[(n+1)%4],step=tmode==='slide'?.53:tmode?0:ramp(12,22,v)
 let [x,z]=blend(a,b,step)
 turtle.position.set(x,.106+.014*sin(t*1.21+x)-.402*slide,z);turtle.rotation.set(.49*arc(v,12,13)-.48*arc(v,20,22),atan2(b[0]-a[0],b[1]-a[1])+.15*sin(3*t)*slide,0,'YXZ')
 let perches=[[1.932,.14,9.02],[4.12,1.26,8.73],[.604,.14,11.53],[3.373,.14,11.45]],j=mod(floor(t/6.1),4),r=ramp(2.2,6.1,mod(t,6.1)),w=sin(P*r)
 let p=blend(perches[j],perches[(j+1)%4],r)
 dragon.position.set(p[0]+sin(t*4)*w*.48,p[1]+w*(.57+.17*sin(t*6)),p[2]+cos(t*3)*.45*w)
 dragon.rotation.y=t*.26+sin(t*3)*w;dragon.scale.x=1-.31*w*(1+sin(79*t))
 })
}
H.buildLife=()=>{residents();wildlife()}

