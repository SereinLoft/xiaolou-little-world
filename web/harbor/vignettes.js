'use strict'
// East retaining wall. The high-water strip is a separate course of salt-stained blocks.
;(()=>{
 const g=group(quay,14,0,4.6,pi/2),stones=group(g)
 for(let j=0;j<8;j++){
 let h=j===0?.328:.612
 for(let i=0;i<12;i++){
 let s=i*1.55+.775,y=j===0?-.17:-.346-(j-.5)*.612
 let c=pick(j===0?[0xd1cfc1,0xced6c9,0xdcd8cb]:j<2?[0x9aaca9,0xa6b3ad,0xb6beb6]:j===2?[0x607e7b,0x668284]:[0x537078,0x506974,0x456675,0x58717b])
 box(stones,c,s,y,.018,1.529,h-.016,.055)
 if(!j)for(let k of [-1,1])cyl(g,steel,s+k*.624,y,.049,.026,.019,.026,7).rotation.x=pi/2
 }
 }
 bake(stones,MASONRY)
 for(let i=0;i<223;i++){
 let x=rnd(.06,18.54)
 box(g,pick([0x576e68,0x6a8b82,0x80a093]),x,rnd(-1.181,-.87),.054,rnd(.027,.196),rnd(.028,.324),.014)
 }
 for(let k=0;k<4;k++){
 let x=2.45+k*4.068
 box(g,0x8c9489,x,-.583,.072,.427,.42,.053)
 cyl(g,0x243c4a,x,-.553,.132,.165,.105).rotation.x=pi/2
 ring(g,0xae693a,x,-.553,.183,.164,.027)
 for(let j=-2;j<3;j++)box(g,steel,x+j*.05,-.553,.178,.016,.291,.019)
 for(let j=0;j<12;j++)box(g,pick([0x7a7561,0x8a6450,0x756b5c]),x+rnd(-.154,.165),-.811,.066,.014,rnd(.088,.381),.021)
 }
 for(let s of [5.031,5.619]){
 line(g,0xab5334,[[s,.029,-.121],[s,.085,.145],[s,-.362,.193],[s,-2.93,.193]],.034)
 for(let j=0;j<3;j++)bar(g,ink,[s,-j*1.22-.341,.023],[s,-j*1.22-.341,.197],.034)
 }
 for(let k=0;k<10;k++)bar(g,k<5?0xde7b42:0x7b654f,[5.032,-.223-k*.278,.193],[5.619,-.223-k*.278,.193],.027)
 box(g,milk,1.206,-1.525,.077,.22,2.837,.046)
 for(let i=0;i<27;i++)box(g,i%2?red:ink,1.202-(i%5===0?0:.041),-.209-i*.099,.106,i%5===0?.209:.131,.043,.017)
 label(g,3.566,-.575,.102,1.384,.424,'東堤  03','#375461','#eadfc4')
 for(let k=0;k<38;k++){
 let x=rnd(.12,18.441),y=rnd(-3.92,-1.64)
 for(let i=0;i<4;i++)oval(g,pick([0xa6a394,0x91a391,0x829f94]),x+rnd(-.107,.127),y+rnd(-.143,.111),.067,.073,.052,.039,true)
 }
 bake(g)
})()


