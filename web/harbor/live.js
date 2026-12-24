'use strict'
// Explicit scene inspection and exports retain the deterministic stage-one clock.
;(()=>{
 if(['eye','cam','figure','paused','t','weather','hour','seed','timelapse','debug','boat','xiaolou'].some(k=>param(k)!==null))return
 const nav=document.getElementById('nav'),find=document.createElement('button'),notice=document.createElement('span')
 find.type='button';find.textContent=XiaolouConfig.name+'在哪';find.hidden=true
 notice.className='where';notice.setAttribute('role','status');notice.textContent='正在看码头…'
 nav.prepend(notice,find)
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:XiaolouConfig.timeZone,hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'})
 const x=H.xiaolou
 let route,world,current,rows=[],key='',origin=0,lastHour=-1,lastWeather=null,follow,catMeet,ride,forced=null
 const now=()=>Date.now()
 const api=H.port={get outing(){return current},get following(){return !!follow},get route(){return rows},poll,clock,view}
 const init=H.init
 H.init=async()=>{await init();route=await import('./harbor-route.js');world=await import('../world/world.js');await poll();setInterval(poll,5000)}
 function hide(message){
   if(current){x.stop();H.cat.release();H.cat.portPath=null;current=null;key='';rows=[];ride=catMeet=follow=forced=null;lastWeather=null;manual.active=false}
   notice.hidden=false;notice.textContent=message;find.hidden=true
 }
 function bind(t,ms){
   origin=t-(ms-current.startedAt)/1000
   const timeline=rows.map(p=>({...p,at:origin+(p.start-current.startedAt)/1000,seconds:(p.end-p.start)/1000,loc:p.from}))
   ride=timeline.find(p=>p.action==='rideBoat')
   catMeet=timeline.find(p=>p.cat)
   x.follow({timeline,start:origin,seconds:(current.until-current.startedAt)/1000,trip:null})
 }
 let busy=false
 async function poll(){
   if(busy||H.exporting||!route)return
   busy=true
   try{
     const {outing:out,message}=await world.outingAt('harbor',route)
     if(!out){hide(message);return}
     const signature=JSON.stringify([out.startedAt,out.seed,out.until,out.weather,out.actions])
     if(signature!==key){
       await x.load()
       if(H.exporting)return
       if(current?.startedAt!==out.startedAt&&current)hide('')
       rows=route.schedule(out);current=out;key=signature
       bind(state.t,now());lastWeather=null
     }
     notice.hidden=true;find.hidden=false
   }catch(e){
     console.error(e)
     if(!current)hide('暂时看不到'+XiaolouConfig.name+'的位置')
   }finally{busy=false}
 }
 function clock(t){
   if(H.exporting||!route)return
   const ms=now()
   if(current&&ms>=current.until)hide(XiaolouConfig.name+'回家了')
   if(Math.floor(ms/1000)!==lastHour){
     lastHour=Math.floor(ms/1000)
     const [h,m,s]=fmt.format(ms).split(':').map(Number)
     H.setHour(h+m/60+s/3600)
   }
   const weather=current?route.weatherAt(current,ms):'sunshower'
   if(weather!==lastWeather){H.setWeather(weather,{transition:lastWeather?12:0});lastWeather=weather}
   if(!current)return
   if(!x.live||x.schedule?.start!==origin||abs(t-origin-(ms-current.startedAt)/1000)>.35)bind(t,ms)
   const row=x.sample(t)
   ;(x.schedule.timeline.findLast(p=>p.at<=t)??x.schedule.timeline[0]).umbrella=route.raining(current,ms)&&!row.aboard&&row.action!=='board'&&!row.cat&&
       (row.action==='walkTo'||!anchors[row.loc].shelter)
   const target=ride&&t>=ride.at-38&&t<ride.at+ride.seconds+5?ride.at:null
   if(target!==forced){
     if(target!==null||!H.player.ride||H.player.ride.shared)H.boat.setTrip(target)
     forced=target
   }
   if(catMeet){
     const u=t-catMeet.at
     if(u>=-4&&u<=catMeet.seconds+5){
       const path=[H.cat.home,[-10.97,0,8.6],...pathTo('rope','sampan').slice(0,-1),[-7.66,0,7.035]]
       H.cat.portPath={path,d:pathLength(path)*sat((u+4)/5)*(1-ramp(catMeet.seconds,catMeet.seconds+5,u)),back:u>catMeet.seconds}
     }else H.cat.portPath=null
   }else H.cat.portPath=null
 }
 function cancel(){follow=null}
 for(let event of ['pointerdown','wheel','dblclick'])canvas.addEventListener(event,cancel)
 find.onclick=()=>{
   if(!current)return
   if(H.player.active)H.player.exit()
   follow={t:state.t,eye:camera.position.clone(),focus:camera.position.clone().addScaledVector(camera.getWorldDirection(V()),5),fov:camera.fov}
   manual.active=false
 }
 function view(t){
   if(!follow||!current||!x.root||H.exporting)return false
   if(H.player.active){cancel();return false}
   const p=x.root.position.clone(),a=x.current,yaw=x.root.rotation.y
   const aim=p.clone().add(V(0,x.sitting?.36:.578,0))
   const onBoat=x.onBoat||a.action==='disembark',walking=a.action==='walkTo'
   const angle=walking?yaw+1.02:yaw+({vending:-2.18,warehouse:-2.47,hillView:-.56,boarding:-1.1,pierTip:.84,sampan:-.84}[a.loc]??.642)
   const distance=walking?3.35:a.action==='fish'?3.6:2.58
   const eye=p.clone().addScaledVector(V(...dir(angle)),distance);eye.y+=walking?2.14:1.45
   if(a.action==='fish'){aim.addScaledVector(V(...dir(yaw)),.64);aim.y-=.12;eye.y+=.55}
   if(walking&&p.z< -9.1&&p.x>2&&p.x<7.6)eye.set(4.69,1.62,-10.12)
   else if(walking){
     // Prefer the seaward side of the path, then test for nearby walls or trunks.
     const offsets=[[1.48,2.54],[-1.48,2.54],[2.6,.85],[-2.6,.85],[.96,-2.52],[-.96,-2.52]]
     const dir=offsets.find(([dx,dz])=>{
       for(let i=1;i<=24;i++){
         const x=aim.x+dx*i/24,y=aim.y+1.18*i/24,z=aim.z+dz*i/24
         if(H.colliders.some(o=>y>o.bottom&&y<o.top+.05&&abs(x-o.x)<o.w/2+.12&&abs(z-o.z)<o.d/2+.12))return false
       }
       return true
     })||[.9,1.18]
     eye.set(p.x+dir[0],aim.y+1.18,p.z+dir[1])
   }
   else if(onBoat){
     eye.copy(H.boat.group.localToWorld(V(2.38,2.17,-3.64)))
   }else if(!walking&&a.loc==='waiting')eye.set(5.46,1.61,-10.72)
   else if(!walking&&a.loc==='vending')eye.set(11.94,1.34,-6.96)
   else if(!walking&&a.loc==='sampan')eye.set(-9.72,1.25,7.26)
   const f=ramp(follow.t,follow.t+1.12,t)
   frameAt(follow.eye.clone().lerp(eye,f).toArray(),follow.focus.clone().lerp(aim,f).toArray(),mix(follow.fov,49,f))
   return true
 }
})()
