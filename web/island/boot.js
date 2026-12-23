'use strict'
;(()=>{
 const params=new URLSearchParams(location.search),q=k=>params.get(k),el=k=>document.getElementById(k);
 const initial=performance.now(),T=THREE,canvas=el('island'),scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.042,410);
 const renderer=new T.WebGLRenderer({canvas,preserveDrawingBuffer:false,powerPreference:'high-performance',antialias:false});
 // Fixed stills use the same colour quantisation across frame boundaries.
 const gl=renderer.getContext();gl.disable(gl.DITHER);
 const I=window.I={params,seed:Number(q('seed')||1),paused:q('paused')==='1'||!!q('shot'),scene,camera,renderer,canvas,groups:{},stats:{},layout:IslandLayout,...IslandMap};
 const config=I.clock=IslandClock.create(params),sky=I.sky=Starsky.create(T,{seed:I.seed,quality:'high',lat:config.config.lat,lon:config.config.lon});
 scene.add(sky.object3d);sky.setMoonDirection(new T.Vector3(-.122,.38,.81).normalize());
 const pipeline=I.pipeline=IslandRender.create(I),weather=I.weather=IslandClimate.create(T,I),animate=IslandBuild(I);
 const views=I.cameras=IslandCameras.create(I),shots=I.shots=IslandShots.create(I);
 let state,t=Number(q('t')||0),time=0,scope=null,active=null,request=0,last=null,debug=!!q('debug');
 const quality=Number(q('quality')||((q('shot')||q('still'))?2:1));
 function resize(){pipeline.resize(innerWidth,innerHeight,quality);if(I.ready)I.draw()}
 function update(at=t){
  t=at;const c=config.at(I.port?.date());state={...c,...weather.update(t,c),t};
  sky.update(c.date,t);sky.setOpacity(c.night);
  sky.object3d.visible=c.night>.00001;
  weather.sky.visible=c.night<.99998;
  pipeline.update(state);animate(t,state);
  I.ferry?.update(t,c.night);I.xiaolou?.update(t);
  const actor=I.xiaolou?.root;if(actor&&!actor.userData.staticExcluded){actor.traverse(o=>o.castShadow=false);actor.userData.staticExcluded=true}
  return state
 }
 function draw(){pipeline.draw()}
 function telescope(id,amount=1,keepRoof=false){
   if(!id){pipeline.lens(null);scope=null;if(!keepRoof)I.glasshouse.setRoof(0);return}
   if(id!==scope?.id){scope={id,canvas:sky.telescope(id,state)};I.glasshouse.setRoof(1)}
   pipeline.lens(scope.canvas,amount);return scope.canvas
 }
 let saved=null,token=0;
 function isolate(){
   saved={clock:config.snapshot(),t,weather:weather.save(),paused:I.paused,focus:I.focus?.clone(),p:camera.position.clone(),fov:camera.fov};
   return token
 }
 function stop(){
  token++;
  active=null;I.shot=null;
  I.xiaolou?.stop();I.ferry?.reset();sky.setLines(false);sky.clearMeteor();telescope(null);
  if(saved){
   let {clock,t:at,weather:restore,paused,focus,p,fov}=saved;saved=null;
   config.setClock(clock);sky.setLocation(clock.lat,clock.lon);restore();I.paused=paused;
   if(focus)views.aim(p,focus,fov);update(at);
   el('pause').textContent=I.paused?'继续':'暂停'
  }
  if(el('trip'))el('trip').value='';
  el('scope').value=el('mode').value=el('atlas').value='';el('lines').setAttribute('aria-pressed','false')
 }
 function setClock(patch){let a=config.setClock(patch);sky.setLocation(a.lat,a.lon);update();return a}
 function setHour(h){config.setHour(h);return update()}
 function setWeather(kind,opts){weather.setWeather(kind,opts);return update()}
 function reset(){
  const id=q('eye')||q('cam')||(state.period==='night'?'meadow':'overview');
  if(q('eye')&&I.anchors[id])views.eye(id);else views.view(id);
 }
 function summary(){return {load:I.stats.load,...I.stats,stars:sky.starCount,frames:shots.frames.length,period:state.period,weather:state.weather,hour:state.hour}}
 Object.assign(I,{getState:()=>({...state,scope:scope?.id||null,shot:I.shot||null,playing:active?.id||null,config:config.config}),draw,update,setClock,setHour,setWeather,playWeatherScript:weather.playWeatherScript,summary,telescope,stop,isolate,valid:key=>token===key,reset,resize,showShot:shots.render,eye:views.eye,cam:views.view})
 if(window.installFerry){installFerry(I);I.ferry.group.traverse(o=>o.castShadow=false)}
 if(window.installFigure)installFigure(I);
 if(window.IslandCinema)I.videoExport=window.videoExport=IslandCinema.create(I);
 window.addEventListener('resize',resize);resize()
 function play(id){return I.videoExport.begin(id,{fps:60}).then(({frames,cancelled})=>{
   if(cancelled)return;
   active={id,frames,elapsed:0};el('trip').value=id;I.paused=false;el('pause').textContent='暂停'
 })}
 I.play=play;
 function running(now){
  let delta=last===null?0:Math.min(.12,(now-last)/1000);last=now;
  if(!I.paused){
    if(active){
     const a=active;a.elapsed+=delta;let ix=Math.floor(a.elapsed*60);
     I.videoExport.frame(Math.min(ix,a.frames-1));
     if(ix>=a.frames){active=null;el('trip').value='';I.paused=true;el('pause').textContent='继续'}
    }else{
      const next=t+delta;I.port?.before(next);update(next);I.port?.after(next);draw()
    }
  }
  if(now>time+.3*1000&&state){
   time=now;let m=Math.floor(state.hour*60);el('now').textContent=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
  }
  request=requestAnimationFrame(running)
 }
 function notice(text){
   let e=el('notice');e.hidden=false;e.textContent=text;clearTimeout(e.timer);e.timer=setTimeout(()=>e.hidden=true,2750)
 }
 function controls(){
  const show=q('ui')!=='0'&&(q('ui')==='1'||!I.paused&&!q('xiaolou')&&!q('shot'));
  el('deck').hidden=el('hide').hidden=!show;
  el('hide').onclick=()=>{el('deck').hidden=!el('deck').hidden;el('hide').textContent=el('deck').hidden?'⌃':'⌄'}
  el('tint').onclick=()=>{
   I.warm=!I.warm;el('tint').setAttribute('aria-pressed',String(I.warm))
   pipeline.update(state);draw()
  }
  const place=el('place');
  for(let [id,a] of Object.entries(I.anchors))place.add(new Option(a.label,id));
  if(q('cam')&&!Array.from(place.options).some(e=>e.value===q('cam')))place.add(new Option('取景',q('cam')));
  place.value=q('cam')||q('eye')||(state.period==='night'?'meadow':'overview');
  const mode=el('mode'),atlas=el('atlas'),places=['猎户座','仙后座','北斗七星','天鹅座','天琴座','天鹰座','金牛座','昴星团','双子座','狮子座','小熊座','仙女座','英仙座','南十字座','半人马座'];
  const stellar=shots.frames.filter(f=>f.kind==='sky'&&!['meteor','milkyway','moon'].includes(f.id));
  stellar.forEach((f,i)=>atlas.add(new Option(places[i],f.key)));
  atlas.onchange=async()=>{
    const key=atlas.value;if(!key){stop();draw();return}
    await shots.render(key);if(I.shot!==key)return;
    atlas.value=key;el('lines').setAttribute('aria-pressed','true');el('pause').textContent='继续';
    const f=shots.index.get(key),opt=stellar.indexOf(f),s=I.getState();
    notice(places[opt]+'  ·  '+s.config.timeZone.split('/').at(-1)+'  ·  '+new Intl.DateTimeFormat('zh-CN',{timeZone:s.config.timeZone,month:'long',day:'numeric'}).format(s.date));
  }
  function lie(id){
    I.xiaolou.lie(id);
    if(id==='meadow')views.aim([10.52,11.1,-11.96],[11.58,9.4,-13.64],43);
    else views.aim(I.room(-.156,.723,1.494),I.room(1.2,-.814,.72),52)
  }
  async function traveller(kind){
    stop();const mark=token;mode.value=kind;
    if(!kind){views.view(place.value);draw();return}
    try{await I.xiaolou.load()}catch{notice('未找到人物模型，仍可自由看岛。');mode.value='';return}
    if(mark!==token)return;
    if(kind==='photo'){
     if(!I.anchors[place.value])place.value='pier';
     views.portrait(place.value)
    }else if(kind==='wish'){
     isolate();config.setClock({date:config.config.dates.film,hour:21.5,light:{...IslandConfig.light,mode:'fixed'}});
     weather.setWeather('clear',{transition:0,reset:true});place.value='meadow';
     I.xiaolou.pose('meadow');views.aim(views.top(.38,.42,1.91),views.top(0,1.42,-3.66),64);
     update(t);sky.meteor(new T.Vector3(-.415,.493,.82),I.paused?.61:0)
    }else{place.value=kind==='home'?'glasshouse':'meadow';lie(place.value)}
    update(t);draw()
  }
  mode.onchange=()=>traveller(mode.value);
  if(q('eye'))el('eye').setAttribute('aria-pressed','true');
  place.onchange=()=>{
   if(mode.value==='photo'&&I.anchors[place.value]){traveller('photo');return}
   stop();el('eye').setAttribute('aria-pressed','false');views.view(place.value);draw()
  }
  el('eye').onclick=()=>{let id=place.value;stop();if(!I.anchors[id])id=place.value='pier';const on=el('eye').getAttribute('aria-pressed')!=='true';el('eye').setAttribute('aria-pressed',on);if(on)views.eye(id);else views.view(id);draw()}
  el('hour').onchange=e=>{if(active||saved||scope)stop();setHour(e.target.value||null);draw()}
  el('weather').value=q('weather')||'clear';if(active)el('trip').value=active.id;
  el('weather').onchange=e=>{if(active||saved||scope)stop();if(state.period==='night'&&e.target.value!=='clear'){el('hour').value='13.4';setHour(13.4);notice('入夜后会放晴，已切换到午后。')}setWeather(e.target.value,{transition:I.paused?0:2.3});draw()}
  function skyTime(){if(state.period!=='night'){el('hour').value='21.5';setHour(21.5)}}
  el('lines').onclick=()=>{
    const on=el('lines').getAttribute('aria-pressed')!=='true';
    if(atlas.value||mode.value==='wish'){sky.setLines(on?(atlas.value?shots.index.get(atlas.value).id:true):false);el('lines').setAttribute('aria-pressed',on);draw();return}
    stop();skyTime();sky.setLines(on);el('lines').setAttribute('aria-pressed',on);
    views.eye('meadow');place.value='meadow';draw()
  }
  el('meteor').onclick=()=>{if(mode.value==='wish'){sky.meteor(new T.Vector3(-.415,.493,.82),I.paused?.61:0);draw();return}if(active||saved)stop();skyTime();if(scope)telescope(null);views.eye('meadow');place.value='meadow';sky.meteor(new T.Vector3(-.33,.71,.64).normalize(),I.paused?.62:0);draw()}
  el('scope').onchange=e=>{let id=e.target.value;stop();if(!id){views.view('telescope');draw();return}
    if(['boat','gull','lighthouse'].includes(id)){setHour(13.4);el('hour').value='13.4'}else skyTime()
    el('scope').value=id;views.view('telescope');place.value='telescope';telescope(id);draw()
  }
  el('trip').onchange=e=>{let id=e.target.value;if(id)play(id).catch(()=>{stop();notice('无法加载此行程，请检查人物模型。')});else{stop();reset();draw()}}
  el('pause').textContent=I.paused?'继续':'暂停';
  el('pause').onclick=()=>{I.paused=!I.paused;el('pause').textContent=I.paused?'继续':'暂停'}
  let down=null
  canvas.onpointerdown=e=>{if(scope){telescope(null);el('scope').value='';draw();return}if(active)return;
   down={x:e.clientX,y:e.clientY,d:new T.Spherical().setFromVector3(camera.position.clone().sub(I.focus)),p:I.focus.clone(),move:e.button>0||e.shiftKey};
   canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{if(!down)return;let x=(e.clientX-down.x)/innerHeight,y=(e.clientY-down.y)/innerHeight,d=down.d.clone();
   if(down.move){I.focus.copy(down.p).add(new T.Vector3(-x,y,0).applyQuaternion(camera.quaternion).multiplyScalar(d.radius))}
   else {d.theta-=x*2.9;d.phi=max(.04,min(PI-.04,d.phi-y*2.7))}
   camera.position.setFromSpherical(d).add(I.focus);camera.lookAt(I.focus);camera.updateMatrixWorld();draw()
  }
  canvas.onpointerup=canvas.onpointercancel=()=>down=null;canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onwheel=e=>{if(active||scope)return;e.preventDefault();let delta=camera.position.clone().sub(I.focus);delta.setLength(max(.39,min(129,delta.length()*Math.exp(e.deltaY*.00086))));camera.position.copy(I.focus).add(delta);draw()}
  canvas.ondblclick=()=>{stop();reset();draw()}
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){stop();reset();draw()}if(e.key.toLowerCase()==='h')el('hide').click()})
 }
 I.ready=(async()=>{
  weather.setWeather(q('weather')||'clear',{transition:0,reset:true});
  update(t);reset();if(q('boat')!==null)I.ferry.seek(+q('boat'),q('return')==='1');
  if(q('lines'))sky.setLines(q('lines')==='1'||q('lines'));
  if(q('roof'))I.glasshouse.setRoof(+q('roof'));
  if(q('figure')){
   const f=q('figure');
   if(f==='boat'||f==='ferry'){await I.xiaolou.load();I.xiaolou.pose('boat');views.boat('seat')}
   else if(I.anchors[f]){await I.xiaolou.load();views.portrait(f)}
  }
  if(q('shot'))await shots.render(q('shot'))
  if(q('xiaolou')==='demo'){
   const start=t;await I.videoExport.begin('journey',{fps:60});I.videoExport.frame(Math.round(start*60));active={id:'journey',frames:7200,elapsed:start};I.paused=q('paused')==='1'
  }
  if(q('play')&&Object.hasOwn(I.videoExport.durations,q('play'))){
   const start=t;await play(q('play'));active.elapsed=start;I.videoExport.frame(Math.round(start*60));I.paused=q('paused')==='1'
  }
  if(debug){let helper=new T.Group();for(let [a,b] of I.nav.edges){const pts=[I.spots[a],I.spots[b]].map(p=>new T.Vector3(...p));helper.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xff895c})))}helper.position.y=.12;scene.add(helper)}
  controls();update(t);draw();I.stats.load=Math.round(performance.now()-initial);request=requestAnimationFrame(running);return I
 })()
})();
