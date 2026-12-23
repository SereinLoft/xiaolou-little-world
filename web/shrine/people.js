'use strict'
H.figureSlot={height:1.1,scale:1.1/.9780663,seatOffset:-.202}
H.adoptFigure=o=>{
 function convert(m){
 let c=paint(m.map,m.opacity??1,m.color?.getHex()??0xffffff,0,true)
 c.vertexColors=!!m.vertexColors;c.side=m.side;c.depthWrite=m.depthWrite;c.transparent=m.transparent;c.alphaTest=m.alphaTest
 return c
 }
 o.traverse(m=>{if(m.isMesh){
 m.material=Array.isArray(m.material)?m.material.map(convert):convert(m.material)
 m.castShadow=m.receiveShadow=true;m.frustumCulled=false
 }})
 return o
}
async function figure(kind='regular'){
 const slot=await (await import('../room/slots.js')).outingSlot(kind==='navy')
 let file=typeof kind==='string',data=file?await new ShrineGLTFLoader().loadAsync(slot.url):{scene:kind,animations:kind.animations||[]}
 let root=group(scene),model=H.adoptFigure(data.scene),mixer=new T.AnimationMixer(model),actions={},bones=[],fit=[]
 root.add(model)
 if(file)model.traverse(m=>{if(m.isMesh&&(/^Closed_lash_/.test(m.name)))m.visible=false})
 let bounds=new T.Box3().setFromObject(model,true),height=bounds.max.y-bounds.min.y,scale=file?slot.height/(slot.sourceHeight||max(.001,height)):H.figureSlot.height/max(.001,height)
 model.scale.multiplyScalar(scale)
 let foot=file&&slot.sourceHeight?0:-bounds.min.y*scale
 if(file)model.rotation.y=slot.facing
 for(let clip of data.animations){let a=mixer.clipAction(clip);a.play();a.weight=0;a.paused=true;actions[clip.name]=a}
 model.traverse(o=>{
 if(o.isBone)bones.push([o,o.quaternion.clone()])
 if(o.morphTargetDictionary?.SeatedFit!==undefined)fit.push(o)
 })
 function bone(name){return bones.find(([b])=>b.name.toLowerCase().endsWith(name.toLowerCase()))?.[0]}
 function aim(a,b,v,w){
 if(!a||!b||!w)return
 let d=world(b).sub(world(a)).normalize(),dir=V(...v).normalize().applyQuaternion(root.quaternion)
 let q=new T.Quaternion().setFromUnitVectors(d,dir),parent=a.parent.getWorldQuaternion(new T.Quaternion())
 a.quaternion.premultiply(parent.clone().invert().multiply(new T.Quaternion().slerp(q,w)).multiply(parent))
 }
 function pose(name='idle',t=0,sit=0,action='',u=0){
 for(let [b,r] of bones)b.quaternion.copy(r)
 const key=name==='little-walk'?'walk':name
 let moving=actions[slot.clips?.[key]]||actions[name]||actions[slot.clips?.idle]||actions.idle||Object.values(actions)[0],seated=actions[slot.clips?.sit]||actions['sit-pose']||moving
 for(let a of Object.values(actions)){
 a.weight=(a===moving?1-sit:0)+(a===seated?sit:0)
 a.time=mod(name==='little-walk'?t/.26547*a.getClip().duration:t,a.getClip().duration)
 }
 mixer.update(0)
 model.position.y=foot+sit*(slot.sitOffset??H.figureSlot.seatOffset)
 for(let m of fit)m.morphTargetInfluences[m.morphTargetDictionary.SeatedFit]=sit*(/hair/i.test(m.name)?.194:1)
 let prayer=action==='pray',pet=action==='petCat',show=action==='omikuji'||action==='hangEma',k=sin(clamp(u)*P)
 model.rotation.x=prayer?.426*sin(U*u)**2:action==='feedKoi'?.387*k:0
 for(let s of sides){
 let side=s>0?'Left':'Right',a=bone(side+'Arm'),b=bone(side+'ForeArm'),hand=bone(side+'Hand'),reach=show||prayer
 if(action==='read'){
 aim(a,b,[s*.093,-.093,.097],1)
 aim(b,hand,[-s*.053,.068,.139],1)
 continue
 }
 if(action==='togetherCat'){
 aim(a,b,[s*.075,-.093,.14],1)
 aim(b,hand,[s*.019,-.055+.036*sin(u*24),.125],1)
 continue
 }
 if(pet&&sit){
 aim(a,b,[s*.089,-.067,.12],1)
 aim(b,hand,[-s*.069,-.037+.009*sin(u*17),.123],1)
 continue
 }
 aim(a,b,[s*.063,reach?.012:-.099,reach?.117:.091],max(sit,reach?k:0))
 aim(b,hand,[s*-.048,reach?.114:pet?.026*sin(19*u):-.029,.103],max(sit,reach?k:0))
 }
 }
 pose()
 return {root,model,pose,actions,bone,scale}
}
let visitor
function lapCamera(active){
 if(!visitor)return
 visitor.model.traverse(o=>{if(o.isMesh&&/^(HeadHair|Hair|Chin|Closed_lash)/i.test(o.name)){
 if(active){o.userData.wasVisible??=o.visible;o.visible=false}
 else if(o.userData.wasVisible!==undefined){o.visible=o.userData.wasVisible;delete o.userData.wasVisible}
 }})
 if(visitor.cuffs)visitor.cuffs.visible=active
 if(!active)return
 if(!visitor.cuffs){
 let hands=visitor.cuffs=group(visitor.root)
 for(let s of sides){
 let hand=group(hands,s>0?.105:-.111,.268,.222,-.81*s)
 let skin=[0xffd8bf,24]
 oval(hand,skin,0,0,0,.027,.018,.039,[-.125,0,0],24)
 for(let j=-1;j<=2;j++)oval(hand,skin,j*.011-.006,-.001,.034-.003*j*j,.007,.01,.021,[.284,.036*j,0],16)
 oval(hand,skin,-s*.024,.002,.009,.012,.013,.023,[0,-s*.428,0],16)
 }
 bake()
 }
 let root=visitor.root;root.updateWorldMatrix(true,true)
 let to=(x,y,z)=>root.localToWorld(V(x,y,z)).toArray()
 frame(to(-.006,.729,.116),to(-.005,.143,.342),54)
}
async function preview(id,photo=false,cat=false){
 visitor??=await figure()
 let {root,pose}=visitor,a=anchors[id],seat=a.pose==='sit'
 root.visible=true;root.position.set(...a.pos)
 let yaw=a.yaw
 if(photo&&!seat)yaw=({shrine:0,inari:0,orrery:-.24,reading:.21,dry:P,pond:P,temizuya:2.11,bridge:1.25})[id]??0
 root.rotation.y=yaw;pose('idle',0,+seat,cat?'petCat':'',.45)
 if(cat)H.cat.lap(root)
 let [x,y,z]=a.pos
 let off={bench:[.81,1.11,2.56],catEngawa:[.566,.878,1.976],catIndoor:[-1.16,.96,-1.41],engawa:[.92,1.22,2.19],orrery:[-.437,1.19,2.036],reading:[.569,1.043,1.598],shrine:[.83,1.326,2.83],inari:[.072,1.146,2.51],pond:[-1.429,1.515,-1.626],temizuya:[1.501,1.331,-.954],bridge:[2.04,1.354,.911],dry:[.977,1.189,-2.504]}[id]||[sin(yaw)*2,1.29,cos(yaw)*2]
 frame([x+off[0],y+off[1],z+off[2]],[x,y+(seat?.326:.601),z],seat?34:43)
 H.figure=visitor
}

