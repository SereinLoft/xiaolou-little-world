'use strict'
// Fishing gear is a separate rig for each angler. All positions supplied to cast are world coordinates.
function rod(){
 let g=new T.Group()
 bar(g,teak,[0,0,-.157],[0,.036,.214],.022)
 for(let i=0;i<6;i++){
 let a=i/6,b=(i+1)/6
 let tip=v=>[0,.029+.192*v-.078*v*v,.181+1.52*v]
 bar(g,i%2?ink:seaBlue,tip(a),tip(b),.0141-i*.0017)
 ring(g,brass,...tip(b),.014,.004)
 }
 ring(g,ink,0,-.029,.136,.051,.011,0,pi/2)
 cyl(g,brass,0,-.029,.136,.038,.059).rotation.z=pi/2
 g.userData.tip=[0,.143,1.701]
 return bake(g)
}
function fishingKit(){
 const tackle=group(scene),bucket=pail(scene,0,0,0,0x3d93a8,.198),float=group(tackle)
 const thread=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:17},()=>V())),new T.LineBasicMaterial({color:ink,transparent:true,opacity:.84,depthWrite:false}))
 keepNormal(thread.material);tackle.add(thread);thread.frustumCulled=false
 cyl(float,red,0,.105,0,.019,.24)
 oval(float,milk,0,.023,0,.047,.08,.047)
 oval(float,flame,0,.088,0,.042,.052,.042)
 let rings=[0,1,2].map(()=>ring(tackle,milk,0,0,0,.245,.007,pi/2))
 let tip=V(),target=V(),at=0,dip=1e7,pull=1e7
 bucket.visible=tackle.visible=false
 let kit={bucket,float,tackle,makeRod:rod,
 cast(id,point,when=state.t){
 at=when;dip=pull=1e7;tackle.visible=bucket.visible=true
 const a=anchors[id]
 bucket.position.set(...a.pos).add(V(-.576,.009,-.132))
 kit.setTip(point);target.set(a.pos[0]+.019,-1,a.pos[2]+2.278)
 if(id==='pierTip')target.x-=1.025
 },
 setTip(pt){tip.copy(pt.isVector3?pt:V(...pt))},
 bite(when=state.t){dip=when},
 reel(when=state.t){pull=when},
 stop(){bucket.visible=tackle.visible=false;kit.clearCatch?.()},
 update(t){
 if(!tackle.visible)return
 let cast=ramp(at,at+.686,t),reel=ramp(pull,pull+.929,t),bite=ramp(dip,dip+.215,t)*(1-ramp(dip+.925,dip+1.42,t))
 let spot=target.clone()
 spot.y+=.043*sin(t*4.637)-bite*.34
 float.position.copy(tip).lerp(spot,cast*(1-reel))
 float.position.y+=sin(cast*pi)*.525;float.rotation.x=sin(t*3.463)*.136
 float.visible=thread.visible=reel<1
 rings.forEach((r,i)=>{
 let a=mod(t*.84+i/3,1);r.position.copy(target);r.position.y=-.964+i*.003
 r.scale.setScalar(a*(1+bite)*1.42);r.visible=cast>.86&&reel<.22
 })
 for(let i=0;i<=16;i++){
 let f=i/16,d=tip.clone().lerp(float.position,f)
 d.y-=sin(f*pi)*(.087+.118*(1-cast))
 thread.geometry.attributes.position.setXYZ(i,d.x,d.y,d.z)
 }
 thread.geometry.attributes.position.needsUpdate=true
 },
 get target(){return target},get tip(){return tip}
 }
 tick(t=>{kit.update(t);kit.animateCatch?.(t)})
 H.addCatch?.(kit)
 return kit
}
H.fishing=fishingKit()
H.vending={at:-1e7,buy(t=state.t){H.vending.at=t}}
tick(t=>{
 let u=t-H.vending.at,k=ramp(0,.101,u)*(1-ramp(.161,.688,u))
 H.drinkPanel.emissiveIntensity+=k*2.35;H.slot.emissiveIntensity=k*1.9;H.tray.position.y=.292+k*.032*sin(u*33)
})
function hotCan(){
 let g=group(scene)
 cyl(g,0xc84924,0,0,0,.037,.153)
 cyl(g,milk,0,0,0,.0374,.078)
 for(let d of [-1,1])cyl(g,silver,0,.076*d,0,.038,.008)
 let a=[]
 for(let i=0;i<5;i++)a.push(oval(g,paint(milk,null,.41),0,0,0,.018))
 tick(t=>a.forEach((v,i)=>{
 let f=mod(t*1.348+i*.21,1);v.position.set(.024*sin(i*4+t*6),.08+f*.226,0);v.material.opacity=(1-f)*.679
 }))
 g.visible=false;return g
}
const world=o=>o.getWorldPosition(V())
function orient(b,q){
 let parent=b.parent.getWorldQuaternion(new T.Quaternion())
 b.quaternion.premultiply(parent.clone().invert().multiply(q).multiply(parent))
}
function grasp(body,right,mode){
 const side=right?'Right':'Left',sign=right?-1:1,f=body.bone(side+'ForeArm'),arm=body.bone(side+'Arm'),hand=body.bone(side+'Hand')
 function aim(a,b,d){
 let q=new T.Quaternion().setFromUnitVectors(world(b).sub(world(a)).normalize(),d.applyQuaternion(body.root.quaternion).normalize())
 orient(a,q)
 }
 aim(arm,f,V(.267*sign,-.815,.5))
 aim(f,hand,V(-sign*.232,mode==='umbrella'?.94:mode==='rod'?.395:.19,.852))
 body.syncHands()
 return world(hand)
}
function holdRod(o,body,swing,angle){
 let h=grasp(body,true,'rod')
 o.position.copy(h);o.rotation.set(-swing,angle,0,'YXZ')
 return o.localToWorld(V(...o.userData.tip))
}
function propUmbrella(body,o){
 let p=grasp(body,true,'umbrella')
 o.position.copy(p);o.rotation.set(-.173,body.root.rotation.y,-.174,'YXZ')
}
function crossed(body,p,second=false){
 let shore=V(...anchors.boarding.pos),b=H.boat.group
 let slot=second?seatBoat.seat2:seatBoat.pos
 let via=[[.679,.63,-1.276],[.019,.63,-1.282],[.006,.63,-2.479],[slot[0],.63,-2.509],slot].map(a=>b.localToWorld(V(...a)))
 let a=ramp(0,.235,p),w=ramp(.214,.391,p),walk=ramp(.362,.626,p),turn=ramp(.606,.786,p),q=ramp(.771,1,p)
 body.root.position.copy(shore).lerp(via[0],a).lerp(via[1],w).lerp(via[2],walk).lerp(via[3],turn).lerp(via[4],q)
 body.root.position.y+=sin(pi*a)*.337+sin(pi*q)*.112
 let angle=mix(1.454,0,ramp(.26,.413,p))-(second?-1:1)*1.36*sin(pi*turn)
 body.root.rotation.y=angle
 body.pose('little-walk',((1.24*a+.66*w+1.2*walk+.58*turn)/.26547)*body.actions['little-walk'].getClip().duration,q,'sit-pose',q)
}

