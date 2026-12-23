'use strict'
;(()=>{
// All time arguments are simulation seconds. Seeking never interpolates a camera across a wall.
function create(I){
 const c=I.cameras,{aim,shift,top,lane,shop}=c;
 const durations={tour:72,journey:120,day:60,weather:30,ferry:I.tripSeconds,back:I.tripSeconds};
 let id,fps,frames,startHour,album;
 const between=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
 const room=(x,y,z)=>I.room(x,z,y),clock=(t,key)=>{
  for(let i=1;i<key.length;i++){
    const [a,h]=key[i-1],[b,m]=key[i];if(t<=b)return mix(h,m,clamp((t-a)/(b-a)))
  }
  return key.at(-1)[1]
 };
 function drift(view,x,y,z,k,zoom=0){
  const [p,f,a]=typeof view==='string'?c.views[view]:view;
  aim(shift(p,x*k,y*k,z*k),f,a+k*zoom)
 }
 function cameraPath(k,a,b){aim(between(a[0],b[0],k),between(a[1],b[1],k),mix(a[2],b[2],k))}
 function tour(t){
   const u=(a,b)=>S(a,b,t);
   if(t<8){let a=.638-.772*u(0,8);aim([70*sin(a),38-19*u(0,8),70*cos(a)],[1.3,3.81,3.74],36)}
   else if(t<14)cameraPath(u(8,14),c.views.pier,[[-6.68,2.71,24.9],[-8.31,4.34,9.56],58]);
   else if(t<20)cameraPath(u(14,20),[lane(.39,1.536,6.81),lane(-1.58,1.72,.5),57],[lane(.28,1.54,2.52),lane(-2.59,1.57,.5),55]);
   else if(t<23.5){c.detail('candy');I.camera.fov=48-5*u(20,23.5);I.camera.updateProjectionMatrix()}
   else if(t<29)cameraPath(u(23.5,29),[[18,3.51,23.7],[9,1.31,13.88],54],[[13,1.1,20.33],[6.53,1.72,12.3],59]);
   else if(t<34){drift('tidepool',1,-.89,-.41,u(29,34),6)}
   else if(t<37){c.detail('crab');I.camera.fov=69-7*u(34,37);I.camera.updateProjectionMatrix()}
   else if(t<43){const a=-1.16+1.79*u(37,43);aim([-23+14*sin(a),6.04+5.01*u(37,43),12+14*cos(a)],[-22.27,7.63,12.28],54)}
   else if(t<49)cameraPath(u(43,49),[[8.43,7.76,7.12],[.18,3.95,.2],56],[[10.13,4.37,-.48],[3.1,4.14,-1.6],49]);
   else if(t<54)cameraPath(u(49,54),[[4.05,7.89,-4.64],[9.27,5.03,-6.222],62],[[6.91,11.4,-4.8],[11,9.99,-12.7],60]);
   else if(t<61)cameraPath(u(54,61),[top(-2.82,2.43,4.82),top(3,1.99,-.7),49],c.views.glasshouse);
   else if(t<65)drift('telescope',-.24,.316,-.14,u(61,65),1);
   else{
    const k=u(65,72);cameraPath(k,[top(.5,1.28,6.6),top(.1,2.19,-3.6),56],c.views.summit);
    if(t>=68.34&&t<70.14)I.sky.meteor(new THREE.Vector3(-.455,.488,.82).normalize(),t-68.34);else I.sky.clearMeteor()
   }
 }
 function journey(t){
   const p=I.xiaolou.current.pos,f=I.ferry,l=(...p)=>f.local(...p);
   const track=(x,y,z,fov=46,h=.61)=>aim(shift(p,x,y,z),shift(p,0,h,0),fov);
   const from=(a,fov,h=.61)=>aim(a,shift(p,0,h,0),fov);
   const u=(a,b)=>S(a,b,t);
   if(t<6){let k=u(0,6);aim(l(-.48+.58*k,2.014,.544-.058*k),shift(p,.07,.227,0),49)}
   else if(t<10)aim(l(-.07,2.53,2.57),l(.13,2.73,13.5),51);
   else if(t<14.56){let k=u(10,14.56);aim(shift(f.group.position.toArray(),-8.1,5.7-k,6.8),l(.7,1.68,0),48)}
   else if(t<16.37)aim(l(-.405,2.031,.582),shift(p,0,t<15?.22:.23+.38*u(15,16.25),0),71);
   else if(t<17.85)from([-6.98,2.44,27.39],34);
   else if(t<19.16)from([-5.62,3.47,29.44],47);
   else if(t<21.44)track(-.81,1.718,3.76,42);
   else if(t<25.45)track(.77,1.42,-3.14,46);
   else if(t<30.29){let k=u(25.45,30.29);track(1.38+.42*k,1.263-.18*k,-.75+.39*k,54)}
   else if(t<34.65)track(.69,1.71,3.18);
   else if(t<36.64)from([-8.625,3.35,21.59],41);
   else if(t<39.8)track(1.21,4.05,3.44,43);
   else if(t<44.26){let a=1.383-.969*u(39.8,44.26);track(2.86*sin(a),1.19-.5*u(39.8,44.26),2.86*cos(a),41)}
   else if(t<48.23)track(-1.24,1.14,2.77,43);
   else if(t<51.5)aim([24.2,2.84,15.49],[22.85,1.02,13.23],49);
   else if(t<56.6)track(-2.18,1.21,3.33,45);
   else if(t<60.56)track(.81,4.44,3.58,46);
   else if(t<62.45)from([-8.98,3.24,21.12],39);
   else if(t<69.5)track(-.865,1.37,3.16,49);
   else if(t<72.99)track(-2.42,1.81,2.16,43);
   else if(t<77.17)from([6.02,12.07,-3.98],43);
   else if(t<80.21)track(-1.15,1.13-.39*u(77.6,79.93),2.19,44,.56-.3*u(78,79.5));
   else if(t<85.42){const k=u(80.21,85.42);aim(shift(p,0,.75,0),c.along(shift(p,0,.75,0),-.324,.43+.307*k,21),73-9*k)}
   else if(t<88.1)aim(top(1.06,1.14,6.925),top(.49,2.81,-3.59),54);
   else if(t<89.89)track(2.33,1.51,1.08,43);
   else if(t<91)from(room(.27,1.431,-1.61),53);
   else if(t<97.33)aim(room(-1.42,1.374,-1.71),room(-.33,.99+.31*u(91,92.36),.506),66);
   else if(t<98.61)from(room(.27,1.431,-1.61),53);
   else if(t<100.85)track(2.84,2.23,1.87,51);
   else if(t<105.1)from([6.15,13.24,-4.85],41);
   else if(t<109.47)track(-2.29,1.59,2.06,44);
   else if(t<115.72)track(-.97,1.43,3.14,44);
   else if(t<118.85)track(-1.64,1.19,2.49,44);
   else track(-.711,1.12,-2.41,42)
 }
 function weather(t){
   if(t<6.4)drift('pier',.36,0,-.81,S(0,6.4,t));
   else if(t<12.5)drift('street',-.62,-.13,-1.22,S(6.4,12.5,t));
   else if(t<16) c.eye('glasshouse');
   else if(t<23)drift('pier',.59,-.6,-1.4,S(16,23,t));
   else drift('meadow',.18,-.23,.35,S(23,30,t),-2);
 }
 function sail(t,back){
   const f=I.ferry,l=(...p)=>f.local(...p),u=t/I.tripSeconds;
   f.seek(u,back);I.xiaolou.update(t);
   if(u<.17)aim(l(-1.13,2.36,2.58),l(.13,2.23,15),59);
   else if(u<.28)aim(l(1.444,2.73,-3.95),l(.4,2.4,-27),51);
   else if(u<.45)aim(l(-8,4.19,5.3-9*S(.28,.45,u)),l(0,1.7,0),46);
   else if(u<.56)aim(l(-.44,2.14,.52),l(.37,1.8,-.96),44);
   else if(u<.83)aim(l(.04,2.38,2.63),l(0,2.69,9.1),53);
   else aim(l(-9,6.7,2.51),l(.53,1.16,0),55);
 }
 async function begin(name,options={}){
   if(!Object.hasOwn(durations,name))throw RangeError(name)
   I.stop();const token=I.isolate();I.paused=true;id=name;fps=options.fps||60;frames=durations[id]*fps;
   startHour=I.getState().hour;
   album=!!options.album&&id==='journey';
   if(!['ferry','back'].includes(id))I.clock.setClock({date:options.date||IslandConfig.dates.film,light:{...IslandConfig.light,mode:'fixed'}});
   I.update(0);I.weather.setWeather(id==='weather'?'sunshower':'clear',{transition:0,reset:true});
   if(id==='weather')I.playWeatherScript([{at:4.1,weather:'rain',transition:3.4}]);
   if(['journey','ferry','back'].includes(id)){
     await I.xiaolou.load();if(!I.valid(token))return {cancelled:true};if(id==='journey')I.xiaolou.demo(0);else I.xiaolou.pose('boat')
   }
   frame(0);return {id,fps,seconds:durations[id],frames}
 }
 function frame(i){
   const screen=clamp(i/(frames-1))*(frames-1)/fps;
   // The short film closes with a reprise from behind the seated traveller.
   // The live route and the default export still use the continuous 120 s clock.
   const reprise=album&&screen>=115.5;
   const t=!album?screen:reprise?80.92+(screen-115.5)*.99:screen<10?screen*1.45:screen+4.5;
   let h=startHour;
   if(id==='journey')h=clock(t,[[0,14.5],[22,15.33],[38,16.92],[48,17.48],[60,17.79],[73,18.68],[80,20.22],[91,21.3],[120,22.46]]);
   if(id==='tour')h=clock(t,[[0,10],[34,16.1],[44,17.56],[50,17.87],[55,19],[64,20.3],[72,21.64]]);
   if(id==='day')h=mix(I.clock.config.open.start,I.clock.config.open.end,i/(frames-1));
   if(id==='weather')h=clock(t,[[0,13],[12,15.76],[16,17.11],[18.9,18.33],[21,19.27],[30,21.7]]);
   if(!reprise){I.clock.setHour(h);I.update(t)}
   if(reprise)h=21.5;
   if(reprise){
    I.clock.setHour(h);I.update(t);
    const k=S(115.5,120,screen);
    I.sky.setLines(false);I.sky.clearMeteor();
    const age=(screen-117.09)*.689;
    if(age>=0&&age<=1.33)I.sky.meteor(new THREE.Vector3(-.415,.493,.82).normalize(),age)
    aim(top(.39-.176*k,.462-.061*k,2.11-.247*k),top(.006,1.27+.315*k,-3.66),64-3*k)
   }
   else if(id==='journey')journey(t);
   else if(id==='tour')tour(t);
   else if(id==='weather')weather(t);
   else if(id==='day'){
    const u=t/60;
    cameraPath(u,[top(1.95,1.68,7.33),top(.55,2.331,-4.45),54],c.views.summit)
   }else sail(t,id==='back');
   I.draw()
 }
 function end(){I.stop();I.draw()}
 return {durations,begin,frame,end}
}
globalThis.IslandCinema={create}
})()