const itinerary=[['walkTo','shrine'],['pray',null,6.3],['walkTo','paper'],['omikuji',null,3],['walkTo','wishes'],['hangEma',null,3],['sit','bench'],['lookAround',null,4],['stand'],['sit','catEngawa'],['petCat',null,6],['stand'],['walkTo','torii'],['wave',null,2]]
function schedule(script,t0){
 let loc='torii',at=t0,sitting=false,timeline=[]
 function addStep(action,seconds,params={}){timeline.push({action,at,seconds,loc,sitting,...params});at+=seconds}
 function stand(){if(sitting){addStep('stand',1.12);sitting=false}}
 function walk(id,speed=1.23){
 stand();if(id===loc)return
 let path=H.pathTo(loc,id),length=path.slice(1).reduce((s,v,i)=>s+length3(path[i],v),0)
 if(!path.length)throw Error('未找到路径 '+id)
 addStep('walkTo',length/speed,{path,route:path,length,speed,to:id});loc=id
 }
 for(let item of script){
 let [act,id,d,speed]=Array.isArray(item)?item:typeof item==='string'?[item]:[item.action||item.type,item.anchorId||item.anchor,item.seconds||item.durationSec||item.duration,item.speed]
 if(act==='walkTo'||act==='shelter')walk(id,speed)
 else if(act==='sit'){if(id&&id!==loc)walk(id);if(!sitting){addStep('sit',1.18);sitting=true}}
 else if(act==='stand')stand()
 else{if(id&&loc!==id)walk(id);addStep(act,d||2.7)}
 }
 addStep('rest',.65);return {timeline,seconds:at-t0,start:t0}
}
function actionProps(root){
 let paper=group(root,0,.432,.245),board=group(root,0,.549,.284)
 box(paper,rice,0,0,0,.188,.304,.006)
 for(let i=0;i<5;i++)box(paper,ink,(i-2)*.024,0,.005,.008,.151+.026*sin(i),.002)
 box(board,cedar,0,0,0,.246,.192,.034);ring(board,red,0,.099,0,.079,.009,front)
 let book=group(root,0,.527,.234)
 for(let s of sides){
   let half=group(book,s*.067,0,0);half.rotation.z=s*.31
   box(half,wine,0,0,0,.147,.022,.179)
   box(half,rice,0,.018,0,.134,.02,.166)
   for(let j=0;j<5;j++)box(half,ink,0,.029,(j-2)*.021,.087,.002,.003)
 }
 book.rotation.x=.33
 book.visible=paper.visible=board.visible=false;bake()
 return (act,u)=>{
 book.visible=act==='read';paper.visible=act==='omikuji';board.visible=act==='hangEma';paper.scale.y=.063+.937*ramp(0,.32,u)
 board.position.y=.48+.327*sin(P*u)
 }
}
let hero,loading,touching=false,feeding=false
const demo=H.xiaolou={itinerary,live:false,
 load(){return loading??=figure().then(v=>{hero=v;demo.root=hero.root;demo.body=v;demo.props=actionProps(v.root);v.root.visible=false;return v.root})},
 play(list,t0=S.t,loop=false){demo.live=true;demo.schedule=schedule(list,t0);demo.loop=loop;demo.location="torii";if(hero)H.animate(t0);return demo.schedule},
 stop(){demo.live=false;if(hero)hero.root.visible=false;if(touching)H.cat.release();if(feeding)H.koi.release();touching=feeding=false},
 sample(t){
 let r=demo.schedule,age=max(0,t-r.start),time=r.start+(demo.loop?mod(age,r.seconds):min(r.seconds,age)),a=r.timeline.findLast(a=>a.at<=time)
 return {...a,u:clamp((time-a.at)/a.seconds),elapsed:time-a.at}
 }}
