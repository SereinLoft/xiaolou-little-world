'use strict';
(() => {
  if(['shot','eye','figure','xiaolou','cam','fox','koi','cat','crow','sparrow'].some(k=>q.has(k)))return
  const create=tag=>document.createElement(tag)
  const button=create('button'),status=create('span')
  button.textContent=XiaolouConfig.name+'在哪';button.hidden=true
  el('nav').append(button,status)
  const paper=create('dialog'),date=create('time'),words=create('p'),close=create('button')
  close.textContent='收好';close.onclick=()=>paper.close()
  paper.append(date,words,close);document.body.append(paper)
  let entries=[],current=null,parts=[],stamp='',toastUntil=0,busy=false
  const r=ShrineRoute,now=()=>Date.now()
  const live=H.live={
    get outing(){return current},now,poll,
    message(text,seconds=5){status.textContent=text;toastUntil=now()+seconds*1000},
    get plaques(){return entries.length}
  }
  canvas.addEventListener('click',e=>{
    const slot=H.ema.pick(e.clientX,e.clientY)
    if(slot===null||!entries[slot]||H.exporting)return
    const item=entries[slot]
    date.textContent=new Intl.DateTimeFormat('zh-CN',{dateStyle:'long',timeZone:XiaolouConfig.timeZone}).format(item.writtenAt)
    words.textContent=item.text
    paper.showModal()
  })
  button.onclick=()=>{
    if(!demo.live||!hero)return
    if(player.active)player.peek=true
    H.findHer()
  }
  function off(message=XiaolouConfig.name+'回家了'){
    current=null;parts=[];button.hidden=true;H.followDemo=false
    if(demo.live)demo.stop()
    status.textContent=message
  }
  async function poll(){
    if(busy||H.exporting||H.shooting)return
    busy=true
    try{
      const {outingAt}=await import('../world/world.js')
      const {outing:c,message}=await outingAt('shrine',r)
      if(!c)off(message)
      else{
        await demo.load()
        const changed=current?.startedAt!==c.startedAt
        current=c;parts=r.schedule(c)
        demo.live=true;button.hidden=false
        const last=[[c.cat?.at,'三花听见她的脚步声了'],[c.omikuji?.at,XiaolouConfig.name+'抽到了一支'+(c.omikuji?.rank||'签')],
          [c.ema?.at,'她在绘马架上挂了一块新木牌'],...(c.walks||[]).map(w=>[w.at,'她往'+anchors[w.place].label+'走去了'])]
          .filter(a=>a[0]).sort((a,b)=>b[0]-a[0])[0]
        if(changed){status.textContent='';toastUntil=0}
        if(last&&last[0]!==stamp&&(!changed||now()-last[0]<31000))live.message(last[1])
        stamp=last?.[0]
      }
    }catch(e){console.error(e);live.message('暂时看不到'+XiaolouConfig.name+'的位置')}
    finally{busy=false}
  }
  const animate=H.animate
  function step(){
    const t=now()
    if(current&&t>=current.until)off()
    if(!q.has('hour'))H.setHour(r.sunlight(t).hour)
    if(!q.has('weather')&&!q.has('rain')&&!q.has('wet')){
      const w=r.weatherAt(current,t)
      H.setRain(w.rain,w.wet);S.mist=w.mist;S.weather=w.kind;S.after=w.kind==='afterRain'?w.wet:0
    }
    if(current&&t>toastUntil)status.textContent=''
  }
  H.animate=t=>{
    if(!current||H.exporting||H.shooting)return animate(t)
    const time=now(),p=r.sample(parts,time),segment=parts.find(s=>time<s.end)||parts.at(-1)
    const a=anchors[p.anchor],root=hero.root
    const action=p.walking?'walkTo':p.action==='cat'?'petCat':p.action==='draw'?'omikuji':p.action==='ema'?'hangEma':
      p.anchor==='reading'?'read':r.raining(current,time)?'shelter':'rest'
    const sit=(!p.walking&&a?.pose==='sit')?min(ramp(0,1,p.elapsed),ramp(0,1,(segment.end-time)/1000)):0
    let pos=[p.x,p.y,p.z]
    if(sit)pos=blend(pos,a.pos,sit)
    const u=clamp(p.elapsed/((segment.end-segment.start)/1000))
    const phase=p.walking?(time-current.startedAt)*.00072:p.elapsed
    root.visible=true;root.position.set(...pos);root.rotation.y=p.yaw
    demo.location=p.anchor;demo.sitting=sit>.7
    demo.current={...p,loc:p.anchor,action,sitting:demo.sitting}
    const reading=action==='read'
    hero.pose(p.walking?'little-walk':reading?'curious':'idle',phase,sit,action,reading?.54:u)
    demo.props(action,u)
    if(reading)hero.model.rotation.x=.14
    const rendezvous=parts.find(s=>s.action==='cat'||s.rainCat)
    const runIn=rendezvous&&time>=max(current.cat?.at??Infinity,rendezvous.start-12000)&&time<rendezvous.start
    if(runIn){
      if(!touching)H.cat.goTo(rendezvous.to)
      touching=true
    }else if(action==='petCat'){
      if(sit>.6)H.cat.lap(root)
      else H.cat.place([p.x+.32,p.y,p.z+.22],p.yaw,'watch')
      touching=true
    }else if(touching){H.cat.release();touching=false}
  }
  const setup=H.setup
  H.setup=async()=>{
    await setup()
    await poll()
    const update=H.update
    H.update=t=>{if(!H.exporting&&!H.shooting)step();update(t)}
    setInterval(poll,30000)
  }
})()
