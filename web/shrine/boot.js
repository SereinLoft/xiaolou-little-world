'use strict'
H.ready=(async()=>{
 landscape();sacred();studio();cake();stream();garden();details();atmosphere();shafts();illumination();starPool()
 H.buildLife?.();H.buildWeather?.();bake()
 H.update=t=>{S.t=t;H.climate?.(t);light(t);H.animate?.(t);for(let f of H.updates)f(t)}
 H.view(views[arg('view')]?arg('view'):'all')
 H.setHour(+(arg('hour')||15));H.setWeather?.(arg('weather')||'clear',{transition:0})
 if(q.has('rain')||q.has('wet'))H.setRain(+arg('rain'),+(arg('wet')??arg('rain')))
 if(arg('shot')||arg('eye')||arg('clean'))document.body.classList.add('clean')
 await H.setup?.()
 H.update(q.has('t')?+arg('t'):S.t);H.draw()
 let last=performance.now()
 function loop(now){
 let dt=clamp((now-last)*.001,0,.09);last=now
 if(!H.paused&&!H.exporting){H.player?.step(dt);H.update(S.t+dt);H.draw()}
 requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop)
})()