H.animate=t=>{
 let player=H.player
 H.props.bell.rotation.x=player?.ringing?sin(t*12)*.21:0
 if(!hero||!demo.live)return
 let a=demo.sample(t),{action,loc,sitting,u,elapsed}=a,spot=anchors[loc],root=hero.root
 root.visible=true;demo.current=a;demo.location=loc
 let seat=sitting?1:0,yaw=spot?.yaw??P,pos=pts[loc],clip=({wave:'wave',nod:'nod',lookAround:'look-around',feedKoi:'curious'})[action]||'idle',phase=elapsed
 if(action==='walkTo'){
 let d=u*a.length,f=H.along(a.path,d),low=H.along(a.path,max(0,d-.139)).pos,hi=H.along(a.path,d+.167).pos
 pos=f.pos;yaw=atan2(hi[0]-low[0],hi[2]-low[2])
 let goal=anchors[a.to]?.yaw??P
 yaw+=atan2(sin(goal-yaw),cos(goal-yaw))*ramp(a.length-.356,a.length,d)
 clip='little-walk';phase=d
 }else{
 if(action==='stand')seat=1-sm(u)
 if(action==='sit')seat=sm(u)
 if(spot&&seat>0){pos=blend(pts[loc],spot.pos,seat);pos[1]+=.089*sin(P*seat)}
 if(action==='pray'){
 const approach=clamp(u/.282),depart=clamp((u-.735)/.265),reach=approach-depart
 H.props.bell.rotation.x=.229*sin(clamp((u-.31)/.38)*P)*sin(u*U*3)
 if(approach<1||depart>0){clip='little-walk';phase=(approach+depart)*2.444}
 else clip='nod'
 pos=[pos[0],pos[1],pos[2]-2.444*reach]
 }
 if(action==='hangEma'||action==='omikuji'){
 let d=ramp(0,.27,u)-ramp(.78,1,u)
 yaw=action==='omikuji'?P:P+.281
 pos=[pos[0]-.241*d*(action==='hangEma'),pos[1],pos[2]-.42*d]
 }
 if(action==='hangEma'&&u>.59)H.ema.setMine(1)
 }
 demo.sitting=seat>.7;root.position.set(...pos);root.rotation.y=yaw
 hero.pose(clip,phase,seat,clip==='little-walk'?'':action,action==='pray'?clamp((u-.282)/.453):u);demo.props(action,u)
 if(action==='petCat'){H.cat.lap(root);touching=true}
 else if(touching){H.cat.release();touching=false}
 if(action==='feedKoi'){if(!feeding)H.koi.surface();feeding=true}
 else if(feeding){H.koi.release();feeding=false}
}

