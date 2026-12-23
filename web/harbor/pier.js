'use strict'
const posts=[],drops=[]
function drips(p,x,y,z,r=.025){
 drops.push([p,x,y,z])
 oval(p,0xffffd9,x,y,z,r*.7,r,r*.7)
}
const lampOrder=[2,0,1,3,4,5]
function streetlight(x,z,i){
 i=lampOrder[i]
 posts.push([x,z])
 let g=group(props,x,0,z)
 block('港灯',x,z,.364,.364,4.1)
 cyl(g,ink,0,1.987,0,.073,3.974,.047)
 cyl(g,steel,0,.37,0,.149,.732,.089)
 for(let j=0;j<3;j++)cyl(g,j===2?brass:ink,0,.064+j*.092,0,.196-j*.026,.093)
 cyl(g,ink,0,3.904,0,.165,.257,.273)
 cyl(g,luminous(0xffdd8c,2.6,i),0,4.108,0,.244,.281,.307)
 cyl(g,seaBlue,0,4.326,0,.445,.196,.061)
 ring(g,ink,0,4.241,0,.449,.03,pi/2)
 ring(g,milk,0,4.008,0,.31,.032,pi/2)
 for(let j=0;j<6;j++){
 let a=j*pi/3
 bar(g,ink,[.254*sin(a),3.973,.254*cos(a)],[.322*sin(a),4.245,.322*cos(a)],.016)
 drips(g,.451*sin(a),4.217,.451*cos(a))
 }
}
function signal(p,x,z,h=4.12,sock=false){
 cyl(p,ink,x,h/2,z,.048,h,.032)
 oval(p,brass,x,h,z,.069)
 let g=live(group(p,x,h-.17,z));let fabric=[]
 for(let j=0;j<8;j++){
 let q=group(g,j*.155,0,0)
 if(sock)cyl(q,j%2?milk:red,0,0,0,.193-.014*j,.167,.207-.014*j,12).rotation.z=pi/2
 else box(q,j===1||j===6?milk:0xdf5938,0,-.301,0,.164,.61,.024)
 fabric.push(q)
 }
 tick(t=>{g.rotation.y=.267+.22*sin(.82*t-x)+gust(t,z)*.51
 let t0=t*3.7+z,v=gust(t,z)
 fabric.forEach((q,i)=>{q.position.z=.099*sin(t0-i*.678);q.position.y=-i*(.056-.047*v)+.042*sin(t0-i*.494);q.rotation.z=-.305+.21*v+.101*cos(t0-i*.494)})})
 block('旗杆',x,z,.12,.12,h)
}
function vending(){
 let g=H.dispenser=live(group(props,8.95,0,-10.95))
 block('自动贩卖机',8.95,-10.95,1.531,1,2.14)
 box(g,0xd43a2c,0,1.013,0,1.515,2.026,.913)
 box(g,0x9e3222,0,.077,0,1.594,.154,.917)
 box(g,white,0,1.402,.462,1.428,1.217,.069)
 let panel=H.drinkPanel=luminous(0xffebc0,.9,5)
 box(g,panel,0,1.366,.514,1.353,1.038,.058)
 for(let i=0;i<3;i++){
 for(let j=0;j<8;j++){
 let x=(j-3.5)*.158,y=1.058+i*.33,c=pick([red,seaBlue,brass,0x56a187,milk,0x42659c])
 cyl(g,c,x,y,.576,.055,.186);cyl(g,silver,x,y+.096,.576,.053,.011)
 cyl(g,milk,x,y+.009,.576,.0554,.049)
 oval(g,j%4?0x306699:red,x,y-.143,.601,.041,.019,.021)
 }
 box(g,white,0,.926+i*.33,.56,1.336,.081,.069)
 }
 box(g,ink,.459,.598,.494,.33,.37,.104)
 box(g,0xa0d997,.457,.677,.554,.195,.084,.025)
 box(g,brass,.519,.538,.556,.052,.137,.032)
 label(g,-.192,.602,.484,.771,.261,'し お か ぜ','#cc3025','#fff9d8')
 let tray=H.tray=live(group(g,0,.292,.495))
 box(tray,ink,0,0,0,1.033,.228,.075)
 box(tray,H.slot=paint(steel),0,-.073,.047,.93,.069,.029)
 H.slot.emissive.set(0xffcc49);H.slot.emissiveIntensity=0
 for(let i of [-1,1])cyl(g,0x8f5e3e,i*.859,1.253,0,.051,2.51)
 box(g,0x7c9e9b,0,2.454,.293,2.023,.111,1.736,0,.107)
 for(let j=-7;j<=7;j++)box(g,j%4?0x648381:0xb16843,j*.133,2.52,.302,.023,.043,1.733,0,.107)
 for(let i=0;i<21;i++)box(g,0xa35533,rnd(-1,1),2.371,1.157,.079,rnd(.027,.106),.018)
 bake(g);bake(tray)
}
function casePair(){
 for(let i=0;i<2;i++){
 let g=group(props,4.23-i*.484,0,-6.894+.054*i,-.123)
 box(g,silver,0,.139,0,.428,.263,1.038)
 for(let k of [-1,1]){
 cyl(g,silver,0,.143,k*.506,.214,.246)
 box(g,ink,.206,.126,k*.31,.048,.091,.096)
 box(g,steel,0,.141,k*.331,.438,.284,.046)
 }
 for(let s of [-1,1])box(g,0xdce0d9,.172*s,.271,0,.026,.015,.936)
 line(g,ink,[[.202,.147,-.118],[.306,.157,-.1],[.306,.157,.089],[.205,.147,.118]],.017)
 }
 block('乐器硬箱',3.99,-6.853,1.093,1.503,.33)
}
function umbrella(){
 const g=H.props.umbrella=live(group(props))
 let fan=group(g,0,.777,0),closed=group(g,0,.619,0)
 line(g,ink,[[0,.893,0],[0,0,0],[.028,-.109,0],[.115,-.113,0],[.137,-.048,0]],.013)
 cyl(g,brass,0,.875,0,.02,.123)
 let cover=paint(0xaff5ff,null,.303)
 let o=mesh(fan,new T.SphereGeometry(.695,10,5,0,tau,0,1.28),cover,0,-.389,0)
 o.scale.y=.62
 cyl(closed,glass,0,-.061,0,.076,.614,.021,10)
 for(let i=0;i<10;i++){
 let a=i*pi/5,s=sin(a),c=cos(a)
 line(fan,steel,[[0,.04,0],[s*.314,-.009,c*.314],[s*.562,-.121,c*.562],[s*.672,-.267,c*.672]],.006)
 bar(fan,milk,[s*.672,-.267,c*.672],[sin(a+.628)*.672,-.267,cos(a+.628)*.672],.012)
 bar(closed,silver,[.076*s,-.366,.076*c],[.02*s,.245,.02*c],.006)
 drips(fan,s*.672,-.278,c*.672,.022)
 for(let j=0;j<3;j++){let v=rnd(.25,1.22);oval(fan,milk,.701*sin(v)*s,.433*cos(v)-.389,.701*sin(v)*c,.011)}
 }
 bake(fan);bake(closed)
 H.props.setUmbrellaOpen=open=>{fan.visible=!!open;closed.visible=!open}
 H.props.umbrellaRest=()=>{props.add(g);g.position.set(4.841,.151,-6.338);g.rotation.set(.276,0,.334);H.props.setUmbrellaOpen(true)}
 H.props.umbrellaRest()
}
function tools(){
 for(let i of [-1,1]){
 let g=group(props,.684+i*.176,.033,-9.076,i*.158);g.rotation.z=i*.151;g.rotation.x=-.118
 cyl(g,teak,0,.849,0,.027,1.69)
 ring(g,ink,0,1.978,0,.334,.023)
 for(let i=-3;i<4;i++){
 let x=i*.085,h=sqrt(.111-x*x)
 bar(g,steel,[x,1.978-h,0],[x,1.978+h,0],.006)
 bar(g,steel,[-h,1.978+x,0],[h,1.978+x,0],.006)
 }
 }
 pail(props,1.206,.017,-8.983,flame)
 block('网兜与桶',.82,-9.049,1.362,.438)
 for(let i=0;i<8;i++){
 let x=-11.85+i%3*.903,z=-1.773+floor(i/3)*.804
 for(let j=0;j<1+i%4;j++)crate(props,x,j*.331,z,(i+j)%3===0,.049*(i-4),j===i%4)
 }
 block('鱼箱堆',-10.926,-.94,2.75,2.432)
 scalePan(props,-9.807,0,.72);block('磅秤',-9.807,.72,.736,.736,.56)
 let net=live(group(props,-11.827,2.42,4.36,1.238))
 for(let i of [-1,1]){
 let v=net.localToWorld(V(i*2.153,0,0));cyl(props,steel,v.x,1.312,v.z,.057,2.624)
 cyl(props,ink,v.x,.18,v.z,.158,.36)
 }
 block('晒网架',-11.827,4.36,1.791,4.459)
 // The spar belongs to the posts. Only the mesh below its hanging line can move.
 const ends=[-1,1].map(s=>net.localToWorld(V(s*2.153,0,0)).toArray())
 bar(props,steel,ends[0],ends[1],.046)
 for(let i=-16;i<=16;i++){
 let x=i*.128
 line(net,0x387880,[[x,-.01,0],[x,-.834,.109],[x,-1.546+.182*sin(i*.44),.075],[x,-1.833+.156*sin(i*.44),.121]],.012)
 if(i%2===0)oval(net,i%4===0?flame:milk,x,-.283+.196*cos(x*2.86),.189,.108)
 }
 for(let i=0;i<14;i++)line(net,0x438b8b,[[-2.092,-.126*i,0],[0,-.126*i-.122,.196],[2.09,-.126*i,0]],.012,14)
 line(net,brass,Array.from({length:29},(_,i)=>{let x=(i-14)*.145;return [x,-.283+.196*cos(x*2.86),.189]}))
 bake(net)
 net.name='hanging-net'
 const web=net.children.map(o=>{
 const p=o.geometry.attributes.position
 p.setUsage(T.DynamicDrawUsage)
 o.geometry.computeBoundingSphere();o.geometry.boundingSphere.radius+=.66
 return {p,base:p.array.slice()}
 })
 tick(t=>{
 // Bend in local space about the fixed top edge, with a short lag along the span.
 for(const {p,base} of web){
 for(let i=0;i<base.length;i+=3){
 const x=base[i],y=base[i+1],z=base[i+2],h=sat(-y/1.9)
 const phase=t-.13*h-.07*x
 const angle=(.023*sin(phase*1.3+x*.51)+.011*sin(phase*1.83+x*.93)+.226*gust(phase,4))*(.58+.42*h)
 p.array[i+1]=y*cos(angle)-z*sin(angle)
 p.array[i+2]=y*sin(angle)+z*cos(angle)
 }
 p.needsUpdate=true
 }
 })
 let winch=group(props,-10.167,0,5.183)
 block('手摇吊机',-10.167,5.183,1.222,1.23,2.8)
 cyl(winch,ink,0,.193,0,.471,.386,.366)
 cyl(winch,0xbd623e,0,.682,0,.235,.633)
 for(let i=0;i<12;i++)cyl(winch,i%2?0x965931:brass,0,.468+i*.043,0,.285,.044)
 bar(winch,steel,[0,.36,0],[0,1.311,0],.088)
 line(winch,0xb37242,[[0,1.218,0],[.268,1.287,0],[.266,1.04,0],[.501,1.04,0]],.046)
 bar(winch,ink,[-.306,.33,-.297],[-.306,2.316,-.297],.062)
 bar(winch,brass,[-.306,1.666,-.297],[1.455,2.914,-.306],.083)
 line(winch,steel,[[-.306,2.323,-.297],[1.463,2.948,-.297],[1.489,2.325,-.297]],.019,12)
 ring(winch,ink,1.48,2.184,-.295,.123,.034)
 signal(props,-11.56,6.938,4.3,true);signal(props,13.331,-2.233,3.942)
 let skiff=H.skiff=live(group(props,-11.03,.362,11.41))
 skiff.rotation.set(.265,0,pi)
 hull(skiff,4.609,1.989,0x995135,teak)
 for(let j=0;j<9;j++)box(skiff,j%2?0xb46d44:0xe09653,(j-4)*.126,-.45,0,.117,.081,3.241)
 box(skiff,teak,0,-.502,0,.128,.109,3.967)
 bake(skiff)
 block('倒扣舢板',-11.03,11.4,2.081,4.651,1.28,-1)
 for(let x of [-12.067,-10.036])for(let z of [9.672,12.626])box(props,teak,x,-.021,z,.111,1.56,.16)
 for(let i=0;i<3;i++)ring(props,plain(honey),-9.742,.037+i*.059,7.62,.421-i*.041,.038,pi/2)
}
;(()=>{
 for(let [i,x,z] of [[0,-11.43,-3.309],[1,-6.537,-.867],[2,-6.548,11.875],[3,1.7,-6.478],[4,10.134,-3.31],[5,13.29,.28]])streetlight(x,z,i)
 for(let [i,j] of [[0,1],[1,2],[1,3],[3,4]]){
 let [x,z]=posts[i],[a,b]=posts[j]
 for(let d of [0,.106])line(props,ink,[[x,3.882-d,z],[mix(x,a,.49),3.253-d,mix(z,b,.49)],[a,3.882-d,b]],.012)
 }
 let sign=group(props,-11.204,0,-5.667,.211)
 for(let s of [-1,1])cyl(sign,ink,.891*s,.958,0,.055,1.916)
 box(sign,steel,0,1.53,0,2.201,.914,.107)
 label(sign,0,1.531,.061,2.125,.832,'汐 見 港  /  SHIOMI|⚠  注意落水','#e5d6af','#b13725')
 block('落水告示',-11.204,-5.667,2.253,.582)
 vending();casePair();umbrella();tools()
 bake(props)
})()

