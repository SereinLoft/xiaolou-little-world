'use strict'
function gust(t,z=0){let v=mod(t+z*.31+2.3,29);return ramp(0,2,v)*(1-ramp(2,5.52,v))*(.73+.25*sin(t*6))+.32*state.storm*sin(t*3+z*.49)}
function climate(t){
 state.t=t
 state.rain=.517+.13*sin(t*.44)+.082*cos(t*1.15)
 U.uTime.value=t;U.uRain.value=state.rain;U.uGust.value=gust(t)
 sun.position.set(-22,31,17)
 U.uSun.value.copy(sun.position).normalize()
}
const sky=custom(`varying vec3 wp; varying vec2 screenPos; void main(){vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.);wp=position;screenPos=q.xy;gl_Position=q;}`,`varying vec3 wp; uniform vec2 resolution;uniform sampler2D headlands;uniform float panorama;
`+hashGL+`
void main(){
 vec3 d=normalize(wp-cameraPosition);
 float a=max(0.,d.y);
 vec2 p=d.xz/(abs(d.y)+.19)*1.76+vec2(uTime*.009,0.);
 float n=field(p*.943)*.61+field(p*2.135)*.25+field(p*6.1)*.14;
 float cloud=smoothstep(.53,.57,n+uCloud*.19);
 vec3 c=mix(uSky*.94,uEdge,mix(smoothstep(-.86,-.12,d.y),smoothstep(.0,1.,gl_FragCoord.y/resolution.y),smoothstep(35.,110.,length(cameraPosition))));
 c=mix(c,mix(uEdge,vec3(.998,.989,.885),.44*(1.-uNight)),cloud*.54*smoothstep(-.035,.17,d.y));
 c+=vec3(.91,.69,.24)*pow(max(0.,dot(uSun,d)),16.)*(1.-uCloud)*.35;
 vec2 uv=gl_FragCoord.xy/resolution;
 vec2 uv2=uv*vec2(resolution.x/resolution.y,1.);
 vec2 loc=uv2*18.;
 vec2 id=floor(loc);
 float tw=hash(id);
 float disc=length(fract(loc)-vec2(.12+.76*tw,.12+.76*hash(id+32.)));
 float light=1.-smoothstep(.009,.035+.016*tw,disc);
 float stars=step(.66,hash(id+62.))*light*(.671+.317*sin(uTime*1.892+tw*349.));
 vec2 delta=(uv-vec2(.805,mix(.827,.935,panorama)))*vec2(resolution.x/resolution.y,1.);
 float moon=1.-smoothstep(.035,.036,length(delta));
 float cloudNight=1.-.76*smoothstep(.55,.624,field(uv2*6.+uTime*.029)+.15*uCloud);
 vec3 lum=(moon*.91+.241*exp(-length(delta)*19.)+stars*.981)*vec3(1.,.96,.819);
 c+=lum*smoothstep(.29,.86,uNight)*cloudNight*(1.-.92*uFog);
 if(panorama>.001){
   // Level horizon behind the cutaway. Mix in the same 3D island used in the eye views.
   vec2 here=vec2((uv.x-.5)*resolution.x/resolution.y*.625+.5,uv.y);
   float f=here.y-.833;
   float waterline=1.-smoothstep(-.031,.002,f);
   float off=clamp(-f*1.29,0.,1.18);
   vec2 lane=vec2(here.x/(.22+off),1./(.09+off));
   float swell=field(lane*vec2(13.,18.)+uTime*.289);
   float broken=field(lane*vec2(21.,79.)+vec2(-uTime*.464,uTime*.77));
   float flicker=step(.83,broken)*step(.36,swell);
   vec3 tint=mix(uEdge,uSea,.49+.29*off+.095*floor(4.*swell)*.333);
   tint*=1.-.30*uNight;
   tint+=vec3(.22,.221,.187)*(flicker+.25*step(.76,swell))*(1.-.91*uNight);
   float track=exp(-abs(here.x-.805+.03*(swell-.5))*19.);
   tint+=vec3(.54,.466,.35)*track*step(.535,broken)*(uNight*.47+uGold*.593);
   tint=mix(tint,uEdge,.16+.22*smoothstep(-.164,.013,f)+uFog*.33);
   vec3 deep=mix(c,tint,waterline);
   vec2 mapUV=vec2(here.x,.5+f/.4);
   vec4 land=texture2D(headlands,clamp(mapUV,.001,.999));
   float edge=smoothstep(.0,.065,min(here.x,1.-here.x));
   float fog=clamp(.468+.491*uFog+.044*uCloud,.2,1.);
   // Preserve the new skyline and its lantern in the high, wide view.
   float hazeBand=smoothstep(-.145,-.129,f)*(1.-smoothstep(.156,.184,f));
   deep=mix(deep,land.rgb,edge*land.a*hazeBand*(1.-fog));
   deep=mix(deep,uEdge,.138*exp(-abs(f)*19.));
   float foreground=1.-smoothstep(.0,.642,uv.y);
   deep=mix(deep,mix(uSky,uEdge,.456),.095+.644*foreground);
   c=mix(c,deep,panorama);
 }
 vec2 skyArc=(uv-vec2(.74,.512))*vec2(resolution.x/resolution.y,1.);
 float band=(length(skyArc)-.347)/.038;
 vec3 arc=.49+.51*cos(vec3(0.,2.07,4.14)+6.22*floor(band*7.)/7.);
 c=mix(c,arc,.34*uRainbow*smoothstep(.0,.1,band)*(1.-smoothstep(.9,1.,band))*smoothstep(.012,.198,skyArc.y)*(1.-uNight));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`,{resolution:un(new T.Vector2(1600,1000)),headlands:un(null),panorama:un(0)},{side:T.BackSide,depthWrite:false})
