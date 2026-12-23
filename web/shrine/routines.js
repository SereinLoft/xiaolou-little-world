'use strict'
// Reconstruct the current leg from absolute time, including when the film seeks backwards.
const arc=(v,a,b)=>v>a&&v<b?sin(P*(v-a)/(b-a)):0
function travel(points,f){
 let d=0
 for(let i=1;i<points.length;i++)d+=length3(points[i-1],points[i])
 let p=H.along(points,d*clamp(f,0,.999999))
 return {a:p.pos,yaw:p.yaw,d:d*f,act:'walk'}
}
function outing(t,home){
 let u=mod(t,104),trip=floor(t/104),side=noise(804+trip)>.5?'engawa':'catEngawa'
 let edge=[-.37+.32*noise(450+trip),.201,7.552],porch=[...pts[side]];porch[2]=.202
 let rest=(a,yaw,act)=>({a,yaw,act,d:0})
 if(S.rain>.4)return rest([-10.24,.693,.088],.4,'sleep')
 if(S.night>.57||u<12||u>=97)return rest(home,.55,'sleep')
 if(u<16)return rest(home,.55,'stretch')
 let way=[home,...H.pathTo('catIndoor',side),porch]
 if(u<25)return travel(way,(u-16)/9)
 if(u<30)return rest(porch,.07,'watch')
 // Alternate the outbound and return paths, keeping paws on the landing and stairs.
 let back=u>=62,path=H.pathTo(back?'porch':side,'pond')
 if(!back)path.unshift(porch)
 let delta=(noise(9241+trip*2+Number(back))-.5)*.67
 for(let p of path)if(p[0]<-2&&p[2]>4)p[2]+=delta
 path.push(edge)
 if(u<51)return travel(path,(u-30)/21)
 if(u<62)return rest(edge,.17,u>=55&&u<58?'reach':'fish')
 if(u<86)return travel(path.reverse(),(u-62)/24)
 return travel([...H.pathTo('porch','catIndoor'),home],(u-86)/11)
}
function birdhouse(crows,sparrows){
 let ca={},sp={},audio
 // Optional: synthesize a short rasp in the page after a user gesture.
 if(arg('sound')==='1'&&window.AudioContext)canvas.addEventListener('pointerdown',()=>{
 audio??=new AudioContext();audio.resume().catch(()=>{})
 })
 function call(b){
 if(audio?.state!=='running'||H.shooting||H.exporting||H.paused||document.hidden)return
 let now=audio.currentTime,d=camera.position.distanceTo(b.root.position)
 if(d>24)return
 let src=audio.createBufferSource(),buf=audio.createBuffer(1,16800,32000),a=buf.getChannelData(0),phase=0
 for(let i=0;i<a.length;i++){
 let t=i/32000,u=i/a.length
 phase+=U*(345+116*sin(3.39*u)+16*sin(114*t)+42*(noise(i)-.5))/32000
 a[i]=.043/(1+d*.27)*sin(P*u)**.58*(sin(phase)+.56*sin(3*phase)+.42*sin(4*phase)+.34*(noise(i+15)-.5))*(1+.36*sin(301*t))
 }
 src.buffer=buf;src.connect(audio.destination);src.start(now)
 }
 H.crows={birds:crows,act(id,act){ca[id]={act,at:S.t}},release(){ca={}}}
 H.sparrows={birds:sparrows,perch(id){sp={id}},scare(pos,radius=2){sp.at=S.t;sp.pos=pos;sp.radius=radius},release(){sp={}}}
 const roosts=[[9.86,6.135,13.84],[9.67,8.957,-11.39],[.343,8.02,-5.517]]
 const landing=(j,k)=>[[7.862+k*.312,6.138,13.84],[2.47,4.183,-6.69+k*.288],[-3.55+k*.415,.008,3.386+.126*sin(k*5)],[6.61,2.132,10.93]][j]
 // Enter the wash house below its eaves instead of crossing the roof.
 function flight(b,a,z,r,arcHeight){
 let mid=blend(a,z,.48);mid[1]+=arcHeight
 let path=[a,mid,z]
 if(z[1]===4.183)path=[a,mid,[2.91,5.25,-4.29],z]
 if(a[1]===4.183)path=[a,[2.91,5.25,-4.29],mid,z]
 let curve=new T.CatmullRomCurve3(path.map(p=>V(...p))),dir=curve.getTangent(r)
 b.root.position.copy(curve.getPoint(r));b.root.rotation.set(-.35*dir.y,atan2(dir.x,dir.z),.21*sin(r*U),'YXZ')
 }
 tick(t=>{
 crows.forEach((b,i)=>{
 let id=i?'ridge':'torii',cmd=ca[id],v=mod(t-23*i,126),quiet=S.night>.55||S.rain>.42
 let j=i?1:0,next=j,r=0
 if(!cmd&&!quiet&&!H.shooting){
 let order=i?[1,0,2,1]:[0,2,1,0]
 for(let l=0;l<3;l++){
 let d=v-[16,58,96][l]
 if(d>=0){j=order[l];next=order[l+1];r=clamp(d/5.2);if(r===1)j=next}
 }}
 let u=mod(t+i*4,13),hop=arc(u,7,7.39),mode=cmd?.act||(quiet?'hunch':next!==j?'takeoff':u>9.3&&u<9.88?'caw':u<3?'peer':u>5&&u<6.5?'preen':'perch')
 let a=roosts[j];b.root.position.set(...a);b.root.rotation.set(0,[-.586,.236,1.37][j]+.198*sin(t*1.72+i),0,'XYZ')
 if(mode==='takeoff'){
 if(cmd){let x=mod(t-cmd.at,10)+.142;flight(b,a,roosts[i?0:1],.5-.5*cos(x*P/5),4.3)}
 else flight(b,a,roosts[next],r,4.3)
 }else if(!quiet){b.root.position.x+=hop*.084;b.root.position.y+=.043*hop}
 if(H.shooting&&cmd?.act==='takeoff')b.root.rotation.set(-.14,-.64,.04)
 if(mode==='caw'&&b.root.userData.action!==mode)call(b)
 b.pose(t,mode,i*2.26)
 })
 sparrows.forEach((b,i)=>{
 let origin=i<3?0:i<5?1:2,k=i-[0,3,5][origin],sleep=S.night>.63
 let j=origin,next=j,r=0,amount=1,pinned=sp.id!==undefined||H.shooting
 // Three travelling individuals, staggered. The other five stay in sight.
 let route=({2:[0,3,2,1],4:[1,2,0,3],7:[2,1,3,0]})[i]
 if(!pinned&&route){
 let elapsed=t-({2:5,4:20,7:11})[i]-noise(i+619)*1.5
 let leg=floor(elapsed/33),local=mod(elapsed,33)
 j=route[mod(leg,4)];next=route[mod(leg+1,4)]
 r=clamp(local/3.38)
 amount=ramp(3.38,3.88,local)*ramp(0,.5,33-local)
 if(r===1)j=next
 }
 // Reserve separate landing spots during the overlapping legs of the circuit.
 const slot=place=>place===origin?k:place===0?(i===4?3:4):place===1?2:place===2?(i===2?3:2):0
 let a=landing(j,slot(j)),age=t-sp.at-.088*k,gust=min(mod(t-28,67),t>=gustTime?t-gustTime:99)-.073*i
 let scare=age>=0&&age<3.36&&length3(sp.pos,a)<=sp.radius
 let windy=!pinned&&gust>0&&gust<3.36,fly=!sleep&&(scare||windy||j!==next)
 let u=t+noise(i+18)*7,v=mod(u,5.1),peck=j===1||j===2
 if(sleep)a=[7.512+i*.248,4.767,13.84]
 b.root.visible=S.rain<.56&&(sp.id===undefined||origin===['torii','temizuya','garden'].indexOf(sp.id)||origin===sp.id)
 b.root.position.set(...a);b.root.rotation.set(0,j===1?-1.54:j===2?-.28+sin(u*2)*.74:-.38+k*.32+.294*sin(2*u),0,'XYZ')
 let mode=sleep?'hunch':fly?'takeoff':peck&&(v<1.6||v>3.9||pinned&&k===1&&j===1)?'peck':v>2.84&&v<3.65?'preen':v>2.27&&v<2.71?'shake':v<1?'peer':'perch'
 if(!sleep&&j!==next)flight(b,a,landing(next,slot(next)),r,2.46)
 else if(!sleep&&j===2&&!pinned){
 let step=mod(u,2.55),h=arc(step,1.66,1.94)+arc(step,2.07,2.37)
 let n=floor(u/2.55),stride=n+ramp(1.66,1.94,step)*.5+ramp(2.07,2.37,step)*.5
 b.root.position.addScaledVector(V(.084*sin(stride*2.76),h*.139,.238*cos(stride*2.18)),amount)
 }
 if(scare||windy){
 let f=(scare?age:gust)/3.36,lift=sin(P*f)
 b.root.position.add(V((j===1?1.13:1.92)*sin(U*f)*lift,(j===1?1.08:2.26)*lift,(j===1?3.36:1.47+.46*k)*lift))
 b.root.rotation.y=atan2(cos(U*f),cos(P*f))
 }
 b.pose(t,mode,i*1.927)
 if(H.shooting&&!sleep&&!fly&&j===1&&k===1){b.head.position.set(0,.122,.227);b.head.rotation.set(1.05,-.081,-.04)}
 })
 })
}
function onApproach(pos){
 if(H.shooting||H.exporting)return
 let p=V(...pos),close=(o,r)=>p.distanceTo(o)<r
 if(close(H.cat.root.position,2.75))H.cat.notice(p)
 if(close(H.fox.root.position,3.12))H.fox.notice(p)
 if(H.sparrows.birds.some(o=>close(o.root.position,2.36)))H.sparrows.scare(pos,2.84)
 if(close(V(0,0,10),4))H.koi.scatter()
}
