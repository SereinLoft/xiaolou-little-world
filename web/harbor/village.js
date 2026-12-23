'use strict'
function roof(p,w,d,y,h,c,tile=false){
 let a=Math.atan(2*h/d),q=Math.hypot(h,d/2)
 for(let s of [-1,1]){
 let o=group(p,0,y+h*.5,s*d*.25);o.rotation.x=s*a
 box(o,c,0,0,0,w,.118,q)
 box(o,ink,0,-.055,s*q/2,w+.04,.128,.07)
 for(let i=.02;i<w;i+=tile?.168:.29)box(o,tile?0x476478:0x86b3b2,-w/2+i,.077,0,.033,.04,q)
 if(tile)for(let i=.18;i<q;i+=.245)box(o,0x2e485c,0,.064,-q/2+i,w,.018,.02)
 }
 bar(p,ink,[-w/2,y+h+.064,0],[w/2,y+h+.064,0],.095,10)
 for(let s of [-1,1])for(let j=0;j<13;j++)box(p,milk,0,y+j*h/13,s*(d/2-.27-j*d/26),w-.55,h/13+.003,.21)
}
function windowPane(p,x,y,z,w,h,c,ry=0){
 let o=group(p,x,y,z,ry)
 box(o,ink,0,0,0,w+.14,h+.145,.09)
 box(o,c,0,0,.05,w,h,.04)
 for(let f of [-.25,0,.25])box(o,milk,w*f,0,.08,.035,h,.022)
 box(o,milk,0,h*.104,.08,w,.032,.03)
 box(o,teak,0,-h/2,.09,w+.246,.082,.174)
}
function crate(p,x,y,z,blue=false,ry=0,fish=false){
 let g=group(p,x,y,z,ry),c=blue?0x3681ab:white,k=blue?0x275e90:0xc4d1c9
 box(g,k,0,.148,0,.763,.28,.49)
 box(g,blue?seaBlue:0x819a9a,0,.29,0,.66,.011,.394)
 for(let s of [-1,1]){
 box(g,c,s*.37,.27,0,.039,.117,.534)
 box(g,c,0,.28,s*.241,.762,.089,.043)
 for(let i=-3;i<=3;i++)box(g,c,i*.1,.151,s*.25,.041,.22,.018)
 box(g,ink,s*.384,.219,0,.016,.052,.162)
 }
 if(fish)for(let i=-1;i<2;i++){
 oval(g,silver,i*.19,.327,0,.061,.048,.198,true)
 oval(g,ink,i*.19+.031,.36,.104,.014)
 }
}
function pail(p,x,y,z,c=seaBlue,r=.18){
 let g=group(p,x,y,z)
 const wall=new T.CylinderGeometry(r,.8*r,1.82*r,20,1,true)
 mesh(g,wall,c,0,.91*r,0)
 let inner=new T.CylinderGeometry(.981*r,.79*r,1.82*r,20,1,true)
 let ids=inner.index.array;for(let i=0;i<ids.length;i+=3)[ids[i+1],ids[i+2]]=[ids[i+2],ids[i+1]]
 inner.computeVertexNormals();mesh(g,inner,steel,0,.91*r,0)
 cyl(g,0x245166,0,1.493*r,0,.947*r,.009)
 ring(g,silver,0,1.84*r,0,r,.012,pi/2)
 mesh(g,new T.TorusGeometry(r,.011,5,16,pi),steel,0,1.62*r,0)
 return g
}
function flask(p,x,y,z,kettle=false){
 let g=group(p,x,y,z),s=kettle?1.48:1;g.scale.setScalar(s)
 cyl(g,milk,0,.149,0,.091,.298,.077)
 cyl(g,0x307685,0,.324,0,.081,.058,.071)
 cyl(g,steel,0,.362,0,.037,.023)
 box(g,brass,0,.108,.091,.074,.041,.012)
 line(g,ink,[[.06,.274,0],[.142,.276,0],[.143,.127,0],[.08,.1,0]],.017)
 if(kettle)bar(g,ink,[-.058,.242,0],[-.16,.314,0],.025)
}
function plant(p,x,y,z,r=.18){
 cyl(p,0xc96642,x,y+r*.68,z,r*.7,r*1.36,r)
 ring(p,honey,x,y+r*1.31,z,r,.023,pi/2)
 for(let j=0;j<14;j++){
 let a=j*2.4,d=r*rnd(.35,1.62),q=y+r*rnd(1.31,3.4)
 bar(p,0x48916a,[x,y+r,z],[x+sin(a)*d,q,z+cos(a)*d],.009)
 oval(p,pick([0x74a756,0x4e9265,0x99bc56]),x+sin(a)*d,q,z+cos(a)*d,.079,.142,.057,true).rotation.set(rnd(-1,1),a,rnd(-1,1))
 }
}
function scalePan(p,x,y,z){
 let g=group(p,x,y,z)
 box(g,seaBlue,0,.167,0,.48,.336,.39);cyl(g,brass,0,.371,0,.078,.091)
 cyl(g,silver,0,.472,0,.175,.123,.365)
 ring(g,ink,0,.183,.205,.134,.017)
 cyl(g,milk,0,.183,.205,.126,.02).rotation.x=pi/2
 for(let j=0;j<12;j++)box(g,ink,.097*cos(j*pi/6),.183+.097*sin(j*pi/6),.22,.012,.023,.009,0,0,-j*pi/6+pi/2)
 bar(g,red,[0,.183,.227],[-.051,.265,.227],.009)
}
function lamp(p,x,y,z,len=.88,slot=4){
 let m=luminous(0xffdf9a,2,slot)
 box(p,ink,x,y,z,len,.097,.23);box(p,m,x,y-.047,z,len-.08,.085,.19)
}
function lattice(p,x,y,z,w,h){
 box(p,glass,x,y,z,w,h,.022)
 for(let d of [-1,1]){
 box(p,ink,x+d*w*.5,y,z,.063,h,.096)
 box(p,milk,x,y+d*h*.5,z,w,.06,.074)
 }
}
;(()=>{
 const g=group(warehouse,-2.2,0,-11.6),s=group(waiting,5,0,-11.57)
 const panes=luminous(0xffd298,1.5,6)
 let roofCol=0x396e79
 for(let [o,w,h,x,id] of [[g,7.35,3.9,-2.2,'渔协'],[s,5.68,3.05,5,'候船室']]){
 box(o,id==='渔协'?0x99b9b5:0xe6cfaa,0,h/2,-2.12,w,h,.166)
 block(id+'后墙',x,-13.71,w,.2,h)
 for(let i of [-1,1]){
 let dx=w/2*i
 box(o,0xe8e4ce,dx,1.1,0,.158,2.2,4.35)
 box(o,ink,dx,h-.09,0,.181,.2,4.4)
 for(let z of [-2.1,-.73,.73,2.1])box(o,steel,dx,h/2,z,.164,h,.106)
 for(let j=-1;j<=1;j++)lattice(group(o,dx,0,j*1.398,i*pi/2),0,(h+2.2)/2,0,1.33,h-2.2)
 block(id+'侧墙',x+dx,-11.6,.185,4.4,h)
 for(let j of [-1,1])box(o,0x375461,dx,h/2,j*2.16,.202,h,.19)
 }
 box(o,milk,0,h,0,w,.133,4.29)
 roof(o,w+.58,4.79,h+.08,id==='渔协'?1.39:.67,id==='渔协'?roofCol:0x347075,id!=='渔协')
 for(let dx of [-1.5,1.5])lamp(o,dx,h-.18,0,1.38,o===g?5:6)
 }
 // Auction hall and roller shutter
 for(let i of [-1,1]){
 box(g,0x79a7ab,i*3.18,1.96,2.16,.938,3.92,.176)
 block('卷帘门柱',-2.2+i*3.18,-9.44,.95,.23,3.9)
 for(let j=-3;j<=3;j++)box(g,0x467b84,i*3.18+j*.125,1.781,2.264,.02,3.49,.04)
 box(g,ink,i*2.68,1.72,2.18,.151,3.44,.21)
 box(g,silver,i*3.51,1.87,2.367,.092,3.74,.1)
 }
 for(let j=0;j<14;j++)box(g,j===0?steel:0xaac2c1,0,2.32+j*.116,2.183,5.32,.112,.142)
 box(g,red,0,3.55,2.302,7.46,.155,.29)
 box(g,0x267180,0,4.176,2.42,5.33,.88,.131)
 label(g,0,4.181,2.493,5.25,.812,'汐 見 港   ◉   漁 業 協 同 組 合','#196578','#fff3cb')
 for(let k of [-1,0,1]){
 bar(g,ink,[k*2,4.56,2.44],[k*2,4.71,2.86])
 lamp(g,k*2,4.69,2.86,.456)
 }
 box(g,teak,-.32,1.807,-1.955,2.64,1.513,.12)
 label(g,-.32,1.81,-1.884,2.55,1.42,'本日のせり  06:15|あじ　　¥ 380 / kg|鯛　　　¥ 920 / kg|ひらめ　¥ 850 / kg','#244f4d','#f8f2cf')
 box(g,white,1.08,.443,-1.31,1.91,.886,.961)
 box(g,steel,1.08,.821,-1.31,1.96,.064,.977);box(g,milk,1.08,.91,-1.31,1.94,.121,.977)
 for(let i=0;i<7;i++)box(g,ink,1.788,.223+i*.049,-.823,.341,.025,.024)
 box(g,steel,.74,.82,-.785,.407,.058,.069)
 scalePan(g,.34,.971,-1.12)
 for(let i=0;i<6;i++){
 let x=1.34+i*.29
 cyl(g,i<2?0xfac234:ink,x,1.89,-1.8,.098,.413,.127)
 oval(g,i<2?brass:0x264150,x,1.716,-1.719,.104,.071,.19)
 bar(g,steel,[x,2.146,-2.034],[x,2.08,-1.772],.023)
 }
 for(let i=0;i<5;i++)for(let j=0;j<5-i%3;j++)crate(g,-2.66+(i%2)*.931,.329*j,-1.385+floor(i/2)*.726,j%3===1,rnd(-.085,.085),true)
 block('拍卖场鱼箱',-4.3,-12.32,2.2,2.36)
 block('冷柜',-1.12,-12.91,2,1)
 for(let i=0;i<3;i++)crate(g,2.03,i*.32,.631,true,-.23,i===2)
 block('蓝筐',-.17,-10.97,.94,.76)
 for(let i=0;i<26;i++)box(g,0xcdeff5,rnd(-1.29,.83),.039,rnd(-.42,1.32),.079,.081,.108,rnd(0,6),rnd(-.5,.5))
 // Waiting room glazing and open central passage
 for(let j of [-1,1]){
 lattice(s,j*1.758,1.32,2.151,2.108,2.65)
 block('落地玻璃',5+j*1.758,-9.42,2.124,.11,2.7)
 box(s,teak,j*.683,1.36,2.16,.09,2.72,.1)
 }
 box(s,0xeae1c9,0,2.824,2.162,5.73,.49,.183)
 box(s,0xe8974d,0,2.6,2.56,6.08,.121,.976)
 for(let j=-9;j<=9;j++)box(s,j%2?0xe47e3c:milk,j*.313,2.474,3.034,.312,.213,.072)
 label(s,0,2.93,2.46,2.1,.504,'汐見港　待 合 所','#f7eacb','#25596a')
 bench(s,-.27,0,-1.387,2.936);block('室内木椅',4.73,-12.957,2.94,.625,.92)
 box(s,0xead9ae,-.698,1.921,-1.958,1.81,1.226,.096)
 label(s,-.698,1.921,-1.895,1.742,1.161,'連絡船   /   時 刻 表|朝　07:20　08:40|昼　12:05　13:50|夕　16:30　18:15|星島行き　19:40','#f7e3bb','#305760')
 let clock=group(s,1.229,2.18,-1.94);clock.rotation.z=.138
 cyl(clock,milk,0,0,0,.356,.067,.356,32).rotation.x=pi/2;ring(clock,teak,0,0,.038,.364,.043)
 for(let i=0;i<12;i++)box(clock,ink,.284*sin(i*pi/6),.284*cos(i*pi/6),.048,.021,.066,.012,0,0,-i*pi/6)
 let minute=live(group(clock,0,0,.07)),hour=live(group(clock,0,0,.082))
 box(minute,red,0,.126,0,.019,.252,.016);box(hour,ink,0,.082,0,.032,.164,.016)
 tick(()=>{minute.rotation.z=-tau*state.hour;hour.rotation.z=-tau*state.hour/12})
 box(s,teak,1.99,.58,-1.453,1.273,.102,.66)
 for(let x of [1.45,2.52])box(s,0x874b35,x,.29,-1.452,.079,.58,.528)
 block('收音机桌',6.99,-13.02,1.3,.68,.64)
 box(s,0x8d4e2d,1.845,.855,-1.44,.708,.45,.311)
 box(s,0xe3b977,1.845,.855,-1.272,.661,.401,.04)
 ring(s,ink,1.692,.862,-1.231,.133,.016)
 for(let i=-4;i<=4;i++)box(s,steel,1.69,.862+i*.027,-1.239,.241,.013,.018)
 box(s,ink,2,.95,-1.233,.222,.081,.02);box(s,red,2.01,.95,-1.217,.016,.067,.01)
 for(let i of [1.95,2.067])cyl(s,milk,i,.777,-1.192,.046,.05).rotation.x=pi/2
 bar(s,silver,[2.067,1.062,-1.434],[2.417,1.697,-1.381],.011)
 flask(s,2.402,.64,-1.31,true);plant(s,-2.196,0,-1.201,.34)
 block('绿萝',2.804,-12.77,.81,.85)
 for(let i of [-1,1])lifering(s,i*2.337,1.206,2.277,0,.231)
 // Houses and stone path over the ridge
 box(hill,0x899889,-10.898,1.28,-12.691,6.2,2.56,2.62)
 box(hill,0x708d75,-11.272,1.28,-9.294,5.434,2.56,4.176)
 box(hill,0xa9b9a2,-7.49,1.28,-12.69,2.137,2.56,2.62)
 patch('眺望台',-9.73,-13.81,-6.47,-11.38,2.56)
 block('坡石',-11.31,-9.307,5.38,4.233,2.65)
 for(let k=0;k<16;k++){
 let y=.16*(k+1),z=-7.25-(k+.5)*.258125
 box(hill,k%3?0xcdc9ae:0xded5bd,-7.53,y/2,z,1.91,y,.262)
 patch('石阶'+k,-8.485,z-.1291,-6.575,z+.1291,y)
 }
 for(let j of [-1,1]){
 let x=-7.53+j*.894
 bar(hill,teak,[x,.81,-7.19],[x,3.348,-11.41],.058)
 for(let i=0;i<=4;i++)cyl(hill,0x855646,x,.429+i*.639,-7.328-i*1.025,.049,.867)
 block('山道扶手',x,-9.302,.119,4.17,3.6)
 }
 bench(hill,-7.988,2.56,-12.558,2.32,0,false)
 block('山顶木椅',-7.988,-12.558,2.32,.62,3)
 const stones=group(hill)
 for(let x=-13.64;x<-8.62;x+=.601)for(let y=.23;y<2.63;y+=.452)oval(stones,pick([0x90a58a,0x778b7e,0xa0ad88]),x,y,-7.191,.414,.316,.24,true)
 bake(stones,MASONRY)
 for(let [x,z,w,y,c] of [[-12.23,-12.202,3.12,3.16,0xf0c3a1],[-9.61,-12.906,1.97,2.31,0xf7e8c8],[-10.832,-9.111,3.42,2.293,0xf7dfad]]){
 let h=group(hill,x,2.59,z),d=w*.746
 box(h,c,0,y/2,0,w,y,d)
 for(let st of [-1,1]){
 windowPane(h,st*w*.235,y-.898,d/2,w*.294,.799,panes)
 windowPane(h,st*w*.5,y-.842,0,d*.575,.702,panes,st*pi/2)
 box(h,teak,st*w*.47,y/2,d/2+.015,.083,y,.102)
 }
 box(h,teak,0,.32,d/2+.022,w,.612,.114)
 roof(h,w+.493,d+.563,y,.847,0x415778,true)
 box(h,steel,w*.316,y+.667,-.567,.24,1.147,.242)
 }
 block('民家',-9.61,-12.906,1.99,1.65,5.6,2.56)
 const leaf=new T.SphereGeometry(1,16,12)
 for(let i=0;i<31;i++){
 let x=rnd(-13.71,-8.879),z=pick([rnd(-13.66,-12.66),rnd(-8.51,-7.286)])
 if(i<12){x=rnd(-13.87,-12.693);z=rnd(-13.2,-6.4)}
 let h=rnd(.43,1.731)+(x<-12.69?1:0),r=rnd(.4,.866)
 cyl(hill,teak,x,2.56+h*.45,z,.11,h,.063,7)
 let crown=live(group(hill,x,2.56+h,z))
 for(let k=0;k<8;k++){
 let a=k*2.4
 let shade=pick(k<4?[0x307c64,0x458960,0x599449]:[0x80ac49,0xabc957,0x93b948])
 let b=mesh(crown,leaf,shade,r*sin(a)*.712,k*r*.148,r*cos(a)*.708)
 b.scale.set(r*.838,r*(.776+.069*sin(i+a)),r*.811)
 if(k>=4){
 let q=mesh(crown,orbGeo,k%2?0xc2d967:0x97bf4a,b.position.x-.45*r,b.position.y+.496*r,b.position.z+.174*r)
 q.scale.set(.334*r,.283*r,.352*r)
 }
 }
 bake(crown,CROWN);tick(t=>crown.rotation.z=.028*sin(t*1.33+x)+.13*gust(t,z))
 }
 bake(warehouse);bake(waiting);bake(hill)
})()

