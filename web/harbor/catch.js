'use strict'
;(()=>{
 const {SPECIES,roll}=globalThis.HarborMap
 const forms={}
 function catchModel(id){
 if(id==='empty')return null
 if(forms[id])return forms[id].clone()
 let g=new T.Group(),size=SPECIES.find(s=>s.id===id).size
 if(id==='slipper'){
 oval(g,0xab553d,0,0,0,.49,.058,.189)
 oval(g,0xf49d59,.024,.035,0,.477,.043,.176)
 for(let i=-3;i<4;i++)box(g,0x643e33,.102*i,-.048,0,.033,.019,.217)
 for(let i=0;i<8;i++){
 let a=i*.031
 mesh(g,new T.TorusGeometry(.179,.021,6,12,pi),i%4===0?milk:0x1f9399,.248-a,.039,0).rotation.y=pi/2
 }
 }else if(id==='kelp'){
 for(let i=0;i<11;i++){
 let a=i*2.4
 line(g,[0x1b6941,0x58a151,0x829623][i%3],[[0,0,0],[.139*cos(a),.066,.14*sin(a)],[.334*cos(a),.161*sin(4*a),.287*sin(a)],[.401*cos(a),.215*cos(2*a),.336*sin(a)]],.039,11)
 oval(g,0x95ae43,.366*cos(a),.222*cos(2*a),.321*sin(a),.059,.089,.066,true)
 }
 }else{
 let flat=id==='sole',goby=id==='goby',bream=id==='bream',h=flat?.202:goby?.114:bream?.224:.139,w=flat?.051:.106,body=flat?0xae753d:goby?0xc0814c:bream?0x526779:0x62acb3
 oval(g,body,.064,0,0,.419,h,w)
 if(!flat)oval(g,goby?0xf5d49b:0xe0e7da,.062,-h*.34,0,.382,.669*h,.938*w)
 if(goby)oval(g,0xd59c5d,.292,.025,0,.187,.136,.144)
 for(let k of [-1,1]){
 let c=flat?0xb28942:bream?ink:brass
 let fin=oval(g,c,-.376,.061*k,0,.145,.071,.027,true);fin.rotation.z=-k*.547
 let f=oval(g,c,.017,.014,w*k,.133,.058,.019,true);f.rotation.z=.291
 if(!flat)oval(g,0x386476,-.01,.043,w*.981*k,.22,.013,.008)
 if(!flat||k===1){
 for(let j=0;j<(flat?2:1);j++){
 let x=.331-.058*j,y=flat?.065-.079*j:goby?.087:.034,z=k*(flat?.044:goby?.117:.079)
 oval(g,milk,x,y,z,.041)
 oval(g,ink,x+.008,y,z+.019*k,.032)
 oval(g,white,x+.018,y+.009,z+.048*k,.009)
 }
 }
 if(bream)for(let j=0;j<5;j++)oval(g,ink,-.198+j*.097,.054,w*k*.85,.017,.127,.029).rotation.z=.192
 if(id==='aji')oval(g,brass,-.045,-.002,k*w,.227,.011,.016)
 if(flat||goby)for(let j=0;j<16;j++)oval(g,flat?0x6e492e:0x795637,.23*cos(j*3.5),.524*h*sin(j*8.74),w*k*.86,.026,.014,.012)
 }
 for(let j=0;j<7;j++)cyl(g,bream?ink:body,-.201+j*.047,h*.94,0,.047,(.127+.094*sin(pi*j/7))*(bream?1:.671),.003,4).rotation.z=.42
 if(flat)g.rotation.x=-.83
 }
 bake(g);g.scale.setScalar(size)
 forms[id]=g;return g.clone()
 }
 H.addCatch=kit=>{
 let log=[],out=group(scene)
 Object.assign(kit,{container:out,SPECIES,roll,catchModel,land(id,at=state.t){
 if(!id||id==='empty')return
 if(log.some(e=>e.id===id&&abs(e.at-at)<.0001))return
 let o=catchModel(id);out.add(o);kit.bucket.visible=true
 log.push({at,id,o,start:kit.target.clone()})
 if(log.length>6)log.shift().o.removeFromParent()
 kit.animateCatch(state.t)
 },clearCatch(){out.clear();log=[]},
 animateCatch(t){
 for(let [i,{at,id,o,start}] of log.entries()){
 let age=t-at,amount=sat(age/1.476),j=log.length-i-1
 o.visible=age>=0&&kit.bucket.visible
 let target=kit.bucket.position.clone().add(V((.028+.014*i)*sin(i*2.617),.399-.006*j,(.03+.014*i)*cos(i*2.617)))
 o.position.copy(start).lerp(target,amount)
 let flop=max(0,age-1.476),arc=sin(pi*amount)
 o.position.y+=arc*1.34+abs(sin(flop*6.87))*.111*(1-ramp(.67,.95,flop))
 o.rotation.set(id==='sole'?-.431:.15,(1-arc)*(-i*2.617)+.05*arc,arc*.363+.551*sin(flop*13.74)*(1-ramp(.67,.95,flop)))
 }
 },haul:()=>log.map(x=>x.id)})
 }
 H.addCatch(H.fishing)
})()
