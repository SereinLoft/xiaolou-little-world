'use strict'
const cement=paint(0xffffff,sheet(1024,1024,(a,w,h)=>{
 a.fillStyle='#e1e1d9';a.fillRect(0,0,w,h)
 for(let i=0;i<9500;i++){
 let x=rnd(0,w),y=rnd(0,h),s=i<350?rnd(4,65):rnd(.3,2.5)
 a.fillStyle=pick(['#56696716','#ffffff50','#96774414','#ffffff30','#60868812'])
 a.beginPath();for(let k=0;k<8;k++){let v=k*pi/4;a.lineTo(x+cos(v)*s*rnd(.6,1),y+sin(v)*s*rnd(.2,1))}a.fill()
 }
 a.strokeStyle='#9aa4a355';a.lineWidth=2;a.strokeRect(0,0,w,h)
})),warning=paint(0xffffff,sheet(512,96,(a,w,h)=>{
 a.fillStyle='#303841';a.fillRect(0,0,w,h);a.fillStyle='#fbc434'
 for(let i=-1;i<5;i++){a.beginPath();a.moveTo(i*128,0);a.lineTo(i*128+65,0);a.lineTo(i*128-6,h);a.lineTo(i*128-71,h);a.fill()}
 for(let i=0;i<1350;i++){a.fillStyle='#dcdad595';a.fillRect(rnd(0,w),rnd(0,h),rnd(1,7),rnd(1,4))}
}))
function deck(id,x0,z0,x1,z1,y=0){
 let w=x1-x0,d=z1-z0,x=x0+w/2,z=z0+d/2
 box(quay,0x849397,x,(y-4.635)/2,z,w,y+4.605,d)
 let g=new T.PlaneGeometry(w,d),uv=g.attributes.uv
 for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*w/2.8,uv.getY(i)*d/2.8)
 let o=mesh(quay,g,cement,x,y+.002,z);o.rotation.x=-pi/2;o.castShadow=false
 patch(id,x0,z0,x1,z1,y)
}
function fence(p,x,z,length,ang=0,height=.93,col=steel){
 let g=group(p,x,0,z,ang),n=Math.ceil(length/1.65)
 for(let i=0;i<=n;i++){
 let q=i*length/n
 cyl(g,col,q,height/2,0,.044,height);cyl(g,silver,q,.063,0,.088,.124)
 }
 for(let y of [height,height*.46])bar(g,col,[0,y,0],[length,y,0],y===height?.045:.021)
 block('护栏',x+cos(ang)*length/2,z-sin(ang)*length/2,abs(cos(ang))*length+.09,abs(sin(ang))*length+.09)
}
function bollard(x,z,ang=0){
 let g=group(props,x,0,z,ang)
 cyl(g,ink,0,.062,0,.245,.12,.23,8);cyl(g,0x313941,0,.25,0,.144,.35,.123)
 cyl(g,0x283744,0,.447,0,.21,.103,.194)
 for(let i=0;i<4;i++){
 let a=i*pi/2; cyl(g,steel,.19*sin(a),.129,.19*cos(a),.027,.039,.027,6)
 ring(g,plain(i===3?0xe88b44:0xb86e3a),0,.166+.053*i,0,.159,.032,pi/2).rotation.z=i*.13
 }
 line(g,honey,[[0,.28,.17],[.23,.13,.16],[.44,.046,.18],[.56,.02,.25],[.66,-.24,.26],[.8,-1,.23]],.034)
 line(g,0x79513a,[[.8,-1,.23],[.92,-1.55,.25],[1.3,-2,.2]],.034)
 block('系船柱',x,z,.48,.48,.5)
}
function lifering(p,x,y,z,ry=0,r=.29){
 let q=group(p,x,y,z,ry);ring(q,flame,0,0,0,r,r*.23)
 for(let i=0;i<4;i++)mesh(q,new T.TorusGeometry(r,r*.245,8,6,.45),milk).rotation.z=i*pi/2-.22
 ring(q,honey,0,0,-.02,r*1.37,.011)
}
function bench(p,x,y,z,w=2.4,ry=0,back=true){
 let g=group(p,x,y,z,ry)
 for(let i=0;i<4;i++)box(g,i%2?honey:0xda9355,0,.388,-.232+i*.155,w,.064,.144)
 for(let s of [-1,1]){
 for(let d of [-.21,.21])box(g,ink,s*(w/2-.18),.186,d,.076,.364,.067)
 box(g,steel,s*(w/2-.18),.33,0,.1,.05,.6)
 if(back)box(g,ink,s*(w/2-.18),.63,-.338,.06,.63,.048,0,-.17)
 }
 if(back)for(let i=0;i<3;i++)box(g,0xd9874d,0,.612+.138*i,-.35-.02*i,w,.122,.054,0,-.15)
}
function curb(g,x,len=1.7){
 box(g,0xdedbd2,x,.095,-.13,len,.19,.27)
 plane(g,warning,x,.097,.008,len,.189);plane(g,warning,x,.191,-.13,len,.269,0,-pi/2)
 let v=g.localToWorld(V(x,0,-.13))
 block('警示坎',v.x,v.z,abs(cos(g.rotation.y))>.5?len:.27,abs(cos(g.rotation.y))>.5?.27:len,.19)
}
function wall(x,z,len,ry,striped,levels=true){
 let g=group(quay,x,0,z,ry),stones=group(g)
 for(let i=0;i<7;i++){
 let y=-.325-.65*i
 for(let a=0;a<len-.01;a+=1.64){
 let w=min(1.64,len-a)
 box(stones,pick(i===0?[0xc8ccbf,0xbec9c5,0xd1d3c5]:i===1?[0x6e9691,0x68918d,0x719893]:[0x547d7d,0x73928c,0x5b7d7d]),a+w/2,y,-.035,w-.016,.633,rnd(.105,.15))
 if(i===1)for(let k=0;k<8;k++)box(g,pick([0x547e76,0x6b877b,0x8aa392]),a+rnd(0,w),rnd(-1.2,-.8),.043,.105,rnd(.025,.42),.012)
 }
 }
 bake(stones,MASONRY)
 for(let a=.3;a<len-.4;a+=3.8){
 ring(g,0x83593c,a,-.47,.104,.106,.024);box(g,steel,a,-.351,.06,.16,.103,.084)
 for(let i=0;i<14;i++)oval(g,pick([0xd5c7a5,0x8d9d8d,0xe2dfbb]),a+rnd(-.25,.38),rnd(-1.87,-1.04),.074,.055,.064,.05,true)
 }
 if(levels)for(let a=1.1;a<len-.2;a+=7.55){
 for(let s of [-1,1])line(g,0x99583b,[[a+s*.217,.02,-.09],[a+s*.217,0,.15],[a+s*.217,-.4,.18],[a+s*.217,-2.63,.18]],.028)
 for(let j=0;j<9;j++)bar(g,j<2?steel:0x895134,[a-.22,-j*.3-.06,.18],[a+.22,-j*.3-.06,.18],.029)
 }
 for(let [a,w] of striped)curb(g,a,w)
}
;(()=>{
 cement.map.wrapS=cement.map.wrapT=T.RepeatWrapping
 box(quay,0x435965,0,-4.85,0,28.14,.48,28.14)
 box(quay,0xebb671,0,-4.647,0,28.17,.07,28.17)
 box(quay,0x1b4856,0,-5.14,0,27.87,.115,27.87)
 deck('西岸',-14,-14,-6,9);deck('北岸',-6,-14,14,-6)
 deck('西岸外',-14,9,-13,14);deck('西平台',-9.25,9,-6,14)
 deck('东堤',9.7,-6,14,4.6)
 wall(-6,14,20,pi/2,[[1.2,1.9],[3.5,1.7],[9.8,2.4],[15,2],[18.6,2]])
 wall(-6,-6,15.7,0,[[1.2,1.9],[3.8,1.6],[6.8,2.2],[9.5,1.7],[15.1,.95]])
 wall(9.7,-6,10.6,-pi/2,[[1.95,2.6],[5.4,2.65],[8.6,2.4]])
 wall(9.7,4.6,4.3,0,[[3.5,1.3]],false)
 wall(-9.25,14,3.25,0,[],false)
 wall(-13,14,5,pi/2,[],false)
 for(let i=0;i<4;i++){
 let h=-(i+1)*.16
 deck('钓台'+i,5,-6+i*.45,8.4,-5.55+i*.45,h)
 box(quay,0xf1e6ca,6.7,h+.005,-5.595+i*.45,3.37,.012,.091)
 }
 deck('登船口',-6,6.22,-5.48,8.6,-.16)
 for(let z of [5.4,9.35,1.04,-4.02,13.3])bollard(-6.36,z)
 for(let x of [-3.33,2.4,8.87])bollard(x,-6.39,-pi/2)
 bench(props,-6.52,0,2.78,2,pi/2,false);block('西岸长凳',-6.52,2.78,.61,2,.42)
 fence(quay,13.77,-5.8,8.48,-pi/2,1.03)
 fence(quay,-13.77,-6.2,14.64,-pi/2)
 fence(quay,-9,13.78,2.04)
 // Slip rails sink into the water along the cut.
 const slope=Math.atan(1.43/5),r=group(quay,-11.125,-.715,11.5)
 r.rotation.x=slope
 box(r,0xa3aca5,0,-.115,0,3.75,.23,5.2)
 for(let s of [-1,1]){
 box(r,0x705743,s*1.23,.03,0,.115,.065,5.19)
 for(let j=0;j<18;j++)box(r,0x6b8382,s*.65,.01,-2.4+j*.28,1.16,.025,.045)
 }
 box(quay,0x627a7e,-11.125,-3.081,11.5,3.75,3.062,5)
 box(quay,0x419499,-11.125,-1.27,13.271,3.75,.529,1.458)
 box(quay,0x7dc8bb,-11.125,-.983,13.265,3.745,.032,1.469)
 patch('滑道',-13,9,-9.25,12.27,0,-.935)
 // Lighthouse, sun-bleached concrete plinth and maintenance cage.
 let l=group(beacon,11.95,0,2.02);block('白灯台',11.95,2.02,2.25,2.25,6.85)
 cyl(l,0xa7bab9,0,.14,0,1.18,.28,1.12,12)
 for(let i=0;i<4;i++)cyl(l,i%2?red:milk,0,.26+(i+.5)*1.04,0,1.01-i*.1,1.04,.91-i*.1,24)
 box(l,ink,0,1.05,.92,.66,1.65,.14);box(l,seaBlue,0,1.02,1,.53,1.49,.048)
 ring(l,milk,0,1.45,1.046,.148,.026);cyl(l,ink,0,4.52,0,1,.2,1.12,24)
 for(let j=0;j<14;j++){
 let a=j*tau/14
 cyl(l,red,sin(a)*1.017,4.93,cos(a)*1.017,.025,.74)
 if(j%2===0)cyl(l,ink,sin(a)*.592,5.205,cos(a)*.592,.035,1.19)
 }
 for(let y of [4.98,5.29])ring(l,red,0,y,0,1.025,.032,pi/2)
 cyl(l,darkGlass,0,5.17,0,.59,1.15,.59,24)
 cyl(l,luminous(0xffdf91,2,7),0,5.2,0,.365,.87,.365,16)
 for(let i=0;i<7;i++)ring(l,brass,0,4.86+i*.11,0,.365,.021,pi/2)
 cyl(l,red,0,6.04,0,.893,.57,.16,24);oval(l,brass,0,6.37,0,.125);cyl(l,ink,0,6.73,0,.021,.74)
 lifering(l,.79,1.08,.777,.5)
 const barriers=H.breakers=live(group(quay))
 for(let j=0;j<22;j++){
 let x=j<14?rnd(12.25,13.77):rnd(9.8,12.27),z=j<14?rnd(4.69,7):rnd(4.92,5.6)
 let y=rnd(-1.05,-.43)
 // Leave a clear casting lane below the lighthouse and keep the highest arms offshore.
 for(let [ex,ey,ez] of [[10.611,.75,4.491],[13.22,1,3.648]])z=max(z,ez+sqrt(max(0,2.34**2-(ex-x)**2-(ey-y)**2)))
 let g=group(barriers,x,y,z,rnd(0,6));g.rotation.z=rnd(-1.5,1.5)
 let c=pick([0xc1cbc6,0xabbcbb,0xe5e0ce,0xafc5c6])
 for(let i=0;i<4;i++){
 let a=i*tau/3,o=cyl(g,c,0,0,0,.263,.846,.148,7)
 let d=i===3?V(0,1,0):V(.94*sin(a),-.333,.94*cos(a))
 o.position.copy(d).multiplyScalar(.342);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())
 }
 }
 bake(barriers)
 // Enamel nameplate on the edge of the model
 box(quay,ink,-7.59,-2.08,14.08,2.78,.859,.107)
 label(quay,-7.59,-2.08,14.139,2.64,.76,'汐 見 港  ｜  SHIOMI','#254756','#ffe3a6')
 bake(quay);bake(beacon)
})()

