'use strict'
const kinds={
 sunshower:[.53,.025,.008,.736,0,0],
 clear:[0,0,0,.125,0,1],
 rain:[.711,1,.152,.991,0,0],
 fog:[0,.938,1,.536,0,0],downpour:[1.23,1,.337,1,1,0]
}
const palettes=[
 [0,0x0d244a,0x315284,0x20617a,[.082,.163,.29],[.117,.157,.244],-32,13,1,0],
 [6,0x717daa,0xffbac0,0x5599b6,[.413,.41,.638],[.63,.291,.172],-35,9,.26,.51],
 [8,0xb2e2ee,0xffedde,0x63c7c7,[.485,.602,.729],[.64,.456,.327],-34,21,0,.09],
 [14,0xbce5e8,0xeef7f3,0x62c7c1,[.475,.622,.701],[.628,.482,.315],-22,31,0,0],
 [15,0xa7d6e8,0xffeed5,0x61babc,[.565,.612,.678],[.674,.43,.246],-16,24,0,.125],
 [17,0x719bc2,0xffb77f,0x7c9fac,[.581,.409,.402],[1.063,.435,.148],24,8.4,.081,1],
 [17.78,0x495282,0xde8386,0x506a8c,[.316,.256,.426],[.78,.273,.131],33,4.6,.48,.64],
 [18.7,0x192d59,0x51699b,0x326a88,[.097,.178,.32],[.181,.199,.316],26,15,.96,.019],
 [21,0x13284b,0x315484,0x246480,[.081,.164,.305],[.121,.171,.249],18,24,1,0],
 [24,0x0d244a,0x315284,0x20617a,[.082,.163,.29],[.117,.157,.244],-32,13,1,0]
]
const forecast={kind:kinds[param('weather')]?param('weather'):'sunshower',at:0,span:0,from:null}
state.hour=mod(+(param('hour')??14),24)
function palette(h,rows=palettes){
 let i=rows.findIndex(a=>a[0]>h)
 if(i<1)i=rows.length-1
 let a=rows[i-1],b=rows[i],s=ramp(a[0],b[0],h)
 return a.map((x,j)=>j===0?h:j<4?C(x).lerp(C(b[j]),s):j<6?V(...x).lerp(V(...b[j]),s):mix(x,b[j],s))
}
function conditions(t){
 let {kind,from,at,span}=forecast
 return span&&from?blend(from,kinds[kind],ramp(at,at+span,t)):kinds[kind]
}
function refresh(){
 if(H.paused&&!H.exporting&&!H.seeking){update(state.t);draw()}
}
H.setWeather=(kind,{transition=20}={})=>{
 if(!kinds[kind])throw Error('不认识的天气 '+kind)
 let from=conditions(state.t)
 Object.assign(forecast,{from,at:state.t,span:max(0,+transition),kind})
 applyClimate(state.t);refresh()
}
H.setHour=h=>{state.hour=mod(h,24);applyClimate(state.t);refresh()}
H.getState=()=>({weather:state.weather,hour:state.hour,t:state.t})
function applyClimate(t){
 let {hour:h}=state
 let [,skyC,edge,sea,fill,key,dx,dy,night,gold]=palette(h)
 let [rain,cloud,mist,wet,storm,bright]=conditions(t)
 let kind=forecast.kind
 state.weather=kind==='sunshower'&&night>.756?'rain':kind
 mist=max(mist,.38*ramp(4.7,6,h)*(1-ramp(6.1,7.9,h)))
 let dark=kind==='sunshower'?night:0
 cloud=mix(cloud,1,dark)
 rain=mix(rain,.69,dark)
 let cool=cloud*(1-night*.66)
 let glimmer=.932+.178*sin(.401*t)+.114*sin(.907*t)
 Object.assign(state,{t,mist,night,gold,wet,storm,cloud,day:1-night,light:1-cloud,rain:sat(rain*glimmer)})
 U.uFog.value=mist;U.uRain.value=state.rain;U.uStorm.value=storm;U.uNight.value=night;U.uGold.value=gold
 U.uWet.value=wet;U.uCloud.value=cloud;U.uTime.value=t;U.uGust.value=gust(t)
 let strength=1-.32*storm
 U.uSky.value.copy(skyC).lerp(C(0x759ea9).multiplyScalar(1-night*.83),cool*.86).lerp(C(0xe1eae3).multiplyScalar(1-night*.86),mist*.6).multiplyScalar(strength)
 U.uEdge.value.copy(edge).lerp(C(0xb2c9c9).multiplyScalar(1-night*.857),cool*.85).lerp(C(0xe2eee6).multiplyScalar(1-night*.854),mist*.84).multiplyScalar(strength)
 U.uSky.value.lerp(C(0x7fd1ed),bright*(1-night)*(1-gold)*.7)
 U.uSea.value.copy(sea).lerp(C(0x558791).multiplyScalar(1-night*.808),cool).lerp(U.uEdge.value,mist*.41).multiplyScalar(strength+.145*bright)
 U.uKey.value.copy(key).multiplyScalar((1-.59*cloud)*strength)
 U.uFill.value.copy(fill).lerp(V(.33,.526,.585),cool*(1-night)).multiplyScalar(strength+.067*bright)
 sun.position.set(dx,dy,17);U.uSun.value.copy(sun.position).normalize()
}
;(()=>{
 // Amber spill behind panes, soft circles under the individual pier lights.
 let tex=sheet(128,128,a=>{
 let g=a.createRadialGradient(64,64,0,64,64,64)
 for(let [f,c] of [[0,'#ffffffff'],[.176,'#fff4c690'],[.43,'#ffcf6636'],[1,'#ffaa4800']])g.addColorStop(f,c)
 a.fillStyle=g;a.fillRect(0,0,128,128)
 })
 function glow(p,x,y,z,w,h,slot,power=.92,ground=false){
 let m=new T.SpriteMaterial({map:tex,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0})
 let o
 if(!ground){o=put(p,new T.Sprite(m),x,y,z);o.scale.set(w,h,1)}
 else{o=plane(p,new T.MeshBasicMaterial({map:tex,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),x,y,z,w,h,0,-pi/2)}
 o.renderOrder=5
 tick(()=>{o.material.opacity=lampLevel(slot)*power;o.visible=o.material.opacity>.003})
 return o
 }
 posts.forEach(([x,z],i)=>{
 i=lampOrder[i]
 glow(fx,x,4.09,z,3.396,3.396,i,1.83)
 glow(fx,x,4.11,z,1.439,1.439,i,1.43)
 glow(fx,x,.033,z,4.831,4.831,i,.552,true)
 })
 glow(fx,8.95,1.37,-10.286,3.16,2.952,5,.61);H.waitingGlow=glow(fx,5,1.243,-9.373,7.66,3.09,6,.482)
 glow(fx,-2.232,1.283,-9.321,6.24,2.97,6,.41)
 for(let i=0;i<2;i++){
 let g=fleet[i].g;glow(g,0,2.003,-.713,3.011,2.237,7+i,.616)
 for(let d of [-1,1])glow(g,d*.993,2.061,.31,1.864,1.771,7+i,.585)
 }
 let pin=glow(fx,11.95,5.2,2.02,4.36,4.36,8,1.69)
 const prism=group(fx,11.95,5.21,2.02)
 let m=custom(flatVS,`varying vec2 st;varying vec3 wp;uniform float v;
 void main(){float p=length(wp-vec3(11.95,5.21,2.02))/23.;
 gl_FragColor=vec4(1.,.841,.495,v*.19*pow(max(0.,1.-p),1.6));
 #include <colorspace_fragment>
 }`,{v:un(0)},{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
 let cone=mesh(prism,new T.CylinderGeometry(.156,2.24,23,24,1,true),m,0,-1.22,11.43);cone.rotation.x=pi/2+.107;cone.castShadow=false;cone.renderOrder=6
 tick(t=>{
 let f=mod(t,146),glint=ramp(41,41.72,f)*(1-ramp(43,44,f))
 m.uniforms.v.value=max(lampLevel(8),glint);prism.visible=m.uniforms.v.value>.002
 prism.rotation.y=t*.436
 if(glint>0){pin.visible=true;pin.material.opacity+=glint}
 })
})()

