// One timeline, UTC milliseconds. No renderer, DOM, wall clock, or process state.
import './layout.js'
import './island-map.js'
import './ferry.js'
import './starsky.js'
const {anchors,spots,pathTo,pathLength,pointAt,tripSeconds}=globalThis.IslandMap
const voyage=globalThis.IslandVoyage, sky=globalThis.Starsky
export {anchors,spots,pathTo,pathLength,tripSeconds}
export const SHELTERS=Object.keys(anchors).filter(k=>anchors[k].shelter)
export const WALK_PLACES=Object.fromEntries(Object.entries(anchors).map(([k,v])=>[v.label,k]))
export const limits=Object.freeze({walk:4,stargaze:3,telescope:3,tidepool:1,shop:2,post:1})
// Order is the order of the six textures on the rack (lower row first).
export const cards=['晴空灯塔','蓝夜流星','夕照灯塔','碧海白鲸','紫夜流星','金海白鲸']
export const items=['金平糖',...cards.map(k=>k+'明信片')]
export const stars=Object.freeze({...Object.fromEntries(sky.ids.map(k=>[sky.catalog[k].name,k])),银河:'milkyway',流星:'meteor',月亮:'moon'})
export const dayTargets={汐见港灯塔:'lighthouse',白波丸:'boat',海鸥:'gull'}
export const nightTargets={月亮:'moon',昴星团:'pleiades',猎户座大星云:'orion',木星:'jupiter',土星:'saturn'}
export const scopes={...dayTargets,...nightTargets}
export const phases=['新月','蛾眉月','上弦','盈凸','满月','亏凸','下弦','残月']
export const phaseIndex=t=>Math.floor((sky.phaseAt(t).angle+22.5)/45)%8
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:globalThis.XiaolouConfig?.timeZone||'UTC',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
export const hhmm=ms=>clock.format(ms)
export function periodAt(ms){
  const h=Number(hhmm(ms).slice(0,2))
  return h>=19||h<6?'night':h>=16?'dusk':'day'
}
export function visible(ms,{lat=globalThis.XiaolouConfig?.lat??35,lon=globalThis.XiaolouConfig?.lon??0}={}){
  return sky.ids.map(id=>({name:sky.catalog[id].name,alt:sky.minAltitude(id,ms,lat,lon)}))
    .filter(x=>x.alt>0).sort((a,b)=>b.alt-a.alt).map(x=>x.name)
}
function random(seed,i){
  let x=(seed+Math.imul(i,0x9e3779b9))>>>0
  x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97)
  return ((x^(x>>>15))>>>0)/2**32
}
export function rainFor({seed,startedAt}){
  const p=random(seed,1)
  return {v:1,initial:periodAt(startedAt)==='night'?'clear':p<.22?'rain':p<.34?'fog':p<.42?'sunshower':'clear'}
}
export const weatherAt=(c,t)=>periodAt(t)==='night'?'clear':(c.weather??rainFor(c)).initial
export const raining=(c,t)=>['rain','sunshower'].includes(weatherAt(c,t))
const minute=60000,speed=.75,cross=tripSeconds*1000,transfer=1300,paths=new Map()
const dock=voyage.pose(1).pos,chair=voyage.seatPosition(1),deck=[chair[0],voyage.deck,dock[2]+.073]
const link=[deck,[dock[0]-.843,voyage.deck,dock[2]],spots.disembark,spots.pier]
const gangway=Math.ceil(pathLength(link)/speed*1000)
function walk(a,b){
  const key=a+'/'+b
  if(!paths.has(key)){
    const route=pathTo(a,b),length=pathLength(route)
    paths.set(key,{route,length,duration:Math.ceil(length/speed*1000)})
  }
  return paths.get(key)
}
const seats=id=>anchors[id].pose==='sit'
const destinations=['shelter','street','shop','postbox','beach','tidepool','lighthouse','stairs','meadow','bench','glasshouse','telescope']
const actionFor={walk:'lookAround',stargaze:'stargaze',telescope:'observe',tidepool:'lookDown',shop:'buy',post:'mail'}
const stayMs={walk:150000,stargaze:180000,telescope:115000,tidepool:92000,shop:37000,post:28000}
const riseMs=1320,sitMs=1460
// Regenerate the suffix from the immutable order log. Never rewrite an earlier
// order, the occupied gangway, or the segment that she has started walking.
export function schedule(c){
  const {startedAt,until,seed}=c
  const first=startedAt+cross+transfer+gangway,last=until-cross-transfer-gangway
  const rows=[]
  let at=startedAt,loc='pier',sitting=false,seq=0
  function add(action,ms,fields={}){
    if(ms<=0)return
    rows.push({start:at,end:at+ms,action,from:loc,to:loc,sitting,...fields})
    at+=ms
  }
  function ramp(returning){
    const route=returning?link.slice().reverse():link,length=pathLength(route)
    add(returning?'board':'disembark',gangway,{route,length,speed:length*1000/gangway,returning,gangway:true})
  }
  function rise(data){
    if(sitting){add('stand',riseMs,data);sitting=false}
  }
  function move(to,data){
    if(to===loc)return
    rise(data)
    const {route,length,duration}=walk(loc,to)
    add('walkTo',duration,{...data,to,route,length,speed:length*1000/duration})
    loc=to
  }
  function sit(data){
    if(!sitting&&seats(loc)){add('sit',sitMs,data);sitting=true}
  }
  function travel(to){
    if(to===loc)return !sitting&&seats(loc)?sitMs:0
    return (sitting?riseMs:0)+walk(loc,to).duration+(seats(to)?sitMs:0)
  }
  const leaveBy=id=>last-walk(id,'pier').duration-(seats(id)?riseMs:0)
  function fill(){
    for(;;){
      const pool=(raining(c,at)?SHELTERS:destinations).filter(id=>id!==loc&&at+travel(id)+20000<=leaveBy(id))
      if(!pool.length)break
      const i=seq++*2+100, id=pool[Math.floor(random(seed,i)*pool.length)]
      move(id);sit()
      const stay=Math.floor((2.6+random(seed,i+1)*3.4)*minute)
      add('lookAround',Math.min(stay,leaveBy(id)-at))
    }
    // Stay at the last shelter until the exact minute of departure.
    const spare=last-at-(sitting?riseMs:0)-walk(loc,'pier').duration
    if(spare>0)add('lookAround',spare)
    rise();move('pier')
    if(at!==last)throw new Error('星岛返航时间异常')
  }
  add('rideBoat',cross,{aboard:true,returning:false,sitting:true})
  add('standBoat',transfer,{aboard:true,returning:false,sitting:true})
  ramp(false);fill()
  for(const [index,op] of (c.actions??[]).entries()){
    if(op.at<startedAt||op.at>=last||!Object.hasOwn(anchors,op.to)||!Object.hasOwn(limits,op.kind))continue
    const when=Math.max(first,op.at,rows.findLast(r=>r.index!=null)?.end??0)
    const k=rows.findIndex(r=>r.end>when)
    if(k<0)continue
    const row=rows[k],saved=rows.splice(k)
    at=row.start;loc=row.from;sitting=row.sitting
    if(when>at){
      if(row.action==='lookAround')add('lookAround',when-at)
      else{
        rows.push(row);at=row.end;loc=row.to
        sitting=row.action==='sit'||(row.sitting&&row.action!=='stand')
      }
    }
    const room=leaveBy(op.to)-at-travel(op.to)
    if(room<(op.kind==='walk'?20000:stayMs[op.kind])){
      rows.splice(k,rows.length-k,...saved)
      continue
    }
    const data={kind:op.kind,index}
    move(op.to,data);sit(data)
    add(actionFor[op.kind],Math.min(stayMs[op.kind],room),{...data,visit:true})
    seq=1000*(index+1);fill()
  }
  // A rejected final order may have left the scratch cursor in the middle.
  at=last;loc='pier';sitting=false
  ramp(true)
  add('sitBoat',transfer,{aboard:true,returning:true})
  add('rideBoat',cross,{aboard:true,returning:true,sitting:true})
  return rows
}
const blend=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t)
export function sample(rows,ms){
  const r=rows.find(v=>ms<v.end)??rows.at(-1)
  const walking=r.action==='walkTo',elapsed=Math.max(0,Math.min(ms,r.end)-r.start)/1000
  const progress=elapsed*1000/(r.end-r.start),u=progress*progress*(3-2*progress)
  let pos
  if(r.action==='rideBoat')pos=voyage.seatPosition(progress,r.returning)
  else if(r.aboard)pos=blend(chair,deck,r.returning?1-u:u)
  else if(r.route)pos=pointAt(r.route,r.speed*elapsed).pos
  else if(r.action==='stand'||r.action==='sit')pos=blend(spots[r.from],anchors[r.from].pos,r.action==='sit'?u:1-u)
  else pos=r.sitting?anchors[r.from].pos:spots[r.from]
  // Quantise sub-micrometre differences in trigonometry across JS runtimes.
  return {...r,pos:pos.map(v=>Math.round(v*1e7)/1e7),walking,stop:walking?r.to:r.from,elapsed,progress}
}
export function activity(c,r,now){
  const label=anchors[r.stop].label, op=r.visit&&c.actions?.[r.index]
  if(r.aboard)return r.returning?'坐船返回汐见港':'从汐见港坐船去星岛'
  if(r.gangway)return r.returning?'从星岛码头上船':'从渡船走上星岛码头'
  if(r.walking)return '正往'+label+'走'
  if(op?.kind==='stargaze')return '在'+label+'看'+op.target
  if(op?.kind==='telescope')return '在天文望远镜前看'+op.target
  if(op?.kind==='shop')return '在星砂商店挑'+op.item
  if(op?.kind==='post')return '在红邮筒前寄明信片'
  if(op?.kind==='tidepool')return '蹲在礁石潮池边看海星和寄居蟹'
  if(raining(c,now)&&anchors[r.stop].shelter)return '在'+label+'躲雨'
  return '在'+label+(r.sitting&&r.action!=='stand'?'坐着':'看风景')
}
export function summary(c,endedAt){
  const rows=schedule(c).filter(r=>r.start<endedAt&&!r.aboard&&!r.gangway)
  const stops=[...new Set(rows.filter(r=>!r.route).map(r=>r.from))]
  if(rows.length&&!stops.includes('pier'))stops.unshift('pier')
  const done=rows.filter(r=>r.visit).map(r=>c.actions[r.index])
  const values=(kind,key)=>done.filter(o=>o.kind===kind).map(o=>o[key])
  // A confirmed letter is deliverable even if room_come_home cuts the walk short.
  const bought=values('shop','item')
  if(c.postcard&&!bought.includes(c.postcard.item))bought.push(c.postcard.item)
  return {place:'island',startedAt:c.startedAt,endedAt,stops,visited:stops.map(k=>anchors[k].label),
    stars:values('stargaze','target'),scope:values('telescope','target'),bought,
    posted:!!c.postcard||done.some(o=>o.kind==='post'),rained:raining(c,c.startedAt),
    ...(c.photo&&{photo:c.photo,photos:c.photos}),...(c.visits&&{visits:c.visits})}
}
export function describe(h){
  const facts=[h.visited?.length?'去了'+h.visited.join('、'):'坐船看海']
  if(h.stars?.length)facts.push('在山顶看了'+h.stars.join('、'))
  if(h.scope?.length)facts.push('用望远镜看了'+h.scope.join('、'))
  if(h.bought?.length)facts.push('买了'+h.bought.join('、'))
  facts.push(h.posted?'寄出了明信片':'没寄明信片',h.rained?'路上下过雨':'一路没下雨')
  return facts.join('，')
}

