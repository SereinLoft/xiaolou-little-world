'use strict'
const itinerary=[
 ['walkTo','vending'],['buyDrink',null,3.75],['walkTo','steps'],['fish','steps',21],['stand'],
 ['walkTo','boarding'],['board'],['rideBoat'],['disembark'],['umbrella',true],
 ['walkTo','waiting',null,1.08],['umbrella',false],['sit','waiting'],['lookAround',null,13],
 ['stand'],['walkTo','hillView'],['sit','hillView'],['lookAround',null,31],['stand'],['walkTo','entry']
]
function scriptList(script,start){
 let timeline=[],at=start,loc='entry',sitting=false,aboard=false,drink=false,umbrella=false,trip=null
 const append=(action,seconds,data={})=>{
 let row={action,at,seconds,loc,sitting,aboard,drink,umbrella,...data}
 timeline.push(row);at+=seconds;return row
 }
 function rise(){if(sitting){append('stand',.928);sitting=false}}
 function walk(id,speed=.718){
 rise()
 if(id===loc)return
 let route=H.pathTo(loc,id),length=pathLength(route)
 append('walkTo',length/speed,{route,speed,length,to:id})
 loc=id
 }
 function sit(id){
 if(id&&id!==loc)walk(id)
 if(!sitting){append('sit',1.073);sitting=true}
 }
 for(let item of script){
 let [act,id,len,speed]=Array.isArray(item)?item:typeof item==='string'?[item]:[item.action??item.type,item.anchorId??item.anchor??item.open??item.tripStart,item.durationSec??item.duration,item.speed]
 switch(act){
 case 'walkTo':case 'shelter':walk(id,speed);break
 case 'sit':sit(id);break
 case 'stand':rise();break
 case 'buyDrink':walk('vending');append(act,len||3.3);drink=true;break
 case 'umbrella':umbrella=!!id;append(act,.662);break
 case 'fish':sit(id);append(act,len||17,{species:item.species||'aji'});drink=false;break
 case 'board':walk('boarding');append(act,2.685);aboard=true;break
 case 'rideBoat':{
 if(!aboard){walk('boarding');append('board',2.685);aboard=true}
 let when=Number.isFinite(id)?max(at,id):at+2.01
 append('aboard',when-at);trip=when
 append(act,H.boat.TRIP_SECONDS);break
 }
 case 'disembark':append('aboard',1.54);append(act,2.685);aboard=false;break
 default:append(act,len||2.6)
 }
 }
 append('rest',1)
 return {timeline,start,seconds:at-start,trip}
}
;(()=>{
 let loadPromise,can,stick,hero,king,cycle=false,lastTrip=null,run=null
 function load(){
 return loadPromise??=model().then(b=>{
 hero=b;api.body=b;api.root=b.root;can=hotCan()
 stick=H.fishing.makeRod();scene.add(stick);stick.visible=false
 return b.root
 })
 }
 function play(script,t0=state.t,loop=false){
 if(!hero)load()
 lastTrip=null
 run=scriptList(script,t0);cycle=loop;run.source=script;run.loop=loop;api.schedule=run
 if(run.trip!==null)H.boat.setTrip(run.trip)
 api.live=true
 return run
 }
 const api=H.xiaolou={load,play,live:false,itinerary,
 follow(plan){cycle=false;lastTrip=null;run=api.schedule=plan;api.live=true},
 stop(){api.live=false;H.fishing.stop();H.props.umbrellaRest();H.boat.setTrip(null);if(hero){hero.root.visible=false;can.visible=stick.visible=false}},
 sample(t){
 if(!run)return null
 let dt=cycle?floor(max(0,t-run.start)/run.seconds)*run.seconds:0
 let a=run.timeline.findLast(q=>q.at<=t-dt)??run.timeline[0]
 return {...a,at:a.at+dt,u:max(0,t-a.at-dt),dt}
 },
 before(t){
 if(!api.live||!run)return
 let s=api.sample(t)
 if(run.trip!==null&&lastTrip!==run.trip+s.dt){lastTrip=run.trip+s.dt;H.boat.setTrip(lastTrip)}
 },
 update(t){
 if(!api.live||!hero)return
 const a=api.sample(t),{action,loc,u,at,seconds,sitting,aboard}=a,b=hero.root,place=anchors[loc],p=sat(u/seconds)
 api.current=a;b.visible=true
 const seat=chair(loc)
 b.rotation.set(0,sitting?seat.yaw:place.yaw,0)
 b.position.set(...(sitting?seat.pos:spots[loc]))
 let sit=sitting?1:0
 if(action==='walkTo'){
 let d=u*a.speed,v=pointAt(a.route,d),ahead=pointAt(a.route,min(a.length,d+.158)),behind=pointAt(a.route,max(0,d-.074))
 b.position.set(...v.pos)
 let steer=atan2(ahead.pos[0]-behind.pos[0],ahead.pos[2]-behind.pos[2])
 let goal=anchors[a.to].yaw
 b.rotation.y=steer+atan2(sin(goal-steer),cos(goal-steer))*ramp(a.length-.26,a.length,d)
 let other=H.player?.active&&H.player.root
 if(other){
 let h=other.position.clone().sub(b.position),side=V(cos(steer),0,-sin(steer)),k=h.dot(side)
 if(h.length()<1.08&&abs(k)<.57){
 let valve=(1-ramp(.127,1.08,h.length()))*(k<0?1:-1)
 for(let m of [.568,.445,.335]){
 let s=b.position.clone().addScaledVector(side,m*valve)
 if(H.canWalk?.(s.x,s.z,b.position.y,.185)){b.position.copy(s);break}
 }
 }
 }
 hero.pose('little-walk',d/.26547*hero.actions['little-walk'].getClip().duration)
 let y=floorAt(b.position.x,b.position.z)
 if(Number.isFinite(y)&&abs(y-b.position.y)<.196)b.position.y=mix(b.position.y,y,.42)
 hero.plant()
 }else if(action==='buyDrink'){
 // The viewpoint stands back from the awning. Approach the tray only while ordering.
 let go=sat(p/.359),leave=sat((p-.644)/.356),a=mix(go,smooth(go),.319),w=mix(leave,smooth(leave),.319)
 let k=a-w
 b.position.add(V(.142*k,0,-2.394*k))
 b.rotation.y=mix(place.yaw,pi+.036,ramp(0,.108,p)) + (pi-.036)*ramp(.55,.697,p)
 let step=ramp(0,.047,p)*(1-ramp(.303,.398,p))+ramp(.603,.697,p)*(1-ramp(.937,1,p))
 hero.pose('curious',u,0,'little-walk',step)
 hero.actions['little-walk'].time=(a+w)*2.398/.26547*hero.actions['little-walk'].getClip().duration%hero.actions['little-walk'].getClip().duration
 hero.mixer.update(0)
 }else if(action==='sit'||action==='stand'){
 sit=action==='sit'?smooth(p):1-smooth(p)
 b.position.set(...blend(spots[loc],seat.pos,sit));b.rotation.y=mix(place.yaw,seat.yaw,sit);b.position.y+=sin(sit*pi)*.099
 hero.pose('idle',u,sit,'sit-pose',sit)
 }else if(action==='board'||action==='disembark'){
 crossed(hero,action==='board'?p:1-p)
 }else if(aboard){
 placeOnBoat(b);hero.pose('sit-pose',u);sit=1
 }else{
 let clip=sitting?'sit-pose':({lookAround:'look-around',wave:'wave',nod:'nod',buyDrink:'curious'}[action]||'idle')
 hero.pose(clip,u)
 }
 api.sitting=sit>.57;api.location=loc;api.onBoat=aboard||action==='board'
 if(aboard||sitting&&action==='lookAround'){
 let head=hero.bone('Head'),angle=.39*sin(u*.876)
 orient(head,new T.Quaternion().setFromAxisAngle(V(0,1,0),angle))
 }
 if(action==='buyDrink'&&p>.376){H.vending.buy(at+seconds*.376)
 let k=ramp(.376,.416,p)*(1-ramp(.445,.556,p))
 H.drinkPanel.emissiveIntensity=.9*(.075+1.85*lampLevel(5))+k*2.35;H.slot.emissiveIntensity=k*1.9;H.tray.position.y=.292+k*.032*sin((u-seconds*.376)*33)
 }
 can.visible=a.drink||action==='buyDrink'&&p>.511
 if(can.visible){
 if(sit>.72)can.position.copy(b.position).add(V(.516,.089,-.052))
 else can.position.copy(grasp(hero,false,'drink'))
 }
 if(a.umbrella){
 H.props.setUmbrellaOpen(true);propUmbrella(hero,H.props.umbrella)
 }else if(king||H.exporting)H.props.umbrellaRest()
 king=a.umbrella
 let kit=H.fishing
 if(action==='fish'){
 stick.visible=true
 let cast=ramp(.08,.981,u),reel=ramp(seconds-5.6,seconds-4.64,u),swing=.189+1.02*(1-cast)+reel*.99
 let v=holdRod(stick,hero,swing,place.yaw+(loc==='pierTip'?.39:-.365*reel))
 kit.cast(loc,v,at+.583)
 if(u>=seconds-7.16)kit.bite(at+seconds-7.16)
 if(u>=seconds-5.6)kit.reel(at+seconds-5.6)
 if(u>=seconds-5.58)kit.land?.(a.species,at+seconds-5.58)
 kit.update(t);kit.animateCatch?.(t)
 }else if(stick.visible||kit.isDemo){
 kit.stop();stick.visible=false
 }
 H.react?.(hero,t)
 }}
 const init=H.init
 H.init=async()=>{
 await init()
 if(param('xiaolou')==='demo'){await load();play(itinerary,0,true)}
 }
})()

