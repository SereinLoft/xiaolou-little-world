'use strict'
// A circle in the XZ plane, with a separate step-height constraint. Sweep in short intervals to avoid tunnelling.
const boundaryDirections=Array.from({length:16},(_,i)=>[sin(i*pi/8),cos(i*pi/8)])
H.walkable.push({id:'甲板',poly:[[-1,-3],[1,-3],[1,-.84],[-1,-.84]],y:.62,local:'boat'})
H.canWalk=(x,z,base,r=.223)=>{
 let y=floorAt(x,z)
 if(!Number.isFinite(y)||abs(y-base)>.208)return false
 for(let o of H.colliders){
 if(y>o.top+.04||y+1.067<o.bottom)continue
 let a=max(0,abs(x-o.x)-o.w*.5),b=max(0,abs(z-o.z)-o.d*.5)
 if(a*a+b*b<r*r)return false
 }
 return boundaryDirections.every(([a,b])=>abs(floorAt(x+a*r,z+b*r)-y)<.224)
}
H.slide=(p,dx,dz)=>{
 let n=Math.ceil(Math.hypot(dx,dz)/.054),x=p[0],z=p[2],y=p[1]
 for(let i=0;i<n;i++){
 let a=x+dx/n,b=z+dz/n
 if(H.canWalk(a,b,y)){x=a;z=b}
 else if(H.canWalk(a,z,y))x=a
 else if(H.canWalk(x,b,y))z=b
 y=floorAt(x,z)
 }
 return [x,y,z]
}
;(()=>{
 const listeners=new Set(),keys=new Set(),cooldown={},kit=fishingKit(),stick=kit.makeRod()
 let hero,cat,navy,can,umbrella,seat=null,cast=null,ride=null,onHand=false,notice='',until=-10,drink=false
 let angle=0,tilt=.323,length=3.374,moving=false,total=0,serial=0,reactAt=-61,lookAt=-3,pet=-5,last=null,greeting=false
 const action=document.createElement('button'),tip=document.createElement('output')
 action.textContent='去港口逛逛';action.type='button';tip.hidden=true
 document.querySelector('nav').append(action);document.body.append(tip)
 scene.add(stick);stick.visible=false
 H.onPlayerEvent=fn=>{listeners.add(fn);return()=>listeners.delete(fn)}
 function fire(type,anchor,extra={}){
 let event={type,at:state.t,anchor,...extra}
 console.log('harbor',JSON.stringify(event));listeners.forEach(f=>f(event))
 }
 function tell(message,duration=2.5){notice=message;until=state.t+duration}
 const player=H.player={active:false,root:null,kind:'cat',kit,get seat(){return seat},get cast(){return cast},get ride(){return ride},get camera(){return {angle,tilt,length}},
 async setAvatar(kind){
 if(kind!=='cat')throw Error('这里可以扮演橘猫')
 cat??=kitten(true)
 if(hero)hero.root.visible=false
 player.kind=kind;hero=kind==='navy'?navy:cat;hero.root.visible=player.active;player.root=hero.root
 if(kind==='cat')onHand=false
 return player.root
 },
 async enter(kind=player.kind){
 if(player.active)return
 await player.setAvatar(kind)
 stick.scale.setScalar(1)
 can??=hotCan();umbrella??=H.props.umbrella.clone()
 scene.add(umbrella);umbrella.visible=false
 player.active=true;tip.hidden=false;action.textContent='离开港口  Esc';manual.down=false
 hero.root.visible=true;hero.root.position.set(...spots.entry);hero.root.rotation.y=anchors.entry.yaw
 if(H.xiaolou.live){hero.root.position.z+=.846;hero.root.position.x+=.265}
 angle=0;length=3.374;tilt=.323
 last=state.t
 tell('WASD 行走　Shift 跑　拖动环视　E 互动',3.1)
 },
 exit(){
 if(!player.active)return
 if(ride&&!ride.shared)H.boat.setTrip(null)
 seat=ride=cast=null;onHand=drink=false;keys.clear();kit.stop()
 hero.root.visible=can.visible=umbrella.visible=stick.visible=player.active=false
 action.textContent='去港口逛逛';tip.hidden=true;manual.active=false
 },
 turn(dx,dy){angle-=dx*.005;tilt=max(-.165,min(1.16,tilt+dy*.004))},
 zoom(d){length=min(8.78,max(1.31,length*Math.exp(d*.001)))}
 }
 player.suspend=()=>{
 let objects=[player.root,can,stick,kit.tackle,kit.bucket,umbrella,...(kit.container?[kit.container]:[])].filter(Boolean)
 let list=objects.map(obj=>[obj,obj.visible])
 for(let obj of objects)obj.visible=false
 return ()=>list.forEach(([obj,on])=>obj.visible=on)
 }
 function near(id,r){
 let a=spots[id],p=hero.root.position
 return Math.hypot(p.x-a[0],p.z-a[2])<r&&abs(p.y-a[1])<.516
 }
 function together(id){return H.xiaolou.live&&H.xiaolou.location===id&&H.xiaolou.sitting}
 function target(){
 if(ride)return ['ride','航行中　回港后自动下船']
 if(cast){
 let t=state.t
 if(cast.result)return ['wait',notice]
 return ['reel',t>=cast.bite?'E  收线！':'等浮漂下沉再按 E 收线']
 }
 if(seat){
 if(['steps','pierTip'].includes(seat))return ['cast','E  甩竿　·　移动起身']
 return ['rise','E  起身']
 }
 if(near('boarding',1.245)){
 return H.boat.atDock()?['board','E  上船']:['wait','船还在海上']
 }
 if(near('vending',1.242)||Math.hypot(hero.root.position.x-8.95,hero.root.position.z+9.38)<1.426)return ['buy','E  买一罐热饮']
 for(let [id,a] of Object.entries(anchors)){
 if(a.pose==='sit'&&near(id,id==='steps'?1.036:1.11))return [id,'E  坐下　·　'+a.label]
 }
 if(hero.root.position.distanceTo(H.cat.root.position)<1.636)return ['pet','E  摸摸港猫']
 if(player.kind==='navy'&&(onHand||near('steps',2.654)))return ['umbrella',onHand?'E  收伞':'E  撑伞']
 return ['','']
 }
 function stand(){
 if(!seat)return
 cast=null;stick.visible=false;kit.stop();let a=anchors[seat],p=spots[seat].map((x,i)=>x+a.seat2[i]-a.pos[i])
 if(!H.canWalk(p[0],p[2],p[1]))p=spots[seat]
 hero.root.position.set(...p);seat=null;angle=0
 }
 function startFish(){
 let t=state.t
 cast={at:t,bite:t+3.3+noise(++serial+140)*2.277,result:false}
 kit.cast(seat,hero.root.position)
 kit.bucket.position.set(...anchors[seat].seat2).add(V(.452,.009,-.139))
 kit.target.x+=seat==='steps'?.986:.428
 if(together(seat)&&H.xiaolou.current.action==='fish')fire('fishTogether',seat)
 }
 function pull(){
 let t=state.t
 if(!cast||cast.result)return
 kit.reel(t)
 let id=t>=cast.bite&&t<=cast.bite+1.416?kit.roll(seed+serial*137):'empty'
 cast.result=id;cast.end=t+2.747
 if(id==='empty')tell('鱼跑掉了，再试一次吧',2.7)
 else{
 kit.land(id,t)
 let name=kit.SPECIES.find(o=>o.id===id).name
 tell('钓到了'+name+'！',2.7);fire('fishCaught',seat,{species:id})
 }
 }
 function interact(){
 let [id]=target(),t=state.t
 if(!id||id==='wait'||id==='ride')return
 until=-1
 if(id==='cast')startFish()
 else if(id==='reel')pull()
 else if(id==='rise')stand()
 else if(id==='buy'){
 H.vending.buy();drink=true;fire('buyDrink','vending');tell('取到一罐热饮')
 }else if(id==='umbrella'){onHand=!onHand}
 else if(id==='pet'){pet=t;H.cat.look();tell('港猫轻轻蹭了蹭你')}
 else if(id==='board'){
 let scheduled=H.xiaolou.live?H.boat.trip:null
 let shared=scheduled!==null&&scheduled>=t
 let start=shared?scheduled:t+2.5
 if(!shared)H.boat.setTrip(start)
 ride={at:t,start,end:start+H.boat.TRIP_SECONDS,shared}
 onHand=false;angle=.074;length=3.411
 if(shared&&H.xiaolou.onBoat){fire('boatTogether','boarding');ride.sent=true}
 }else{
 seat=id;onHand=false;angle=anchors[id].yaw+.641;tilt=.314;length=2.591
 if(together(id)){fire('sitTogether',id);lookAt=t}
 }
 }
 action.addEventListener('click',()=>{if(player.active)player.exit();else player.enter()})
 window.addEventListener('keydown',e=>{
 if(!player.active||H.exporting)return
 if(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowUp','ArrowDown','ArrowRight','KeyE','KeyU','KeyQ','Space','Escape','ShiftLeft','ShiftRight'].includes(e.code))e.preventDefault()
 if(e.repeat)return
 keys.add(e.code)
 if(e.code==='Escape')player.exit()
 if(e.code==='KeyE')interact()
 if(e.code==='KeyU'&&player.kind==='navy'&&!seat&&!ride)onHand=!onHand
 if(e.code==='KeyQ'||e.code==='Space')stand()
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',()=>keys.clear())
 H.react=(body,t)=>{
 if(!player.active||H.exporting)return
 let diff=hero.root.position.clone().sub(body.root.position),sit=H.xiaolou.sitting,key=sit?'nod':'wave'
 if(diff.length()<1.5&&t-(cooldown[key]??-61)>=60){
 cooldown[key]=reactAt=t;greeting=key
 fire('meet',H.xiaolou.location,{response:key})
 }
 let yaw=atan2(diff.x,diff.z),u=t-reactAt
 if(u<2.36&&u>=0&&greeting==='wave'&&!sit&&!H.xiaolou.onBoat){
 let w=ramp(0,.29,u)*(1-ramp(1.86,2.36,u)),p=body.root.rotation.y
 body.root.rotation.y=p+w*atan2(sin(yaw-p),cos(yaw-p))
 const keep=[]
 if(H.xiaolou.current.action==='walkTo')for(let k of ['LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','RightFoot','LeftFoot']){
 let b=body.bone(k);keep.push([b,b.quaternion.clone()])
 }
 body.pose('wave',u*1.67)
 for(let [b,q] of keep)b.quaternion.copy(q)
 const arm=body.bone('LeftArm'),elbow=body.bone('LeftForeArm'),hand=body.bone('LeftHand')
 function lift(joint,end,goal){
 let d=world(end).sub(world(joint)).normalize(),target=goal.normalize().applyQuaternion(body.root.quaternion)
 orient(joint,new T.Quaternion().setFromUnitVectors(d,d.clone().lerp(target,.956*ramp(.22,.65,u)*w).normalize()))
 }
 lift(arm,elbow,V(.953,.051,.286));lift(elbow,hand,V(.551+.353*sin(u*10.81),.902,.491))
 }
 if(sit&&(u<2.35||t-lookAt<2.145)){
 let a=t-max(reactAt,lookAt),w=ramp(0,.36,a)*(1-ramp(1.128,2.145,a))
 let h=body.bone('Head')
 h.rotateX(.254*abs(sin(a*4.23))*w);h.rotateY(.718*Math.sign(sin(yaw-body.root.rotation.y))*w)
 }
 }
 player.tick=(t,delta)=>{
 if(!player.active||H.exporting)return
 let dt=delta??min(.089,max(0,t-last));last=t
 let b=hero.root,navy=player.kind==='navy'
 let held=(s,a)=>keys.has('Key'+s)||keys.has('Arrow'+a)
 let right=held('D','Right')-held('A','Left'),back=held('S','Down')-held('W','Up'),m=Math.hypot(right,back)
 let run=keys.has('ShiftLeft')||keys.has('ShiftRight'),speed=run?3.04:1.458
 moving=m>0&&!ride
 if(moving&&seat){stand();angle=0}
 let d=0
 if(moving){
 let dx=(cos(angle)*right+sin(angle)*back)/m,dz=(-sin(angle)*right+cos(angle)*back)/m
 let prev=b.position.toArray(),p=H.slide(prev,dx*speed*dt,dz*speed*dt)
 d=dist(p,prev);total+=d;b.position.set(...p);b.rotation.set(0,atan2(dx,dz),0)
 }
 if(ride&&t>=ride.end+2.551){
 b.position.set(...spots.boarding);b.rotation.set(0,-1.57,0);ride=null;angle=0;tell('回到汐见港了')
 }
 if(ride){
 if(ride.shared&&!ride.sent&&H.xiaolou.onBoat){fire('boatTogether','boarding');ride.sent=true}
 let f=min(sat((t-ride.at)/2.367),sat(1-(t-ride.end)/2.551))
 if(f<1&&navy)crossed(hero,f,true)
 else{
 placeOnBoat(b,true)
 if(f<1){
 b.position.lerp(V(...spots.boarding),1-f);b.position.y+=sin(f*pi)*.495
 }
 if(navy)hero.pose('sit-pose',t)
 else hero.move(f===1?'sit':'walk',t,total+f)
 }
 }else{
 if(seat){
 b.position.set(...anchors[seat].seat2);b.rotation.set(0,anchors[seat].yaw,0)
 }
 if(navy){
 let walking=d>.000001
 hero.pose(seat?'sit-pose':walking?'little-walk':t-pet<1?'nod':'idle',walking?total/.26547*hero.actions['little-walk'].getClip().duration:t)
 if(!seat)hero.plant()
 }else hero.move(cast?'fish':seat?'sit':d>.000001?run?'run':'walk':keys.has('KeyQ')?'loaf':'idle',t,total)
 }
 stick.visible=!!cast
 if(cast){
 if(!cast.result&&t>=cast.bite){kit.bite(cast.bite);if(t>cast.bite+1.416)pull()}
 let yaw=b.rotation.y+(seat==='pierTip'?.39:0),swing=.142+1.018*(1-ramp(0,.67,t-cast.at))+(cast.result?.884:0)
 let tip
 if(navy){stick.scale.setScalar(1);tip=holdRod(stick,hero,swing,yaw)}
 else{
 const [a,c]=[hero.legs[1],hero.legs[3]].map(o=>o.localToWorld(V(0,-.112,0)))
 stick.position.copy(a).lerp(c,.5);stick.scale.setScalar(.723);stick.rotation.set(-swing,yaw,0,'YXZ')
 tip=stick.localToWorld(V(...stick.userData.tip))
 }
 kit.setTip(tip);kit.update(t)
 if(cast.result&&t>=cast.end){cast=null;stick.visible=false;kit.tackle.visible=false}
 }
 can.visible=drink&&!ride
 if(can.visible){
 if(navy&&!seat)can.position.copy(grasp(hero,false,'drink'))
 else can.position.copy(b.position).add(V(.318,.084,-.076))
 }
 umbrella.visible=navy&&onHand
 if(umbrella.visible)propUmbrella(hero,umbrella)
 tip.textContent=t<until?notice:target()[1]
 tip.hidden=!tip.textContent
 }
 // Camera collision uses the same solid walls as locomotion, plus roof volumes.
 player.view=()=>{
 const b=hero.root,pos=b.position.clone()
 pos.y+=player.kind==='cat'?.283:seat||ride ? .396:.581
 let v=V(sin(angle)*cos(tilt),sin(tilt),cos(angle)*cos(tilt))
 let radius=length
 for(let i=.227;i<length;i+=.047){
 let x=pos.x+v.x*i,y=pos.y+v.y*i,z=pos.z+v.z*i
 if(H.colliders.some(o=>y>o.bottom-.03&&y<o.top+.04&&abs(x-o.x)<o.w/2+.089&&abs(z-o.z)<o.d/2+.089)||
 (x>-6&&x<8&&z< -9.16&&z> -13.92&&y>(x<1.6?3.66:2.77)&&y<5.36)) {radius=max(.18,i-.157);break}
 }
 frameAt(pos.clone().addScaledVector(v,radius).toArray(),pos.toArray(),52)
 }
 let init=H.init
 H.init=async()=>{await init();if(param('player')==='cat')await player.enter('cat')}
})()

