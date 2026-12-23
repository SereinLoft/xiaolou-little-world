'use strict'
// Geometry and catch probabilities in metres, shared by the browser and Node.
;(()=>{
 if(globalThis.HarborMap)return
 const {PI:pi,atan2}=Math,dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i])),
 sat=x=>Math.min(1,Math.max(0,x)),blend=(a,b,p)=>a.map((x,i)=>x+(b[i]-x)*p)
const anchors={},nav={points:{},edges:[]},spots=nav.points
function stop(id,label,pos,yaw,sit=false,approach=pos,seat2=null){
 let indoor=id==='waiting'
 anchors[id]={pos,yaw,pose:sit?'sit':'stand',label,indoor,shelter:indoor||id==='warehouse',...(seat2?{seat2}:{} )}
 spots[id]=approach
}
stop('entry','码头入口',[-13.031,0,-4.939],1.42)
stop('steps','下水台阶',[6.141,-.64,-4.299],0,true,[6.141,-.64,-4.625],[7.12,-.64,-4.299])
stop('pierTip','堤头灯塔下',[10.611,0,4.491],-.787,true,[10.414,0,3.835],[11.58,0,4.491])
stop('boarding','上船平台',[-5.927,-.16,8.136],1.37)
stop('waiting','候船室长椅',[4.612,.42,-12.741],0,true,[4.612,0,-11.889],[5.599,.42,-12.741])
stop('warehouse','渔协仓库门口',[-2.467,0,-9.655],-2.87)
stop('vending','自动贩卖机',[8.95,0,-7.805+Math.hypot(.012,.563)],2.818)
stop('sampan','倒扣的舢板旁',[-7.228,0,7.227],-.638)
stop('bollards','系船柱边',[-6.294,.42,2.56],pi/2,true,[-7.38,0,2.56],[-6.294,.42,3.392])
stop('tetrapods','消波块旁',[13.22,0,3.648],-.242)
stop('hillView','山坡上看海',[-7.59,2.98,-12.36],.45,true,[-7.59,2.56,-11.762],[-8.292,2.98,-12.36])
stop('slipway','滑道边',[-12.995,0,7.262],.308)
Object.assign(spots,{
 fork:[-7.77,0,-4.939],corner:[-7.589,0,-6.45],turn:[-6.071,0,-6.612],bend:[-5.15,0,-7.939],
 market:[-2.467,0,-7.939],hall:[5,0,-8.23],door:[5,0,-9.411],indoor:[5,0,-11.08],
 east:[8.95,0,-7.805],cross:[10.541,0,-7.805],
 lampEnd:[11.54,0,-4],tower:[10.414,0,-.082],
 platform:[6.141,0,-6.299],steps1:[6.141,-.16,-5.775],steps2:[6.141,-.32,-5.325],steps3:[6.141,-.48,-4.875],
 west:[-7.841,0,.25],net:[-7.778,0,5.188],jetty:[-7.778,0,7.943],slip:[-8.7,0,8.73],
 crane:[-9.329,0,6.873],rope:[-11.194,0,7.994],rail:[-12.539,0,8.638],
 land:[-6.127,0,7.943],base:[-7.53,0,-7.12],shore:[11.983,0,3.835]
})
function route(...ids){for(let i=1;i<ids.length;i++)nav.edges.push([ids[i-1],ids[i]])}
route('entry','fork','corner','turn','bend','market','hall','east','cross','lampEnd','tower','pierTip','shore','tetrapods')
route('market','warehouse');route('hall','door','indoor','waiting');route('east','vending')
route('hall','platform','steps1','steps2','steps3','steps')
route('fork','west','bollards','net','jetty','land','boarding')
route('jetty','slip','sampan');route('slip','rope','rail','slipway')
route('corner','base')
let prevNode='base'
for(let i=0;i<16;i++){
 let id='rise'+i
 spots[id]=[-7.53,(i+1)*.16,-7.25-(i+.5)*.258125];route(prevNode,id);prevNode=id
}
route(prevNode,'hillView')
delete spots.crane
function closestPoint(pos){
 let key,d=Infinity
 for(let k in spots){let f=dist(pos,spots[k]);if(f<d){d=f;key=k}}
 return key
}
function pathTo(from,to){
 let D={[from]:0},Q=new Set(Object.keys(spots)),prev={}
 while(Q.size){
 let a=[...Q].sort((a,b)=>(D[a]??Infinity)-(D[b]??Infinity))[0]
 if(a===to)break
 Q.delete(a)
 for(let [i,j] of nav.edges){
 let b=i===a?j:j===a?i:null
 if(!b||!Q.has(b))continue
 let d=D[a]+dist(spots[a],spots[b])
 if(!(b in D)||D[b]>d){D[b]=d;prev[b]=a}
 }
 }
 let ids=[to];while(prev[ids[0]])ids.unshift(prev[ids[0]])
 return ids.map(k=>spots[k])
}

function pointAt(route,d){
 let a=route[0],b=a,yaw=0
 for(let i=1;i<route.length;i++){
 b=route[i];let len=dist(a,b)
 yaw=atan2(b[0]-a[0],b[2]-a[2])
 if(d<=len)return {pos:blend(a,b,sat(d/(len||1))),yaw}
 a=b;d-=len
 }
 return {pos:b,yaw}
}
function pathLength(route){return route.slice(1).reduce((d,p,i)=>d+dist(p,route[i]),0)}

 const SPECIES=[
 ['aji','竹荚鱼',37,.286],['bream','小黑鲷',21,.262],['goby','虾虎鱼',15,.186],['sole','小比目鱼',6,.232],
 ['slipper','旧拖鞋',5,.237],['kelp','一团海藻',6,.271],['empty','空手而归',10,0]
 ].map(([id,name,weight,size])=>({id,name,weight,size}))
 function roll(seed){
 let n=(Number(seed)>>>0)+0x9e3779b9
 n=Math.imul(n^(n>>>16),0x21f0aaad);n=Math.imul(n^(n>>>15),0x735a2d97)
 let ticket=((n^(n>>>15))>>>0)/4294967296*100
 return SPECIES.find(s=>(ticket-=s.weight)<0).id
 }

 globalThis.HarborMap={anchors,nav,spots,closestPoint,pathTo,pointAt,pathLength,SPECIES,roll,tripSeconds:300}
})()
