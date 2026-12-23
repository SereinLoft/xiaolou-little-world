'use strict'

const frontSteps=[
 {at:0,weather:'sunshower',transition:0},
 {at:6,weather:'downpour',transition:9},
 {at:21,weather:'fog',transition:12},
 {at:36,weather:'clear',transition:12}
]
H.playWeatherScript=steps=>{
 let plan=steps.map(({at,weather,transition=20})=>[+at,weather,max(0,transition)]).sort((a,b)=>a[0]-b[0])
 H.weatherPlan=plan.length?{plan,start:state.t,initial:forecast.kind}:null
 refresh()
}
function front(t){
 let script=H.weatherPlan
 if(script){
 let {plan,start,initial}=script,time=t-start
 let i=plan.findLastIndex(a=>a[0]<=time)
 if(i>=0){
 let [at,kind,span]=plan[i],from=kinds[initial]
 for(let j=0;j<i;j++){
 let [begin,last,len]=plan[j]
 from=blend(from,kinds[last],len?ramp(begin,begin+len,plan[j+1][0]):1)
 }
 Object.assign(forecast,{kind,from,span,at:at+start})
 }
 }
 let {at,kind,span}=forecast,p=span?sat((t-at)/span):1
 let sign=kind==='clear'||kind==='fog'?-1:1
 U.uFront.value=sign*sin(pi*p)
 U.uMistFront.value=(kind==='fog'?1:kind==='clear'?-1:0)*sin(pi*p)
 let a=mod(t,68)
 U.uRainbow.value=kind==='clear'?ramp(0,2,t-at-span)*(1-ramp(6,10,t-at-span)):kind==='sunshower'?ramp(9,12,a)*(1-ramp(13,16,a)):0
 if(H.exporting&&H.xiaolou.live)U.uRainbow.value=ramp(50,55,t)*(1-ramp(61,64,t))
}
films.weather={duration:60,init(){state.t=0;H.playWeatherScript(frontSteps)},frame(t){
 H.setHour(14+t/30);update(t);fullView()
}}
;(()=>{
 // Foam and small spatters, sized and phased individually.
 const n=375
 let foam=new T.InstancedMesh(stoneGeo,new T.MeshBasicMaterial({color:0xfffce6,transparent:true,opacity:.86,depthWrite:false}),n)
 water.add(foam);foam.frustumCulled=false;foam.renderOrder=3
 let q=new T.Object3D(),loc=Array.from({length:n},(_,i)=>i<188?[rnd(9.556,13.891),rnd(4.646,7.175)]:i<245?[-5.891,rnd(-5.85,13.719)]:i%2?[rnd(-12,-6.4),rnd(-5,8)]:[rnd(-5,12),rnd(-8.95,-6.195)])
 tick(t=>{
 let {rain,storm,night}=state
 foam.count=245+floor(130*rain)
 foam.material.opacity=.91-.51*night
 for(let i=0;i<foam.count;i++){
 let [x,z]=loc[i],a=mod(i*.3531+t*(i<245?.622+storm*.616:2.041),1),up=sin(pi*a),r=i<245?.09+.098*storm:.028*rain
 let surge=i<245?abs(H.waveAt(x,z)):0
 q.position.set(x+.064*cos(i+t),i<245?-.975+up*(.163+storm*.318+surge*.247):.009+.103*up,z+.078*cos(i+t))
 q.scale.set(1.25,.84,.998).multiplyScalar(r*up*(1+surge));q.updateMatrix();foam.setMatrixAt(i,q.matrix)
 }
 foam.instanceMatrix.needsUpdate=true
 })
 // Thin running traces on the waiting room glass.
 let drops=group(fx,5,0,-9.374)
 for(let i=0;i<96;i++){
 let x=(i%2?1:-1)*rnd(.766,2.769),y=rnd(0,2.32)
 oval(drops,milk,x,y,0,.006,rnd(.011,.081),.005)
 }
 bake(drops)
 let m=drops.children.find(o=>o.isMesh).material
 m.transparent=true;m.depthWrite=false
 tick(t=>{drops.position.y=.157+.132*cos(t*.871);m.opacity=state.rain*.41;drops.visible=state.rain>.013})
})()

// Beads and winding runnels sit just outside each pane, never across the open doorway.
;(()=>{
 const wetGlass=custom(flatVS,`varying vec3 wp;
 `+hashGL+`
 vec3 stream(vec2 p, float s){
 float lane=floor(p.x);
 float id=hash(vec2(lane,s));
 float speed=.076+.22*hash(vec2(s,lane+1.3));
 float y=p.y+uTime*speed+.63*sin(id*87.2);
 vec2 cell=vec2(lane,floor(y));
 float x=fract(p.x)-.18-.62*id-.039*sin(26.*p.y+id*22.)-.019*sin(42.*p.y);
 float z=fract(y)-.225;
 vec2 q=vec2(x*14.,z*27.);
 float bulb=(1.-smoothstep(.61,1.,length(q)))*step(.24,hash(cell+18.));
 float trail=(1.-smoothstep(.012,.039,abs(x)))*smoothstep(.0,.016,z)*(1.-smoothstep(.025,.364,z))*step(.24,hash(cell+18.));
 float rim=(1.-smoothstep(.19,.41,length(q-vec2(.31,-.37))))*bulb;
 return vec3(bulb,trail,rim);
 }
 void main(){
 vec2 p=wp.xy;
 vec3 beads=stream(p*vec2(13.,2.5),12.)+stream(p*vec2(26.,3.78),7.)*.53;
 vec2 tile=p*vec2(48.,38.);
 vec2 uv=(fract(tile)-.5)+.292*(hash(floor(tile))-.5);
 float tiny=(1.-smoothstep(.073,.222,length(uv)))*step(.78,hash(floor(tile)+6.));
 float a=.53*beads.r+.361*beads.g+.69*beads.b+.253*tiny;
 a*=.36+.64*smoothstep(.024,.115,abs(p.x-3.922));
 vec3 col=mix(vec3(.32,.66,.77),vec3(.941,.994,1.),min(1.,beads.b+beads.g+.81*tiny));
 gl_FragColor=vec4(col*(1.-.63*uNight),min(.954,a*uRain));
 #include <colorspace_fragment>
 }`,{},{transparent:true,depthWrite:false})
 for(let s of [-1,1]){
 let pane=plane(fx,wetGlass,5+s*1.758,1.32,-9.365,2.034,2.572)
 pane.renderOrder=7
 tick(()=>pane.visible=state.rain>.015)
 }
})()
