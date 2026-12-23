'use strict'
const {anchors,nav,spots,closestPoint,pathTo,pointAt,pathLength}=globalThis.HarborMap
Object.assign(H,{anchors,nav,pathTo})
function floorAt(x,z){
 for(let i=H.walkable.length-1;i>=0;i--){
 let a=H.walkable[i]
 if(x>=a.x0&&z>=a.z0&&x<=a.x1&&z<=a.z1)return mix(a.y,a.y1,(z-a.z0)/(a.z1-a.z0))
 }
 return -Infinity
}
H.floorAt=floorAt
H.adoptFigure=object=>{
 object.traverse(o=>{
 if(!o.isMesh)return
 const convert=m=>{
 let a=paint(m.color,m.map,m.transparent?m.opacity:1)
 for(let k of ['side','alphaTest','transparent','depthWrite','vertexColors'])a[k]=m[k]
 keepNormal(a)
 return a
 }
 o.material=Array.isArray(o.material)?o.material.map(convert):convert(o.material)
 o.castShadow=o.receiveShadow=true;o.frustumCulled=false
 })
 return object
}
async function model(kind='regular'){
 const slot=await (await import('../room/slots.js')).outingSlot(kind==='navy')
 const data=await new ShrineGLTFLoader().loadAsync(slot.url)
 let root=group(scene),actor=H.adoptFigure(data.scene),mixer=new T.AnimationMixer(actor),actions={},skirts=[]
 const box=slot.sourceHeight?null:new T.Box3().setFromObject(actor,true)
 const scale=slot.height/(slot.sourceHeight||Math.max(.001,box.max.y-box.min.y))
 const floor=box?-box.min.y*scale:0
 actor.scale.setScalar(scale);actor.rotation.y=slot.facing;root.add(actor)
 for(let c of data.animations){let a=mixer.clipAction(c);a.play();a.paused=true;a.weight=0;actions[c.name]=a}
 actor.traverse(o=>{if(o.morphTargetDictionary?.SeatedFit!==undefined)skirts.push(o)})
 let bone=k=>actor.getObjectByName('mixamorig'+k)
 const corrections=['Head','RightArm','RightForeArm','LeftArm','LeftForeArm','RightUpLeg','LeftUpLeg','RightLeg','LeftLeg','RightFoot','LeftFoot'].map(k=>bone(k)).filter(Boolean).map(b=>[b,b.quaternion.clone()])
 const seatHeight=-(slot.sitOffset??-.202)
 // The source costume ends in open cuffs. Position the visible fingertips from the wrist bones.
 const hands=slot.rig!=='chibi'?[]:[-1,1].map(s=>{
 let side=s>0?'Left':'Right',p=group(root)
 oval(p,0xffdfc4,0,0,.006,.026,.019,.043)
 oval(p,0xffd8b9,0,.003,-.024,.022,.018,.031)
 oval(p,0xffddc0,-s*.019,.009,.005,.011,.01,.018)
 bake(p)
 return {s,p,upper:bone(side+'Arm'),lower:bone(side+'ForeArm'),wrist:bone(side+'Hand')}
 })
 function syncHands(){
 for(let {p,wrist,lower,s} of hands){
 if(!p.visible)continue
 let a=root.worldToLocal(world(lower)),b=root.worldToLocal(world(wrist)),d=b.clone().sub(a).normalize()
 p.position.copy(b).addScaledVector(d,s===1?.011:.013)
 p.quaternion.setFromUnitVectors(V(0,0,1),d)
 }
 }
 function restHands(w){
 const aim=(a,b,target)=>{
 let d=world(b).sub(world(a)).normalize(),v=target.normalize().applyQuaternion(root.quaternion)
 let q=new T.Quaternion().setFromUnitVectors(d,v)
 orient(a,new T.Quaternion().slerp(q,w))
 }
 for(let {s,p,upper,lower,wrist} of hands){
 p.visible=w>.001;p.scale.setScalar(smooth(w))
 if(!p.visible)continue
 aim(upper,lower,V(.046*s,-.11,.077))
 aim(lower,wrist,V(-.046*s,-.046,.108))
 }
 syncHands()
 }
 function pose(name,t,weight=name==='sit-pose'?1:0,second='idle',w=0){
 const clip=k=>slot.clips?.[k==='little-walk'?'walk':k==='sit-pose'?'sit':k]||k
 if(slot.rig!=='chibi'){name=actions[clip(name)]?clip(name):clip('idle');second=clip(second)}
 for(let [id,a] of Object.entries(actions)){
 a.weight=(id===name?1-w:0)+(id===second?w:0)
 a.time=mod(t,a.getClip().duration)
 }
 for(let [b,q] of corrections)b.quaternion.copy(q)
 mixer.update(0)
 for(let [b,q] of corrections)q.copy(b.quaternion)
 for(let o of skirts)o.morphTargetInfluences[o.morphTargetDictionary.SeatedFit]=weight*(o.name==='Hair'?.194:1)
 actor.position.y=floor-weight*seatHeight
 restHands(weight)
 }
 pose('idle',0)
 // Match the two skinned soles to different treads while keeping ankle orientation.
 const legs=['Right','Left'].map(s=>({hip:bone(s+'UpLeg'),knee:bone(s+'Leg'),foot:bone(s+'Foot'),samples:[]}))
 actor.traverse(m=>{
 if(!m.isSkinnedMesh)return
 let p=m.geometry.attributes
 for(let i=0;i<p.position.count;i+=3){
 let name=m.skeleton.bones[p.skinIndex.getX(i)].name
 if(/Foot|Toe/.test(name)&&p.position.getY(i)<.072)legs[name.includes('Right')?0:1].samples.push([m,i])
 }
 })
 function plant(){
 if(slot.rig!=='chibi')return
 let point=V(),{x,z}=root.position
 if(!(x>4.86&&x<8.6&&z>-6.32&&z< -4.18||x> -8.61&&x< -6.47&&z< -6.95&&z> -11.61))return
 root.updateMatrixWorld(true)
 let planes=legs.map(({foot,samples})=>{
 let low=Infinity,offset=-Infinity
 for(let [m,i] of samples){
 m.getVertexPosition(i,point).applyMatrix4(m.matrixWorld)
 let y=floorAt(point.x,point.z)
 low=min(low,point.y)
 offset=max(offset,y+.004-point.y)
 }
 return {low,offset}
 })
 let planted=min(...planes.map(a=>a.low))
 if(!Number.isFinite(planted))return
 let lifts=planes.map(a=>a.offset+(a.low-planted)),rise=min(...lifts)
 if(!Number.isFinite(rise)||abs(rise)>.237)return
 root.position.y+=rise
 const aim=(a,b,v)=>orient(a,new T.Quaternion().setFromUnitVectors(world(b).sub(world(a)).normalize(),v.normalize()))
 legs.forEach(({hip,knee,foot},i)=>{
 let delta=lifts[i]-rise
 if(delta<.001||delta>.272)return
 const q=foot.getWorldQuaternion(new T.Quaternion()),a=world(hip),b=world(knee),c=world(foot)
 let thigh=b.distanceTo(a),shin=b.distanceTo(c)
 c.y+=delta
 let d=c.clone().sub(a),n=d.length()
 if(n<.003)return
 let reach=(thigh*thigh+n*n-shin*shin)/(2*n),axis=d.normalize(),pole=V(0,0,1).applyQuaternion(root.quaternion)
 pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 aim(hip,knee,axis.multiplyScalar(reach).addScaledVector(pole,sqrt(max(0,thigh*thigh-reach*reach))))
 aim(knee,foot,c.sub(world(knee)))
 orient(foot,q.multiply(foot.getWorldQuaternion(new T.Quaternion()).invert()))
 })
 }
 return {root,actor,mixer,actions,bone,pose,syncHands,seatHeight,plant,soleCount:legs.map(a=>a.samples.length)}
}
const seatBoat={pos:[.582,1.04,-2.087],yaw:pi,seat2:[-.582,1.04,-2.087]}
const seatedPos={waiting:[4.612,.438,-12.76],bollards:[-6.31,.438,2.56],hillView:[-7.59,2.998,-12.36],steps:[6.141,-.632,-4.30]}
function chair(id){
 if(id!=='boat'){
   const a=anchors[id];return a&&seatedPos[id]?{...a,pos:seatedPos[id],yaw:id==='hillView'?0:a.yaw}:a
 }
 let o=fleet[0].g
 o.updateMatrixWorld()
 return {pos:o.localToWorld(V(...seatBoat.pos)).toArray(),yaw:o.rotation.y+pi,pose:'sit'}
}
function placeOnBoat(o,second=false){
 let b=fleet[0].g
 b.updateMatrixWorld()
 o.position.copy(b.localToWorld(V(...(second?seatBoat.seat2:seatBoat.pos))))
 o.quaternion.copy(b.quaternion).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),seatBoat.yaw))
}
const inspections={
 entry:[-12.772,1.741,-1.572],steps:[8.94,1.275,-6.306],waiting:[4.949,1.372,-9.068],warehouse:[-3.816,1.462,-6.332],
 vending:[7.576,1.477,-6.365],hillView:[-7.402,4.72,-9.563],pierTip:[8.018,1.679,6.867],
 boarding:[-8.977,1.693,6.127],bollards:[-8.94,1.738,4.885],sampan:[-6.837,1.437,8.832],
 slipway:[-13.27,1.685,6.956],tetrapods:[15.739,1.481,1.471]
}
H.init=async()=>{
 let id=param('figure')
 if(id==='1')id='entry'
 if(id&&(anchors[id]||id==='boat')){
 let body=H.figure=await model()
 tick(t=>{
 let a=chair(id)
 if(id==='boat')placeOnBoat(body.root)
 else{body.root.position.set(...a.pos);body.root.rotation.y=a.yaw}
 body.pose(a.pose==='sit'?'sit-pose':'idle',t)
 })
 }
 if(param('debug')==='1')debug()
}
H.inspect=()=>{
 let key=param('eye')||param('cam')||param('figure')
 if(!key)return false
 if(key==='1')key='entry'
 let a=chair(key)
 if(!a)return false
 let {pos,yaw,pose}=a,f=V(...dir(yaw)),p=V(...pos),e=p.clone()
 H.inspecting=true
 if(param('eye')){
 e.y+=pose==='sit'?.75:1
 let d=({hillView:-.389,steps:-.218,vending:.073,sampan:-.133,slipway:-.155,tetrapods:-.293,pierTip:-.181})[key]??-.08
 frameAt(e.toArray(),e.clone().add(f).add(V(0,d,0)).toArray(),60)
 }else{
 p.y+=pose==='sit'?.359:.62
 if(param('cam')&&inspections[key]){
 if(key==='entry')p.add(V(1.063,.52,0))
 if(key==='waiting')p.y+=.357
 if(key==='vending')p.set(8.95,1.01,-10.41)
 if(key==='sampan')p.set(-10.9,.369,10.82)
 if(key==='slipway')p.set(-11.21,.212,10.91)
 frameAt(inspections[key],p.toArray(),54)
 }
 else{
 let r=key==='waiting'?1.851:2.336,angle=yaw+({vending:-2.18,warehouse:-2.47,hillView:-.56,boat:.401,pierTip:-.74}[key]??.573)
 e.addScaledVector(V(...dir(angle)),r);e.y+=key==='boat'?.838:1.154
 frameAt(e.toArray(),p.toArray(),44)
 }
 }
 return true
}
function debug(){
 let g=group()
 for(let [a,b] of nav.edges){
 let p=V(...spots[a]),q=V(...spots[b])
 bar(g,flame,p.clone().add(V(0,.076,0)).toArray(),q.clone().add(V(0,.076,0)).toArray(),.023)
 let dir=q.clone().sub(p).normalize()
 for(let s of [-1,1]){
 let d=V(dir.z*s*.4,.054,-dir.x*s*.4)
 bar(g,brass,p.clone().add(d).toArray(),q.clone().add(d).toArray(),.009)
 }
 }
 for(let [k,a] of Object.entries(anchors)){let [x,y,z]=a.pos
 ring(g,flame,x,y+.041,z,.389,.041,pi/2);label(g,x,y+.493,z,1.411,.38,a.label)
 }
 let el=document.createElement('aside');el.innerHTML='<select>'+['sunshower','clear','rain','fog','downpour'].map(x=>'<option>'+x+'</option>').join('')+'</select><input type="range" min="0" max="24" step=".1" value="14">'
 document.body.append(el);el.firstChild.onchange=e=>H.setWeather(e.target.value,{transition:0});el.lastChild.oninput=e=>H.setHour(+e.target.value)
}
