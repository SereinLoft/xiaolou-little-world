// A spectator joins her outing as it is now. Explicit album and camera links
// are independent of it.
const I=window.I
if(!['cam','eye','figure','paused','t','weather','hour','date','tz','lat','lon','seed','play','shot','still','debug','boat','xiaolou','lines','roof'].some(k=>I.params.has(k))){
  await I.ready
  const route=await import('./island-route.js')
  const {outingAt}=await import('../world/world.js')
  const el=id=>document.getElementById(id),find=el('find'),presence=el('presence'),x=I.xiaolou
  document.body.classList.add('live')
  el('passage').hidden=false
  let rows=[],current=null,signature='',origin=0,busy=false,following=false
  let weather=null,row=null,actor=null,star=null,lines=false
  let last=null,shownAt=0
  const now=()=>Date.now()
  function follow(on){
    following=!!(current&&on)
    find.textContent=following?'自由看岛':XiaolouConfig.name+'在哪'
    find.setAttribute('aria-pressed',String(following))
    last=null
  }
  function hide(message){
    if(current){x.stop();I.ferry.reset();I.glasshouse.setRoof(0);I.sky.setLines(false);I.sky.clearMeteor()}
    if(following)I.reset()
    current=null;row=null;signature='';rows=[];star=null
    follow(false);find.hidden=true;presence.textContent=message
  }
  function bind(t,ms){
    origin=t-(ms-current.startedAt)/1000
    const timeline=rows.map(r=>({...r,loc:r.from,at:origin+(r.start-current.startedAt)/1000,seconds:(r.end-r.start)/1000}))
    x.follow({timeline,start:origin,seconds:(current.until-current.startedAt)/1000})
    I.ferry.seek(1)
  }
  async function poll(){
    if(busy)return
    busy=true
    try{
      const {outing:out,message}=await outingAt('island',route)
      if(!out){hide(message);return}
      const key=JSON.stringify([out.startedAt,out.seed,out.until,out.weather,out.actions])
      if(key!==signature){
        await x.load()
        rows=route.schedule(out);current=out;signature=key
        bind(I.getState().t,now())
      }
      find.hidden=false
    }catch(e){
      console.error(e)
      if(!current)hide('暂时看不到'+XiaolouConfig.name+'的位置')
    }finally{busy=false}
  }
  function before(t){
    const ms=now()
    if(current&&ms>=current.until)hide(XiaolouConfig.name+'坐船回家了')
    const next=current?route.weatherAt(current,ms):'clear'
    if(weather!==next){I.weather.setWeather(next,{transition:0,reset:!weather});weather=next}
    if(!current)return
    if(!x.live||x.schedule?.start!==origin||Math.abs(t-origin-(ms-current.startedAt)/1000)>.25)bind(t,ms)
    row=route.sample(rows,ms)
    const op=row.visit&&current.actions[row.index]
    const label=route.activity(current,row,ms)+' · '+route.hhmm(current.until)+' 回家'
    if(presence.textContent!==label)presence.textContent=label
    const target=op?.kind==='stargaze'?route.stars[op.target]:null
    if(target!==star){
      star=target;I.sky.clearMeteor()
      if(star==='meteor')I.sky.meteor(new THREE.Vector3(-.42,.69,.6).normalize(),.12)
      I.sky.setLines(Starsky.ids.includes(star)?star:lines)
    }
    I.glasshouse.setRoof(op?.kind==='telescope'?Math.min(1,row.elapsed/2,(row.end-ms)/2000):0)
  }
  const V=(...a)=>new THREE.Vector3(...a)
  function after(t){
    if(!following||!current||!row||!x.current)return
    actor=x.current
    const p=V(...actor.pos),loc=row.stop,seat=I.anchors[loc]
    let eye,aim,fov,mode
    if(row.aboard&&row.action==='rideBoat'){
      const boat=I.ferry.group
      eye=boat.localToWorld(V(-.456,2.152,.47));aim=boat.localToWorld(V(.334,1.805,-.92));fov=55;mode='boat'
    }else if(row.gangway||row.aboard){
      eye=V(-7.45,3.49,30.88);aim=p.clone().add(V(0,.47,0));fov=48;mode='dock'
    }else if(row.walking){
      const inside=I.anchors[row.from]?.indoor||seat.indoor
      const door=V(...I.spots.telescope)
      if(inside&&p.distanceTo(door)<2.35){
        eye=V(...I.room(1.7,1.32,1.57));aim=p.clone().add(V(0,.52,0));fov=62;mode='inside'
      }else{
        const theta=actor.yaw+2.58
        eye=p.clone().add(V(Math.sin(theta)*2.8,1.98,Math.cos(theta)*2.8))
        aim=p.clone().add(V(0,.59,0));fov=49;mode='walking'
      }
    }else{
      const [theta,dist,h,pan=0]=loc==='shelter'?[.90,2.58,1.06,-.27]:I.cameras.portraits[loc],a=V(...seat.pos)
      eye=a.clone().add(V(Math.sin(theta)*dist,h,Math.cos(theta)*dist))
      aim=p.clone().add(V(Math.cos(theta)*pan,actor.sitting?.27:.55,-Math.sin(theta)*pan))
      fov=2*Math.atan((seat.pose==='sit'?.88:.98)/dist)*180/Math.PI;mode=loc
    }
    if(mode===last&&mode!=='boat'){
      const k=1-Math.exp(-Math.max(0,t-shownAt)*(mode==='boat'?26:9))
      eye=I.camera.position.clone().lerp(eye,k);aim=I.focus.clone().lerp(aim,k)
    }
    last=mode;shownAt=t
    I.cameras.aim(eye,aim,fov)
  }
  find.onclick=()=>{follow(!following);if(following)after(I.getState().t)}
  for(const ev of ['pointerdown','wheel','dblclick'])I.canvas.addEventListener(ev,()=>follow(false),{passive:true})
  document.addEventListener('keydown',e=>{if(e.key==='Escape')follow(false)})
  el('place').onchange=()=>{follow(false);el('eye').setAttribute('aria-pressed','false');I.cam(el('place').value)}
  el('eye').onclick=()=>{
    follow(false)
    const id=I.anchors[el('place').value]?el('place').value:'pier',on=el('eye').getAttribute('aria-pressed')!=='true'
    el('place').value=id;el('eye').setAttribute('aria-pressed',String(on))
    if(on)I.eye(id);else I.cam(id)
  }
  el('lines').onclick=()=>{
    if(I.getState().period!=='night'){const tip=el('notice');tip.hidden=false;tip.textContent='天黑后可以看星座连线';clearTimeout(tip.timer);tip.timer=setTimeout(()=>tip.hidden=true,2400);return}
    lines=!lines;el('lines').setAttribute('aria-pressed',String(lines));I.sky.setLines(lines)
  }
  I.port={before,after,poll,date:()=>new Date(now()),get route(){return rows},get outing(){return current},get following(){return following}}
  try{
    const geo=XiaolouConfig
    I.setClock({timeZone:geo.timeZone,lat:geo.lat,lon:geo.lon,date:null,hour:null,light:'fixed'})
  }catch{presence.textContent='地点设置暂时不可用'}
  await poll();before(I.getState().t);I.update();I.reset();I.draw()
  setInterval(poll,5000)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)void poll()})
}
