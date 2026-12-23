/* All location and civil-time policy lives here. No dependence on the host's offset. */
;(()=>{
'use strict'
const defaults={
  dates:{film:'2026-03-14',album:'2026-12-12'},
  southern:{timeZone:'Australia/Sydney',lat:-33.87,lon:151.21},
  timeZone:'UTC',lat:35,lon:0,...globalThis.XiaolouConfig,
  light:{mode:'fixed',day:6,dusk:16,night:19},open:{start:8.5,end:23.5}
}
const hourMS=3600000, radians=Math.PI/180
const mod=(v,m)=>(v%m+m)%m, cl=v=>Math.min(1,Math.max(0,v))
function ramp(a,b,x){const v=cl((x-a)/(b-a));return v*v*(3-2*v)}
function validNumber(x,lo,hi,name){
  if(x===null||x===''||!Number.isFinite(+x)||+x<lo||+x>hi)throw RangeError('Invalid '+name)
  return +x
}
function hourValue(v){
  if(typeof v==='string'&&/^\d{1,2}:\d\d(:\d\d)?$/.test(v)){
    const [h,m,s='0']=v.split(':')
    v=+h+validNumber(m,0,59,'minute')/60+validNumber(s,0,59,'second')/3600
  }
  return validNumber(v,0,24,'hour')
}
// Approximate, geometric solar altitude. J2000 mean longitude and anomaly,
// apparent hour angle advanced with sidereal rotation. No local wall clock in here.
function solarAltitude(ms,lat,lon){
  const d=ms/86400000-10957.5
  const M=mod(357.5291+.98560028*d,360)*radians
  const L=(mod(280.459+.98564736*d,360)+1.915*Math.sin(M)+.02*Math.sin(2*M))*radians
  const eps=(23.4393-3.563e-7*d)*radians
  const RA=Math.atan2(Math.cos(eps)*Math.sin(L),Math.cos(L))
  const decl=Math.asin(Math.sin(eps)*Math.sin(L))
  const H=mod(280.46061837+360.98564736629*d+lon,360)*radians-RA
  const phi=lat*radians
  const sine=Math.sin(phi)*Math.sin(decl)+Math.cos(phi)*Math.cos(decl)*Math.cos(H)
  return Math.asin(Math.max(-1,Math.min(1,sine)))/radians
}
function create(params=new URLSearchParams()){
  const config={...defaults,light:{...defaults.light},open:{...defaults.open}}
  let fixedHour=null,fixedDate=null,civilDay=null,fmt,offsets=[],cacheDay
  function localStamp(ms){
    const fields={}
    for(const part of fmt.formatToParts(ms))if(part.type!=='literal')fields[part.type]=+part.value
    return Date.UTC(fields.year,fields.month-1,fields.day,fields.hour,fields.minute,fields.second,mod(ms,1000))
  }
  function toUTC(day,h){
    // Sample both sides of a possible DST change. Prefer the earlier instant
    // for an overlap and advance a nonexistent local time through the gap.
    if(cacheDay!==day){
      const before=day-18*hourMS,after=day+42*hourMS
      offsets=[...new Set([localStamp(before)-before,localStamp(after)-after])].sort((a,b)=>b-a)
      cacheDay=day
    }
    const target=day+Math.round(h*hourMS)
    if(offsets.length>1){
      for(const off of offsets)if(localStamp(target-off)===target)return target-off
    }
    return target-offsets[offsets.length-1]
  }
  function setHour(v){
    if(v==null||v==='')fixedHour=null
    else if(typeof v==='string'&&v.includes(':'))fixedHour=mod(hourValue(v),24)
    else fixedHour=mod(validNumber(v,-1e9,1e9,'hour'),24)
    return fixedHour
  }
  function setClock(patch={}){
    const cfg={...config}
    if(patch.tz!=null||patch.timeZone!=null)cfg.timeZone=patch.timeZone??patch.tz
    let nextFormat=fmt
    if(!fmt||cfg.timeZone!==config.timeZone){
      nextFormat=new Intl.DateTimeFormat('en-GB-u-ca-gregory-nu-latn',{
        timeZone:cfg.timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',
        minute:'2-digit',second:'2-digit',hourCycle:'h23'
      })
    }
    if(patch.lat!=null)cfg.lat=validNumber(patch.lat,-90,90,'latitude')
    if(patch.lon!=null)cfg.lon=validNumber(patch.lon,-180,180,'longitude')
    if(patch.light!=null){
      const l={...cfg.light,...(typeof patch.light==='string'?{mode:patch.light}:patch.light)}
      if(l.mode!=='sun'&&l.mode!=='fixed')throw RangeError('Invalid light mode')
      for(const k of ['day','dusk','night'])l[k]=hourValue(l[k])
      if(!(l.day<l.dusk&&l.dusk<l.night))throw RangeError('Expected day < dusk < night')
      cfg.light=l
    }
    if(patch.open!=null){
      const o=patch.open
      cfg.open={start:hourValue(o.start??o[0]??cfg.open.start),end:hourValue(o.end??o[1]??cfg.open.end)}
    }
    let d=fixedDate,cd=civilDay
    if('date' in patch){
      const input=patch.date
      d=cd=null
      if(input!=null&&input!==''){
        if(typeof input==='string'&&/^\d{4}-\d\d-\d\d$/.test(input))cd=Date.parse(input+'T00:00:00Z')
        else {
          if(typeof input==='string'&&!/(Z|[+-]\d\d:?\d\d)$/i.test(input))throw RangeError('Use an ISO date with UTC offset')
          d=new Date(input).getTime()
        }
        if(!Number.isFinite(d??cd))throw RangeError('Invalid date')
      }
    }
    if('hour' in patch)setHour(patch.hour)
    if(fmt!==nextFormat)cacheDay=undefined
    fixedDate=d;civilDay=cd;fmt=nextFormat;Object.assign(config,cfg)
    return config
  }
  function at(now=new Date()){
    const base=fixedDate??(typeof now==='number'?now:new Date(now).getTime())
    const stamp=localStamp(base),dayStamp=civilDay??(stamp-mod(stamp,24*hourMS))
    let hour=mod(stamp,24*hourMS)/hourMS,ms=base
    if(fixedHour!==null||civilDay!==null){
      ms=toUTC(dayStamp,fixedHour??hour)
      hour=mod(localStamp(ms),24*hourMS)/hourMS
    }
    const {light:l,lat,lon,open}=config
    const sunElevation=solarAltitude(ms,lat,lon)
    let period,day,dusk,night
    if(l.mode==='sun'){
      period=sunElevation>=0?'day':sunElevation>=-6?'dusk':'night'
      day=ramp(-2.5,5,sunElevation)
      night=1-ramp(-6,-2.5,sunElevation)
    }else{
      period=hour<l.day||hour>=l.night?'night':hour<l.dusk?'day':'dusk'
      const u=(hour-l.dusk)/(l.night-l.dusk),dawn=Math.min(.78,l.dusk-l.day)
      // Dawn straddles the morning boundary. The night weather rule still
      // applies until that boundary, even as the sky starts to warm.
      night=Math.max(1-ramp(l.day-.45,l.day+dawn*.15,hour),ramp(.46,1,u))
      day=(1-night)*ramp(l.day-.24,l.day+dawn,hour)*(1-ramp(0,.52,u))
    }
    dusk=cl(1-day-night)
    const isOpen=open.start<open.end?hour>=open.start&&hour<open.end:hour>=open.start||hour<open.end
    return {date:new Date(ms),hour,period,day,dusk,night,sunElevation,isOpen}
  }
  setClock()
  for(const key of ['tz','lat','lon','light','date','hour']){
    const val=params.get(key)
    if(val!==null&&val!==''){try{setClock({[key]:val})}catch(e){/* An invalid URL override leaves this default intact. */}}
  }
  const snapshot=()=>({...config,date:fixedDate??(civilDay!==null?new Date(civilDay).toISOString().slice(0,10):null),hour:fixedHour})
  return {config,setHour,setClock,at,snapshot}
}
globalThis.IslandConfig=defaults
globalThis.IslandClock={create,solarAltitude}
})()
