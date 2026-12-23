'use strict'
const flat=[-P/2,0,0],front=[0,0,0],floorY=.68
function drawing(type){
 return geo('draw'+type,()=>canvasMap((ctx,w,h)=>{
 let star=type==='stars'||type==='phase'
 ctx.fillStyle=star?'#212950':'#fff3cf';ctx.fillRect(0,0,w,h)
 ctx.strokeStyle=star?'#edc675':'#b47442';ctx.lineWidth=6;ctx.strokeRect(12,12,488,488)
 if(type==='garden'){
 ctx.fillStyle='#afcfdc';ctx.fillRect(31,31,448,261);ctx.fillStyle='#a2bb66';ctx.fillRect(31,291,448,136)
 ctx.fillStyle='#5ecad4';ctx.beginPath();ctx.ellipse(194,356,144,55,0,0,U);ctx.fill()
 for(let i=0;i<82;i++){ctx.fillStyle=choose(['#fcb534','#df4127','#c64025']);ctx.beginPath();ctx.arc(rnd(40,214),rnd(101,227),rnd(7,22),0,U);ctx.fill()}
 ctx.fillStyle='#cd3015';for(let x of [270,397])ctx.fillRect(x,136,19,201)
 ctx.fillRect(235,174,208,16);ctx.fillRect(230,132,212,25);ctx.fillStyle='#3b2841';ctx.fillRect(221,120,236,17)
 }else if(star){
 ctx.translate(256,256);ctx.lineWidth=2
 for(let i=1;i<6;i++){ctx.beginPath();ctx.arc(0,0,i*43,0,U);ctx.stroke()}
 for(let i=0;i<360;i++){let a=rnd(0,U),r=rnd(0,218);ctx.fillStyle='#ffffcc';ctx.beginPath();ctx.arc(r*cos(a),r*sin(a),rnd(.7,3.1),0,U);ctx.fill()}
 for(let i=0;i<12;i++){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,217);ctx.stroke();ctx.rotate(P/6)}
 if(type==='phase')for(let i=0;i<7;i++){ctx.fillStyle='#fee5ac';ctx.beginPath();ctx.arc(-180+i*60,0,26,0,U);ctx.fill();if(i!==3){ctx.fillStyle='#1d2446';ctx.beginPath();ctx.arc(-180+i*60+(i-3)*7,0,25,0,U);ctx.fill()}}
 }else{
 for(let i=0;i<13;i++){ctx.beginPath();ctx.moveTo(52,61+i*32);ctx.lineTo(rnd(279,460),61+i*32);ctx.stroke()}
 ctx.fillStyle='#563548';ctx.font='58px "Yu Mincho",serif';ctx.fillText('月 見',67,117)
 }
 }))
}
function book(g,x,y,z,k=1){
 for(let s of sides){
 let r=[0,0,-.084*s]
 box(g,0x5b3940,x+s*.134*k,y,z,.268*k,.047*k,.33*k,r)
 box(g,rice,x+s*.134*k,y+.027*k,z,.26*k,.035*k,.32*k,r)
 print(g,drawing(s>0?'notes':'phase'),x+s*.134*k,y+.049*k,z,.241*k,.293*k,[-P/2,s*-.084,0])
 }
}
function instrument(g,x,y,z){
 let p=group(g,x,y,z)
 for(let s of [-1,0,1])line(p,cedar,[sin(s*2.1)*.391,0,cos(s*2.1)*.391],[0,1.29,0],.024,.046)
 oval(p,brass,0,1.24,0,.112,.105,.119)
 line(p,brass,[-.436,1.09,.261],[.52,1.69,-.32],.064,.129,22)
 line(p,gold,[.418,1.623,-.261],[.573,1.728,-.368],.147,.15,24)
 line(p,ink,[.564,1.73,-.355],[.58,1.732,-.371],.124)
}
function orrery(g){
 let a=group(g,-9,.68,-6.3)
 for(let [r,y,h,c] of [[.81,.062,.124,wood],[.756,.152,.063,brass],[.633,.251,.137,bark],[.49,.364,.091,gold],[.366,.514,.3,wood],[.54,.694,.096,brass]])cyl(a,c,0,y,0,r,h,r*.937,36)
 for(let i=0;i<12;i++){
 let p=group(a,0,0,0,U*i/12)
 oval(p,brass,0,.449,.423,.047,.219,.059,[0,0,.43])
 oval(p,blue,0,.254,.626,.028,.028,.025)
 }
 let b=group(a,0,1.689,0)
 oval(b,[0x76e3ff,9],0,0,0,.479,.479,.479,null,48)
 for(let i=0;i<17;i++){
 let y=(i-8)*.056
 ring(b,[i%3?0xa2faff:0xffea95,9],0,y,0,sqrt(.481**2-y*y),rnd(.004,.017),[P/2,0,0],48)
 }
 for(let j=0;j<5;j++){
 let r=.73+j*.115,p=group(b)
 ring(p,j%2?gold:brass,0,0,0,r,j===4?.038:.019,front,80)
 for(let i=0;i<60;i++){
 let v=i*U/60
 box(p,i%5?gold:rice,r*cos(v),r*sin(v),0,i%5?.04:.11,.011,.046,[0,0,v])
 if(i%12===0)oval(p,blue,r*cos(v),r*sin(v),.041,.03,.031,.025)
 }
 oval(p,j%2?gold:blue,r,0,0,.111,.111,.111,null,20)
 tick(t=>p.rotation.set(sin((t-69)*P/18)*(.95-j*.49),sin((t-69)*P/18)*sin(j*2.9)*1.5,t*(.064+j*.016)*(j%2?1:-1)+j))
 }
 for(let j=0;j<4;j++){
 let p=group(b)
 for(let i=0;i<54;i++){
 let v=rnd(0,U),r=rnd(.62,1.53),s=rnd(.005,.027)
 oval(p,choose([blue,[0xffeba8,9]]),r*cos(v),rnd(-1.23,1.25),r*sin(v),s,s,s,null,6)
 }
 tick(t=>{p.visible=!H.skylight;p.rotation.y=t*.051*(j+1);p.position.y=.126*sin(t+j);p.scale.setScalar(1+.6*ramp(0,1.3,mod(t,36))*(1-ramp(1.3,3,mod(t,36))))})
 }
 let stars=group(g,-9,2.78,-9.765)
 for(let i=0;i<62;i++){
 let x=rnd(-4.73,4.37),y=rnd(-1.38,1.718),s=rnd(.012,.041)
 oval(stars,blue,x,y,0,s,s,.008)
 oval(stars,blue,x,1.801,y+2.24,s,.012,s)
 }
 tick(t=>{stars.visible=!H.skylight;stars.position.x=-9+.25*sin(t*.22)})
 ring(a,brass,1.05,.35,.39,.292,.021,front);line(a,brass,[.81,.09,.39],[1.25,.57,.39],.026)
 for(let s of sides){cyl(a,brass,-1,.315+s*.261,.23,.165,.044);cyl(a,metal,-1,.316+s*.132,.23,s>0?.02:.127,.241,s>0?.127:.02)}
 cyl(a,brass,-.64,.04,1.07,.224,.065);ring(a,gold,-.64,.081,1.07,.183,.012)
 obstacle(-9,-6.3,2.65,2.66,.68,3.82,'观星球')
}
function lamp(g,x,y,z,scale=1){
 let p=group(g,x,y,z);p.scale.setScalar(scale)
 cyl(p,brass,0,.04,0,.18,.077);cyl(p,brass,0,.289,0,.039,.478)
 cyl(p,source(p,0,.599,0,.06),0,.587,0,.242,.312,.132,24)
 ring(p,gold,0,.436,0,.242,.013)
}
function teapot(g,x,y,z,c,k=1){
 let p=group(g,x,y,z);p.scale.setScalar(k)
 oval(p,c,0,.158,0,.172,.156,.173,null,22);cyl(p,brass,0,.29,0,.124,.043,.059)
 oval(p,ink,0,.337,0,.042,.041,.042);ring(p,bark,0,.277,0,.208,.023,front)
 wire(p,c,[[.09,.13,0],[.212,.186,0],[.28,.276,0]],.044)
 steam(p,.28,.292,0)
}
function studio(){
 let g=H.groups.studio,h=H.groups.interior
 roofArea(-15.14,-10.47,-3.84,.72,4.17)
 for(let x=-14.84;x<=-4.1;x+=2.1)for(let z=-9.72;z<=.4;z+=2.47){
 slab(g,stone,x,.126,z,.46,.254,.46)
 box(g,wood,x,.398,z,.249,.528,.249)
 }
 for(let i=0;i<36;i++)box(g,[choose([0xb8794c,0x9c5738,0xaf6740]),2],-9.5,.595,.347-i*.298,11,.162,.291)
 for(let i=0;i<4;i++)box(g,oak,-9.5,.17*(i+1)-.078,1.9-i*.4,2.64,.156,.43)
 for(let s of sides)box(g,wood,-9.5+s*1.31,.368,1.136,.115,.19,1.89,[.39,0,0])
 for(let j=0;j<4;j++)for(let i=0;i<5;i++){
 let x=-14.056+i*1.905,z=-8.86+j*2.106
 box(h,[0xcbb973,11],x,.69,z,1.9,.049,2.095)
 for(let s of sides)box(h,0x335b58,x+.924*s,.718,z,.055,.013,2.094)
 }
 for(let x of [-14.88,-11.84,-7.63,-5.27])for(let z of [-9.89,-1.55]){
 box(g,bark,x,2.617,z,.194,3.9,.195)
 obstacle(x,z,.19,.19,.68,4.5,'画室柱')
 }
 for(let z of [-9.9,-7.96,-4.65])for(let [x,w] of [[-13.38,3.16],[-6.419,2.416]])box(g,bark,x,4.445,z,w,.241,.197)
 box(g,[0xffe8c8,11],-10.04,2.605,-9.99,9.95,3.87,.139)
 obstacle(-10,-9.99,10,.174,.66,4.58,'书房后墙')
 for(let i=0;i<14;i++)box(g,wood,-10.047,.842+i*.09,-9.887,9.8,.082,.101)
 for(let z of [-8.57,-3.017]){box(g,z< -8?0x8ac3d6:rice,-5.293,2.557,z,.104,3.77,2.804,null,z< -8?glass:solid);if(z< -8){for(let j=-3;j<=3;j++)box(g,wood,-5.292,2.55,z+j*.38,.142,3.72,.039);for(let y of [1,2.5,3.94])box(g,wood,-5.292,y,z,.144,.072,2.8)}}
 for(let y of [1.096,4.014])box(g,rice,-5.293,y,-5.764,.104,.882,2.92)
 ring(g,wood,-5.3,2.56,-5.764,1.101,.112,[0,P/2,0],64)
 for(let i=-4;i<=4;i++)box(g,oak,-5.292,2.56,-5.764+i*.228,.065,2*sqrt(1.21-(i*.228)**2),.042)
 obstacle(-5.3,-5.76,.17,8.49,.67,4.6,'圆窗墙')
 for(let x of [-13.37,-6.41]){
 let a=x< -10?2.86:2.16
 box(g,0xacc9e3,x,2.37,-1.56,a,3.32,.043,null,glass)
 for(let i=0;i<10;i++)box(g,wood,x+a*(i/9-.5),2.34,-1.55,.046,3.32,.09)
 for(let i=0;i<8;i++)box(g,wood,x,.811+.429*i,-1.55,a,.041,.093)
 obstacle(x,-1.56,a,.13,.68,4,'格子门')
 }
 atelierRoof(g)
 for(let side of [-1,1]){
 let x=side<0?-13.413:-6.38
 box(g,wood,x,3.911,-1.55,2.95,.181,.178)
 for(let i=-6;i<=6;i++)box(g,oak,x+.2*i,4.165,-1.54,.048,.466,.121)
 box(g,wood,x,4.279,-.76,2.95,.126,1.823)
 for(let i=-5;i<=5;i++){
 let X=x+i*.263
 box(g,slate,X,4.41,-.766,.262,.072,1.812)
 line(g,tile,[X,4.48,-1.67],[X,4.48,.15],.064,.064,12)
 ring(g,tile,X,4.479,.151,.062,.014,front,16)
 }
 for(let end of [-1,1])line(g,wood,[x+end*1.12,3.75,-1.55],[x+end*1.12,4.22,-.42],.061)
 }
 for(let x of [-14.11,-13.62,-12.61,-6.22,-5.68,-5.12]){
 let p=group(g,x,4.286,.098);sway(p,.033,'x',4)
 line(p,bark,[0,0,0],[0,-1.179,0],.009)
 for(let i=0;i<5;i++){oval(p,peach,0,-.18-i*.21,0,.094,.113,.094);cyl(p,0x948538,0,-.085-i*.21,0,.043,.039)}
 }
 line(g,wood,[-5.44,4.289,.116],[-4.124,4.289,.38],.06)
 for(let i=0;i<27;i++)ring(g,brass,-4.124,4.24-i*.144,.38,.094,.014,[0,i*P/2,0],12)
 pot(g,rock,-4.124,.69,.34,.394,.41);cyl(g,aqua,-4.124,1.106,.34,.326,.015)
 instrument(g,-4.695,.693,-2.46)
 for(let x of [-13.41,-6.56])paper(g,x,4.327,-4.68,1.36,.14)
 let rotor=group(h,-11.61,4.12,-5.92)
 cyl(rotor,brass,0,.11,0,.116,.363)
 for(let j=0;j<4;j++){let p=group(rotor,0,0,0,j*P/2);oval(p,oak,.66,0,0,.64,.042,.131)}
 tick(t=>rotor.rotation.y=t*.59)
 let planets=group(h,-7.06,4.32,-7.15)
 for(let j=0;j<7;j++){
 let x=cos(j*2.4),z=sin(j*2.4),y=rnd(-1.1,-.27),r=rnd(.054,.154)
 line(planets,brass,[x,0,z],[x,y,z],.006);oval(planets,choose([peach,metal,red,gold,blue]),x,y,z,r,r,r)
 }
 tick(t=>planets.rotation.y=t*.094)
 orrery(h);furnish(h)
}
function furnish(g){
 let y=.721
 for(let x of [-9.31,-11.61]){
 box(g,bark,x,2.031,-9.561,2.18,2.611,.463)
 for(let j=0;j<5;j++){
 box(g,oak,x,y+j*.504,-9.399,2.196,.065,.564)
 for(let i=0;i<18;i++){
 let h=rnd(.296,.473),a=x-.976+i*.114,b=y+.027+j*.504
 box(g,choose([0x285667,0xa14336,0x3f3845,0xd09b5c,0xb99269,0x536553]),a,b+h/2,-9.239,.1,h,.23)
 for(let t of [.24,.79])box(g,gold,a,b+h*t,-9.118,.076,.016,.01)
 }}
 obstacle(x,-9.49,2.22,.72,.69,3.428,'书架')
 }
 oval(g,0x468da0,-11.29,3.746,-9.436,.356,.356,.356,null,28)
 ring(g,brass,-11.29,3.746,-9.436,.395,.029,front)
 print(g,drawing('stars'),-7.11,2.738,-9.814,1.717,1.777)
 print(g,drawing('phase'),-5.811,2.736,-9.812,.721,.74)
 box(g,wood,-6.78,1.192,-8.42,2.136,.116,1.159)
 obstacle(-6.78,-8.42,2.14,1.16,.72,1.27,'读书桌')
 for(let s of sides)for(let l of sides)box(g,bark,-6.78+s*.91,.948,-8.42+l*.42,.084,.463,.084)
 book(g,-6.861,1.293,-8.217,1.39);lamp(g,-6.017,1.256,-8.58)
 pot(g,ink,-7.47,1.25,-8.618,.09,.147)
 for(let i=0;i<3;i++)line(g,i===0?ink:gold,[-6.35+i*.054,1.283,-8.31],[-6.271+i*.059,1.283,-8.031],.012)
 ring(g,brass,-7.37,1.278,-8.17,.111,.016);line(g,bark,[-7.31,1.28,-8.089],[-7.18,1.28,-7.94],.024)
 slab(g,0xb7513e,-6.7,.758,-7.342,.88,.134,.672,12)
 sign(g,'月　白',-13.664,2.635,-9.771,.759,2.063,'#382731',rice,true)
 box(g,oak,-13.68,.839,-9.347,1.83,.246,1.071);pot(g,0x327977,-13.777,.972,-9.39,.23,.472)
 for(let i=0;i<6;i++){let p=[-13.777+rnd(-.46,.46),rnd(1.61,2.11),-9.29];line(g,pine,[-13.777,1.3,-9.38],p,.018);burst(g,red,...p,.136)}
 let clock=group(g,-8.52,3.941,-9.69)
 box(clock,bark,0,-.206,0,.571,.991,.191);cyl(clock,rice,0,0,.126,.242,.036,.242,32,[P/2,0,0])
 for(let i=0;i<12;i++)box(clock,ink,.188*sin(i*P/6),.188*cos(i*P/6),.15,.021,.054,.014,[0,0,-i*P/6])
 let hand=group(clock,0,0,.125);box(hand,gold,0,-.27,0,.026,.54,.023);oval(hand,gold,0,-.513,0,.093,.095,.025);tick(t=>hand.rotation.z=.297*sin(t*4))
 box(g,wood,-14.28,1.156,-6.31,1.05,.872,3.12)
 obstacle(-14.28,-6.31,1.05,3.13,.68,1.62,'边柜')
 for(let i=0;i<3;i++){
 let z=-7.34+i
 box(g,oak,-13.736,1.196,z,.061,.642,.898);ring(g,gold,-13.69,1.196,z,.167,.019,[0,P/2,0])
 pot(g,i%2?metal:rice,-14.36,1.602,z,.142,.323)
 }
 lamp(g,-14.13,1.606,-5.26)
 box(g,ink,-13.971,1.748,-6.107,.227,.287,.39);cyl(g,metal,-13.819,1.759,-6.107,.107,.166,.118,16,[0,0,P/2])
 box(g,oak,-14.146,1.836,-7.694,.517,.46,.747);for(let j=0;j<11;j++)box(g,ink,-13.883,1.843,-7.91+j*.028,.023,.31,.014)
 // Tea and an unfinished slice.
 box(g,wood,-12.02,1.051,-5.38,1.897,.119,1.333)
 obstacle(-12.02,-5.38,1.896,1.339,.715,1.11,'茶席')
 for(let s of sides)for(let t of sides)box(g,bark,-12.02+.811*s,.901,-5.38+.538*t,.109,.388,.104)
 teapot(g,-12.124,1.12,-5.601,0x558b82)
 for(let i=0;i<2;i++){vessel(g,-12.423+i*.33,1.12,-5.118);steam(g,-12.423+i*.33,1.216,-5.118)}
 book(g,-11.533,1.159,-5.104)
 for(let s of sides)ring(g,gold,-11.511+s*.064,1.245,-5.039,.053,.007)
 line(g,brass,[-11.57,1.245,-5.04],[-11.449,1.245,-5.04],.007)
 cyl(g,rice,-11.42,1.145,-5.74,.231,.058)
 cyl(g,peach,-11.42,1.221,-5.74,.164,.113,.164,3)
 for(let i=0;i<3;i++)oval(g,red,-11.46+.054*i,1.296,-5.74,.036,.045,.04)
 pot(g,oak,-12.631,1.127,-5.69,.231,.135)
 for(let j=0;j<5;j++)oval(g,peach,-12.631+.127*sin(j*1.257),1.292,-5.69+.127*cos(j*1.257),.091,.088,.091)
 for(let [x,z] of [[-12.62,-4.07],[-11.27,-4.04],[-12.06,-6.63]])slab(g,0xd18935,x,.776,z,.918,.137,.794,12)
 pot(g,0x393440,-13.458,y,-4.473,.354,.341);teapot(g,-13.458,1.066,-4.473,ink,1.31)
 let a=group(g,-7.019,y,-2.985,-.38)
 for(let s of sides)line(a,oak,[s*.612,0,0],[0,2.314,0],.041)
 line(a,oak,[0,0,-.54],[0,2.09,0],.053);box(a,cedar,0,1.242,0,1.62,1.46,.096);print(a,drawing('garden'),0,1.242,.057,1.526,1.38)
 obstacle(-7.019,-3.018,1.51,.88,.69,3.08,'画架')
 box(a,wood,.248,.137,.441,.779,.266,.42)
 for(let j=0;j<11;j++)cyl(a,choose([red,metal,rice,blue,peach]),-.066+j*.061,.321,.419,.026,rnd(.127,.259))
 pot(a,0x507e82,-.614,0,.421,.104,.22)
 for(let i=0;i<9;i++){let p=[-.61+rnd(-.19,.19),rnd(.42,.72),.426];line(a,wood,[-.61,.05,.423],p,.009);oval(a,bark,...p,.022,.062,.021)}
 oval(a,cedar,-.225,.032,.719,.239,.024,.167)
 for(let i=0;i<7;i++)oval(a,choose([red,metal,peach,white,pine]),-.225+.166*cos(i),.065,.719+.113*sin(i),.038,.013,.031)
 for(let i=0;i<5;i++){
 print(g,drawing(i%2?'garden':'notes'),-7.68+rnd(-.39,.39),.725+i*.003,-3.981+rnd(-.32,.32),.443,.491,[-P/2,0,rnd(-1,1)])
 cyl(g,rice,-5.631,.721+.46,-4.117+i*.176,.07,.92)
 }
}

