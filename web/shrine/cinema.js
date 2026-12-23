'use strict'
// Each cut has its own travel distance. The paths are sampled in seconds, independently of playback speed.
const reel=[
 [6,'all',[-1.3,25.5,46.8]],
 [9,[9,2.34,16.82],[9,3.41,-2.77],[9,5.27,-5.05],[9,5.459,-9.944],61],
 [5,[3.112,5.053,-4.791],[1.956,4.33,-6.256],[3.437,5.054,-6.373],[5.216,4.738,-8.474],61],
 [6,[14,4.314,-5.794],[14,4.099,-11.31],[14,4.15,-9.331],[14,3.817,-11.46],56],
 [6,[-.31,2.023,1.748],[-1.736,2.16,-3.93],[.274,4.77,1.072],[-1.644,10.831,-5.53],64],
 [5,[.47,2.206,.53],[1.461,.34,3.173],[1.369,2.711,3.21],[1.42,.125,7.163],62],
 [5,[-9.558,2.562,10.969],[-7.46,.621,8.617],[-8.201,2.495,10.911],[-6.78,.757,8.433],64],
 [6,'tart',[-1.15,5.894,19.798]],
 [5,[-1.416,2.162,8.371],[-.059,-.174,9.943],[.631,1.696,8.677],[.342,-.151,10.17],49],
 [5,[2.627,2.149,21.33],[.821,-.449,15.171],[.312,-.66,21.439],[-.402,-.646,15.42],49],
 [6,[-14.736,2.433,.977],[-13.498,1.55,-.562],[-11.64,2.456,1.103],[-12.03,1.811,-.649],52],
 [7,'room',[-9.493,9.481,.96]],
 [7,[-9.31,2.26,-1.75],[-9,2.263,-6.3],[-8.424,2.542,-4.286],[-9,2.478,-6.3],55],
 [5,[-10.289,1.875,-2.871],[-11.676,1.162,-4.466],[-10.407,1.665,-3.166],[-11.392,1.117,-4.196],51],
 [7,'out',[-9.322,1.794,-2.341]]
]
function track(cut,u){
 let [,a,b,c,d,f]=cut
 if(cut===reel[1]){
 let z=mix(16.82,-5.051,u),rise=clamp((4.44-z)*.375,0,3.24)
 frame([9,1.65+rise,z],[9,2.71+rise,z-5.53],59)
 return
 }
 if(typeof a==='string'){
 let cam=views[a];frame(blend(cam.a,b,u),cam.b,cam.fov)
 }else frame(blend(a,c,u),blend(b,d,u),f)
}
function filmAt(run,t){
 if(run==='tour'){
 let left=t;for(let k of reel){
 if(left<k[0]||k===reel.at(-1)){track(k,clamp(left/k[0]));break}
 left-=k[0]
 }
 H.setHour(15);H.setRain(0,0);S.weather='clear';S.after=0
 if(t>74)H.cat.curlAt([-11.27,.846,-4.04],.59)
 else H.cat.release()
 }else if(run==='day'){
 H.setRain(0,0);S.mist=1-ramp(1,11,t)
 H.setHour(t<25?7.52+t*.294:t<48?14.87+(t-25)*.135:17.975+(t-48)*.32)
 if(t<9)track([9,'sando',[9,2.78,18.92]],t/9)
 else if(t<27)track([18,'all',[4.761,26.951,50.148]],(t-9)/18)
 else if(t<43)track([16,[9,2.086,12.7],[9,2.84,0],[8.623,1.987,6.29],[9,3.854,-2.651],57],(t-27)/16)
 else if(t<49)H.view('all')
 else if(t<54)frame([13.652,3.988,-9.21-(t-49)*.138],[13.702,3.752,-11.1],42)
 else if(t<57)H.view('sphere')
 else H.view('stars')
 }else if(run==='rain'){
 let rain=ramp(3,14,t)*(1-ramp(38,49,t))
 H.setHour(15);H.setRain(rain,ramp(4,19,t));S.after=ramp(43,52,t)
 if(t<12)track([12,'all',[-2.516,26.81,48.337]],t/12)
 else if(t<21)track([9,'tart',[.181,3.847,17.324]],(t-12)/9)
 else if(t<27)frame([9.39+.18*(t-21),6.577,14.939],[9.867,6.32,13.84],41)
 else if(t<34)frame([-9.467,1.295,.896-.044*(t-27)],[-10.24,.857,.091],42)
 else if(t<43)track([9,'out',[-9.738,1.989,-2.472]],(t-34)/9)
 else if(t<51)track([8,'sando',[8.52,2.61,18.353]],(t-43)/8)
 else track([9,'all',[1.019,30.962,54.09]],(t-51)/9)
 }else if(run==='demo'){
 let body=H.xiaolou.root,pos=body.position,a=H.xiaolou.current
 let offset=pos.x< -5&&pos.z<2?[.47,1.64,2.38]:pos.z<-4?[.38,2.178,2.15]:[1.167,2.28,3.34]
 if(pos.z>3.9&&pos.z<6.8&&pos.x<9.01)offset=[.28,2.567,1.469]
 if(pos.x<-.75&&pos.z<3.98&&pos.x> -3)offset=[1.117,1.289,2.572]
 if(abs(pos.x-9)<1.24&&pos.z> -5.001&&pos.z<10.8){
 let yBehind=clamp((4.44-pos.z-2.43)*.375,0,3.24)
 offset=[.513,1.83+yBehind-pos.y,2.43]
 }
 if(pos.x>10.31&&pos.z< -4)offset=[-.429,1.736,1.72]
 if(a?.action==='pray')offset=[1.36,1.526,2.314]
 if(a?.action==='omikuji')offset=[-.461,1.347,1.74]
 if(a?.action==='hangEma')offset=[.176,1.252,1.613]
 if(a?.action==='read')offset=[-1.45,1.41,-.58]
 if(a?.action==='omikuji')offset=[1.44,1.24,-.87]
 if(a?.action==='hangEma')offset=[-1.6,1.31,-.75]
 if(a?.sitting)offset=[.581,1,1.927]
 frame(pos.toArray().map((v,i)=>v+offset[i]),[pos.x,pos.y+.499,pos.z],44)
 }
}
let saved,active,fps
const durations={tour:reel.reduce((s,a)=>s+a[0],0),day:60,rain:60}
window.videoExport={runs:['tour','day','rain'],durations,
 async begin(run,options={}){
 if(H.exporting)this.end()
 if(run==='demo'){await H.xiaolou.load();durations.demo=H.xiaolou.play(H.xiaolou.itinerary,0).seconds}
 if(!durations[run])throw Error('未知片段')
 saved={a:camera.position.toArray(),b:H.aim,f:H.angle,state:{...S},climate,clean:document.body.classList.contains('clean'),paused:H.paused}
 active=run;fps=options.fps||60;H.exporting=true;document.body.classList.add('clean')
 await this.frame(0);return {frames:Math.round(durations[run]*fps)}
 },
 async frame(i){
 let t=i/fps
 if(active!=='demo')filmAt(active,t)
 H.update(t)
 if(active==='demo')filmAt(active,t)
 H.draw()
 },
 end(){
 if(!saved)return
 if(active==='demo')H.xiaolou.stop()
 H.cat.release();Object.assign(S,saved.state);climate=saved.climate
 frame(saved.a,saved.b,saved.f);H.exporting=false;H.paused=saved.paused;document.body.classList.toggle('clean',saved.clean)
 H.update(S.t);H.draw();saved=null
 }}

