'use strict'
palettes.splice(1,0,[4,0x141b46,0x463c79,0x244166,[.072,.116,.225],[.142,.159,.271],-37,10,.981,.03],[5.315,0x725fa6,0xf5a8a9,0x6278a3,[.319,.281,.493],[.494,.243,.154],-35,6,.53,.284])
films.day={duration:60,frame(t){
 H.setWeather('sunshower',{transition:0});H.setHour(4+21*t/60);update(t)
 fullView(.455+.092*t/60)
}}
;(()=>{
 // Two pinpoints on a distant trawler. Only seen when the skyline is in view.
 const g=group(H.horizon)
 box(g,ink,0,.148,0,4.71,.639,1.681)
 box(g,milk,0,.916,0,1.52,1.032,1.246)
 cyl(g,ink,0,1.69,0,.047,1.989)
 let l=luminous(0xffbc51,2.2,4)
 l.userData.pen=NO_PEN
 oval(g,l,0,2.77,0,.166)
 oval(g,l,1.91,.569,0,.182)
 oval(g,l,-1.91,.569,0,.148)
 bake(g,NO_PEN)
 tick(t=>g.position.set(mod(t*.586+31,91)-45,-.817,61))
})()

