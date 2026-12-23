'use strict';
globalThis.ShrineMap=(()=>{
const H={walkable:[]}, {abs,atan2,hypot,min,max,PI:P}=Math
const clamp=(a,l=0,h=1)=>min(h,max(l,a)),blend=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f)
const high=3.24,stepZ=i=>4.44-(i+.5)*.48,stairY=z=>.18*clamp(Math.ceil((4.44-z)/.48),0,18),
 bridgeY=x=>.31*max(0,1-((x-1.5)/2.25)**2),pondZ=12.9,pr=5.35
// All heights in metres. Seats have a separate approach point on the walking surface.
const anchors=H.anchors={},nav=H.nav={points:{},edges:[]},pts=nav.points,meta=H.walkMeta={}
function point(id,x,z,y=H.floorAt(x,z)){pts[id]=[x,y,z]}
function link(...ids){for(let j=1;j<ids.length;j++){
 let a=ids[j-1],b=ids[j],indoor=pts[a][2]<-1.52&&pts[b][2]<-1.52&&pts[b][0]<-4.7
 nav.edges.push([a,b]);meta[a+'>'+b]=meta[b+'>'+a]={indoor}
}}
function anchor(id,label,x,z,yaw,pitch,seat=null){
 let indoor=['orrery','reading','catIndoor'].includes(id),shelter=indoor||['engawa','catEngawa','haidenEave','temizuEave'].includes(id)
 point(id,x,z)
 let p=seat?.slice(0,3)||pts[id]
 anchors[id]={label,pos:p,pose:seat?'sit':'stand',yaw,pitch,indoor,shelter,walkPos:pts[id],seat2:seat?.slice(3)}
}
function area(x0,z0,x1,z1,y,y1=y){
 H.walkable.push({poly:[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],y,y1})
}
area(-16,-16,16,16,0);area(-4,-16,16,-4.2,high);area(-15,-10.31,-4,.5,.68)
for(let i=0;i<18;i++)area(6.9,4.44-(i+1)*.48,11.1,4.44-i*.48,(i+1)*.18)
for(let i=0;i<4;i++)area(-10.75,1.7-.4*i,-8.25,2.1-.4*i,(i+1)*.17)
area(-.75,4,3.75,5.8,0)
H.floorAt=(x,z)=>{
 if(abs(x)>16||abs(z)>16)return NaN
 if(x>=-4&&z<=-4.2)return high
 if(x>=6.88&&x<=11.12&&z<=4.44)return stairY(z)
 if(x>=-15&&x<=-4&&z>=-10.31&&z<=.5)return x< -5.3&&z< -1.55?.714:.68
 if(abs(x+9.5)<=1.25&&z>.5&&z<2.1)return .17*Math.ceil((2.1-z)/.4)
 if(abs(x-1.5)<=2.25&&abs(z-4.9)<.926)return bridgeY(x)
 if(hypot(x,z-pondZ)<pr||abs(x-1.5)<.76&&z<7.95&&z> -4.2&&abs(z-6.95)>.285)return NaN
 return 0
}
anchor('torii','鸟居',9,13.87,P,.236)
anchor('shrine','社殿前',9,-5.342,P,.222)
anchor('temizuya','手水舍',3.412,-5.729,-2.588,.059)
anchor('bench','银杏长椅',-1.38,-1.735,.511,-.067,[-1.38,.425,-2.416,-.58,.425,-2.416])
anchor('bridge','小红桥',1.5,4.9,3.01,-.354)
anchor('pond','圆池',-.338,6.865,.09,-.356)
anchor('engawa','檐廊',-8.138,-.361,.49,-.19,[-8.138,.676,.39,-7.32,.676,.39])
anchor('dry','枯山水',-7.024,6.31,-.091,-.158)
anchor('orrery','画室观星球',-9.354,-3.796,3.012,.239)
anchor('reading','画室读书角',-6.417,-6.795,-2.952,-.114)
anchor('catEngawa','檐廊（找猫）',-10.747,-.422,.297,-.159,[-10.747,.676,.394,-11.445,.676,.394])
anchor('catIndoor','画室茶角（找猫）',-11.348,-3.36,-2.816,-.103,[-11.27,.841,-4.111,-12.58,.841,-4.112])
anchor('haidenEave','社殿屋檐下',7.33,-9.081,.205,-.156)
anchor('temizuEave','手水舍屋顶下',3.427,-7.05,-.895,.105)
anchor('inari','稻荷小祠',14,-9.713,P,-.111)
anchor('stairsTop','石阶顶',9,-4.436,.379*-1,-.189)
anchor('gate','庭门',-9.55,15.532,-3.052,-.103)
point('junction',9,4.9);point('foot',9,4.56)
let stairs=Array.from({length:18},(_,i)=>{let id='step'+(i+1);point(id,9,stepZ(i));return id})
link('torii','junction','foot',...stairs,'stairsTop','shrine')
for(let [id,x,z] of [['west',5.753,-6.373],['mid',4.5,-6.5],['arch',7.346,-6.167],['eave',7.404,-8.376],['east',10.23,-5.32],['turn',11.81,-4.695],['bend',14,-4.695],['foxfire',14,-11.325],['wishes',5.37,-7.46],['paper',11.71,-5.43]])point(id,x,z)
link('shrine','arch','eave','haidenEave');link('arch','west','mid','temizuEave','temizuya');link('west','wishes');link('stairsTop','east','paper','turn','bend','inari','foxfire')
for(let [id,x,z] of [['bWest',-.782,4.9],['bEast',3.782,4.9],['cross',-1.451,4.9],['gravel',-7.09,4.9],['entry',-9.55,4.9],['tread',-9.5,2.214],['porch',-9.5,-.386],['door',-9.5,-2.4],['teaWay',-10.57,-3.36],['studioWay',-7.962,-4.36],['chair',-6.417,-4.612]])point(id,x,z)
for(let i=1;i<=4;i++)point('wood'+i,-9.5,2.3-.4*i)
for(let i=1;i<=4;i++)point('span'+i,-.75+.9*i,4.9)
link('gate','entry','gravel','cross','bWest','span1','span2','bridge','span3','span4','bEast','junction')
point('pEdge',-1.53,6.282);link('cross','pEdge','pond');link('cross','bench');link('gravel','dry')
link('entry','tread','wood1','wood2','wood3','wood4','porch','engawa');link('porch','catEngawa')
link('porch','door','orrery','studioWay','chair','reading');link('door','teaWay','catIndoor')
function length3(a,b){return hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])}
H.closest=pos=>Object.keys(pts).reduce((a,b)=>length3(pts[a],pos)<length3(pts[b],pos)?a:b)
H.pathTo=(from,to)=>{
 if(Array.isArray(from))from=H.closest(from)
 if(Array.isArray(to))to=H.closest(to)
 if(!pts[from]||!pts[to])return []
 let open=new Set(Object.keys(pts)),d={[from]:0},prev={}
 while(open.size){
 let a=Array.from(open).reduce((a,b)=>(d[a]??Infinity)<(d[b]??Infinity)?a:b);open.delete(a)
 if(a===to){let p=[];for(;a;a=prev[a])p.unshift(pts[a].slice());return p}
 for(let [u,v] of nav.edges){
 let b=u===a?v:v===a?u:null;if(!b)continue
 let len=d[a]+length3(pts[a],pts[b]);if(len<(d[b]??Infinity)){d[b]=len;prev[b]=a}
 }}
 return []
}
H.along=(route,d)=>{
 for(let i=1;i<route.length;i++){
 let a=route[i-1],b=route[i],len=length3(a,b)
 if(d<len&&len>0)return {pos:blend(a,b,d/len),yaw:atan2(b[0]-a[0],b[2]-a[2]),done:false}
 d-=len
 }
 return {pos:route.at(-1),yaw:0,done:true}
}

return Object.assign(H,{length3,stairs,high,stepZ,stairY,bridgeY,pondZ,pr})
})()
