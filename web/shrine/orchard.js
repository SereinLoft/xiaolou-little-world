'use strict'
function lime(g,x,y,z,r){
 let p=group(g,x,y,z)
 cyl(p,0x72b53a,0,0,0,r,.082,r,32)
 cyl(p,0xf3f49b,0,.047,0,r*.918,.021,r*.918,32)
 cyl(p,0xb9dc43,0,.062,0,r*.81,.014,r*.81,32)
 for(let j=0;j<10;j++){
 let a=j*P/5
 box(p,0xf5f5a2,sin(a)*r*.41,.071,cos(a)*r*.41,r*.028,.008,r*.84,[0,a,0])
 }
 cyl(p,0xfdf4ad,0,.074,0,r*.108,.015)
 tick(t=>{p.position.y=y+.014*sin(t*1.21+x);p.rotation.z=.031*sin(t*1.17+z)})
 return p
}
function cake(){
 let g=H.groups.pond,a0=-Math.acos((16-pondZ)/pr),a1=U+a0
 function segment(g,l,r,shift){
 let count=Math.ceil((r-l)*24),p=[],ind=[]
 for(let i=0;i<=count;i++){
 let a=l+(r-l)*i/count,x=sin(a)*pr,z=cos(a)*pr+pondZ
 p.push([x,-.019,z]);if(i>1)ind.push(0,i,i-1)
 oval(g,[choose([0xf8af48,0xe6993a,0xffbf5a]),1],x,-.139,z,.323,.351,.316,[0,a,0],9)
 if(i%3===0)oval(g,0xffce77,x,.078,z,.156,.104,.149,null,8)
 if(i>0){let prev=p[i-1],mid=blend(prev,p[i],.5)
 box(g,0xd68231,mid[0],-1.257,mid[2],.308,1.811,.216,[0,a,0])
 }
 }
 p.push([0,-.019,pondZ])
 let v=p.length-1;ind=[]
 for(let i=0;i<v-1;i++)ind.push(v,i,i+1)
 add(g,meshGeo(p,ind),aqua,0,0,0,1,1,1,null,water)
 add(g,meshGeo(p,ind),0x338bab,0,-1.918,0)
 for(let a of [l,r])box(g,aqua,pr*.5*sin(a),-1.01,pondZ+pr*.5*cos(a),.025,1.958,pr,[0,a,0],water)
 }
 let A=Math.acos((16-pondZ)/pr)
 segment(g,A,1.526);segment(g,2.02,U-A)
 let piece=group(g,.546,.143,-.14);segment(piece,1.526,2.02)
 box(piece,metal,3.68,-1.959,12.13,4.397,.061,1.636,[0,.221,0])
 line(piece,metal,[5.421,-1.94,11.71],[5.883,.416,11.648],.096)
 line(piece,metal,[5.883,.416,11.648],[6.722,.524,10.733],.117,.185)
 box(g,0x4ec2eb,0,-1.013,15.99,8.74,1.949,.021,null,water)
 box(g,0xe99b45,0,-2.089,16,8.851,.28,.062)
 for(let i=0;i<36;i++){
 let a=rnd(0,U),r=rnd(1.71,4.789),x=sin(a)*r,z=pondZ+cos(a)*r
 if(z>15.56||abs(x)<2.16&&z<11.03||a>1.31&&a<2.19)continue
 lime(g,x,.006,z,rnd(.302,.785))
 }
 for(let j=0;j<6;j++)lime(g,-4+j*1.268,.074,13.85+.49*sin(j),.584)
 for(let [x,z,r] of [[-2.31,9.052,.58],[1.932,9.02,.646],[-1.31,10.93,.622],[.604,11.53,.724],[3.373,11.45,.515]])lime(g,x,.026,z,r)
 for(let j=0;j<28;j++){
 let x=rnd(-3.88,3.76),z=rnd(10.85,15.85),y=j<16?.034:rnd(-1.58,-.49)
 if(j%3===0){
 let star=fan(Array.from({length:10},(_,i)=>[sin(i*P/5)*(i%2?.48:1),.025,cos(i*P/5)*(i%2?.48:1)]))
 add(g,star,0xffd72a,x,y,z,.43,1,.43,[y<0?1.26:0,rnd(),0])
 oval(g,peach,x,y+.031,z,.079,.049,.081)
 }else{oval(g,0x394786,x,y,z,.142,.12,.139);ring(g,0x6474ae,x,y+.104,z,.055,.018)}
 }
 for(let i=-3;i<4;i++){let a=lime(g,i*1.14,rnd(-1.561,-.676),15.49,.476);a.rotation.x=1.119}
 fall(g,0,.023,12.16,3.7,2.9,38)
 lantern(g,4.66,0,8.475,.784,.46)
 slab(g,rock,-2.95,.18,8.11,1.44,.392,1.032,11)
 for(let s of sides)for(let i of sides)line(g,wood,[-4.3+i*.287,0,7.84+s*.31],[-4.3-i*.287,.46,7.84+s*.31],.038)
 box(g,oak,-4.3,.471,7.84,.69,.092,.64);book(g,-4.3,.552,7.84)
}
function stream(){
 let g=H.groups.stream
 // Bed, shoals and current share world coordinates. Leave the edges shallow.
 box(g,[0x427f84,1],1.5,.005,1.788,1.55,.011,11.876)
 for(let i=0;i<319;i++){
 let x=.79+1.436*noise(i+940),z=-3.77+noise(i+332)*11.396
 let r=.04+.075*noise(i+931)
 oval(g,[[0x799b96,0x967d6c,0xc6ae89,0x819295][i%4],1],x,.016,z,r,.014,r*1.29,[0,i,0],7)
 }
 box(g,[0x38bbcb,19],1.5,.049,1.788,1.562,.016,11.876,null,water)
 for(let i=0;i<7;i++){
 let x=1.5+.43*sin(i*4.3),z=-2.45+i*1.47
 oval(g,stone,x,.055,z,.139,.094,.197,[0,.24,0],13)
 oval(g,moss,x+.019,.13,z,.084,.022,.12,null,10)
 }
 indexRand+=213
 for(let s of sides)for(let i=0;i<42;i++){
 let z=-3.74+i*.279;if(abs(z-4.9)<1.01)continue
 slab(g,choose([stone,moss,rock]),1.5+s*(.86+.128*sin(i)),.062,z,rnd(.285,.56),rnd(.27,.549),.48,8,rnd())
 }
 for(let i=0;i<16;i++){
 let x=1.34+i*.037
 wire(g,[i%3?0x67cde3:0xb1e8eb,20],[[x,4.13,-5.35],[x,3.586,-4.25],[x,3.25,-3.76],[x+.036*sin(i),2.15,-3.37],[x+.062*sin(i),.078,-3.18]],.031+.005*sin(i),22,6)
 }
 for(let i=0;i<29;i++){
 let drop=group(g);oval(drop,[0xe6ffff,12],0,0,0,.018,.038,.021,null,7)
 tick(t=>{let u=mod(t*1.74+.132*i,1);drop.position.set(1.63+sin(7*i)*(.27+.33*u),.104+(.27+.12*sin(i))*4*u*(1-u),-3.18+.53*u*cos(i));drop.scale.setScalar(.14+sin(u*P))})
 }
 for(let i=0;i<4;i++){
 let foam=group(g);ring(foam,[0xedffff,12],0,0,0,.46,.016,flat,49)
 tick(t=>{let u=mod(t*.672+i*.25,1);foam.position.set(1.6,.073,-3.17+.44*u);foam.scale.set(.33+u,.74,.21+1.11*u)})
 }
 for(let i=0;i<22;i++){
 let x=-.75+(i+.5)*4.5/22,y=bridgeY(x)
 box(g,verm,x,y-.053,4.9,.204,.123,1.938,[0,0,-.12*(x-1.5)])
 }
 for(let s of sides){
 let z=4.9+.916*s
 for(let i=0;i<=6;i++){
 let x=-.75+i*.75,y=bridgeY(x)
 box(g,verm,x,y+.289,z,.137,.77,.143);cyl(g,black,x,y+.687,z,.11,.092)
 oval(g,gold,x,y+.769,z,.071,.074,.077)
 }
 for(let y of [.184,.54])wire(g,verm,Array.from({length:7},(_,i)=>[i*.75-.75,y+bridgeY(i*.75-.75),z]),.066)
 obstacle(1.5,z,4.62,.165,0,1.28,'桥栏')
 }
 for(let i=0;i<11;i++)box(g,wood,.15+i*.264,.21,6.972+.21*cos(i*.73),.245,.12,.638,[0,0,0])
 for(let s of sides)cyl(g,0x80923e,2.81,.368,1.14+s*.182,.058,.734)
 let p=group(g,2.81,.667,1.14)
 line(p,0x9fa748,[-.64,0,0],[.48,0,0],.092)
 tick(t=>{let f=mod(t,16);p.rotation.z=.3-1.15*ramp(11,13,f)*(1-ramp(13,13.8,f))+.07*sin(15*f)*ramp(13.5,14,f)*(1-ramp(14,15,f))})
 pot(g,rock,3.68,0,1.05,.477,.532);cyl(g,aqua,3.68,.543,1.05,.42,.019)
 line(g,oak,[3.37,.631,.795],[4.15,.59,1.42],.019);vessel(g,3.48,.6,.818,.093,cedar)
}
function parasol(g,x,y,z,r,h){
 cyl(g,oak,x,y+h/2,z,.049,h)
 for(let i=0;i<32;i++){
 let a=U*i/32,b=U*(i+1)/32
 let v=[[x,y+h,z],[x+r*sin(a),y+h-r*.33,z+r*cos(a)],[x+r*sin(b),y+h-r*.33,z+r*cos(b)]]
 add(g,meshGeo(v,[0,1,2]),i%2?red:0xc7192a)
 line(g,wine,v[0],v[1],.017)
 }
 cyl(g,ink,x,y+h,z,.112,.187)
 ring(g,rice,x,y+h-r*.26,z,r*.795,r*.018,nullRotation(),52)
}
function nullRotation(){return [P/2,0,0]}
function garden(){
 let g=H.groups.garden
 // Cloth, tea, persimmon-coloured charcoal and fallen leaves.
 box(g,wood,-1.38,.327,-2.71,3.31,.132,.768);box(g,red,-1.38,.408,-2.71,3.354,.034,.798)
 for(let s of sides)for(let i of sides)box(g,bark,-1.38+s*1.358,.151,-2.71+i*.283,.113,.302,.128)
 obstacle(-1.38,-2.71,3.36,.799,0,.426,'长椅')
 parasol(g,-3.251,0,-2.606,1.976,2.897);obstacle(-3.251,-2.606,.148,.15,0,2.82,'伞柱')
 cyl(g,ink,-2.51,.451,-2.65,.245,.044)
 for(let i=0;i<3;i++)oval(g,[rice,0xb4cc75,0xffb483][i],-2.64+i*.112,.527,-2.684,.067,.072,.07)
 for(let i=0;i<2;i++)vessel(g,-2.123,.426,-2.53-i*.25)
 oval(g,0xc68426,-3.266,.138,-1.087,.639,.25,.633)
 for(let i=0;i<138;i++){let a=rnd(0,U),r=rnd(0,.674);leaf(g,-3.266+r*cos(a),.404-r*r*.62,-1.087+r*sin(a),.126,a,i%3!==0)}
 oval(g,wine,-3.304,.382,-1.01,.178,.078,.132);steam(g,-3.261,.408,-1.023,.984)
 let x=-7.24,z=8.957
 slab(g,[0xeedebf,1],x,.017,z,4.33,.112,6.48,24)
 for(let i=0;i<13;i++)ring(g,0xcfb697,x,.074,z,.423+i*.115,.018,flat,80)
 for(let s of sides)for(let i=0;i<9;i++)box(g,0xd8c3a1,x,.081,z+s*(1.913+i*.116),2.76,.009,.033)
 for(let [a,b,h] of [[0,0,1.637],[.43,.322,.683],[-.43,-.23,.944],[-.86,.54,.359]]){
 slab(g,stone,x+a,h*.503,z+b,.785,h,.679,9,.46);oval(g,moss,x+a,.11,z+b,.497,.114,.46)
 }
 fall(g,x,.082,z,1.48,2.29,29)
 obstacle(x,z,2.28,1.63,0,1.79,'枯山水立石')
 for(let s of sides)box(g,wood,-9.6+s*1.349,1.484,14.58,.283,2.968,.344)
 roof(g,-9.6,3.043,14.58,3.896,1.919,.734)
 for(let i=0;i<22;i++){
 let x=i<14?-15.88+i*.336:-8.18+(i-14)*.32
 cyl(g,0xbb9954,x,.592,14.77,.075,1.21)
 }
 for(let y of [.309,.93])for(let [x,w] of [[-13.48,4.73],[-6.93,2.56]])box(g,0xa18145,x,y,14.77,w,.081,.089)
 cyl(g,red,-11.544,.733,12.831,.281,1.466,.284,24)
 oval(g,red,-11.544,1.466,12.831,.346,.149,.342)
 box(g,ink,-11.544,1.223,12.546,.319,.063,.061);sign(g,'〒',-11.544,.856,12.545,.363,.304,'white',red,false,P)
 obstacle(-11.544,12.831,.629,.62,0,1.668,'邮筒')
 for(let x of [-7.756,-6.426]){
 ring(g,ink,x,.384,12.689,.381,.034,front)
 for(let i=0;i<12;i++)line(g,metal,[x,.384,12.689],[x+.38*cos(i*P/6),.384+.38*sin(i*P/6),12.689],.006)
 }
 for(let [a,b] of [[[0,0],[.43,.58]],[[0,0],[.53,.04]],[[.53,.04],[.35,.71]],[[.53,.04],[1.079,.63]],[[1.33,0],[1.047,.872]],[[.44,.601],[1.06,.601]]])line(g,0x3d8386,[-7.756+a[0],.381+a[1],12.69],[-7.756+b[0],.381+b[1],12.69],.028)
 oval(g,bark,-7.44,1.13,12.69,.175,.061,.117);pot(g,cedar,-6.382,.832,12.69,.213,.314)
 for(let j=0;j<5;j++)burst(g,choose([peach,red,rice]),-6.382+.141*sin(j),1.239,12.69+.131*cos(j),.118)
 obstacle(-7.093,12.69,2.101,.431,0,1.3,'自行车')
 let well=group(g,-12.535,0,10.688)
 for(let j=0;j<4;j++)for(let i=0;i<12;i++){let a=(i+j*.5)*P/6;slab(well,rock,.821*sin(a),.125+j*.232,.821*cos(a),.507,.246,.282,8,a)}
 for(let s of sides)box(well,wood,.742*s,1.31,0,.162,1.149,.161)
 cyl(well,oak,0,1.751,0,.179,1.917,.179,20,[0,0,P/2]);pot(well,oak,.969,0,.645,.236,.398)
 box(well,wood,0,.958,-.231,1.686,.091,1.14);obstacle(-12.535,10.688,2.032,2,0,1.959,'石井')
 lantern(g,-11.75,0,5.89,.894,.367)
 let stall=group(g,-13.393,.688,-.673)
 box(stall,oak,0,.743,0,2.619,.264,.831)
 for(let s of sides){box(stall,wood,s*1.041,.341,0,.137,.683,.637);box(stall,wood,s*.635,.768,.433,1.17,.208,.048);oval(stall,gold,s*.635,.77,.474,.057,.051,.041)}
 for(let j=0;j<8;j++){
 let p=group(stall,-1.02+(j%5)*.496,j>4?0:.878,j>4?.438:.028)
 pot(p,j%2?metal:wood,0,0,0,.223,.408)
 let b=group(p,0,.29,0);sway(b,.042,'x',4)
 for(let i=0;i<8;i++){
 let v=i*2.4,r=rnd(.05,.269),a=[sin(v)*r,rnd(.369,.665),cos(v)*r]
 line(b,pine,[0,0,0],a,.009)
 burst(b,[red,0xff8e1c,0x8063c9,0xf36b7d,0xffce2a,rice,0xd23356,0xad60e4][j],...a,j===2?.068:.112,5+j%5,j%3+1)
 }}
 sign(stall,'秋の花',.773,.453,.593,.762,.341)
 obstacle(-13.393,-.673,2.643,1.065,.68,2.79,'花摊')
 for(let j=0;j<3;j++){
 box(g,wood,-13.29,.234+.38*j,2.381-j*.553,3.428,.133,.61)
 for(let i=0;i<6;i++){
 let x=-14.71+i*.563,z=2.383-j*.553,y=.301+.38*j
 pot(g,i%2?0x48777a:0xbc5531,x,y,z,.234,.29)
 if(j<2)burst(g,[rice,0xffcb42,0x9866d5][i%3],x,y+.439,z,.221,11,3)
 else{line(g,bark,[x,y+.26,z],[x+.11,y+.694,z],.054,.021);oval(g,i%2?pine:red,x+.112,y+.699,z,.339,.176,.25)}
 }}
 obstacle(-13.29,1.82,3.5,1.82,0,1.95,'盆景')
 pot(g,0x5c5254,-11.573,0,3.103,.422,.711);cyl(g,aqua,-11.573,.729,3.103,.382,.018)
 for(let s of sides){
 box(g,wood,5.973+s*1.18,1.043,6.746,.12,2.086,.11)
 for(let j=0;j<9;j++){
 let p=group(g,5.975+(j-4)*.263,1.388+s*.249,6.746)
 for(let i=0;i<4;i++)oval(p,[red,peach,rice,0xffd539][(j+i)%4],.083*sin(i*P/2),.083*cos(i*P/2),0,.051,.112,.022,[0,.29,-i*P/2-.27],6)
 tick(t=>p.rotation.z=t*.26-6*ramp(1+j*.097,4+j*.097,mod(t,58)))}
 }
 for(let j=0;j<4;j++){
 let x=5.23+.512*j
 oval(g,rock,x,.271,7.346,.23,.318,.25);oval(g,rock,x,.634,7.346,.216,.211,.214)
 oval(g,red,x,.776,7.346,.23,.133,.219);oval(g,red,x,.888,7.346,.062,.07,.075);oval(g,wine,x,.452,7.556,.159,.152,.061)
 for(let s of sides)oval(g,coal,x+.074*s,.636,7.543,.034,.011,.019)
 }
 obstacle(5.976,6.968,2.65,1.204,0,2.07,'风车与地藏')
 for(let j=0;j<92;j++){
 let x=j<50?9+choose(sides)*rnd(3.15,3.58):choose([.323,2.647]),z=rnd(-3.57,4.07),y=rnd(.31,.59)
 line(g,pine,[x,0,z],[x,y,z],.009)
 for(let i=0;i<7;i++){let a=i*.899;wire(g,0xf02724,[[x,y,z],[x+.071*sin(a),y+.084,z+.078*cos(a)],[x+.141*sin(a),y+.032,z+.141*cos(a)],[x+.163*sin(a),y+.151,z+.163*cos(a)]],.008,5,4)}
 }
}

