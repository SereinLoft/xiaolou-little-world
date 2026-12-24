'use strict'
const players=new Set(),keys=new Set(),output=document.querySelector('output'),footer=document.querySelector('footer')
H.onPlayerEvent=cb=>{players.add(cb);return ()=>players.delete(cb)}
const choices={shrine:['参拜','pray'],paper:['抽一支签','omikuji'],wishes:['看绘马','ema'],bench:['坐在红毡长椅上','sit'],engawa:['坐在檐廊上','sit'],catEngawa:['坐下摸猫','petCat'],catIndoor:['摸摸三花','petCat'],pond:['看锦鲤','feedKoi'],inari:['和白狐打招呼','lookBack']}
let lastEvent='',notice='',noticeTo=-1,walking=0,nearby,nearDemo=false,satAt='',avatar,kind,control,actionTime=0
let yawCam=P,tilt=.247,radius=3.24
function fire(type,anchor){let e={type,at:S.t,anchor};for(let f of players)f(e)}
function note(text,seconds=3){notice=text;noticeTo=S.t+seconds}
function hint(text){output.hidden=!text;output.textContent=text}
function distance(a,b){return length3(a,b)}
function closestAction(){
 let best=1.487,option
 for(let id in choices){
 let d=distance(player.root.position.toArray(),pts[id])
 if(d<best){best=d;option=id}
 }
 if(kind!=='cat'&&distance(player.root.position.toArray(),H.cat.root.position.toArray())<1.19&&!['bench','catIndoor','catEngawa'].includes(option))return 'cat'
 return option
}
function leaveSeat(){
 if(!satAt)return
 player.root.position.set(...pts[satAt]);satAt='';H.cat.release();control=''
}
function interact(){
 if(!player.active)return
 if(H.pair?.menu())return
 if(satAt){leaveSeat();return}
 let id=closestAction();if(!id)return
 let action=choices[id]?.[1]||'petCat'
 actionTime=S.t;control=action
 let withHer=!H.live&&demo.live&&distance(player.root.position.toArray(),demo.root.position.toArray())<2.48
 if(action==='sit'||action==='petCat'&&anchors[id]){
 satAt=id
 let a=anchors[id],together=withHer&&demo.sitting&&demo.location===id
 player.root.position.set(...(together?a.seat2:a.pos));player.root.rotation.y=a.yaw;yawCam=a.yaw+P+.29
 if(together)fire('sitTogether',id)
 if(action==='petCat'&&kind!=='cat')H.cat.lap(player.root)
 }else if(action==='pray'){
 player.root.rotation.y=P;note('铃声渐远');if(withHer)fire('prayTogether',id)
 }else if(action==='omikuji'){
 let lines=['雨过之后，石阶上的光会回来。','慢慢走，也能赶上月亮。','风吹过的地方，会有新的叶子。','旧友重逢，宜共坐片刻。']
 note('御神签\n'+lines[floor(noise(794+floor(S.t))*lines.length)],5);fire('omikuji',id)
 }else if(action==='ema'){if(!H.live)H.ema.setMine(3);note('绘马架上有狐狸、猫和星星。',4)}
 else if(action==='feedKoi'){H.koi.surface();note('锦鲤游过来了')}
 else if(action==='lookBack'){H.fox.act('lookBack');note('白狐狸回过头来')}
 else if(action==='petCat'){H.cat.curlAt(H.cat.root.position.toArray(),H.cat.root.rotation.y);note('三花趴下了')}
 if(action==='petCat'&&withHer)fire('petCatTogether',id)
}
const player=H.player={active:false,
 async enter(k=H.pair?.enabled?'traveller':'navy'){
 await this.setAvatar(k);this.active=true;this.root.position.set(...pts.torii);this.root.rotation.y=P;yawCam=P
 if(arg('clean')!=='1')document.body.classList.remove('clean');el('play').textContent='退出试玩';footer.hidden=true
 note('WASD 移动 · Shift 跑 · E 互动 · Esc 退出',4);this.step(0);await H.pair?.changed()
 },
 async setAvatar(k,rig){
 let pos=this.root?.position.clone()||V(...pts.torii),rot=this.root?.rotation.y??P
 let obj=k==='cat'?animal():k==='traveller'?H.traveller():typeof k==='object'?await H.fitTraveller(k,rig):await figure(k)
 if(typeof k==='object')k='traveller'
 if(avatar)avatar.root.removeFromParent()
 kind=k;avatar=obj;this.kind=k;this.body=obj;this.root=obj.root;this.root.position.copy(pos);this.root.rotation.y=rot
 if(kind==='cat')this.root.scale.setScalar(1.09)
 if(this.active)await H.pair?.changed()
 this.props=actionProps(obj.root);H.cat.root.visible=kind!=='cat';bake()
 return this.root
 },
 exit(){
 H.pair?.leave();this.active=false;this.peek=false;control="";noticeTo=-1;nearDemo=false;leaveSeat();avatar?.root.removeFromParent();H.cat.root.visible=true;avatar=null;H.cat.release();H.koi.release();H.fox.release()
 this.ringing=false;keys.clear();footer.hidden=false;el('play').textContent='试玩';hint('');H.view('all');H.followDemo=false
 },
 interact,
 step(dt){
 if(!this.active)return
 let root=this.root,axis=(a,b)=>+(keys.has(a)||keys.has(b))
 let x=axis('KeyD','ArrowRight')-axis('KeyA','ArrowLeft'),z=axis('KeyW','ArrowUp')-axis('KeyS','ArrowDown')
 let len=hypot(x,z),v=dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?3.02:1.41)
 if(len){
 player.peek=false;H.followDemo=false
 H.pair?.moved();leaveSeat()
 let dx=(sin(yawCam)*z-cos(yawCam)*x)*v/len,dz=(cos(yawCam)*z+sin(yawCam)*x)*v/len
 let from=root.position.toArray(),next=H.slide(from,dx,dz);root.position.set(...next);walking+=distance(from,next)
 root.rotation.y=atan2(dx,dz)
 }
 let elapsed=S.t-actionTime,u=clamp(elapsed/3.1)
 this.ringing=control==='pray'&&u<1
 if(u>=1&&!satAt&&control){
 if(control==='lookBack')H.fox.release()
 if(control==='feedKoi')H.koi.release()
 if(control==='petCat')H.cat.release()
 control=''
 }
 this.props(control,u);if(control==='omikuji'&&u<1){yawCam=root.rotation.y+P+.41}
 if(kind==='cat')avatar.pose(S.t,satAt?'sleep':len?'walk':'watch',walking)
 else avatar.pose(len?'little-walk':'idle',len?walking:S.t,+!!satAt,control,u)
 let id=nearby=closestAction()
 let near=demo.live&&root.position.distanceTo(demo.root.position)<1.65
 if(!H.live&&near&&!nearDemo)fire('meet',demo.location||H.closest(demo.root.position.toArray()))
 nearDemo=near
 hint(S.t<noticeTo?notice:H.pair?.near()?'E  和'+XiaolouConfig.name+'打个招呼':satAt?'E  起身':id?'E  '+(choices[id]?.[0]||'摸摸三花'):'')
 if(this.peek&&demo.live){filmAt('demo',S.t);return}
 let p=root.position.clone();p.y+=kind==='cat'?.31:satAt?.39:.61
 let d=V(-sin(yawCam)*cos(tilt),sin(tilt),-cos(yawCam)*cos(tilt)),dist=radius
 for(let i=.31;i<radius;i+=.091){
 let v=p.clone().addScaledVector(d,i)
 if(H.colliders.some(o=>o.top>v.y&&o.bottom<v.y&&abs(o.x-v.x)<o.w/2+.1&&abs(o.z-v.z)<o.d/2+.1)||H.floorAt(v.x,v.z)>v.y-.1){dist=max(.59,i-.14);break}
 }
 let a=p.clone().addScaledVector(d,dist)
 if(abs(a.x-9)<2.2&&a.z>-4.19&&a.z<9.373)a.y=min(a.y,stairY(a.z)+2.246)
 frame(a.toArray(),p.toArray(),54)
 if(control==='ema')frame([5.38,4.71,-6.81],[4.695,4.612,-8.71],51)
 if(control==='feedKoi')frame([-.026,1.612,7.64],[.026,-.112,9.859],54)
 if(control==='lookBack')frame([14.256,4.08,-10.223],[14,3.717,-11.337],48)
 }}