// One shared penumbra map for the plinth and small contact patches.
;(()=>{
 const penumbra=sheet(256,256,(a,w,h)=>{
 const r=a.createRadialGradient(128,128,0,128,128,128)
 for(let [k,v] of [[0,1],[.32,.866],[.681,.312],[1,0]])r.addColorStop(k,'rgba(16,54,68,'+v+')')
 a.fillStyle=r;a.fillRect(0,0,w,h)
 })
 const shade=new T.MeshBasicMaterial({map:penumbra,opacity:.256,transparent:true,depthWrite:false})
 let footprints=[]
 for(let [x,z,w,h,y=0] of [
 [-10.96,-.862,4.59,3.7],[-10.164,5.211,2.712,1.83],[-11.793,4.563,2.263,6.39],[-9.831,.728,1.03,1],
 [4.1,-6.83,1.643,2.324],[11.95,2.02,4.41,4.34],[8.89,-10.945,3.6,2.2],[4.763,-12.82,4.267,1.768],[-6.612,2.682,1.36,3.316],
 [5,-9.754,8.111,2.141],[-2.12,-9.714,10,2.453],[-7.831,-12.65,3,1.41,2.56],
 ...posts.map(([x,z])=>[x,z,1.03,1.071]),...H.colliders.filter(o=>o.id==='系船柱').map(o=>[o.x,o.z,1.01,1.01])
 ])footprints.push([x,y+.016,z,w,h])
 let im=new T.InstancedMesh(new T.PlaneGeometry(),shade,footprints.length)
 let o=new T.Object3D()
 footprints.forEach(([x,y,z,w,h],i)=>{
 o.position.set(x,y,z);o.rotation.x=-pi/2;o.scale.set(w,h,1);o.updateMatrix();im.setMatrixAt(i,o.matrix)
 })
 fx.add(im);im.renderOrder=3
 let base=plane(fx,shade.clone(),0,-5.535,0,43.6,42.5,0,-pi/2)
 base.material.opacity=.51
 let spots=[0,1,2,3].map(()=>plane(fx,shade,0,0,0,.722,.464,0,-pi/2))
 const pad=spots[3];pad.material=shade.clone();pad.material.opacity=.52
 pad.scale.set(.8,1.68,1);pad.rotation.order='YXZ'
 H.contact=()=>{
 base.visible=camera.position.y>4&&camera.position.length()>28
 for(let [i,p] of [H.xiaolou.live&&H.xiaolou.root,H.player.active&&!H.exporting&&H.player.root,H.figure?.root,H.cat.root].entries()){
 let o=spots[i];o.visible=false
 if(!p||!p.visible)continue
 let {x,y,z}=p.position,h=floorAt(x,z)
 if(!Number.isFinite(h)||h<y-.53||h>y+.17)continue
 if(i===3&&abs(y-.42)<.005&&z<-12.4)h=.42
 o.visible=true;o.position.set(x,h+(i===3?.016:.02),z);o.rotation.y=p.rotation.y;o.renderOrder=3
 }
 }
 rays(fx,-8.112,4.672,4.128,.622,19.318,.556,.157)
 rays(fx,4.214,5.014,-5.341,2.024,25.317,.556,.169)
})()


// Painted haul-out limits, slotted drains and berth numbers.
;(()=>{
 let g=group(props)
 const putGrate=(x,z)=>{
 let q=group(g,x,.008,z)
 box(q,steel,0,0,0,.365,.012,.926)
 for(let i=-6;i<=6;i++)box(q,ink,0,.008,i*.064,.306,.006,.029)
 for(let s of [-1,1])box(q,silver,s*.087,.013,0,.015,.009,.892)
 }
 for(let i=0;i<8;i++)putGrate(-9.064,-3.977+i*1.485)
 for(let x of [-4.822,-1.972,2.887,8.439,12.361])putGrate(x,-7.775)
 for(let i=0;i<21;i++){
 let x=-5.979+i*.831
 if(x<4.82||x>8.3)box(g,i%2?0xfbf6e2:0xf9f4da,x,.008,-6.937,rnd(.535,.741),.008,.077)
 let z=-5.721+i*.912
 if(z<6.129||z>8.587)box(g,milk,-7.073,.008,z,.079,.009,rnd(.499,.762))
 }
 for(let i=0;i<6;i++)box(g,0xe0b652,-8.054-i*.812,.009,8.769,.487,.012,.13)
 for(let [x,z,w,d] of [[-10.922,-.865,3.286,2.929],[-10.564,4.791,2.716,3.031],[11.806,-6.53,2.22,4.243]]){
 for(let k of [-1,1])for(let l of [-1,1]){
 box(g,0xf4c344,x+k*(w*.5-.288),.01,z+l*d*.5,.623,.011,.074)
 box(g,0xf4c344,x+k*w*.5,.01,z+l*(d*.5-.276),.074,.011,.572)
 }
 }
 for(let [x,z,a,id] of [[-6.767,7.4,pi/2,1],[-6.525,-2.52,pi/2,2],[.071,-6.526,0,3],[10.278,1.03,-pi/2,4]]){
 let q=group(g,x,.017,z,a)
 label(q,0,0,0,.677,.346,'0'+id,'#517581','#f9e9ba').rotation.x=-pi/2
 }
 // Rope basket within the crate station footprint.
 for(let k=0;k<4;k++)ring(g,0xd5a154,-10.012,.683+.042*k,-.876,.174+k*.011,.026,pi/2)
 for(let i=0;i<4;i++)oval(g,i%2?flame:brass,-11.122+.143*i,.386,-.933,.074)
 for(let i=0;i<14;i++){
 let x=rnd(-11.78,-10.1),z=rnd(-.986,-.586)
 box(g,0xdef6f2,x,.022,z,.037,.043,.022,rnd(0,pi))
 }
 bake(g)
})()


