'use strict'
// The harbour cat has the original kitten's 0.44 m torso and a separate animation rig.
function harborKitten(){
 const g=group(scene),body=group(g),head=group(body,0,.261,.17),tail=group(body,0,.154,-.174)
 const dark=0x48586b,blaze=0xe5a452,ivory=0xffefd7,rose=0xdd8577,brown=0x763f3a
 g.scale.setScalar(.944)
 const globe=new T.SphereGeometry(1,28,20),legs=[],ears=[],eyes=[]
 function puff(p,c,x,y,z,w,h=w,d=w){
 let m=mesh(p,globe,c,x,y,z);m.scale.set(w,h,d);return m
 }
 puff(body,dark,0,.173,0,.119,.116,.219)
 puff(body,ivory,0,.155,.118,.105,.105,.137)
 puff(body,dark,0,.172,-.124,.117,.119,.127)
 puff(body,blaze,-.063,.211,-.135,.063,.075,.084)
 // Convex forehead, full cheekbones and two protruding muzzle pads.
 // Fit the coloured blaze to the curved skull, not a second bulging eye socket.
 const skull=new T.SphereGeometry(1,48,36)
 const marking=sheet(512,512,a=>{
 a.fillStyle='#48586b';a.fillRect(0,0,512,512)
 a.fillStyle='#e5a452';a.beginPath();a.moveTo(278,0)
 a.bezierCurveTo(175,104,376,189,345,269)
 a.bezierCurveTo(323,327,413,354,512,371)
 a.lineTo(512,0);a.fill()
 })
 const vertices=skull.attributes.position
 for(let i=0;i<vertices.count;i++)skull.attributes.uv.setXY(i,.5+.5*vertices.getX(i),.5+.5*vertices.getY(i))
 mesh(head,skull,paint(0xffffff,marking)).scale.set(.148,.132,.132)
 puff(head,ivory,0,-.04,.048,.132,.087,.096)
 puff(head,ivory,0,-.078,.087,.074,.048,.071)
 for(let s of [-1,1]){
 const coat=s===1?blaze:dark
 let ear=live(group(head,s*.086,.07,-.013));ears.push(ear)
 ear.rotation.z=-s*.342;ear.rotation.y=s*.37
 // Each ear has a broad, thick base and a recessed pink pad.
 let shell=cyl(ear,coat,0,.033,0,.077,.148,.007,12)
 shell.scale.z*=.67;shell.rotation.x=-.124
 let inner=cyl(ear,0xf1a795,0,.036,.023,.051,.102,.002,11)
 inner.scale.z*=.48;inner.rotation.x=-.222
 puff(ear,coat,0,.105,-.009,.0068)
 bake(ear)
 let socket=live(group(head,s*.056,.006,.121))
 socket.rotation.y=s*.27
 let eye=group(socket),lid=group(socket)
 puff(eye,0x213038,0,0,0,.0226,.028,.0136)
 puff(eye,0xa1be87,0,-.002,.003,.0204,.0243,.0124)
 puff(eye,0x1a2630,0,.003,.006,.0175,.0213,.012)
 puff(eye,0xfffdeb,-.006,.013,.017,.006)
 puff(eye,milk,.008,-.005,.017,.0023)
 line(lid,0x423937,[[-.021,0,.004],[0,-.006,.008],[.022,.003,.004]],.0028)
 bake(eye);bake(lid);eyes.push({eye,lid})
 puff(head,ivory,s*.029,-.048,.128,.045,.033,.038)
 for(let j=0;j<3;j++){
 let y=-.042-.012*j
 line(head,0x886e5d,[[s*.059,y,.148],[s*.123,y+.009-j*.006,.147],[s*(.188-.011*j),y+.025-.022*j,.119]],.00132,9)
 puff(head,0x9c7771,s*(.041+.009*j),-.041-.008*(j%2),.165-.003*j,.00197)
 }
 line(head,brown,[[0,-.039,.165],[s*.005,-.051,.161],[s*.017,-.057,.163],[s*.027,-.051,.166]],.0024,12)
 for(let d of [-1,1]){
 let leg=group(g,s*.069,.138,d*.117)
 puff(leg,d>0?ivory:coat,0,-.043,0,d>0?.036:.049,.083,.04)
 puff(leg,ivory,0,-.111,.011,.042,.03,.049)
 bake(leg);legs.push(leg)
 }
 }
 puff(head,rose,0,-.034,.164,.014,.009,.009)
 puff(head,0xffc8ae,-.004,-.03,.171,.004,.002,.002)
 line(tail,dark,[[0,0,0],[.076,.041,-.132],[.101,.192,-.181],[.152,.245,-.137]],.026,22)
 puff(tail,ivory,.153,.246,-.136,.03)
 const curled=live(group(body))
 line(curled,dark,[[0,.158,-.171],[.023,.104,-.285],[.137,.084,-.252],[.169,.082,-.108],[.149,.081,.004]],.031,30)
 puff(curled,ivory,.148,.082,.012,.032,.032,.041)
 bake(curled);bake(tail);bake(head);live(head);live(tail);bake(body)
 g.traverse(o=>{if(o.isMesh)o.material.defines={...o.material.defines,CAT_FUR:1}})
 function move(m,t,d=0){
 let rest=m==='loaf',sit=m==='sit',step=m==='walk'
 body.position.y=(rest?-.052:sit?-.024:step?.008*abs(sin(tau*d/.335)):0)+.0032*cos(3*t)
 body.rotation.x=rest?.036:sit?-.312:0
 head.position.y=rest?.239:.264;head.position.z=rest?.177:.167
 head.rotation.x=rest?-.046:sit?.279:.025*sin(t*2.28)
 head.rotation.z=.029*sin(t*1.53)
 curled.visible=rest;tail.visible=!rest
 tail.rotation.x=sit?-.78:.271*cos(t*2)
 tail.rotation.y=.31;tail.rotation.z=.179*sin(t*2.4)
 let q=mod(t+1.57,5.037),blink=state.night>.61&&rest?1:smooth(1-abs(q-.144)/.144)
 eyes.forEach(({eye,lid})=>{eye.visible=blink<.86;eye.scale.y=1-.94*blink;lid.visible=!eye.visible})
 ears[1].rotation.x=-.231*ramp(.51,.644,q)*(1-ramp(.644,.84,q))
 legs.forEach((o,i)=>{
 let f=i%2===1
 o.rotation.x=rest?(f?-.38:1.04):sit&&!f?1.2:step?.698*sin(tau*d/.335+(i===0||i===3?0:pi)):0
 o.position.y=rest?(f?.146:.093):.138
 o.position.x=(i<2?-1:1)*(rest&&f?.079:.069)
 o.position.z=f?(rest?(i===1?.249:.223):.117):-.128
 o.scale.z=rest&&f?1.22:1
 })
 }
 return {root:g,head,move,legs}
}
function kitten(player=false){
 const g=group(scene),body=group(g),head=group(body,0,.273,.169),tail=group(body,0,.154,-.174),legs=[]
 const fur=player?0xee8b34:0x495668,blaze=player?0xc65723:0xe1a654,chin=0xffefd7
 let r=player?1.135:.944;g.scale.setScalar(r)
 oval(body,fur,0,.173,0,.119,.116,.219)
 oval(body,chin,0,.163,.105,.109,.108,.139)
 oval(head,fur,0,0,0,.148,.132,.127)
 oval(head,chin,0,-.039,.051,.133,.087,.093)
 for(let s of [-1,1]){
 let ear=cyl(head,s===1?blaze:fur,s*.088,.101,0,.069,.136,.007,4);ear.rotation.z=-s*.28
 cyl(head,0xf69b88,s*.088,.104,.031,.049,.083,.004,4).rotation.z=-s*.29
 oval(head,s>0?blaze:fur,s*.065,.021,.081,.066,.059,.047)
 oval(head,ink,s*.055,.013,.124,.018,.025,.012)
 oval(head,milk,s*.055-.004,.021,.137,.005)
 for(let k=0;k<2;k++)bar(head,chin,[s*.062,-.051+.016*k,.128],[s*.195,-.046+.026*k,.126],.003,4)
 for(let d of [-1,1]){
 let leg=group(g,s*.069,.138,d*.117)
 cyl(leg,fur,0,-.053,0,.032,.133,.041,8)
 oval(leg,chin,0,-.111,.011,.042,.03,.049);legs.push(leg)
 }
 }
 oval(head,0xd67463,0,-.028,.145,.013,.009,.012)
 for(let s of [-1,1])line(head,ink,[[0,-.036,.141],[s*.019,-.049,.139],[s*.031,-.041,.138]],.003,6)
 line(tail,fur,[[0,0,0],[.076,.041,-.132],[.101,.192,-.181],[.152,.245,-.137]],.025)
 oval(tail,chin,.153,.246,-.136,.031)
 if(player){
 ring(body,red,0,.199,.113,.123,.027,pi/2)
 box(body,red,.123,.159,.061,.046,.066,.211,.375,-.381)
 oval(body,brass,0,.185,.23,.026)
 }
 bake(head);bake(tail)
 function move(m,t,d=0){
 let rest=m==='loaf',sit=m==='sit'||m==='fish',step=m==='walk'||m==='run'
 body.position.y=rest?-.046:sit?-.028:step?.009*abs(sin(2*d*pi/.32)):.005*sin(t*2)
 body.rotation.x=rest?.154:sit?-.369:0
 head.rotation.x=rest?.32:sit?.304:.034*sin(t*2.8)
 tail.rotation.x=rest?-1.53:sit?-1.08:.275*cos(t*2)
 tail.rotation.z=.377*sin(t*3)
 legs.forEach((o,i)=>{
 let f=i%2===1
 o.rotation.x=rest?.916:sit&&!f?1.2:m==='fish'?-1.922:step?.731*sin(tau*d/.32+(i===0||i===3?0:pi)):0
 o.position.y=m==='fish'&&f?.173:rest?.105:.138
 })
 }
 return {root:g,head,move,legs}
}
;(()=>{
 const cat=harborKitten(),home=[-10.773,.002,8.922]
 let cmd=null,attention=-10
 const api=H.cat={...cat,home,goTo(id){
 let from=closestPoint(cat.root.position.toArray())
 let path=[cat.root.position.toArray(),...H.pathTo(from,id)]
 cmd={t:state.t,path,length:pathLength(path)}
 },curlAt(pos){cmd={pos}},release(){cmd=null},look(at=state.t){attention=at}}
 function restAt(t){
 let i=floor(t/89),u=mod(t,89)
 let dest=['bollards','steps','warehouse','vending'][floor(noise(212+i)*4)]
 let path=[home,[-10.97,0,8.6],...H.pathTo('rope',dest)],n=pathLength(path)
 let f=sat((u-12)/27)*(1-ramp(46,73,u))
 if(state.night>.43||state.storm>.4||state.weather==='rain')f=0
 if(f===0)return {pos:home,yaw:2.08,m:'loaf'}
 let p=pointAt(path,n*f);return {...p,yaw:p.yaw+(u>46?pi:0),m:u>=39&&u<=46?'sit':'walk',d:n*f}
 }
 tick(t=>{
 let p=restAt(t)
 if(cmd?.pos)p={pos:cmd.pos,yaw:cmd.pos===home?2.08:.6,m:'loaf'}
 if(cmd?.path){
 let d=max(0,t-cmd.t)*1.236
 p={...pointAt(cmd.path,d),d,m:d<cmd.length?'walk':'sit'}
 }
 if(H.port?.outing&&!H.exporting){
 const trip=api.portPath
 p={pos:home,yaw:2.08,m:'loaf'}
 if(trip){
 const {path,d,back}=trip,step=pointAt(path,d)
 p=d>=pathLength(path)-.001?{pos:path.at(-1),m:'loaf',yaw:-.68}:d<.001?p:{...step,m:'walk',d,yaw:step.yaw+(back?pi:0)}
 }
 }
 cat.root.position.set(...p.pos);cat.root.rotation.y=p.yaw;cat.move(p.m,t,p.d)
 let w=ramp(0,.32,t-attention)*(1-ramp(1,3,t-attention))
 cat.head.rotation.y=(p.pos===home?.48:0)+.144*sin(t*1.57)+w*.182;cat.head.rotation.x-=w*.222
 })
})()