function refresh(){if(H.paused){H.update(S.t);H.draw()}}
H.controls=()=>{
 H.followDemo=arg("xiaolou")==="demo"&&!arg("player")&&!arg("shot")&&!arg("cam")&&!arg("eye")&&!arg("view")
 let places=el('places'),ids=Object.keys(views),drag=null,move=null
 for(let [id,v] of Object.entries(views))places.add(new Option(v.title,id))
 places.value=arg('view')||'all'
 H.findHer=()=>{
   let a=camera.position.toArray(),b=H.aim,f=H.angle
   H.followDemo=true;filmAt('demo',S.t)
   if(!H.paused)move={a,b,f,at:S.t,v:{a:camera.position.toArray(),b:H.aim,fov:H.angle}}
   else H.draw()
 }
 function select(id){
 H.followDemo=false
 let v=views[id];places.value=id
 if(H.paused){H.view(id);refresh();return}
 move={a:camera.position.toArray(),b:H.aim,f:H.angle,at:S.t,v}
 }
 function cycle(d){select(ids[mod(places.selectedIndex+d,ids.length)])}
 places.onchange=()=>select(places.value);el('prev').onclick=()=>cycle(-1);el('next').onclick=()=>cycle(1)
 el('play').onclick=async()=>{if(player.active)player.exit();else await player.enter();refresh()}
 tick(t=>{if(H.followDemo&&demo.live&&!player.active&&!H.exporting)filmAt('demo',t);if(move&&!player.active&&!H.exporting){let u=ramp(move.at,move.at+1.48,t),{a,b,f,v}=move
 if(u<1)frame(blend(a,v.a,u),blend(b,v.b,u),mix(f,v.fov,u))
 else{
 move=null;frame(v.a,v.b,v.fov)
 // Close-up presets focus on an animal even when the lens is several metres away.
 if(v===views.tea)onApproach(H.cat.root.position.distanceTo(V(...v.b))<3?H.cat.root.position.toArray():v.b)
 else if([views.perch,views.drink,views.lawn,views.fox,views.inariTunnel,views.tart].includes(v))onApproach(v.b)
 else onApproach(v.a)
 }
 }})
 addEventListener('keydown',e=>{
 if(e.repeat)return
 keys.add(e.code)
 if(player.active){
 if(e.code==='KeyE')interact()
 if(e.code==='KeyQ'&&H.pair?.active)H.pair.release()
 if(e.code==='Escape')player.exit()
 if(e.code==='Space')leaveSeat()
 if(e.code==='KeyV')player.setAvatar(H.pair?.enabled?({traveller:'cat',cat:'navy',navy:'traveller'})[kind]:kind==='cat'?'navy':'cat')
 }else if(e.target.tagName!=='SELECT'){
 if(e.code==='ArrowLeft')cycle(-1)
 if(e.code==='ArrowRight')cycle(1)
 }
 })
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear())
 function orbit(dx,dy,zoom,pan=false){
 move=null;H.followDemo=false
 if(player.active){player.peek=false;yawCam-=dx*.006;tilt=clamp(tilt+dy*.006,.044,1.2);radius=clamp(radius*zoom,1.14,6);player.step(0)}
 else{
 let focus=V(...H.aim),a=camera.position.clone().sub(focus),sp=new T.Spherical().setFromVector3(a)
 if(pan)focus.add(V(-dx,dy,0).applyQuaternion(camera.quaternion).multiplyScalar(sp.radius*.001))
 else{sp.theta-=dx*.005;sp.phi=clamp(sp.phi-dy*.005,.12,1.667)}
 sp.radius=clamp(sp.radius*zoom,.418,88)
 let p=V().setFromSpherical(sp).add(focus)
 p.y=max(p.y,(H.floorAt(p.x,p.z)||0)+.24)
 if(['desk','sphere','tea','canvas'].includes(places.value)){
 p.x=clamp(p.x,-14.538,-5.579);p.y=clamp(p.y,1.04,3.66);p.z=clamp(p.z,-9.241,-1.12)
 if(H.colliders.some(o=>o.top>p.y&&o.bottom<p.y&&abs(o.x-p.x)<o.w*.5+.042&&abs(o.z-p.z)<o.d*.5+.042))return
 }
 frame(p.toArray(),focus.toArray(),H.angle)
 if(zoom<1)onApproach(p.toArray())
 }
 refresh()
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,e.button===2||e.shiftKey];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag){orbit(e.clientX-drag[0],e.clientY-drag[1],1,drag[2]);drag[0]=e.clientX;drag[1]=e.clientY}}
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null
 canvas.onwheel=e=>{e.preventDefault();orbit(0,0,Math.exp(e.deltaY*.00089))}
 canvas.ondblclick=()=>{if(!player.active)select(places.value||'all')}
 if(arg('debug')==='1'){
 let panel=document.querySelector('aside');panel.hidden=false
 for(let [name,w] of Object.entries({'晴':'clear','雨':'shower','雨后':'afterRain','雾':'mist'})){
 let b=document.createElement('button');b.textContent=name;b.onclick=()=>{H.setWeather(w,{transition:0});refresh()};panel.append(b)
 }
 let hour=document.createElement('input');hour.type='range';hour.min=0;hour.max=24;hour.step=.1;hour.value=S.hour
 hour.oninput=()=>{H.setHour(+hour.value);refresh()};panel.append(hour)
 let overlay=group(scene)
 for(let [a,b] of nav.edges){line(overlay,blue,pts[a],pts[b],.039);for(let s of sides){
 let v=V(...pts[b]).sub(V(...pts[a])).cross(V(0,1,0)).normalize().multiplyScalar(.4*s)
 line(overlay,gold,V(...pts[a]).add(v).toArray(),V(...pts[b]).add(v).toArray(),.014)}}
 for(let a of Object.values(anchors))oval(overlay,red,...a.pos,.151,.15,.15)
 for(let r of H.shelters)box(overlay,blue,(r.x0+r.x1)/2,r.eaveY,(r.z0+r.z1)/2,r.x1-r.x0,.045,r.z1-r.z0,null,glass)
 bake()
 }
}

