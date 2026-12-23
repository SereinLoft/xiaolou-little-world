'use strict';
globalThis.ShrineRoute = (() => {
  const {anchors,nav,walkMeta,length3,floorAt}=globalThis.ShrineMap
  const xyz=nav.points
  const points=Object.fromEntries(Object.entries(xyz).map(([k,[x,,z]])=>[k,[x,z]]))
  const edges=new Map(Object.keys(points).map(k=>[k,[]]))
  for(const [a,b] of nav.edges){ edges.get(a).push(b); edges.get(b).push(a) }
  const interior=new Set(Object.keys(points).filter(k=>xyz[k][0]<-5.3 && xyz[k][2]<-1.55))
  const CAT_MS=360000
  const entrance=c=>(c.seed>>>0)%2?'stairsTop':'gate'
  const paths=new Map()
  function pathTo(from,to){
    const key=from+'>'+to
    if(!paths.has(key)){
      const queue=[[from]],seen=new Set([from])
      for(const route of queue){
        const last=route.at(-1)
        if(last===to){paths.set(key,route.slice(1));break}
        for(const k of edges.get(last))if(!seen.has(k)){seen.add(k);queue.push([...route,k])}
      }
    }
    return paths.get(key)
  }
  function visitsFor(c){
    let s=(c.seed^0x3adc5f1)>>>0
    const rand=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296
    const choices=Object.keys(anchors).filter(k=>k!==entrance(c)&&!k.startsWith('cat'))
    for(let i=choices.length-1;i>0;i--){
      const j=Math.floor(rand()*(i+1))
      ;[choices[i],choices[j]]=[choices[j],choices[i]]
    }
    return choices.slice(0,5+Math.floor(rand()*3))
  }
  function legs(from,visits,returning=false){
    const parts=[]
    for(const [index,stop] of visits.entries()){
      for(const to of pathTo(from,stop)){
        const speed=walkMeta[from+'>'+to].indoor?.55:.78
        parts.push({from,to,ms:length3(xyz[from],xyz[to])*1000/speed})
        from=to
      }
      if(!returning||index<visits.length-1)parts.push({from,to:from})
    }
    return parts
  }
  const walkTime=parts=>parts.reduce((n,p)=>n+(p.ms??0),0)
  function timed(parts,start,dwell){
    return parts.map(p=>{
      const end=start+(p.ms??dwell)
      const result={...p,start,end}
      start=end
      return result
    })
  }
  // shrine_walk_to: the places she can ask for, and how long she stays once there (like the cat's visit).
  const WALK_PLACES={'社殿前':'shrine','手水舍':'temizuya','银杏长椅':'bench','小红桥':'bridge','圆池':'pond',
    '檐廊':'engawa','枯山水':'dry','画室观星球':'orrery','画室读书角':'reading','稻荷小祠':'inari','石阶顶':'stairsTop','庭门':'gate'}
  const WALK_MS=360000

  function tail(from,visits,until,start,exit){
    for(;;){
      const rest=legs(from,[...visits,exit],true)
      const free=until-start-walkTime(rest)
      if(free>=0){
        if(!visits.length && free>0)rest.unshift({from,to:from,ms:free})
        const parts=timed(rest,start,visits.length?free/visits.length:0)
        if(parts.length)parts.at(-1).end=until
        return parts
      }
      if(!visits.length)return null
      visits.pop()
    }
  }
  // Finish the active edge, preserve the prefix, drop future stops from the end.
  function detour(base,c,at,spotFor,stay,mark){
    const {startedAt,until}=c
    const lastDwell=base.findLast(p=>p.from===p.to)
    if(!(at>=startedAt && at<lastDwell?.end)) return null
    const i=base.findIndex(p=>at<p.end), active=base[i]
    const prefix=base.slice(0,i), walking=active.from!==active.to
    if(walking || at>active.start) prefix.push(walking?active:{...active,end:at})
    const depart=walking?active.end:at
    const spot=spotFor(sample(base,at),active.to,active)
    const way=legs(active.to,[spot])
    const approach=timed(way,depart,typeof stay==='function'?stay(depart+walkTime(way)):stay)
    if(mark) approach[approach.length-1]={...approach.at(-1),...mark}
    const remaining=base.slice(i+1).filter(p=>p.from===p.to && !p.walk && !p.rain && !p.action && !p.rainCat && p.to!==spot).map(p=>p.to)
    const start=approach.at(-1).end

    const rest=tail(spot,remaining,until,start,entrance(c))
    return rest && [...prefix,...approach,...rest]
  }
  const catSpot=position=>position.z < -3 && position.x< -5.9?'catIndoor':'catEngawa'
  const RAIN_MIN_OUTING=30*60000, RAIN_CHANCE=.25
  // Solar declination and equation of time (fractional-year approximation).
  const localClock=new Intl.DateTimeFormat('en-GB',{timeZone:globalThis.XiaolouConfig?.timeZone||'UTC',hourCycle:'h23',
    year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'})
  function sunlight(now){
    const d=Object.fromEntries(localClock.formatToParts(now).map(p=>[p.type,Number(p.value)]))
    const midnight=Date.UTC(d.year,d.month-1,d.day)
    const local=d.hour*60+d.minute+d.second/60
    const offset=Math.round((midnight-now)/60000+local)
    const rad=Math.PI/180,lat=(globalThis.XiaolouConfig?.lat??35)*rad
    const a=2*Math.PI*(midnight-Date.UTC(d.year,0,1))/(Date.UTC(d.year+1,0,1)-Date.UTC(d.year,0,1))
    const {sin,cos,acos}=Math
    const eq=229.18*(.000075+.001868*cos(a)-.032077*sin(a)-.014615*cos(2*a)-.040849*sin(2*a))
    const dec=.006918-.399912*cos(a)+.070257*sin(a)-.006758*cos(2*a)+.000907*sin(2*a)-.002697*cos(3*a)+.00148*sin(3*a)
    const half=4*acos((cos(90.833*rad)-sin(lat)*sin(dec))/(cos(lat)*cos(dec)))/rad
    const noon=720+offset-4*(globalThis.XiaolouConfig?.lon??-.0005)-eq,rise=noon-half,set=noon+half
    // Map the real day's moving landmarks into the scene's lighting curve.
    const keys=[[0,0,'night'],[rise-35,6.5,'dawn'],[rise+40,8.65,'day'],[noon+30,13,'afternoon'],
      [set-50,15.35,'dusk'],[set+12,16.95,'blue'],[set+52,18,'night'],[1440,24]]
    const i=keys.findIndex(k=>k[0]>local),[x,y,phase]=keys[i-1],[u,v]=keys[i]
    return {phase,hour:y+(v-y)*(local-x)/(u-x),local,rise,set,offset}
  }
  function rainFor({seed,startedAt,until}){
    const w={v:2,kind:'clear'}
    const morning=sunlight(startedAt).local<660
    const eligible=until-startedAt>=RAIN_MIN_OUTING


    // its own stream (not the route's): a mixed seed, then three draws
    let s=(Math.imul((seed>>>0)^0x9e3779b9,0x85ebca6b)^0x5bd1e995)>>>0
    const rand=()=>{ s=(s+0x6d2b79f5)>>>0; let t=Math.imul(s^(s>>>15),1|s); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/2**32 }
    const draw=rand()
    if(!eligible||draw>=RAIN_CHANCE){
      if(morning && draw<(eligible?RAIN_CHANCE:0)+.30)
        return {...w,kind:'mist',mistEnd:startedAt+Math.round((20+20*rand())*60000)}
      return w
    }
    let rainStart=Math.round(startedAt+(until-startedAt)*(.35+.25*rand()))
    const lasts=Math.round((8+4*rand())*60000)
    // Over in time for her to wait it out and still walk home from the farthest shelter (a minute to spare):
    // on a short outing the shower comes a little earlier (still past 35%).
    const back=Math.max(...SHELTERS.map(s=>walkTime(legs(s,[entrance({seed})],true))))+60000
    rainStart=Math.min(rainStart,Math.floor(until-back-lasts))
    return {...w,kind:'shower',rainStart,rainEnd:rainStart+lasts}
  }
  const rainOf=outing=>{ const w=outing?.weather; return [1,2].includes(w?.v) && Number.isFinite(w.rainStart) && Number.isFinite(w.rainEnd) && w.rainEnd>w.rainStart ? w : null }
  // 1 while it rains (40 s fade in, 60 s fade out after it stops), 0 otherwise.
  function rainLevel(outing,now){
    const w=rainOf(outing); if(!w || now<w.rainStart || now>=w.rainEnd+60000) return 0
    return now<w.rainEnd ? Math.min(1,(now-w.rainStart)/40000) : Math.max(0,1-(now-w.rainEnd)/60000)
  }
  // Wet ground: wetting over the first 90 s, drying over 4 minutes after the rain stops.
  function wetLevel(outing,now){
    const w=rainOf(outing); if(!w || now<w.rainStart) return 0
    return now<w.rainEnd ? Math.min(1,(now-w.rainStart)/90000) : Math.max(0,1-(now-w.rainEnd)/240000)
  }
  const raining=(outing,now)=>{ const w=rainOf(outing); return Boolean(w && now>=w.rainStart && now<w.rainEnd) }

  function weatherAt(c,now){
    const w=c?.weather,r=rainOf(c)
    const f=w?.v===2&&w.kind==='mist'&&now>=c.startedAt?Math.max(0,(w.mistEnd-now)/(w.mistEnd-c.startedAt)):0
    const mist=f*f*(3-2*f)
    const kind=mist?'mist':raining(c,now)?'shower':r&&now>=r.rainEnd&&now<r.rainEnd+300000?'afterRain':'clear'
    return {kind,mist,rain:rainLevel(c,now),wet:mist*.27||wetLevel(c,now)}
  }
  const SHELTERS=Object.keys(anchors).filter(k=>anchors[k].shelter)
  // shrine_walk_to 社殿前 / 手水舍 in the rain: in under that roof.
  const SHELTER_FOR={shrine:'haidenEave',temizuya:'temizuEave'}
  const COVERED=new Set([...SHELTERS,'catEngawa','catIndoor'])
  function nearestShelter(from){
    if(COVERED.has(from)) return from
    let best=null,ms=Infinity
    for(const s of SHELTERS){ const t=walkTime(legs(from,[s])); if(t<ms){ms=t;best=s} }
    return best
  }
  // The cat in the rain comes to her shelter: onto the deck by the engawa, to the tea corner in the studio; at the
  // haiden or the temizuya it runs over and stays at her feet there.
  const rainCatSpot=shelter=>shelter==='engawa'||shelter==='catEngawa'?'catEngawa':
    ['reading','orrery','catIndoor'].includes(shelter)?'catIndoor':shelter
  // Detours apply in time order: the cat's visit and each walk (outing.walks: [{at, place}], place a WALK_PLACES id).
  // A detour that no longer fits leaves the route as it was. With neither, the base route is returned untouched.

  function schedule(outing){
    const {startedAt,until,cat}=outing,exit=entrance(outing)
    let route=tail(exit,visitsFor(outing),until,startedAt,exit)
    if(!route?.length)return [{from:exit,to:exit,start:startedAt,end:until}]
    const events=[], rain=rainOf(outing)
    const inRain=at=>Boolean(rain && at>=rain.rainStart && at<rain.rainEnd)
    // Under cover at least until the rain stops (and never shorter than the usual stay).
    const sheltered=ms=>rain?arrive=>Math.max(ms,rain.rainEnd-arrive):ms
    // At the start of the rain she goes to the nearest shelter (or stays where she is if she is under one) and
    // waits there until it stops; then the route goes on, stops dropped from the end, home on time.
    if(rain) events.push({at:rain.rainStart,spotFor:(p,from,part)=>nearestShelter(part.from===part.to?part.to:from),
      stay:arrive=>Math.max(60000,rain.rainEnd-arrive),mark:{rain:rain.rainStart}})
    if(cat) events.push(inRain(cat.at)
      ? {at:cat.at,spotFor:(p,from)=>rainCatSpot(nearestShelter(from)),stay:sheltered(CAT_MS),mark:{rainCat:true}}
      : {at:cat.at,spotFor:catSpot,stay:CAT_MS,mark:{action:'cat'}})
    for(const [n,w] of (Array.isArray(outing.walks)?outing.walks:[]).entries())
      if(Object.values(WALK_PLACES).includes(w?.place)) events.push({at:w.at,spotFor:()=>inRain(w.at)?SHELTER_FOR[w.place]??w.place:w.place,stay:inRain(w.at)?sheltered(WALK_MS):WALK_MS,mark:{walk:w.at,walkIndex:n}})

    for(const [action,item,spot] of [['draw',outing.omikuji,'shrine'],['ema',outing.ema,'wishes']]){
      if(Number.isFinite(item?.at))events.push({at:item.at,spotFor:()=>inRain(item.at)?'haidenEave':spot,
        stay:inRain(item.at)?sheltered(45000):45000,mark:{action}})
    }
    // Equal times keep this order (sort is stable): the rain, then the cat, then walks.
    for(const pause of outing.together||[]){
      events.push({at:pause.from,pause})
      const resume=minEnd(pause,until)
      if(inRain(resume)&&resume>pause.from){
        const shower=events.find(e=>e.mark?.rain)
        if(shower)events.push({...shower,at:resume})
      }
    }
    events.sort((a,b)=>a.at-b.at)
    for(const e of events){
      if(e.pause){
      const pause=e.pause
      if(!anchors[pause.anchor])continue
      const from=pause.from,to=minEnd(pause,until)
      if(to<=from)continue
      const prefix=route.filter(p=>p.end<=from)
      const current=route.find(p=>p.start<from&&p.end>from)
      if(current)prefix.push({...current,end:from,originalEnd:current.end})
      const remaining=route.filter(p=>p.from===p.to&&p.start>to&&!p.action&&!p.rain).map(p=>p.to)
      const rest=tail(pause.anchor,remaining,until,to,exit)
      if(rest)route=[...prefix,{from:pause.anchor,to:pause.anchor,start:from,end:to,action:'together',kind:pause.kind},...rest]
      continue
      }
      let at=e.at
      if(outing.together?.some(p=>p.from<=at&&at<minEnd(p,until)))continue
      if(e.mark?.rain){
        // With the cat on her lap, or on her way to it (the deck and the tea corner are both under cover), when it
        // starts to rain: the cat stays its time, and she keeps sitting there until the rain stops (no rain stop
        // at all if it is over by then).
        const lap=cat && cat.at<=at && route.find(p=>p.from===p.to && at<p.end && (p.to==='catEngawa'||p.to==='catIndoor') && !p.rain && !p.rainCat)
        if(lap){ if(lap.end>=rain.rainEnd) continue; at=lap.end-1 }
      }
      route=detour(route,outing,at,e.spotFor,e.stay,e.mark)??route
    }
    return route
  }
  function minEnd(p,until){return Math.min(p.to??until-95000,until-95000)}
  function sample(parts,now){
    const p=parts.find(a=>now<a.end)||parts.at(-1)
    const [ax,ay,az]=xyz[p.from], [bx,by,bz]=xyz[p.to]
    const t=Math.max(0,Math.min(1,(now-p.start)/((p.originalEnd??p.end)-p.start)||0))
    const x=ax+(bx-ax)*t,z=az+(bz-az)*t,walking=p.from!==p.to && t<1
    const seat=anchors[p.to]
    const cat=!walking&&(p.action==='cat'||p.rainCat)
    const stop=cat?'cat':p.to==='wishes'?'shrine':p.to
    return {x,y:floorAt(x,z),z,stop,anchor:p.to,walking,
      yaw:walking?Number(Math.atan2(bx-ax,bz-az).toFixed(12)):seat?.yaw??Math.PI,
      elapsed:(now-p.start)/1000,action:walking?'walk':cat?'cat':p.action||seat?.pose||'stand',...(p.kind&&{kind:p.kind}),
      ...(p.rain&&!walking&&{rain:true})}
  }
  const pondYaw=(x,z,pond,faceYaw)=>Math.atan2(pond.x-x,pond.z-z)-faceYaw
  return {sunlight,weatherAt,entrance,schedule,sample,points,pondYaw,interior,WALK_PLACES,WALK_MS,CAT_MS,edges,
    rainFor,rainOf,rainLevel,wetLevel,raining,SHELTERS,SHELTER_FOR,nearestShelter,RAIN_CHANCE,RAIN_MIN_OUTING}
})()
