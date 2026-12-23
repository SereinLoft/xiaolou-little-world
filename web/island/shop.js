/* Hoshisuna shop · metre scale, +Z street frontage */
;(()=>{
'use strict'
window.makeShop=function(variant=0){
 const T=THREE,P=Math.PI,S=new T.Group(), cube=new T.BoxGeometry(), ell=new T.SphereGeometry(1,10,7)
 S.name='shop'
 let state=524+variant
 function rand(a=0,b=1){state=state*16807%2147483647;return a+(b-a)*state/2147483647}
 const pick=a=>a[Math.floor(rand(0,a.length))]
 const wood=variant===2?0x673f34:0x955234, oak=0xc3824d, maple=0xe9ae6b, milk=0xffedc4, dark=0x4b3432,
  ink=0x234652,sea=0x367d83, trim=[0x307373,0x25748b,0xb07446][variant], plaster=[0xfff4d8,0xffe6be,0x804938][variant],
  roof=[0xcf4935,0xda5435,0xb54332][variant], roofEdge=[0xa83427,0xb53c24,0x942e20][variant],
  aw=[0x18878a,0xea6a3a,0x28445a][variant]
 const matCache=new Map()
 function mat(c){
  if(c.isMaterial)return c
  if(!matCache.has(c))matCache.set(c,new T.MeshLambertMaterial({color:c}))
  return matCache.get(c)
 }
 function add(p,o,x=0,y=0,z=0,a=0){o.position.set(x,y,z);o.rotation.y=a;p.add(o);return o}
 const g=(p,...a)=>add(p,new T.Group(),...a)
 function mesh(p,c,geo,...a){
  const o=add(p,new T.Mesh(geo,mat(c)),...a)
  o.castShadow=!o.material.transparent;o.receiveShadow=true
  return o
 }
 function box(p,c,x,y,z,w,h,d,a=0){let b=mesh(p,c,cube,x,y,z,a);b.scale.set(w,h,d);return b}
 function dot(p,c,x,y,z,w,h=w,d=w){let b=mesh(p,c,ell,x,y,z);b.scale.set(w,h,d);return b}
 function tube(p,c,x,y,z,r,h,t=r,n=16){return mesh(p,c,new T.CylinderGeometry(t,r,h,n),x,y,z)}
 function tex(w,h,fn,transparent=false){
  let el=document.createElement('canvas');el.width=w;el.height=h
  fn(el.getContext('2d',{willReadFrequently:true}),w,h)
  let map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return new T.MeshLambertMaterial({map,transparent,depthWrite:!transparent,side:T.DoubleSide})
 }
 function flat(p,m,x,y,z,w,h){let o=mesh(p,m,new T.PlaneGeometry(w,h),x,y,z);o.castShadow=false;return o}
 function whale(a,x,y,r,c){
  a.save();a.translate(x,y);a.scale(r,r);a.fillStyle=c
  a.beginPath();a.moveTo(.83,-.22);a.bezierCurveTo(.54,-.06,.26,-.64,-.34,-.48);a.bezierCurveTo(-.93,-.34,-1.12,.45,-.31,.49)
  a.bezierCurveTo(.39,.54,.65,.17,.83,-.22);a.closePath()
  a.moveTo(.78,-.16);a.quadraticCurveTo(.55,-.46,.64,-.78);a.quadraticCurveTo(.86,-.67,.89,-.4);a.quadraticCurveTo(1,-.62,1.25,-.54);a.quadraticCurveTo(1.12,-.2,.78,-.16);a.fill()
  a.fillStyle='#205763';a.beginPath();a.arc(-.55,-.05,.057,0,2*P);a.fill()
  a.strokeStyle=c;a.lineCap='round';a.lineWidth=.046
  for(let d of [-1,1]){a.beginPath();a.moveTo(-.31,-.62);a.quadraticCurveTo(-.3,-.87,-.31+d*.17,-.83);a.stroke()}
  a.restore()
 }
 const seal=tex(512,512,(a,w,h)=>{
  a.fillStyle='#175766';a.fillRect(0,0,w,h);a.strokeStyle='#f7d795';a.lineWidth=9;a.beginPath();a.arc(256,256,232,0,2*P);a.stroke()
  whale(a,236,262,172,'#fff7dc');a.fillStyle='#ffc655'
  a.font='76px serif';a.fillText('✦',267,170);a.font='bold 32px Georgia';a.textAlign='center';a.fillStyle='#f7d795';a.fillText('Nº   0007',256,408)
 })
 const sign=tex(1200,200,(a,w,h)=>{
  a.fillStyle=variant===2?'#edd299':'#164c55';a.fillRect(0,0,w,h)
  a.strokeStyle=variant===2?'#7a3b24':'#e8c081';a.lineWidth=5;a.strokeRect(12,12,w-24,h-24)
  a.fillStyle=variant===2?'#4c2e27':'#fff6db';a.textAlign='center';a.textBaseline='middle';a.font='bold 136px "Noto Serif SC",SimSun,serif'
  for(let i=0;i<4;i++)a.fillText('星砂商店'[i],264+i*224,105)
  for(let x of [105,1095]){a.font='90px serif';a.fillStyle=variant===2?'#a85026':'#ffc765';a.fillText('✦',x,103)}
 })
 // The bay sits behind the front pillars. The entry and counter have separate recesses.
 box(S,0xaa9682,0,.09,0,4.8,.18,3.88)
 box(S,plaster,0,1.91,-.29,4.7,3.44,3.22)
 box(S,plaster,0,3.04,1.61,4.7,1.18,.58)
 for(let d of [-1,1]){
  box(S,plaster,d*2.27,1.32,1.61,.16,2.28,.58)
  box(S,wood,d*2.3,1.82,1.9,.127,3.58,.15)
  box(S,wood,d*2.33,.56,0,.09,.78,3.84)
  box(S,oak,d*2.35,.96,0,.11,.07,3.84)
  box(S,wood,d*2.33,2.49,0,.09,.147,3.84)
  if(variant===2)for(let j=0;j<16;j++)box(S,wood,d*2.355,1.69,j*.232-1.78,.036,1.4,.035)
 }
 box(S,wood,0,2.48,1.925,4.76,.15,.15)
 box(S,wood,0,3.52,1.925,4.76,.12,.13)
 box(S,wood,0,3.52,-1.925,4.76,.12,.13)
 // Crimson fired tiles. Modest shadow beneath the overlapping courses.
 const triangle=new T.Shape();triangle.moveTo(-2.4,0);triangle.lineTo(2.4,0);triangle.lineTo(0,1.16);triangle.closePath()
 for(let d of [-1,1]){
  mesh(S,plaster,new T.ShapeGeometry(triangle),0,3.565,d*1.9,d<0?P:0)
  const slope=g(S,0,4.77,0)
  slope.rotation.z=-d*Math.atan(.48)
  box(slope,dark,1.49*d,-.081,0,3,.129,4.49)
  box(slope,roof,1.49*d,.009,0,3,.125,4.59)
  for(let i=1;i<9;i++)box(slope,roofEdge,d*i*.331,.073,0,.025,.013,4.59)
  for(let i=-10;i<=10;i++)tube(slope,i%2?roof:0xd6543f,d*1.49,.078,.221*i,.037,2.98,.04,7).rotation.z=P/2
  for(let z of [-2.295,2.295])box(slope,roofEdge,d*1.486,.017,z,3.075,.195,.085)
  box(slope,roofEdge,d*2.979,0,0,.073,.17,4.59)
 }
 tube(S,roofEdge,0,4.849,0,.113,4.73).rotation.x=P/2
 for(let x of [-1.9,-1.34,-.78,.78,1.34,1.9])box(S,wood,x,3.5,2.057,.105,.135,.35)
 // Archival blue muntins and small opening shutters.
 const glass=tex(192,256,(a,w,h)=>{
  let grad=a.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#5a979e');grad.addColorStop(.56,'#44788a');grad.addColorStop(1,'#234050');a.fillStyle=grad;a.fillRect(0,0,w,h)
  a.fillStyle='#bce6e93b'
  for(let x of [72,120]){a.beginPath();a.moveTo(x,0);a.lineTo(x+25,0);a.lineTo(x-90,h);a.lineTo(x-120,h);a.fill()}
 })
 function windowPane(p,x,y,z,w,h){
  box(p,trim,x,y,z,w+.11,h+.13,.08)
  flat(p,glass,x,y,z+.042,w,h)
  for(let i of [-1,0,1]){
   box(p,milk,x+i*w/2,y,z+.06,.038,h+.03,.028)
   box(p,milk,x,y+i*h/2,z+.062,w+.016,.039,.028)
  }
  box(p,oak,x,y-h*.5-.064,z+.052,w+.26,.078,.22)
  for(let i of [-1,1]){
   let sx=x+i*(w/2+.193)
   box(p,trim,sx,y,z,.275,h+.07,.058)
   for(let j=0;j<5;j++)box(p,sea,sx,y+h*(j-2)*.174,z+.046,.213,.045,.034)
  }
 }
 windowPane(S,0,3.942,1.928,1.042,.583)
 let side=g(S,-2.35,0,-.406,-P/2)
 windowPane(side,0,1.699,0,1.55,1.07)
 box(side,roof,0,2.4,.164,2.468,.082,.478).rotation.x=.226
 box(side,wood,0,2.324,.112,2.35,.085,.294)
 // Stepped threshold, sliding door, and built-in shelves.
 box(S,wood,1.51,1.31,1.747,1.43,2.38,.33)
 for(let i=0;i<2;i++){
  let x=1.188+.656*i
  flat(S,glass,x,1.531,1.923,.578,1.488)
  for(let j=0;j<5;j++)box(S,oak,x,.795+j*.372,1.94,.596,.036,.035)
  box(S,oak,x,1.532,1.94,.038,1.486,.037)
  box(S,dark,x,.467,1.931,.543,.455,.038)
  for(let j=-2;j<=2;j++)box(S,wood,x+.105*j,.467,1.963,.096,.424,.046)
 }
 box(S,0xffce70,1.414,1.01,1.982,.029,.207,.047)
 box(S,0xd3bbaa,1.522,.096,2.18,1.57,.183,.621)
 box(S,maple,1.522,.197,2.067,1.44,.065,.295)
 box(S,dark,-.642,1.38,1.355,3.13,2.236,.095)
 box(S,wood,-.646,.49,1.719,3.171,.76,.44)
 for(let i=0;i<18;i++)box(S,i%3===1?wood:0xa65a34,-2.127+.174*i,.52,1.955,.165,.638,.058)
 box(S,dark,-.657,.267,1.979,3.136,.063,.064)
 box(S,oak,-.646,.873,1.942,3.375,.113,.681)
 box(S,maple,-.646,.926,1.942,3.391,.029,.69)
 for(let x of [-2.166,.86])box(S,wood,x,1.29,1.883,.116,2.41,.169)
 for(let y of [1.002,1.446,1.899]){
  box(S,oak,-.67,y,1.52,3,.058,.274)
  for(let j=0;j<13;j++){
   let h=rand(.146,.301),x=-2.012+j*.224
   if(rand()<.22)continue
   tube(S,pick([0xba523f,0x86a071,0x4d94a3,0xe2a453]),x,y+h/2+.032,1.533,.087,h)
   tube(S,milk,x,y+h/2+.03,1.533,.089,h*.45)
   tube(S,0xb19459,x,y+h+.03,1.533,.09,.035)
  }
 }
 // A set of postcards. Ink drawings are generated once per subject.
 function card(i){
  return tex(240,164,(a,w,h)=>{
   a.fillStyle='#fff0ca';a.fillRect(0,0,w,h)
   a.save();a.beginPath();a.rect(10,10,220,144);a.clip()
   a.fillStyle=['#9dd7ed','#2a4c78','#ffa368','#53bed1','#505893','#edce93'][i];a.fillRect(0,0,w,150)
   a.fillStyle=['#147884','#196a87','#2f7385','#317791','#1a345f','#23858f'][i];a.fillRect(0,95,w,70)
   if(i===3||i===5){whale(a,115,92,86,'#fff0c4')}
   else {
    a.fillStyle='#fffabe';a.beginPath();a.arc(177,50,22,0,2*P);a.fill()
    if(i===0||i===2){
     a.fillStyle='#417468';a.beginPath();a.ellipse(50,115,100,38,0,0,2*P);a.fill()
     a.fillStyle='#fffefa';a.fillRect(57,34,26,62);a.fillStyle='#b83738';a.fillRect(53,30,34,14);a.fillRect(57,58,26,13)
    } else {
     for(let j=0;j<16;j++)a.fillRect(rand(14,225),rand(17,84),2,2)
     a.lineWidth=4;a.strokeStyle='#94d3de'
     a.beginPath();a.moveTo(15,44);a.quadraticCurveTo(95,66,128,81);a.stroke()
    }
    a.fillStyle='#ffefbb';for(let j=0;j<7;j++)a.fillRect(rand(117,172),110+j*7,rand(9,49),2)
   }
   a.restore()
  })
 }
 let rack=g(S,-1.632,.944,2.115,-.235)
 rack.rotation.x=-.254
 box(rack,dark,0,.246,0,.703,.51,.055)
 for(let j=0;j<2;j++){
  for(let i=0;i<3;i++)flat(rack,card(i+j*3),(i-1)*.215,.154+j*.218,.031,.202,.145)
  box(rack,maple,0,.062+j*.218,.051,.758,.058,.056)
 }
 for(let d of [-1,1])box(rack,oak,d*.352,.251,.042,.032,.529,.078)
 let tag=tex(360,115,(a,w,h)=>{
  a.fillStyle='#ffefcc';a.fillRect(0,0,w,h);a.fillStyle='#9c452f';a.textAlign='center';a.textBaseline='middle'
  a.font='bold 75px "Yu Gothic","Microsoft YaHei",sans-serif';a.fillText('金平糖',180,60)
 })
 // Lobed sugar stars in a hand-blown jar, with a reflection lip and knob.
 let candyJar=g(S,-.202,.94,2.014)
 const jar=new T.MeshLambertMaterial({color:0x9de8f5,transparent:true,opacity:.178,depthWrite:false})
 const rim=new T.MeshBasicMaterial({color:0xfaffee,transparent:true,opacity:.67,depthWrite:false})
 tube(candyJar,jar,0,.188,0,.169,.318,.175,24)
 tube(candyJar,jar,0,.369,0,.175,.061,.123,24)
 tube(candyJar,jar,0,.011,0,.136,.042,.17,24)
 for(let [h,r] of [[.031,.16],[.392,.126],[.407,.125]])mesh(candyJar,rim,new T.TorusGeometry(r,.006,5,24),0,h,0).rotation.x=P/2
 dot(candyJar,jar,0,.408,0,.145,.047,.145)
 dot(candyJar,0xecac58,0,.469,0,.034,.03,.034)
 for(let i=0;i<7;i++){
  const count=i===6?10:14,r=i===6?.092:.131
  for(let j=0;j<count;j++){
   let theta=(j+i*.5)*2*P/count, c=pick([0xf78891,0x88e6ce,0xfce195,0xc396ec,0xffab6d,0xfff4db])
   const m=mesh(candyJar,c,new T.DodecahedronGeometry(rand(.027,.037)),r*Math.cos(theta),.047+i*.044+rand(-.007,.007),r*Math.sin(theta));m.rotation.x=theta
   if(j%2===1)dot(candyJar,c,r*1.16*Math.cos(theta),m.position.y+.012,r*1.16*Math.sin(theta),.013,.014,.013)
  }
 }
 dot(candyJar,milk,0,.279,0,.084,.044,.084)
 dot(candyJar,rim,-.105,.244,.137,.007,.071,.008)
 let placard=g(S,-.311,1.012,2.202,-.157)
 box(placard,wood,0,0,0,.289,.095,.035).rotation.x=-.258
 flat(placard,tag,0,.005,.022,.275,.088).rotation.x=-.258
 // Scalloped sailcloth. In the last shop a slit curtain hangs from a bamboo rod.
 box(S,wood,0,2.813,3.371,3.274,.568,.11);for(let i of [-1,1])box(S,wood,1.11*i,2.905,2.68,.062,.125,1.54)
 flat(S,sign,0,variant===2?2.813:2.922,variant===2?3.434:2.071,3.204,.519)
 const canopy=g(S,0,2.642,1.933);canopy.scale.z=1.84
 const panels=variant===2?6:14
 const stripe=4.52/panels
 for(let i=0;i<panels;i++){
  let x=-2.26+(i+.5)*stripe
  let color=variant===0?(i%2?0x298888:0x318f91):variant===1?(i%2?milk:aw):aw
  const fabric=g(canopy,x,0,0)
  let bend=variant===2?.141:.336
  box(fabric,color,0,-Math.sin(bend)*.45,.45*Math.cos(bend),stripe+.001,.033,.91).rotation.x=bend
  let z=.894*Math.cos(bend),y=-.899*Math.sin(bend)
  if(variant===2){
   let curtain=g(fabric,0,y+.02,z);curtain.rotation.x=-.035-.033*Math.cos(i*.82);curtain.rotation.y=Math.sin(i)*.02
   box(curtain,i%2?0x294659:0x314d64,0,-.233,0,stripe-.017,.444,.022)
   for(let x of [-.263,.263])box(curtain,aw,x,0,0,.104,.083,.044)
   if(i===1||i===4)flat(curtain,tex(260,180,(a,w,h)=>{whale(a,122,100,97,'#f7eccc')},true),0,-.233,.015,.465,.308)
  }else{
   box(fabric,color,0,y-.051,z,stripe,.137,.033)
   let round=tube(fabric,color,0,y-.119,z,stripe*.5,.032,stripe*.5,18)
   round.rotation.x=P/2;round.scale.z=.52
   let edge=tube(fabric,milk,0,y-.123,z+.003,stripe*.5,.016,stripe*.5,18)
   edge.rotation.x=P/2;edge.scale.z=.62
  }
 }
 for(let d of [-1,1]){
  let support=g(canopy,d*2.202,-.245,.42)
  box(support,wood,0,variant===2?.056:-.111,0,.05,.047,.891).rotation.x=-.169
 }
 // Bracket-mounted enamel whale sign. Its face looks down the lane.
 let bracket=g(S,-2.591,3.23,2.298,-1.112)
 box(S,ink,-2.28,3.354,2.119,.055,.058,.48)
 box(S,ink,-2.491,3.354,2.298,.466,.057,.056)
 box(S,ink,-2.28,3.212,2.115,.051,.045,.501).rotation.x=-.605
 box(bracket,ink,0,.124,0,.87,.056,.057)
 dot(bracket,0xe6ac59,.434,.121,0,.062)
 for(let x of [-.153,.153])tube(bracket,ink,x,-.011,0,.012,.236)
 let disk=tube(bracket,oak,0,-.413,0,.363,.078,.363,44)
 disk.rotation.x=P/2
 for(let d of [-1,1]){
  let o=mesh(bracket,seal,new T.CircleGeometry(.339,44),0,-.413,d*.041)
  if(d<0)o.rotation.y=P
 }
 // Warm cabinet light and a white wall lantern on the threshold.
 const lit=new T.MeshBasicMaterial({color:0xffde86})
 for(let x of [-1.62,.19]){
  tube(S,dark,x,2.36,1.698,.011,.239)
  tube(S,trim,x,2.201,1.698,.148,.113,.057)
  dot(S,lit,x,2.136,1.698,.054)
 }
 let lantern=g(S,2.25,1.888,2.097)
 box(lantern,dark,0,.271,-.072,.045,.048,.394)
 tube(lantern,ink,0,.164,.085,.018,.22)
 tube(lantern,ink,0,.063,.085,.126,.097,.034,8)
 tube(lantern,lit,0,-.09,.085,.078,.223,.096,8)
 tube(lantern,ink,0,-.215,.085,.083,.049,.086,8)
 // A pair of spilling window boxes, plus planters by the entrance.
 function flowers(p,x,y,z,w,n,round=false){
  const h=round?w*.692:.177, bed=g(p,x,y,z)
  if(round){
   tube(bed,0xbb573b,0,h*.5,0,w*.337,h,w*.467)
   tube(bed,0xda7652,0,h,0,w*.502,h*.19)
   tube(bed,dark,0,h*1.091,0,w*.421,.01)
  }else{
   box(bed,wood,0,h/2,0,w,h,.228)
   box(bed,oak,0,h-.018,0,w+.053,.053,.254)
  }
  for(let i=0;i<n;i++){
   let xx=rand(-.46,.46)*w,zz=rand(-.085,.085),height=h+rand(.026,.157)
   let leaf=dot(bed,pick([0x55834b,0x749548,0x427547,0x6c9c51]),xx,height,zz,.07,rand(.061,.169),.064)
   leaf.rotation.z=rand(-1.04,1.04)
   if(i%2===0){
    let c=pick([0xe64647,0xf68c68,0xffcf4f,0xfff7dc]),yy=height+rand(.042,.112)
    for(let j=0;j<4;j++)dot(bed,c,xx+Math.cos(j*1.57)*.026,yy+Math.sin(j*1.57)*.024,zz+.037,.024,.023,.019)
    dot(bed,0xf8b536,xx,yy,.089+zz,.019)
   }
  }
 }
 flowers(side,0,.848,.172,1.989,37)
 flowers(S,-2.125,0,2.455,.47,26,true)
 flowers(S,-2.451,0,2.09,.372,15,true)
 flowers(S,2.199,0,2.447,.432,19,true)
 flowers(side,-1.071,0,.286,.432,21,true)
 // Merge ordinary opaque surfaces, preserving material tints as vertex colours.
 S.updateMatrixWorld(true)
 let pos=[],nor=[],col=[],indices=[],rendered=[]
 let v=new T.Vector3(),nm=new T.Matrix3()
 S.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshLambertMaterial||o.material.map||o.material.transparent)return
  const geo=o.geometry,count=geo.attributes.position.count,id=pos.length/3
  nm.getNormalMatrix(o.matrixWorld)
  for(let j=0;j<count;j++){
   v.fromBufferAttribute(geo.attributes.position,j).applyMatrix4(o.matrixWorld).toArray(pos,pos.length)
   v.fromBufferAttribute(geo.attributes.normal,j).applyNormalMatrix(nm).toArray(nor,nor.length)
   o.material.color.toArray(col,col.length)
  }
  if(geo.index)for(let j of geo.index.array)indices.push(id+j)
  else for(let j=0;j<count;j++)indices.push(j+id)
  rendered.push(o)
 })
 for(let o of rendered)o.removeFromParent()
 let geo=new T.BufferGeometry()
 for(let [k,v] of [['position',pos],['normal',nor],['color',col]])geo.setAttribute(k,new T.Float32BufferAttribute(v,3))
 geo.setIndex(indices);mesh(S,new T.MeshLambertMaterial({vertexColors:true}),geo)
 return S
}
})()
