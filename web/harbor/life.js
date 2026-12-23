'use strict'
;(()=>{
 const birds=[]
 function gull(x,y,z,heading,k){
 let g=group(scene),head=group(g,0,.249,.136),wings=[]
 const body=oval(g,white,0,.143,0,.116,.103,.213),eyes=[],lids=group(head)
 oval(head,white,0,0,0,.082,.082,.089)
 for(let s of [-1,1]){
 eyes.push(oval(head,ink,s*.052,.019,.067,.011))
 line(lids,ink,[[s*.074,.018,.041],[s*.063,.012,.059],[s*.046,.018,.076]],.0047,9)
 let wing=group(g,.072*s,.178,.027)
 let bone=oval(wing,0xa7bbc5,s*.127,0,-.035,.166,.034,.099);bone.rotation.y=s*.155
 oval(wing,white,s*.327,-.007,-.11,.179,.023,.064).rotation.y=s*.401
 oval(wing,ink,s*.461,-.021,-.162,.092,.021,.041).rotation.y=s*.437
 bar(g,brass,[s*.046,.008,0],[s*.046,.103,.016],.011)
 bar(g,brass,[s*.046,.014,-.026],[s*.046,.014,.072],.012)
 wings.push(bake(wing))
 }
 cyl(head,brass,0,-.003,.119,.031,.138,.006,7).rotation.x=pi/2
 box(g,white,0,.158,-.21,.154,.029,.17,0,.17)
 birds.push({g,head,wings,body,eyes,lids,home:V(x,y,z),heading,k,start:-30})
 }
 gull(-6.36,.502,1.04,1.085,0)
 gull(2.4,.502,-6.39,-.627,1)
 gull(-6.36,.502,13.3,1.292,2)
 gull(1.282,4.033,-11.738,-.394,3)
 gull(5.6,3.895,-11.57,.688,4)
 gull(-4.293,5.471,-11.6,.837,5)
 H.gulls={birds,scare(pos,radius){
 let center=V(...pos)
 for(let b of birds)if(b.g.position.distanceTo(center)<radius&&b.g.position.y-b.home.y<.13)b.start=state.t
 }}
 let fishAt=-100
 H.fishStartle=t=>ramp(0,.63,t-fishAt)*(1-ramp(.731,3.782,t-fishAt))
 H.approach=()=>{
 const p=camera.position
 if(p.distanceTo(H.cat.root.position)<5.5)H.cat.look()
 if(p.y<-.51)fishAt=state.t
 H.gulls.scare(p.toArray(),4.61)
 }
 H.resetLife=()=>{birds.forEach(b=>b.start=-30);fishAt=-100}
 tick(t=>{
 for(let b of birds){
 let {g,head,wings,home,k,heading}=b
 let a=t*.21+1.543*k,x=3+10*sin(a),z=5.2+6.747*cos(a),y=2.943+2.554*sin(a*1.63+k)+k*.274
 let u=mod(t+k*18.11,131),awake=1-ramp(.272,.733,state.night)
 let free=k>=3?ramp(5,10,u)*(1-ramp(58,65,u)):ramp(74,79,u)*(1-ramp(89,94,u))
 let since=t-b.start,jump=ramp(.04,2.75,since)*(1-ramp(8,12,since))
 let f=max(free,jump)*awake*(1-ramp(.15,.82,state.storm))
 let land=home.clone().lerp(V(-3.48+.449*k,2.303,-9.18),ramp(.34,.98,state.storm))
 let lift=V(x,y,z)
 if(jump>0)lift.lerp(land.clone().add(V(-.467,2.19,-3.411)),1-ramp(2.85,7.1,since))
 g.position.copy(land).lerp(lift,f)
 g.position.y+=sin(f*pi)*(jump>0?.385:3.41)
 let fold=1-f,flap=f*(.334+.701*sin(t*17+.67*k)*(.273+.727*max(jump,cos(t*.93+k))))
 wings.forEach((w,i)=>{let s=i?1:-1;w.rotation.set(0,s*fold*1.394,s*(flap-.252*fold),'ZYX');w.scale.x=1-.562*fold})
 g.rotation.y=mix(heading,atan2(cos(a)*10,-6.747*sin(a)),f)
 // Settle the bill on the back, leaving the crown above the shoulder.
 const sleep=ramp(.22,.93,state.night)
 head.rotation.set(.466*sleep,mix(.54*sin(t*1.13+k),-5*pi/6,sleep),.057*sleep,'YXZ')
 head.position.set(-.004*sleep,.25+.055*sleep,.136-.109*sleep)
 b.body.scale.set(.116+.009*sleep,.103+.011*sleep,.213+.005*sleep)
 for(const eye of b.eyes)eye.visible=sleep<.63
 b.lids.visible=sleep>=.63
 }
 })
 // Drops are sampled in local space so the mast, gunwale and umbrella all carry them along.
 for(let i of [0,1]){
 let g=fleet[i].g
 for(let s of [-1,1])for(let j=0;j<4;j++)drips(g,s*1.192,.643,j*.674-1.413,.021)
 }
 let drip=new T.InstancedMesh(orbGeo,new T.MeshBasicMaterial({color:0xfff7ce,transparent:true,opacity:.79,depthWrite:false}),drops.length)
 fx.add(drip);drip.frustumCulled=false;drip.renderOrder=7
 let o=new T.Object3D()
 tick(t=>{
 drip.visible=state.rain>.036
 if(!drip.visible)return
 for(let [i,[p,x,y,z]] of drops.entries()){
 let f=mod(t*.46+noise(i*21),1),pos=p.localToWorld(V(x,y,z))
 o.position.copy(pos);o.position.y-=f*f*7.12
 let r=f<.57&&o.position.y>-.978?.013:0
 o.scale.set(r,2.33*r,r);o.updateMatrix();drip.setMatrixAt(i,o.matrix)
 }
 drip.instanceMatrix.needsUpdate=true
 })
 // Moving caustics on the undersides of the warehouse ceiling and cabin roofs.
 function caustics(p,x,y,z,w,d){
 let mat=custom(flatVS,`varying vec2 st;
 `+hashGL+`
 void main(){float a=field(st*vec2(10.,6.)+vec2(uTime*.36,uTime*.21));
 float b=(1.-smoothstep(.02,.095,abs(a-.5)))*.28;
 gl_FragColor=vec4(.55,1.,.95,b*(1.-uCloud)*(1.-uNight));
 #include <colorspace_fragment>
 }`,{},{transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false})
 plane(p,mat,x,y,z,w,d,0,pi/2)
 }
 caustics(warehouse,-2.2,3.825,-11.6,7.144,4.188)
 for(let i of [0,1])caustics(fleet[i].g,0,2.534,.416,2.08,2.255)
})()