// The caller checks credentials before any text reaches this module. The public
// timeline never contains the message itself.
export function request(c,kind,args,now,location){
  const ops=c.actions??[],index=ops.length,n=ops.filter(op=>op.kind===kind).length
  if(!Object.hasOwn(limits,kind))throw new Error('未知的星岛操作')
  if(n>=limits[kind])throw new Error({
    walk:'这趟已改过四次路了。',stargaze:'这趟已认过三次星了。',telescope:'这趟已用过三次望远镜了。',
    tidepool:'这趟已去过潮池了。',shop:'这趟已买过两次东西了。',post:'这趟已经寄过一张明信片了。'
  }[kind])
  const to={walk:WALK_PLACES[args.place],stargaze:random(c.seed,300+n)<.5?'bench':'meadow',
    telescope:'telescope',tidepool:'tidepool',shop:'shop',post:'postbox'}[kind]
  if(!Object.hasOwn(anchors,to))throw new Error('请选星岛上的地点。')
  const op={kind,at:now,to},label=anchors[to].label
  const night=periodAt(now)==='night'
  if(kind==='shop'){
    if(!items.includes(args.item))throw new Error('请选商店架上的一种。')
    op.item=args.item
  }
  if(kind==='post'){
    const card=ops.findLast(a=>a.kind==='shop'&&items.indexOf(a.item)>0)
    if(!card)throw new Error('手里还没有明信片，星砂商店的木架上有六种。')
    op.item=card.item
  }
  if(kind==='stargaze'&&!night)throw new Error('星星还没出来，等天黑了再看吧。')
  if(raining(c,now)&&!anchors[to].shelter)
    throw new Error('还在下雨，可以去'+SHELTERS.map(k=>anchors[k].label).join('、')+'避雨。')
  const actions=[...ops,op]
  const stay=schedule({...c,actions}).find(r=>r.index===index&&r.visit)
  if(!stay)throw new Error('还要赶回星岛码头坐船，这趟来不及了。')
  if(raining(c,stay.start)&&!anchors[to].shelter)throw new Error('到那里时还在下雨，先去檐下避雨吧。')
  if(kind==='stargaze'||kind==='telescope'){
    const sets=kind==='stargaze'?stars:night?nightTargets:dayTargets
    if(args.target!==undefined&&!Object.hasOwn(sets,args.target))throw new Error('现在可以看'+Object.keys(sets).join('、')+'。')
    if(kind==='telescope'&&!night&&periodAt(stay.end-1)==='night')throw new Error('到望远镜前就要天黑了，等入夜再挑目标吧。')
    const visibleNow=visible(now,location),onSite=visible(stay.start,location),atEnd=visible(stay.end-1,location)
    const options=visibleNow.filter(name=>onSite.includes(name)&&atEnd.includes(name))
    const targets=kind==='stargaze'?options:Object.keys(sets).filter(x=>x!=='月亮'||phaseIndex(stay.start)!==0)
    const target=args.target??targets[Math.floor(random(c.seed,417+n)*targets.length)]
    if(kind==='stargaze'&&sky.ids.includes(stars[target])&&!options.includes(target)){
      const reason=visibleNow.includes(target)?'到山顶时会有星星落到地平线下':'现在在地平线下'
      throw new Error(target+reason+'。可以看'+options.slice(0,3).join('、')+'。')
    }
    if(target==='月亮'&&(!phaseIndex(now)||!phaseIndex(stay.start)))throw new Error('今晚是新月，看不到月亮。')
    op.target=target
  }
  const target=op.target
  const scene={
    walk:'沿路走到'+label+(raining(c,stay.start)?'，檐下听得见雨声。':'，在那里停一会儿。'),
    stargaze:'去'+label+'看'+target+'，山下是海。',
    telescope:'到玻璃观星屋，透过天文望远镜看'+target+'。',
    tidepool:'去礁石潮池，海星贴在石壁上，寄居蟹从海玻璃旁爬过。',
    shop:'在星砂商店买'+op.item+'。'+(op.item==='金平糖'?'糖粒装在小袋里。':'纸边留着一圈米白。'),
    post:'把写好的'+op.item+'投进红邮筒，回家时会放在书桌上。'
  }[kind]
  c.actions=actions
  return {text:scene+hhmm(c.until)+' 回家。',event:'星岛行程：'+scene,id:c.seed+'/island/'+index}
}