const firmament=mesh(scene,new T.SphereGeometry(174,32,16),sky)
firmament.castShadow=false;firmament.renderOrder=-100
function rays(p,x,y,z,w,h,tilt,strength,ry=.36){
 let mat=custom(flatVS,`varying vec2 st;varying vec3 wp;uniform float strength;
 void main(){
 float ribbon=smoothstep(0.,.19,st.x)*(1.-smoothstep(.61,1.,st.x));
 float grain=.78+.22*sin(st.x*28.);
 gl_FragColor=vec4(1.,.863,.49,strength*ribbon*grain*smoothstep(0.,.35,st.y)*(1.-smoothstep(.69,1.,st.y))*(1.-cloudCover(wp))*(1.-uNight));
 #include <colorspace_fragment>
 }`,{strength:un(strength)},{transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 let o=plane(p,mat,x,y,z,w,h,ry);o.rotation.z=tilt;o.renderOrder=6;return o
}
;(()=>{
 for(let [x,y,z,w,h] of [[-5,5,-1,2.87,24],[-3.33,4.5,0,.63,22],[3.3,4,2,5.34,22],[6,5,2,.86,22],[11,5,8,1.58,24]])rays(fx,x,y,z,w,h,.558,.164)
 rays(fx,-2.52,1.871,-10.91,1.82,5.55,.717,.235)
 for(let i=0;i<2;i++){let m=rays(fleet[i].g,0,1.52,.11,.994,3.25,.51,.139);m.castShadow=false}
 let n=8800,g=new T.BufferGeometry(),p=[],info=[]
 for(let j=0;j<n;j++){
 let x=rnd(-16,17),y=rnd(0,14),z=rnd(-16,17),s=rnd()
 for(let i=0;i<2;i++){p.push(x,y,z);info.push(i,s)}
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('info',new T.Float32BufferAttribute(info,2))
 let m=custom(`
 uniform float uTime,uRain,uStorm,uGust,uFront;
 attribute vec2 info;
 varying float power;varying vec3 wp;
 void main(){
 float t=uTime;
 float rate=clamp(uRain+uFront*position.z*.037,0.,1.);
 float s=info.y;
 vec3 a=position;
 a.y=mod(a.y-t*(8.1+2.6*s),14.)-1.07;
 float drift=.18+uStorm*.43+uGust*.17;
 a.y+=info.x*(.14+.224*s+uStorm*.217);
 a.x=mod(a.x-drift*(a.y-info.x*(.14+.224*s+uStorm*.217))-t*1.66+15.,31.)-15.-info.x*drift*(.14+.224*s+uStorm*.217);
 wp=a;power=smoothstep(0.,.117,rate)*smoothstep(s-.051,s+.029,rate*(.48+.516*uStorm))*smoothstep(0.,2.,12.-a.y)*smoothstep(-1.,-.72,a.y);
 gl_Position=projectionMatrix*viewMatrix*vec4(a,1.);
 }`,`varying float power;varying vec3 wp;
 void main(){
 if(wp.z< -9.28 && wp.z> -13.85 && ((wp.x>2.05 && wp.x<7.95 && wp.y<3.1)||(wp.x> -5.9 && wp.x<1.56 && wp.y<4.0)))discard;
 float lit=(1.-cloudCover(wp))*(1.-uNight);
 vec3 c=mix(vec3(.37,.63,.722),vec3(1.,.917,.604),lit);
 gl_FragColor=vec4(c,power*(.53-.28*uNight)*smoothstep(0.,3.,distance(wp,cameraPosition)));
 #include <colorspace_fragment>
 }`,{},{transparent:true,depthWrite:false})
 let rain=new T.LineSegments(g,m);rain.frustumCulled=false;rain.renderOrder=8;fx.add(rain)
 // Forward view from both the water and the high panorama.
 let distant=H.horizon=group(scene)
 box(distant,0x718e99,-5,-1.136,55,52,1.64,1.4)
 box(distant,0xc4cebb,-5,-.296,55,52,.14,1.574)
 for(let i=0;i<5;i++)cyl(distant,0x6a8080,-30+i*12.56,.402,55,.123,1.438)
 for(let i=0;i<64;i++){
 let a=rnd(0,6.28),r=rnd(78,98)
 oval(distant,pick([0x789e9a,0x7e9f9f,0x7a909b]),r*sin(a),-3,r*cos(a),rnd(10,19),rnd(4,9),rnd(8,15),false)
 }
 bake(distant,NO_PEN)
 let disk=mesh(distant,new T.RingGeometry(.1,116,128),new T.MeshBasicMaterial({color:0x80bfc3,side:T.DoubleSide}))
 H.disk=disk;disk.material.transparent=true;disk.material.depthWrite=false;disk.renderOrder=-2;disk.rotation.x=pi/2;disk.position.y=-1.038;disk.castShadow=false
 tick(()=>disk.material.color.copy(U.uSea.value).lerp(U.uEdge.value,.43))
})()

