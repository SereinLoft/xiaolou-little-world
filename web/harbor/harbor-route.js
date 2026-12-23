// Node and the browser use exactly the same absolute timestamps and walking paths.
import './harbor-map.js'
const {anchors,spots,pathTo,pathLength,pointAt,roll,SPECIES,tripSeconds}=globalThis.HarborMap
export {anchors,spots,pathTo,pathLength,roll,SPECIES,tripSeconds}
export const SHELTERS=Object.keys(anchors).filter(id=>anchors[id].shelter)
export const WALK_PLACES=Object.fromEntries(Object.entries(anchors).map(([id,a])=>[a.label,id]))
export const limits={walk:4,boat:1,fish:2,vending:1,cat:1}
const minute=60000, speed=.718
function random(seed,i){
  let x=(seed+Math.imul(i,0x9e3779b9))>>>0
  x=Math.imul(x^(x>>>16),0x21f0aaad); x=Math.imul(x^(x>>>15),0x735a2d97)
  return ((x^(x>>>15))>>>0)/2**32
}
export function rainFor({seed,startedAt,until}){
  const pick=i=>random(seed,i), duration=until-startedAt, n=pick(1)
  const initial=n<.45?'sunshower':n<.7?'clear':n<.85?'rain':'fog'
  const w={v:1,initial}
  if(duration>=30*minute && pick(2)<.25){
    w.changeAt=startedAt+Math.floor((.27+.28*pick(3))*duration)
    w.during=initial==='rain'?'fog':'rain'
    w.end=w.changeAt+Math.floor((8+4*pick(4))*minute)
    w.after='clear'
  }
  return w
}
export function weatherAt(c,ms){
  const w=c.weather??rainFor(c)
  return ms>=w.end?w.after:ms>=w.changeAt?w.during:w.initial
}
export const raining=(c,t)=>['sunshower','rain'].includes(weatherAt(c,t))
export const catchSeed=(seed,i)=>(seed+137*(1+i))>>>0
export function fishing(seed,i){
  const species=roll(catchSeed(seed,i))
  return {species,catchName:SPECIES.find(s=>s.id===species).name,seconds:480+Math.floor(random(seed,41+i)*241)}
}
const paths=new Map()
function walk(a,b){
  const key=a+'/'+b
  if(!paths.has(key)){
    const route=pathTo(a,b),length=pathLength(route)
    paths.set(key,{route,length,duration:Math.ceil(length/speed*1000)})
  }
  return paths.get(key)
}
// All durations are in milliseconds. Keep the segment she is walking on and any
// accepted activities. Only spontaneous idle time and later stops can be trimmed.
export function schedule(c){
  const {startedAt,until,seed}=c,w=c.weather??rainFor(c)
  const list=[],choices=['steps','waiting','warehouse','sampan','boarding','hillView','vending','bollards','tetrapods','slipway','pierTip']
  let at=startedAt, loc='entry', sitting=false, seq=0
  function add(action,duration,data={}){
    if(duration<=0)return
    list.push({start:at,end:at+duration,action,from:loc,to:loc,sitting,...data})
    at+=duration
  }
  function rise(data){if(sitting){add('stand',928,data);sitting=false}}
  function move(to,data){
    rise(data)
    if(to===loc)return
    const {route,length,duration}=walk(loc,to)
    add('walkTo',duration,{...data,to,route,length,speed:length*1000/duration})
    loc=to
  }
  function sit(data){
    if(!sitting){add('sit',1073,data);sitting=true}
  }
  const back=()=>walk(loc,'entry').duration+(sitting?928:0)
  function fill(){
    while(at<until){
      const heavy=weatherAt(c,at)==='rain'
      const stopBy=heavy?(w.initial==='rain'?w.changeAt:w.end):w.during==='rain'&&at<w.changeAt?w.changeAt:null
      const d=seq++*2+100
      const n=random(seed,d),choicesNow=heavy?SHELTERS:choices
      let id=choicesNow[Math.floor(n*choicesNow.length)]
      if(id===loc)id=choicesNow[(choicesNow.indexOf(id)+1)%choicesNow.length]
      let stay=heavy?Math.floor((6+random(seed,d+1)*3)*minute):Math.floor((3+random(seed,d+1)*4)*minute)
      const seats=anchors[id].pose==='sit'
      const leave=at+(sitting?928:0)+walk(loc,id).duration+(seats?1073:0)
      const last=until-walk(id,'entry').duration-(seats?928:0)-2500
      if(leave+18000>last)break
      if(stopBy && stopBy>at && stopBy<leave+18000){
        add('lookAround',Math.min(stopBy-at,until-back()-500))
        if(at+back()+500>=until)break
        continue
      }
      move(id)
      if(seats)sit()
      add('lookAround',Math.min(stay,last-at,stopBy>at?stopBy-at:Infinity))
    }
    move('entry');add('rest',until-at)
  }
  fill()
  for(const [index,op] of (c.actions??[]).entries()){
    if(op.at<startedAt||op.at>=until||!Object.hasOwn(anchors,op.to)||!Object.hasOwn(limits,op.kind))continue
    const last=list.findLast(row=>row.index!=null)
    const when=Math.max(op.at,last?.end??startedAt)
    const k=list.findIndex(row=>row.end>when)
    if(k<0)continue
    const row=list[k], saved=list.slice(k),oldSeq=seq
    list.length=k
    loc=row.from;at=row.start;sitting=row.sitting
    if(when>row.start){
      if(row.action==='rest'||row.action==='lookAround')add(row.action,when-row.start)
      else {
        list.push(row);at=row.end;loc=row.to
        sitting=row.action==='sit'||(row.sitting&&row.action!=='stand')
      }
    }
    const data={index,kind:op.kind}
    if(loc!==op.to)move(op.to,data)
    if(op.kind==='boat'){
      rise(data);add('board',2685,data);add('aboard',2010,{...data,aboard:true})
      add('rideBoat',tripSeconds*1000,{...data,aboard:true})
      add('aboard',1540,{...data,aboard:true});add('disembark',2685,{...data,aboard:true})
    }else if(op.kind==='fish'){
      sit(data);add('fish',op.seconds*1000,{...data,species:op.species})
    }else if(op.kind==='vending'){
      rise(data);add('buyDrink',7400,data);add('lookAround',10000,{...data,drink:true})
    }else if(op.kind==='cat'){
      rise(data);add('lookAround',90000,{...data,cat:true})
    }else{
      if(anchors[loc].pose==='sit')sit(data)
      add('lookAround',Math.min(3*minute,Math.max(20000,until-at-back()-2000)),data)
    }
    if(!Number.isFinite(at)||at+back()+1000>until){
      list.splice(k,list.length-k,...saved);seq=oldSeq;continue
    }
    seq=1000*(index+1)
    fill()
  }
  return list
}
export function sample(route,ms){
  const r=route.find(p=>ms<p.end)??route.at(-1)
  const walking=r.action==='walkTo',elapsed=Math.max(0,(ms-r.start)/1000)
  const pos=walking?pointAt(r.route,r.speed*elapsed).pos:r.sitting?anchors[r.from].pos:spots[r.from]
  return {...r,pos,walking,stop:walking?r.to:r.from,elapsed}
}
export function summary(c,endedAt){
  const rows=schedule(c).filter(p=>p.start<endedAt)
  const stops=[...new Set(rows.filter(p=>p.action!=='walkTo'&&p.from!=='entry').map(p=>p.from))]
  const actions=c.actions??[]
  const caught=rows.filter(p=>p.action==='fish'&&p.end-5580<=endedAt).map(p=>actions[p.index].catchName)
  const drink=rows.find(p=>p.action==='buyDrink'&&p.start+3800<=endedAt)
  const w=c.weather??rainFor(c)
  return {place:'harbor',startedAt:c.startedAt,endedAt,stops,visited:stops.map(k=>anchors[k].label),
    boat:rows.some(p=>p.action==='rideBoat'),caught,drink:drink?actions[drink.index].drink:null,
    cat:rows.some(p=>p.cat),rained:raining(c,c.startedAt)||w.changeAt<endedAt&&raining(c,w.changeAt),
    ...(c.photo&&{photo:c.photo,photos:c.photos}),...(c.visits&&{visits:c.visits})}
}
export function activity(c,r,now){
  const label=anchors[r.stop].label
  if(r.walking)return (raining(c,now)?'撑着伞':'')+'正往'+label+'走'
  if(r.aboard||r.action==='board')return '坐在白波丸上看海'
  if(r.action==='fish')return '在'+label+'钓鱼'
  if(r.kind==='vending')return '在贩卖机旁买饮料'
  if(r.cat)return '在舢板旁陪港猫'
  if(raining(c,now)&&anchors[r.stop].shelter)return '在'+(r.stop==='waiting'?'候船室':label)+'躲雨'
  return '在'+label+(r.sitting?'坐着':'看海')
}
// Store only instructions and determined outcomes, never a mutable position.
export function request(c,kind,args,now){
  const ops=c.actions??[], index=ops.length, n=ops.filter(op=>op.kind===kind).length
  if(!Object.hasOwn(limits,kind))throw new Error('未知的渔港操作')
  if(n>=limits[kind])throw new Error({
    walk:'这一趟已经改过四次路了',boat:'这一趟已经坐过白波丸了',fish:'这趟已经钓过两次了',
    vending:'这趟已经买过饮料了',cat:'这一趟已经找过港猫了'
  }[kind])
  const to=({walk:WALK_PLACES[args.place],boat:'boarding',fish:WALK_PLACES[args.spot],vending:'vending',cat:'sampan'})[kind]
  if(!Object.hasOwn(anchors,to)||kind==='fish'&&!['steps','pierTip'].includes(to))throw new Error('请选一个渔港里能去的地点')
  if(kind==='walk'&&raining(c,now)&&!anchors[to].shelter)throw new Error('雨还在下，先去候船室长椅或渔协仓库门口躲雨吧。')
  if(kind==='cat'&&weatherAt(c,now)==='rain')throw new Error('雨打得船底咚咚响，港猫缩在舢板下不肯出来。')
  if(kind==='boat'&&c.until-now<10*minute)throw new Error('离回家不足十分钟，赶不上这一趟白波丸了。')
  const op={kind,at:now,to}
  if(kind==='fish')Object.assign(op,fishing(c.seed,n))
  if(kind==='vending'){
    const month=new Date(now).getUTCMonth()
    const drinks=['热蜂蜜柚子茶','热可可','热红豆汤','热玉米浓汤','热奶茶','橘子汽水','弹珠汽水','冰麦茶']
    const p=random(c.seed,56)
    op.drink=drinks[month<3||month>9?Math.floor(p*6):Math.floor(p*5)+3]
  }
  const actions=[...ops,op]
  const rows=schedule({...c,actions}).filter(p=>p.index===index)
  const stay=rows.find(p=>['fish','rideBoat','buyDrink','lookAround'].includes(p.action))
  if(!stay)throw new Error('要留时间走回码头入口，这趟来不及了。')
  if(kind==='cat'&&weatherAt(c,stay.start)==='rain')throw new Error('赶到舢板旁正碰上大雨，港猫躲起来了。')
  if(kind==='walk'&&raining(c,stay.start)&&!anchors[to].shelter)throw new Error('走到那儿就要淋雨了，去候船室或仓库门口吧。')
  const label=anchors[to].label
  const fish=op.species==='empty'?'浮漂打了个转，收回来只剩一枚空钩。':op.species==='kelp'?'钩尖缠着一团绿油油的海藻。':op.species==='slipper'?'水里冒出一只旧拖鞋，鞋底还在滴水。':'浮漂一沉，收上来一条'+op.catchName+'。'
  const [event,text]={
    walk:['在渔港走去'+label,'往'+label+'走，'+(raining(c,stay.start)?'到檐下避一会儿雨。':'在那里停一会儿再接着逛。')],
    boat:['在渔港登上白波丸','白波丸从平台缓缓倒出去，船尾拖着一条白线。绕一圈约五分钟，仍在这里靠岸。'],
    fish:['在'+label+'钓鱼，'+(op.species==='empty'?op.catchName:'钓到'+op.catchName),'在'+label+'下竿，等了约'+Math.round(op.seconds/60)+'分钟。'+fish],
    vending:['在渔港买了'+op.drink,'咔嗒一声，取货口滚出一罐'+op.drink+'。'],
    cat:['在舢板旁找到了港猫','舢板下探出一对耳朵。港猫跟着走了几步，挨着脚边蜷成了一团。']
  }[kind]
  c.actions=actions
  return {text,event,id:c.seed+'/harbor/'+index}
}
