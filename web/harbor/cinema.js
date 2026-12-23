'use strict'
const films=H.films={}
const v3=a=>V(...a),add=(a,b)=>v3(a).add(v3(b)).toArray()
function shotTime(t,marks){
 let i=max(0,marks.findLastIndex(k=>t>=k))
 return [i,t-marks[i],sat((t-marks[i])/(marks[i+1]-marks[i]))]
}
function keys(k,t){
 let i=max(0,k.findLastIndex(a=>a[0]<=t)),a=k[i],b=k[i+1]||a
 return mix(a[1],b[1],a===b?0:ramp(a[0],b[0],t))
}
function weatherKeys(t,s){
 let i=max(0,s.findLastIndex(a=>a[0]<=t))
 let [at,k,seconds]=s[i]
 let last=s[max(0,i-1)][1]
 H.setWeather(last,{transition:0})
 H.setWeather(k,{transition:seconds||0});forecast.at=at
}
const fullView=(ang=.499,scale=1)=>defaultView({angle:ang,radius:55.4*scale,tilt:.503,target:V(0,.343,0),fov:33.44})
const journey=[0,8,14,19,24,30,35,42,48,54,59,65,71,77,85,89,98,104,114]
const times=[[.241,8.241],[32.121,38.121],[46.66,51.66],[51.66,56.66],[60.925,66.925],[66.925,71.925],[118.23,125.23],[125.23,154],[154,211],[211,277],[277,413],[424.53,430.53],[451.573,457.573],[458.2,466.2],[466.2,470.2],[500.32,509.32],[509.32,515.32],[515.32,525.32]]
function filmCat(t,i){
 let cat=H.cat
 if(t>=26&&t<35){
 let v=ramp(29,32.1,t)
 let z=mix(-5.774,-4.435,v),y=-.16
 for(let step of [-5.55,-5.1,-4.65]){
 let p=ramp(step-.088,step+.128,z)
 y+=.04*sin(pi*p)-.16*p
 }
 cat.curlAt([mix(5.391,5.19,v),y,z])
 }else if(t>=76&&t<89){
 let v=ramp(81.692,82.427,t)
 cat.curlAt([5.57,.42*v+.256*sin(pi*v),mix(-10.333,-12.956,ramp(77,82.5,t))])
 }else cat.curlAt(cat.home)
}
films.journey={duration:114,async init(){await H.xiaolou.load()},frame(t){
 let [i,u,f]=shotTime(t,journey),s=mix(...times[i],f)
 H.xiaolou.play(itinerary,t-s)
 H.setHour(keys([[0,6.85],[10,7.6],[22,10.2],[45,12.9],[61,14],[79,15.4],[96,16.42],[98,16.5],[101,16.945],[104.7,17.6],[106.95,18.475],[111,21]],t))
 weatherKeys(t,[[0,'fog'],[4,'sunshower',11],[31,'clear',9],[59,kinds.downpour?'downpour':'rain',10],[82,'clear',12]])
 filmCat(t,i);update(t)
 if(i===5){
 let sniff=ramp(31.652,32.714,t)*(1-ramp(33.262,34.816,t))
 H.cat.move(t>=32?'sit':'walk',t,min(2,u)*.43)
 H.cat.root.rotation.y=-.132+1.33*ramp(31.376,32.475,t)-.918*ramp(32.862,34.8,t)
 H.cat.head.rotation.y=.212*sniff
 H.cat.head.rotation.x=.221+.262*sniff-.43*ramp(33.262,34.816,t)
 }
 if(i===13&&t<82.5){H.cat.move('walk',t,u*.39);H.cat.root.rotation.y=pi}
 if((i===13||i===14)&&t>=82.5){H.cat.root.rotation.y=.291;H.cat.head.rotation.y-=.758*ramp(82.51,83.4,t)}
 if(i===13||i===14){let hand=H.xiaolou.body.bone('Head');orient(hand,new T.Quaternion().setFromAxisAngle(V(0,1,0),.316*ramp(81.58,83,t)))}
 const b=H.xiaolou.root,p=b.position.toArray(),face=add(p,[0,.51,0]),r=H.boat.group
 let follow=(offset,focus=[0,.51,0],angle=39)=>frameAt(add(p,offset),add(p,focus),angle)
 const boat=(eye,look,fov)=>frameAt(r.localToWorld(v3(eye)).toArray(),r.localToWorld(v3(look)).toArray(),fov)
 switch(i){
 case 0:follow(blend([6.852,7.115,8.747],[2.151,1.46,2.056],smooth(f)),[.43,.49,0],42);break
 case 1:frameAt([12.161-.231*f,1.24,-6.731-.368*f],[8.904,.926,-8.584],43);break
 case 2:frameAt([8.963-.847*f,1.44,-2.115],face,42);break
 case 3:frameAt([2.9+.62*f,.893,-2.142],[5.92,-.252,-3.477],39);break
 case 4:{
 let target=H.fishing.target.toArray()
 frameAt(add(target,[.615,.643,1.352-.44*f]),add(target,[0,.073,0]),32);break
 }
 case 5:frameAt([6.158+.285*f,.207,-2.019],[5.714,-.147,-4.052],42);break
 case 6:frameAt([-4.798+f*.79,2.213,11.783],face,41);break
 case 7:frameAt([3.851,4.38,14+8*f],add(p,[.29,.224,-1.211]),42);break
 case 8:boat([4.557+f*3.42,4.167,-6.553],[0,1.294,-.41],42);break
 case 9:boat([.714,1.773,-4.328],[.34,1.49,-2.11],37);break
 case 10:frameAt(add(p,[12+3*f,4.581+f*2.6,11]),add(p,[-1.2,.831,0]),47);break
 case 11:frameAt([-4.367-2.781*ramp(.22,.52,f),2.294,11.613-.32*f],face,39);break
 case 12:follow([1.461,1.395,2.539],[0,.59,0],41);break
 case 13:{
 if(u<2.5)frameAt([5.056-.044*u,1.242,-6.983-.421*u],[4.851,.854,-11.705],42)
 else {
 let h=ramp(2.5,8,u)
 frameAt([3.612+.185*h,1.081,-8.766-.216*h],[4.973,.929,-12.621],mix(32,24,h))
 }
 break
 }
 case 14:frameAt([3.797+f*.067,1.081-.054*f,-8.982],[4.973-.042*f,.929-.057*f,-12.621],24-3*f);break
 case 15:frameAt([-.24+p[0],p[1]+1.518,p[2]+2.585],face,42);break
 case 16:case 17:{
 if(t<107){
 let q=ramp(100.163,104.326,t),a=ramp(103.213,107,t)
 let eye=blend([-7.614,4.079,-13.761],[-7.825,6.436,-6.142],q)
 let aim=blend([-6.665,3.298,-8.523],[1.14,1.622,4.941],q)
 frameAt(add(eye,[-1.45*a,1.528*a,1.84*a]),add(aim,[1.623*a,-1.27*a,-2.018*a]),mix(55,56.2,q))
 }else{
 let q=ramp(107,113.99,t)
 fullView(.401+.134*q,1.011+.002*q)
 }
 break
 }
 }
}}
let currentRun,old
window.videoExport={
 runs:['tour','journey','day','weather'],
 async begin(runId,{fps=3}={}){
 if(!films[runId]||!(fps>0))throw Error('导出参数不正确')
 if(H.exporting)this.end()
 old={resume:H.player.active?H.player.suspend():null,figure:H.figure?.root.visible,plan:H.weatherPlan,t:state.t,hour:state.hour,forecast:{...forecast},trip:H.boat.trip,live:H.xiaolou.live,schedule:H.xiaolou.schedule,manual:manual.active,camera:camera.clone()}
 if(H.figure)H.figure.root.visible=false
 H.weatherPlan=null;H.exporting=true;H.seeking=true;manual.active=false;document.body.classList.add('film')
 H.xiaolou.stop();H.boat.setTrip(1e6);H.resetLife?.();H.cat.release();U.uFront.value=0
 H.vending.at=-Infinity
 resize();let run=films[runId],frames=Math.round(run.duration*fps)
 currentRun={run,fps,frames}
 await run.init?.();await this.frame(0);return {frames}
 },
 async frame(i){
 let {run,fps,frames}=currentRun
 if(i<0||i>=frames||!Number.isInteger(i))throw RangeError('帧号超出片段')
 let t=i/fps
 state.t=t;H.vending.at=-Infinity
 run.frame(t)
 draw()
 },
 end(){
 if(!H.exporting)return
 H.xiaolou.stop();H.cat.release();H.vending.at=-Infinity;U.uFront.value=0
 if(old.live)H.xiaolou.play(old.schedule.source,old.schedule.start,old.schedule.loop)
 H.boat.setTrip(old.trip);Object.assign(forecast,old.forecast)
 old.resume?.();if(H.figure)H.figure.root.visible=old.figure
 H.weatherPlan=old.plan;state.hour=old.hour;manual.active=old.manual;H.exporting=false;H.seeking=false
 document.body.classList.remove('film');resize();update(old.t);camera.copy(old.camera);draw()
 }
}

