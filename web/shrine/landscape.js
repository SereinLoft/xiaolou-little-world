'use strict'
const {high,stepZ,stairY,bridgeY,pondZ,pr}=ShrineMap
function lantern(g,x,y,z,size=1,order=.5,block=true){
 let p=group(g,x,y,z);p.scale.setScalar(size)
 if(block)obstacle(x,z,.67*size,.67*size,y,y+size*1.88,'石灯笼')
 slab(p,stone,0,.085,0,.71,.17,.71,12);cyl(p,rock,0,.24,0,.3,.18,.16,8);cyl(p,rock,0,.63,0,.136,.64,.125,8)
 for(let j of [.36,.89])cyl(p,stone,0,j,0,.159,.062,.159,8)
 cyl(p,rock,0,1,0,.2,.19,.41,8);box(p,stone,0,1.1,0,.64,.08,.64)
 box(p,source(p,0,1.35,0,order),0,1.34,0,.41,.44,.41)
 for(let s of sides)for(let l of sides)box(p,stone,s*.215,1.33,l*.215,.08,.47,.08)
 for(let l of sides)for(let k=-1;k<=1;k++)box(p,wood,k*.102,1.34,l*.216,.014,.4,.018)
 cyl(p,rock,0,1.63,0,.61,.19,.18,4,[0,P/4,0]);cyl(p,stone,0,1.75,0,.22,.14,.095,8)
 oval(p,rock,0,1.9,0,.105,.14,.105)
 oval(p,moss,-.23,1.63,.14,.19,.047,.19,[0,0,.19],8);leaf(p,.16,1.69,.24,.13,2)
}
function tree(g,x,y,z,h,r,type='maple'){
 const big=type==='gold',needle=type==='pine',fruit=type==='fruit'
 let a=[x,y,z],b=[x-h*.046,y+h*.34,z],c=[x+h*.035,y+h*.62,z-.25],w=big?.65:.205
 if(needle){b[0]+=1.1;c[0]+=1.55}
 if(type==='cedar'){
 line(g,bark,a,[x,y+h,z],.19,.04)
 for(let j=0;j<7;j++){
 let fill=choose([0x38665c,0x396455,0x28544b]),v=[],faces=[],n=40
 let angle=j*.351+x*6,yy=y+h*(.247+j*.107),len=h*(.292-.008*j)
 for(let k=0;k<n;k++){
 let a=angle+k*U/n,u=noise(j*52+k+x),w=r*(1-.113*j)*(.91+.3*u)*(k%2?.79:1.07)
 // Behind the small altar, the lowest boughs fan out along the back wall.
 let lateral=w*cos(a),depth=w*sin(a)*(x>11.8&&sin(a)>0?mix(.27,1,ramp(7.48,8.72,yy)):1)
 let l=v.length,b=(l+3)%(3*n)
 v.push([x+lateral,yy+.063*h*(k%2?.37+u*.48:-u*.42),z+depth],[x+.454*lateral,yy+len*.43,z+.454*depth],[x+.026*lateral,yy+len,z+.026*depth])
 faces.push(l,b,l+1,b,b+1,l+1,l+1,b+1,l+2,b+1,b+2,l+2)
 }
 add(g,meshGeo(v,faces),[fill,3])
 }
 return
 }
 if(big)sacredTree(g,x,y,z)
 else{line(g,bark,a,b,w,w*.77,10);line(g,wood,b,c,w*.82,w*.52,10)
 for(let j=0;j<9;j++){let v=j*2.4;wire(g,bark,[[x+cos(v)*w*.7,y+1,z+sin(v)*w*.7],[x+cos(v)*w,y+.19,z+sin(v)*w],[x+cos(v)*w*2.8,y,z+sin(v)*w*2.8]],w*.19,6)}}
 for(let j=0;j<(big?29:16);j++){
 let v=j*2.4,t=j/(big?29:16),rr=r*(.72-.63*t*t),base=j<4?b:c,
 end=[c[0]+cos(v)*rr,y+h*(.57+t*.368)+rnd(-.37,.25),c[2]+sin(v)*rr],
 elbow=blend(base,end,.59);elbow[1]-=rnd(.23,.78)
 if(big){
 let dir=blend(base,elbow,.43);dir[1]-=.078
 sweep(g,[0x714230,18],[[base[0],base[1]-.45,base[2],j<4?.346:.211],[...dir,j<4?.264:.173],[...elbow,.128],[...blend(elbow,end,.62),.086],[...end,.014]],22,12,1,.042)
 }else{line(g,wood,base,elbow,w*.43,w*.22);line(g,bark,elbow,end,w*.23,w*.04)}
 if(fruit){for(let i=0;i<5;i++){let q=blend(elbow,end,rnd(.4,1));q[0]+=rnd(-.32,.32)
 line(g,bark,end,q,.014);oval(g,peach,...q,.11,.095,.108,null,8)}continue}
 let R=r*rnd(.21,.4),col=big?choose([0xffbf16,0xf8aa12,0xffda29,0xe89417]):needle?0x46754a:choose([0xcd2024,0xed4321,0xe2591b,0xb41e2e])
 for(let l=0;l<5;l++){
 let A=l*2.39,X=end[0]+R*cos(A)*.46,Y=end[1]+rnd(-.22,.2)*R,Z=end[2]+sin(A)*R*.46
 oval(g,[col,3],X,Y,Z,R*.69,R*(needle?.14:.32),R*.62,[0,v,rnd(-.18,.18)],8)
 }
 for(let l=0;l<(big?260:needle?38:108);l++){
 let angle=rnd(0,U),s=rnd(.15,1.16),dy=sqrt(max(0,1-s*s))*rnd(.1,.56)*choose(sides)
 leaf(g,end[0]+cos(angle)*s*R,end[1]+R*dy,end[2]+sin(angle)*s*R,rnd(.1,big?.32:.24),angle,big,rnd(-1.5,1.5),needle?0x436948:null)
 }
 }
}
function landscape(){
 let g=H.groups.terrain
 for(let s of sides){
 box(g,[0x915940,1],s*10.75,-1.39,0,10.5,2.7,32)
 box(g,moss,s*10.75,-.105,0,10.5,.21,32)
 }
 box(g,[0x8d523f,1],0,-1.4,-4.29,11.02,2.68,23.42)
 box(g,moss,0,-.11,-4.29,11.02,.215,23.42)
 box(g,bark,0,-2.81,0,32.08,.34,32.08)
 box(g,brass,0,-2.965,0,32.11,.044,32.11)
 box(g,0x48303a,0,-3.1,0,32.15,.23,32.15)
 for(let side=0;side<4;side++){
 let p=group(g,0,0,0,side*P/2)
 for(let i=0;i<96;i++){
 let x=i/3-15.83,lim=side===0&&abs(x)<5.45
 if(lim&&abs(x)<4.43)continue
 let depth=lim?2.32:rnd(.27,.39)
 box(p,[lim?0x8f5237:0x613f31,1],x,-depth/2-.01,16,.334,depth+.06,.016)
 for(let j=0;j<3;j++){
 let h=rnd(.18,.44);if(!lim)slab(p,choose([0x6d4c48,0x916344,0xad7252,0x614951]),x,rnd(-2.57,-.52),15.99,rnd(.2,.68),h,.15,7)
 }
 }
 }
 for(let s of sides)for(let j=0;j<30;j++){
 let z=7.42+(j+.5)*.286,x=sqrt(max(0,pr*pr-(z-pondZ)**2)),w=5.52-x
 box(g,moss,s*(5.51-w/2),-.12,z,w,.235,.29)
 box(g,0x925539,s*(5.51-w/2),-1.47,z,w,2.6,.29)
 }
 box(g,0xaa6037,0,-2.44,11.72,11,.44,8.55)
 for(let i=0;i<5;i++)ring(g,brass,-7-i*.22,-1.36+.22*sin(i),16.04,.088,.03,[0,0,0])
 for(let i=0;i<4;i++)slab(g,0x99bac3,7+i*.13,-1.85+sin(i)*.18,16.08,.26,.14,.065)
 box(g,[0x6d6262,1],6,1.53,-10.1,20,3.06,11.8)
 box(g,moss,6,3.12,-10.1,20,.24,11.8)
 for(let side=0;side<3;side++){
 let p=side===0?group(g,6,0,-4.25):group(g,side===1?-4:16,0,-10.1,side===1?-P/2:P/2)
 for(let j=0;j<5;j++){
 let x=side?-5.8:-10,edge=side?5.8:10
 while(x<edge-.1){
 let w=min(edge-x,rnd(.84,1.87));x+=w
 if(!side&&x-w> .96&&x<5.1)continue
 let col=choose([0x806f75,0x877e83,0x938685,0x78757f,0x746775]),depth=rnd(.47,.84),yaw=rnd(-.07,.07)
 // Tuck the top course under the turf instead of sharing its 3.24 m surface.
 slab(p,[col,1],x-w/2,.325+j*.64-(j===4?.016:0),0,w+.15,.71,depth,10,yaw)
 let seam=group(p,x-w*.48,.64+j*.64,depth*.372,yaw)
 if(rnd()<.72)for(let ii=-8;ii<=8;ii++){
 let t=ii/8,u=noise(x*18+j*21+ii),r=(.041+.064*u)*(1-.39*abs(t))
 oval(seam,[[0x607633,0x8a9b36,0xa9ae44][(ii+9)%3],4],t*w*.267,.017*(u-.45),.014-.061*t*t,r*1.26,.044+u*.029,.089+u*.032,[0,t*.33,t*.31],9)
 if(u>.61)oval(seam,[0x60742b,4],t*w*.253,-r*.586,.071-.045*t*t,r*.62,r*1.19,.048,null,8)
 }
 if(rnd()<.43||!side&&j===1&&abs(x-w*.48+6)<1)for(let k=-2;k<=2;k++){
 let a=group(seam,.061*k-.09,.029,.063);a.rotation.set(.55+.14*k,0,-.39*k)
 let h=.17+.15*noise(k+x*13)
 line(a,pine,[0,0,0],[0,h,.078],.009,.003)
 for(let m=0;m<6;m++)for(let s of sides){
 let u=m/6
 oval(a,[m<3?0x568048:0x98ae4b,3],s*(.033-.023*u),h*(.24+.74*u),.078*(.24+.74*u),.014,.059-.035*u,.008,[.15,0,-s*.97],7)
 }
 }
 }
 }
 }
 for(let i=0;i<18;i++){
 let z=stepZ(i),y=(i+1)*.18
 box(g,stone,9,y/2-.04,z,4.48,y-.08,.49)
 for(let j=-2;j<=2;j++)slab(g,[choose([0xb2a69a,0xbab3ab,0xc2b9a9]),1],9+j*.89,y-.089+.01*abs(j),z,.95,.18,.55,12)
 for(let s of sides){box(g,rock,9+s*2.24,y-.01,z,.26,.31,.5);oval(g,moss,9+s*2.02,y+.04,z,.12,.036,.22,null,6)}
 fall(g,9,y+.024,z,2,.206,7,true)
 }
 for(let i of [0,5,10,15])for(let s of sides)lantern(g,9+s*2.65,stairY(stepZ(i)),stepZ(i)-(i===0?.174:0),1.12,.12+i*.043)
 for(let s of sides)for(let i=0;i<18;i++){
 let y=stairY(stepZ(i));box(g,stone,9+s*2.71,y*.5,stepZ(i),.88,y,.5)
 }
 box(g,[0xb7a692,1],9,.004,10.2,4.4,.025,11.6)
 for(let i=0;i<14;i++)for(let j=-1;j<=1;j++)slab(g,rock,9+j*1.07,.023+.002*j,4.85+i*.827,1.14,.07,.88,12)
 for(let i=0;i<10;i++)for(let j=-1;j<=1;j++)slab(g,rock,9+j*1.09,3.236+.002*j,-4.64-i*.9,1.18,.07,.96,12)
 for(let i=0;i<15;i++)slab(g,[choose([0xa4a196,0xb8b0a2,0xc7b6a2]),1],-9.6+.43*cos(.39*i),.015,2.55+i*.91,1.85,.075,.94,10,rnd(-.13,.13))
 for(let i=0;i<22;i++){let x=-9.6+i*.84;if(abs(x-1.5)<2.1)continue;slab(g,rock,x,.02,4.9+.21*sin(i),rnd(.88,1.19),.08,rnd(.79,1.25),9,rnd(-.53,.51))}
 for(let i=0;i<9;i++)slab(g,rock,-1.42+.16*sin(i),.018,4.24-i*.73,1.02,.066,.82,9)
 for(let i=0;i<6;i++)slab(g,rock,-1.45+i*.25,.02,5.51+i*.44,.84,.065,.67)
 for(let i=0;i<170;i++){
 let x=rnd(-15.8,15.8),z=rnd(-3.5,15.8)
 if(abs(x-9)<3.25||abs(x+9.6)<1.56||abs(z-4.9)<.81||hypot(x,z-12.9)<5.6||abs(x-1.5)<1.4||abs(x+1.4)<1||x< -4&&z<11)continue
 oval(g,[choose([0x8da338,0x9baf43,0x91a44b]),4],x,-.025,z,rnd(.36,1.2),rnd(.055,.19),rnd(.32,.86),null,8)
 }
 let a=H.groups.ginkgo
 tree(a,-1.48,high,-5.63,10.6,4.52,'gold')
 // Keep the seed stream of the existing garden stable.
 indexRand+=37
 fall(a,-1.4,.029,-1.81,2.17,1.88,1040,true);fall(a,-1.4,3.246,-6,2.5,1.64,560,true)
 for(let i=0;i<14;i++)tree(g,-3+i*1.38,high,i>=11?-15.93:i>=6?-15.8:-15.38,rnd(4.7,7.48),rnd(.82,1.46)*(i>=6&&i<11?.81:1),'cedar')
 for(let i=0;i<59;i++){
 let x=rnd(-15.88,-4.14),z=rnd(-15.85,-12.35),h=rnd(5.5,10.46),dx=rnd(-.74,.74)
 line(g,[0x799039,3],[x,0,z],[x+dx,h,z],.081,.04)
 for(let j=0;j<7;j++){
 let y=h*j/7;cyl(g,0x415832,x+dx*j/7,y,z,.072,.07)
 if(j>3)for(let l=0;l<6;l++)oval(g,pine,x+dx*j/7+sin(l)*.45,y,z+cos(l)*.4,.093,.048,.53,[.2,l,0],6)
 }
 }
 for(let [x,z,h,r] of [[-14,6,5.4,3.1],[-14,-13.93,5.67,2.16],[-3.64,1.57,4.65,1.48],[14,6.7,5.5,3.68],[14,-2.52,5.3,2.63],[3.63,-13.31,4.35,1.18],[-5.82,13.87,3.56,1.75]]){
 tree(g,x,z< -4&&x> -4?high:0,z,h,r);fall(g,x,.028,z,1.85,1.41,117);obstacle(x,z,.57,.57,0,6,'枫树')
 }
 tree(g,-5.35,0,-13.8,7.03,2.04,'fruit')
 tree(g,-5.48,0,11.82,4.45,2.29,'pine')
}

