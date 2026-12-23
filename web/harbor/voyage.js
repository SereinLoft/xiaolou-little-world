'use strict'
;(()=>{
 const b=fleet[0],L=HarborMap.tripSeconds
 // Reverse clear of the quay before turning. The return is bow first.
 const outbound=new T.CatmullRomCurve3([[-4.02,18],[4,18],[12,16.2],[19.8,9.5],[24.5,6.5],[29,8.3],[30,17],[24,27],[13,33],[-.7,32],[-4.02,26]].map(([x,z])=>V(x,-1,z)))
 outbound.arcLengthDivisions=800
 const pose=p=>{
 p=p>=1?0:sat(p)
 let pos,yaw
 if(p<.123){
 let a=ramp(0,.123,p)
 pos=[b.x,-1,mix(b.z,18,a)];yaw=pi-ramp(.089,.16,p)*pi/2
 }else if(p<.16){pos=[b.x,-1,18];yaw=pi-ramp(.089,.16,p)*pi/2}
 else if(p<.828){
 let f=(p-.16)/.668,u=f<.04?f*f/.0768:f>.96?1-(1-f)**2/.0768:(f-.02)/.96
 u=sat(u)
 let v=outbound.getPointAt(u),d=outbound.getTangentAt(u)
 pos=v.toArray();yaw=atan2(d.x,d.z)
 if(yaw<-.05)yaw+=tau
 yaw=mix(yaw,pi,ramp(.958,1,u))
 }else{pos=[b.x,-1,mix(26,b.z,ramp(.828,1,p))];yaw=pi}
 let a=tau*p
 pos[1]+=.036*sin(57*a)+.024*sin(131*a)
 return {pos,yaw,roll:.027*sin(65*a),pitch:.016*sin(46*a)}
 }
 let forced=null,freeze=param('boat')===null?null:sat(+param('boat')),offset=142+noise(37)*86
 function progress(t){
 if(forced!==null)return sat((t-forced)/L)
 if(freeze!==null)return freeze
 return sat((mod(t,661)-offset)/L)
 }
 const api=H.boat={group:b.g,pose,TRIP_SECONDS:L,seat:seatBoat,progress,
 setTrip(t){forced=t;freeze=t===null&&param('boat')!==null?sat(+param('boat')):null},
 get trip(){return forced},atDock:()=>api.p===0||api.p===1,p:0}
 let wake=new T.InstancedMesh(stoneGeo,new T.MeshBasicMaterial({color:0xfffdec,transparent:true,opacity:.835,depthWrite:false}),154)
 water.add(wake);wake.renderOrder=3;wake.frustumCulled=false
 let o=new T.Object3D()
 let rings=[]
 for(let i=0;i<3;i++){
 let r=mesh(water,new T.RingGeometry(.974,1,74),new T.MeshBasicMaterial({color:0xffffec,transparent:true,opacity:.43,depthWrite:false,side:T.DoubleSide}))
 r.rotation.x=-pi/2;r.renderOrder=3;rings.push(r)
 }
 const wave=(x,z)=>{
 let best=0
 for(let r of rings){
 if(!r.visible)continue
 let d=Math.hypot(x-r.position.x,z-r.position.z)-r.scale.x
 if(abs(d)<1.7)best+=sin(d*3.68)*(1-abs(d)/1.7)
 }
 return best
 }
 H.waveAt=wave
 // An offshore sheet fades at its outside edge when viewed as a miniature.
 let outside=custom(flatVS,`varying vec3 wp;uniform float seaReach;
 `+hashGL+openWaterGL+`
 void main(){
 if(max(abs(wp.x),abs(wp.z))<14.)discard;
 float d=distance(wp.xz,vec2(11.,18.));
 float mask=mix(1.-smoothstep(23.,31.,d),.964,uVista);
 if(mask<.002)discard;
 vec3 sea=openWater(wp);
 gl_FragColor=vec4(sea,seaReach*mask);
 #include <colorspace_fragment>
 }`,{seaReach:un(0)},{transparent:true,depthWrite:true})
 let ocean=H.ocean=plane(water,outside,0,-1,0,224,224,0,-pi/2)
 let ties=[]
 for(let i of [0,1,2]){
 let {g,l}=fleet[i]
 for(let k of [-1,1]){
 let rope=live(group(boats)),pieces=[]
 for(let j=0;j<9;j++)pieces.push(cyl(rope,plain(j%3===0?0xaa6434:honey),0,0,0,.026,1,.026,5))
 ties.push({i,g,l,k,rope,pieces})
 }
 }
 tick(t=>{
 let p=api.p=progress(t),{pos,roll,pitch,yaw}=pose(p),v=V(...pos)
 if(freeze===null&&api.atDock()&&forced===null){
 v.y+=.027*sin(t*1.47);roll+=.017*sin(t*1.73);pitch+=.011*sin(.733*t)
 }
 b.g.position.copy(v);b.g.rotation.set(pitch,yaw,roll,'YXZ');b.g.updateMatrixWorld()
 for(let {i,g,l,k,rope,pieces} of ties){
 let target=i===0?[-6.36,.24,k===1?5.4:9.35]:i===1?[-6.36,.232,k===1?1.04:-4.02]:[k===1?2.4:-3.33,.23,-6.39]
 let start=g.localToWorld(V(i===0?1.016:i===1?-1.002:.69,.705,k*.316*l))
 let end=V(...target),factor=i===0?max(1-ramp(0,.009,p),ramp(.991,1,p)):1
 end.lerp(start,1-factor);rope.visible=factor>0
 let a=start
 for(let [j,item] of pieces.entries()){
 let u=(j+1)/pieces.length,c=start.clone().lerp(end,u);c.y-=sin(u*pi)*(.21+.067*sin(t*1.441+k+i))*factor
 let d=c.clone().sub(a);item.position.copy(a).lerp(c,.5);item.scale.y=d.length()+.007
 item.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());a=c
 }
 }
 let speed=ramp(0,.042,p)*(1-ramp(.949,1,p))*(1-ramp(.109,.128,p)+ramp(.153,.184,p))
 H.offshore=outside.uniforms.seaReach.value=ramp(.024,.082,p)*(1-ramp(.92,.99,p))
 ocean.visible=outside.uniforms.seaReach.value>0
 wake.visible=speed>.023
 if(wake.visible){
 for(let i=0;i<wake.count;i++){
 let a=mod(noise(i)+t*.18,1),old=pose(max(0,p-a*.051)),side=i%2?1:-1,
 width=(1.082+3.04*a)*side+noise(i+97)*.52-.26,dy=p<.138?1:-1
 o.position.set(...old.pos).addScaledVector(V(...dir(old.yaw)),dy*2.448).addScaledVector(V(...dir(old.yaw+pi/2)),width)
 o.position.y=-.951+noise(i*8)*.049
 o.scale.set(.097,.029,.29).multiplyScalar((1-a*.79)*speed);o.rotation.y=old.yaw-side*.386;o.updateMatrix();wake.setMatrixAt(i,o.matrix)
 }
 wake.instanceMatrix.needsUpdate=true
 }
 rings.forEach((r,j)=>{
 let a=mod(p*L+j*6.78,20.34),q=pose(p-a/L)
 r.position.set(q.pos[0],-.956,q.pos[2]);r.scale.setScalar(1+a*1.18);r.visible=speed>.12&&p*L>a
 r.material.opacity=.36*(1-a/20.34)*speed
 })
 })
})()