// Summer ferry stop. Hydrangeas, a glass wind bell and an old coastal chart.
;(()=>{
 const station=group(waiting)
 for(let [x,z] of [[2.917,-9.119],[7.036,-9.119]]){
 block('候船室花箱',x,z,1.051,.47,.781)
 let tub=group(station,x,0,z)
 for(let i=0;i<3;i++)box(tub,i===1?0xb6653b:0xcb8550,0,.085+i*.102,0,1.045,.096,.452)
 for(let j of [-1,1]){
 box(tub,teak,j*.5,.17,0,.068,.343,.478)
 box(tub,ink,j*.379,.181,.232,.035,.313,.021)
 }
 box(tub,0x52382d,0,.344,0,.928,.02,.4)
 for(let i=0;i<6;i++){
 let v=-.437+.17*i,y=.523+.11*sin(i*2.13+x),a=group(tub,v,y,.072*sin(i*2))
 bar(a,0x527447,[0,-.197,0],[0,.047,0],.011)
 for(let j=0;j<6;j++){
 let r=j*2.4,k=group(a,0,0,0,r)
 oval(k,pick([0x318165,0x498348,0x85ab43]),0,-.112,.096,.072,.043,.141,true).rotation.x=-.324
 }
 let hue=pick([[0x5a89d1,0x77c5eb,0x999ce7],[0x796acb,0x99a0e4,0xcdadf5],[0x9fd4d6,0xcbe1f3,0x8294d8]])
 for(let j=0;j<19;j++){
 let r=j*2.4,b=j/19
 oval(a,pick(hue),.121*cos(r)*sqrt(1-b*b),.127*b,.119*sin(r)*sqrt(1-b*b),.047,.044,.044,true)
 }
 }
 }
 const map=sheet(512,384,(a,w,h)=>{
 a.fillStyle='#e9c99e';a.fillRect(0,0,w,h);a.fillStyle='#83b5b5';a.fillRect(9,9,494,366)
 a.strokeStyle='#b2d8ce';a.lineWidth=1
 for(let j=0;j<10;j++){a.beginPath();a.moveTo(j*55,10);a.lineTo(j*55,374);a.stroke();a.beginPath();a.moveTo(10,j*48);a.lineTo(502,j*48);a.stroke()}
 for(let [x,y,r] of [[56,343,111],[402,111,74],[281,240,28],[301,216,19],[353,194,12]]){
 a.fillStyle='#f5e4b3';a.beginPath()
 for(let i=0;i<39;i++)a.lineTo(x+r*cos(i*.161)*rnd(.775,1.2),y+r*sin(i*.161)*rnd(.681,1.023))
 a.closePath();a.fill()
 }
 a.strokeStyle='#cc573a';a.lineWidth=6;a.setLineDash([11,7]);a.beginPath();a.moveTo(118,273);a.bezierCurveTo(192,222,178,110,378,136);a.stroke()
 a.fillStyle='#275660';a.font='bold 34px "Microsoft YaHei"';a.fillText('汐見',31,321);a.fillText('星島',368,107)
 a.font='bold 24px sans-serif';a.fillText('19:40   /   25 min',22,37)
 })
 plane(station,paint(milk,map),7.734,1.649,-11.17,1.611,1.202,-pi/2)
 let bell=live(group(station,3.646,2.458,-8.611))
 cyl(bell,brass,0,-.078,0,.006,.166)
 oval(bell,paint(0x8fe1eb,null,.5),0,-.218,0,.087,.078,.087)
 ring(bell,seaBlue,0,-.266,0,.067,.008,pi/2)
 oval(bell,red,0,-.289,0,.017)
 let paper=live(group(bell,0,-.305,0))
 box(paper,0x7dc7d0,0,-.125,0,.076,.248,.006)
 for(let i=0;i<3;i++)oval(paper,milk,.018*sin(3*i),-.064-i*.059,.006,.013,.013,.003)
 tick(t=>{
 bell.rotation.z=.127*sin(t*3.039)+.36*gust(t,-8.611)
 paper.rotation.z=.139*sin(5*t)-.281*gust(t,-8.611)
 paper.rotation.y=.99*sin(2.41*t)
 })
 bake(station)
})()


// Shared island model. Its water datum matches the harbour's reflection plane.
;(()=>{
 const far=H.farIsland=IslandFar.create(T,{seed:H.seed,air:U})
 const island=far.object3d
 island.position.set(5,-1,72)
 // At half scale the nearest timber is at z=57.36, beyond the wall (55.79).
 island.scale.setScalar(.5)
 island.rotation.y=pi
 island.name='Star crossing'
 island.children[1].name='Star crossing beacon'
 H.horizon.add(island)
 tick(t=>far.update(t,state.night))
 // Keep the downstream seeded details in exactly their old positions.
 // Old silhouettes used 14 draws per tree cluster, 4 per house, 3 per rock, 2 per bird.
 sequence+=54*14+27*4+11*3+8*2
})()


// Fresnel lens bands, hooded port and starboard lights and a brass harbour mark.
;(()=>{
 let g=group(beacon,11.95,0,2.02)
 for(let j=0;j<4;j++){
 let a=j*pi/2
 let fixture=group(g,.972*sin(a),4.637,.972*cos(a),a)
 box(fixture,ink,0,.203,0,.181,.209,.132)
 let glow=luminous(j%2?0x4aba8a:0xff713a,1.536,7)
 oval(fixture,glow,0,.222,.086,.074,.093,.072)
 }
 for(let i=0;i<3;i++)ring(g,brass,0,5.866+i*.048,0,.827-i*.064,.022,pi/2)
 ring(g,ink,0,3.139,0,.746,.031,pi/2)
 let plaque=group(g,0,2.822,.786)
 box(plaque,ink,0,0,0,.653,.358,.084)
 label(plaque,0,0,.048,.614,.336,'汐 見　東','#233e51','#efc66b')
 bake(g)
})()


// Transmission from the warm interior seen across the water.
;(()=>{
 for(let i=0;i<2;i++){
 let g=fleet[i].g,m=paint(0xffc76b,null,.338)
 m.emissive.set(0xffb24a)
 for(let s of [-1,1])for(let z of [-.54,.52])
 plane(g,m,s*.924,2.039,z+.42,.967,1.051,s*pi/2)
 plane(g,m,0,2.032,1.496,1.758,1.041)
 tick(()=>{m.emissiveIntensity=lampLevel(7+i)*1.36;m.opacity=lampLevel(7+i)*.485})
 }
})()


// A ticket caught under the strap. The whale stamp is drawn at print resolution.
;(()=>{
 const g=group(props,3.746,0,-6.84,-.123)
 const ticket=sheet(768,416,(a,w,h)=>{
 a.fillStyle='#fff3cd';a.fillRect(0,0,w,h)
 a.fillStyle='#0e5c76';a.fillRect(0,0,w,78)
 a.fillStyle='#fff7d7';a.font='bold 43px "Microsoft YaHei"';a.fillText('汐見発　星島行き',24,57)
 a.font='bold 28px monospace';a.fillText('No. 0007',592,52)
 a.fillStyle='#135777';a.beginPath();a.ellipse(211,243,126,83,-.126,0,tau);a.fill()
 a.beginPath();a.moveTo(304,234);a.quadraticCurveTo(379,231,376,136);a.quadraticCurveTo(312,93,308,166);a.quadraticCurveTo(372,176,373,137);a.quadraticCurveTo(424,81,462,117);a.quadraticCurveTo(445,175,389,162);a.quadraticCurveTo(398,268,292,304);a.fill()
 a.fillStyle='#80c9cb';a.beginPath();a.ellipse(207,283,91,33,.058,0,tau);a.fill()
 a.fillStyle='#fff8d4';a.beginPath();a.arc(141,222,11,0,tau);a.fill()
 a.strokeStyle='#2c9da2';a.lineWidth=8
 for(let i=-1;i<2;i++){
 a.beginPath();a.moveTo(187,156);a.quadraticCurveTo(190+i*18,83,185+i*49,119);a.stroke()
 }
 a.fillStyle='#c35436';a.font='bold 78px monospace';a.fillText('19:40',478,234)
 a.fillStyle='#135777';a.font='bold 39px "Microsoft YaHei"';a.fillText('片道　1名',504,305)
 a.fillRect(24,351,720,3);a.font='bold 26px monospace';a.fillText('SHIOMI    *    HOSHIJIMA         SEAT   07',34,393)
 })
 let slip=group(g,.021,.292,.207,pi-.151)
 plane(slip,paint(white,ticket),0,0,0,.274,.148,pi/2,-pi/2)
 for(let [x,z,w,h,angle,str,bg,fg] of [[.441,-.391,.179,.096,.24,'音 楽 部','#da5b30','#fff9e4'],[.501,.053,.241,.108,-.246,'旅 の 途中','#285373','#ffe6a4'],[0,-.098,.218,.115,.027,'SHIOMI','#eac456','#155571']]){
 let o=group(g,x,.291,z,angle+pi)
 label(o,0,0,0,w,h,str,bg,fg,pi/2).rotation.x=-pi/2
 }
})()

