/* The crossing: a slow painted panorama, world-space rain and wet stone. */
;(()=>{
'use strict'
const mix=(a,b,v)=>a+(b-a)*v, sat=x=>Math.max(0,Math.min(1,x))
const pi=Math.PI,tau=pi*2
function ramp(a,b,x){const v=sat((x-a)/(b-a));return v*v*(3-2*v)}
// rain intensity, cloud overcast, near mist, rainbow, accumulated moisture
const weatherTypes={
  clear:[0,0,0,0,0],sunshower:[.41,.048,.008,1,.86],
  rain:[1,.97,.144,0,1],fog:[0,.83,1,0,.53]
}
function forecast(){
  let lastTime=0,first={start:0,name:'clear',duration:0,from:weatherTypes.clear},plan=[first]
  function at(t){
    let entry=first
    for(const f of plan){if(t<f.start)break;entry=f}
    const {start,name,from,duration}=entry,amount=duration>0?ramp(start,start+duration,t):1
    const values=weatherTypes[name].map((v,i)=>mix(from[i],v,amount))
    if(name==='clear')values[4]=Math.max(values[4],from[4]*(1-ramp(5,195,t-start)))
    return {name,values}
  }
  function check(kind){
    if(!Object.prototype.hasOwnProperty.call(weatherTypes,kind))throw RangeError('Unknown weather '+kind)
  }
  function setWeather(kind,{transition=20,reset=false}={}){
    check(kind)
    const from=reset?weatherTypes.clear:at(lastTime).values
    first={start:lastTime,name:kind,duration:Math.max(0,+transition||0),from}
    plan=[first]
  }
  function playWeatherScript(steps=[]){
    const actions=steps.map(({at=0,weather,transition=20})=>{
      check(weather)
      return {name:weather,start:lastTime+(+at||0),duration:Math.max(0,+transition||0)}
    }).sort((a,b)=>a.start-b.start)
    const now=at(lastTime)
    first={name:now.name,start:lastTime,duration:0,from:now.values}
    plan=[first]
    for(const action of actions){
      action.from=at(action.start).values
      plan.push(action)
    }
  }
  function update(t,state){
    lastTime=t
    const {day,dusk,night,period}=state,{name,values}=at(t)
    const [rain,cloud,mist,rainbow,wet]=values
    const f=period==='night'?0:1-ramp(.19,.94,night)
    return {day,dusk,night,requested:name,weather:f>0?name:'clear',
      rain:rain*f,cloud:cloud*f,mist:mist*f,rainbow:rainbow*f*day,wet}
  }
  function save(){
    const memory={lastTime,first,plan}
    return ()=>{lastTime=memory.lastTime;first=memory.first;plan=memory.plan}
  }
  return {setWeather,playWeatherScript,update,save}
}
function makeClouds(T,random){
  // Tile horizontally. Alpha stores coverage, luminance stores the cel tone.
  const W=4096,H=768,cv=document.createElement('canvas')
  cv.width=W;cv.height=H
  // Force the static cloud atlas through the CPU canvas rasterizer.
  // GPU antialiasing of overlapping semi-transparent edges varies across loads.
  const a=cv.getContext('2d',{willReadFrequently:true})
  function spot(x,y,w,h,c,alpha=1,angle=0){
    a.globalAlpha=alpha;a.fillStyle=c
    const ellipse=u=>{a.beginPath();a.ellipse(u,y,w,h,angle,0,tau);a.fill()}
    ellipse(x)
    if(x+w>W)ellipse(x-W)
    if(x-w<0)ellipse(x+W)
  }
  function cumulus(x,y,rise,width){
    const lumps=[]
    const top=random(-.35,.35)
    for(let i=0;i<23;i++){
      let u=random(-1,1),envelope=Math.max(.03,1-u*u)
      let b=rise*random(.1,.35)*Math.sqrt(envelope),w=b*random(1,1.5)
      let hi=rise*(.23+.68*Math.exp(-((u-top)**2)*6)*envelope+.08*Math.sin(10*u))*random(.45,1)
      lumps.push([x+u*width,y-hi,b,w])
    }
    spot(x,y,width*1.1,rise*.105,'#919191')
    spot(x,y-rise*.119,width*.883,rise*.237,'#d9d9d9')
    for(const [u,v,h,w] of lumps)spot(u,(v+y)*.5,Math.max(w*.932,width*.093),h*.63+(y-v)*.59,'#f2f2f2')
    for(const [u,v,h,w] of lumps){
      spot(u,v,w,h,'#f8f8f8')
      for(let i=0;i<12;i++){
        const e=random(-pi,0),f=random(.17,.47)
        spot(u+Math.cos(e)*w*.88,v+Math.sin(e)*h*.85,w*f,h*f,'#fcfcfc')
      }
    }
    for(const [u,v,h,w] of lumps){
      spot(u-w*.117,(v+y)*.5,w*.928,h*.421+(y-v)*.49,'#d2d2d2')
      spot(u-w*.14,v+h*.28,w,h*.92,'#d0d0d0')
      for(let i=0;i<4;i++){
        const e=random(0,pi)
        spot(u+Math.cos(e)*w*.84,v+Math.sin(e)*h*.72,w*random(.32,.69),h*random(.12,.49),'#a0a0a0',.55)
      }
    }
    for(let i=0;i<15;i++){
      spot(x+random(-width,width),y+random(-.18,.1)*rise,width*random(.08,.62),rise*random(.009,.036),i%4?'#f4f4f4':'#949494',random(.64,1))
    }
  }
  for(let i=0;i<145;i++){
    let w=random(12,97),x=random(0,W),y=H-random(45,486)
    spot(x,y,w,random(.6,2.6),'#ffffff',random(.17,.47),-.063)
    if(i%2)spot(x+w*.9,y-8,w*.48,.7,'#d5d5d5',.55,-.049)
  }
  for(let i=0;i<10;i++){
    let h=random(101,205)
    cumulus(i*W/10+random(-71,70),H-random(62,117),h,random(129,250))
  }
  for(let i=0;i<19;i++)cumulus(i*W/19+random(-39,39),H-random(19,72),random(25,81),random(85,162))
  a.globalAlpha=1
  const tex=new T.CanvasTexture(cv)
  tex.wrapS=T.RepeatWrapping;tex.anisotropy=2
  return tex
}
const env= `
uniform float uTime,uDay,uDusk,uNight,uCloud,uMist,uRainbow,uRain,uWet;
uniform vec3 uHaze;
`
const skyVS=`
varying vec3 vSky;
void main(){
 vec3 ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.);
 vSky=ray*mat3(viewMatrix);
 gl_Position=vec4(position.xy,1.,1.);
}`
const skyFS=env+`
uniform sampler2D uClouds;
uniform vec3 uSun;
varying vec3 vSky;
vec3 arc(float d){
 // Violet through warm red, fading at both ends.
 vec3 q=(vec3(.013,.0,-.013)-d)*96.;
 vec3 band=exp(-q*q*1.12);
 return min(vec3(1.),vec3(.28,.26,.32)+band*vec3(1.52,1.15,1.92)+vec3(.28*band.b,.16*band.r,.1*band.g));
}
void main(){
 vec3 dir=normalize(vSky);
 float h=max(0.,dir.y),e=asin(clamp(h,0.,1.)),az=atan(dir.x,-dir.z);
 float sky=1.-exp(-h*3.6);
 float s=length(dir-uSun);
 float glow=exp(-s*3.9);
 vec3 blue=mix(vec3(1.,.985,.862),vec3(.63,.893,.956),smoothstep(0.,.228,h));
 blue=mix(blue,vec3(.185,.553,.824),smoothstep(.11,.86,h));
 vec3 rosy=mix(vec3(1.,.91,.605),vec3(.988,.538,.448),smoothstep(0.,.21,h));
 rosy=mix(rosy,vec3(.386,.438,.728),smoothstep(.14,.582,h));
 rosy=mix(rosy,vec3(.237,.28,.513),smoothstep(.46,.92,h));
 rosy+=glow*vec3(.316,.315,.24);
 vec3 dusk=mix(rosy,vec3(.088,.184,.36)+vec3(.126,.24,.226)*(1.-sky),uNight);
 vec3 color=mix(blue,dusk,uDusk+uNight);
 color=mix(color,mix(vec3(.763,.838,.861),vec3(.285,.414,.544),sky),uCloud);
 float disk=1.-smoothstep(.024,.026,s);
 float sunLight=(disk+glow*.18+.42*exp(-s*23.))*(1.-uCloud)*(1.-uNight);
 color=mix(color,vec3(1.,.971,.787),min(1.,sunLight));
 vec2 uv=vec2(az*.15915494+uTime*.00064+.064,e*.848);
 vec4 clouds=texture2D(uClouds,uv);
 float tone=smoothstep(.57,1.,clouds.r);
 vec3 veil=mix(vec3(.781,.896,.958),vec3(1.,1.,.985),tone);
 vec3 apricot=mix(vec3(.823,.426,.482),vec3(1.,.876,.609),tone);
 veil=mix(veil,apricot,uDusk);
 veil=mix(veil,vec3(.563,.658,.748)*(.743+.319*tone),uCloud);
 color=mix(color,veil,clouds.a*(1.-uNight)*(1.-uCloud*.18)*smoothstep(-.04,.062,dir.y));
 if(uRainbow>.001){
   float d=acos(clamp(dot(dir,normalize(vec3(-.196,-.279,-1.))),-1.,1.))-.732;
   float alpha=(1.-smoothstep(.012,.027,abs(d)))*smoothstep(.018,.169,h)*uRainbow;
   color=mix(color,arc(d),.72*alpha);
   color+=.06*vec3(1.,.92,.79)*uRainbow*(1.-smoothstep(-.08,.0,d));
   color=mix(color,arc(.115-d),.14*(1.-smoothstep(.014,.029,abs(d-.115)))*uRainbow);
 }
 // Wind-cut headlands. Integer frequencies meet continuously at the azimuth seam.
 float m=.038+.019*sin(9.*az)+.012*sin(23.*az+1.69)+.008*sin(40.*az)
        +.004*cos(139.*az)+.0023*cos(254.*az+3.)+.001*sin(531.*az);
 float q=.015+.009*cos(17.*az)+.006*sin(41.*az+.4)+.0019*sin(149.*az);
 vec3 shore=mix(vec3(.64,.835,.867),vec3(.646,.512,.61),uDusk);
 shore=mix(shore,vec3(.52,.623,.72),uCloud);
 color=mix(color,shore,(1.-smoothstep(m-.001,m+.001,dir.y))*.94);
 color=mix(color,shore*vec3(.76,.88,.91),1.-smoothstep(q-.001,q+.001,dir.y));
 color=mix(color,vec3(.737,.823,.844),uMist*.89);
 color=mix(color,vec3(.103,.203,.398)+vec3(.079,.128,.147)*(1.-sky),uNight);
 gl_FragColor=vec4(pow(max(color,vec3(.0)),vec3(2.2)),1.);
 #include <colorspace_fragment>
}`
const rainVS=env+`
attribute vec4 aParticle;
varying vec2 vUv;
varying float vAlpha;
uniform vec3 uVolume;
uniform float uLayer;
uniform vec4 uRoof[4];
uniform vec4 uCover[4];
float sheltered(vec3 w,float reach){
 for(int i=0;i<4;i++){
  vec4 a=uRoof[i],b=uCover[i];
  vec2 delta=w.xz-a.xy;
  vec2 local=vec2(dot(delta,b.zw),dot(delta,vec2(-b.w,b.z)));
  if(w.y<a.z+reach && w.y>a.w-reach && all(lessThan(abs(local),b.xy+vec2(.372*reach))))return 0.;
 }
 return 1.;
}
void main(){
 float f=aParticle.w;
 vec3 p,speed;
 float streak,alpha,width;
 if(uLayer>2.5){
  // Gravity accelerates drops falling from the lower edge of the eaves.
  float t=fract(uTime*(1.3+fract(f*9.)*.65)+f*67.);
  p=aParticle.xyz+vec3(.073*t,-2.46*t*t,.037*t);
  speed=vec3(.025,-1.,.011);
  streak=.046+.176*t;
  width=.018-.006*t;
  alpha=.88*smoothstep(.0,.072,t)*(1.-smoothstep(.92,1.,t))*step(f,.43+.57*uRain);
 }else{
  speed=vec3(2.89+.684*sin(uTime*.54+uLayer*.16),-10.35,.481)*(1.+.31*f);
  vec3 rel=mod(aParticle.xyz+speed*uTime-cameraPosition+uVolume,2.*uVolume)-uVolume;
  p=cameraPosition+rel;
  float r=length(rel);
  float nearD=uLayer<.5?.47:uLayer<1.5?3.74:10.51;
  float farD=uVolume.x;
  alpha=smoothstep(nearD*.7,nearD*1.16,r)*(1.-smoothstep(farD*.78,farD,r));
  streak=(.329+.241*uLayer)*(.84+fract(f*44.)*.62);
  width=max(.007,(.00472-.00091*uLayer)*r)*(.869+.37*fract(7.7*f));
  // Exclude the whole slanted ribbon, not just its centre, under a roof.
  alpha*=sheltered(p,.5*streak+1.36*width)*smoothstep(.0,.22,p.y)*step(f,.12+.88*uRain);
 }
 vec3 eye=(viewMatrix*vec4(p,1.)).xyz;
 vec3 fall=mat3(viewMatrix)*normalize(speed);
 vec2 side=vec2(-fall.y,fall.x)/max(.08,length(fall.xy));
 eye+=fall*position.y*streak;
 eye.xy+=side*position.x*width;
 vUv=uv;
 vAlpha=alpha*(uLayer<.5?.875:uLayer<1.5?.712:uLayer<2.5?.465:.95);
 gl_Position=projectionMatrix*vec4(eye,1.);
}`
const rainFS=env+`
varying vec2 vUv;
varying float vAlpha;
void main(){
 float v=1.-smoothstep(.12,.53,abs(vUv.x-.5));
 float a=v*smoothstep(0.,.59,vUv.y)*(1.-smoothstep(.883,1.,vUv.y));
 gl_FragColor=vec4(mix(vec3(.798,.936,1.),vec3(.976,.995,1.),vUv.y),
                   vAlpha*a*sqrt(uRain));
 #include <colorspace_fragment>
}`
const puddleVS=`
attribute vec4 aParticle;
attribute vec4 aSurface;
varying vec2 vUV;
varying vec3 vWorld,vNormal;
varying float vSeed;
void main(){
 vec2 span=position.xy*aSurface.xy;
 float s=sin(aSurface.z),c=cos(aSurface.z),k=aSurface.w;
 vec3 p=aParticle.xyz+vec3(c*span.x+s*span.y,-k*span.y,-s*span.x+c*span.y);
 vNormal=normalize(vec3(k*s,1.,k*c));
 vSeed=aParticle.w;vWorld=p;vUV=position.xy;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const puddleFS=env+`
uniform vec4 uLane;
uniform vec2 uGrade;
varying vec2 vUV;
varying vec3 vWorld,vNormal;
varying float vSeed;
void main(){
 vec2 p=vUV;float a=atan(p.x,p.y);
 float area=.815+.074*sin(a*3.+vSeed*5.)+.066*cos(a*5.+vSeed*13.)+.032*sin(a*11.);
 float edge=area-length(p);
 if(edge<.0)discard;
 vec3 V=normalize(vWorld-cameraPosition);
 vec3 refl=reflect(V,vNormal);
 refl.xz+=.009*vec2(sin(vWorld.z*52.+uTime*2.4),cos(vWorld.x*64.+uTime*1.84))*(.22+.78*uRain);
 float grazing=1.-abs(dot(vNormal,V));
 vec3 sky=mix(vec3(.54,.822,.93),vec3(.986,.52,.33),uDusk);
 sky=mix(sky,vec3(.068,.17,.34),uNight);
 sky=mix(sky,vec3(.298,.491,.622),uCloud);
 float scatter=.56+.22*sin(18.*refl.y+13.*refl.z)+.24*cos(6.*refl.x-14.2*refl.y);
 vec3 tint=sky*(.79+.26*scatter);
 float amber=0.;
 // Reflected directions meet the simplified walls and the lit windows.
 mat2 turn=mat2(uLane.z,uLane.w,-uLane.w,uLane.z);
 vec2 lane=turn*(vWorld.xz-uLane.xy);
 vec2 ray=turn*refl.xz;
 if(abs(lane.x)<2.13 && abs(lane.y)<9.06 && abs(ray.x)>.003){
  float dist=(2.23*sign(ray.x)-lane.x)/ray.x;
  float z=lane.y+ray.y*dist+.081*sin(vWorld.z*67.+1.1*uTime)*uRain;
  float h=vWorld.y+dist*refl.y-uGrade.x+z*uGrade.y;
  float f=fract(z*.5+.73);
  if(h<4.37 && abs(z)<8.32 && (ray.x<0. || z>-2.1)){
   vec3 wall=mix(vec3(.257,.193,.166),vec3(.071,.094,.169),uNight);
   if(h>3.32)wall=mix(vec3(.47,.152,.096),vec3(.127,.061,.088),uNight);
   float inside=step(1.,h)*step(h,2.2)*smoothstep(.015,.128,.29-abs(f-.5));
   wall=mix(wall,vec3(.19,.37,.47),inside);
   amber=inside*(.18*uDusk+.97*uNight);
   tint=mix(wall,sky,.18);
  }
  float l=length(vec2(abs(ray.x)*dist,ray.y*dist));
  amber+=.87*exp(-abs(h-2.77)*4.-abs(z-(ray.x<0.?-3.5:7.77))*4.)*min(1.,uNight+.34*uDusk)*step(.15,l);
 }
 float shimmer=.5+.5*sin(vWorld.z*123.+vWorld.x*32.+uTime*.9);
 tint+=vec3(1.,.471,.107)*amber*(.81+.19*shimmer);
 float bank=smoothstep(.884,.947,sin(14.2*vWorld.z+3.31*vWorld.x+.318*sin(vWorld.x*12.)+.095*uTime));
 tint+=vec3(.314,.335,.33)*(.83-.63*uNight)*bank*smoothstep(.084,.693,grazing);
 tint+=vec3(.139,.178,.188)*(.41+.59*shimmer)*(1.-smoothstep(.003,.031,edge));
 tint=mix(tint,uHaze,.71*uMist);
 float alpha=uWet*mix(.347,.804,grazing)*smoothstep(.0,.036,edge);
 gl_FragColor=vec4(tint,alpha);
 #include <colorspace_fragment>
}`
const rippleFS=env+`
varying vec2 vUV;
varying vec3 vWorld;
varying float vSeed;
void main(){
 float t=fract(uTime*(1.02+fract(7.7*vSeed)*.88)+vSeed*65.);
 float r=length(vUV);
 float c=abs(r-t*.874),d=abs(r-t*.656+.124);
 float w=clamp(fwidth(r)*.83,.024,.15);
 float ring=(1.-smoothstep(w*.34,w,c))+.51*(1.-smoothstep(w*.19,w*.873,d));
 float bead=(1.-smoothstep(.0,.151,r))*(1.-smoothstep(.0,.214,t));
 float alpha=(ring+bead)*(1.-smoothstep(.24,1.,t))*uRain;
 alpha*=1.-smoothstep(19.,43.,distance(cameraPosition,vWorld));
 gl_FragColor=vec4(.823,.958,1.,min(.93,alpha));
 #include <colorspace_fragment>
}`
// The glasshouse can be assembled after the weather. Reuse the installed
// pane geometry so highlights on the moving sash travel with the panel.
const glassVS=`
varying vec3 panePosition,paneNormal;
void main(){
 panePosition=position;
 paneNormal=normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const glassFS=env+`
varying vec3 panePosition,paneNormal;
float beadHash(vec2 v){
 vec3 t=fract(v.xyx*vec3(.1031,.103,.0973));
 t+=dot(t,t.yzx+33.33);
 return fract((t.x+t.y)*t.z);
}
vec3 drops(vec2 p,float shift){
 float row=floor(p.x);
 float s=beadHash(vec2(row,shift));
 float rate=mix(.074,.37,s);
 float progress=uTime*rate+s*86.;
 float moving=progress+sin(progress*6.283)*.096;
 vec2 grid=vec2(p.x,p.y+moving);
 vec2 tile=floor(grid);
 float alive=step(.51,beadHash(tile+31.7));
 vec2 q=fract(grid)-vec2(.17+.66*s,.186);
 q.x+=.035*sin(p.y*16.+shift*1.5)+.023*sin(p.y*7.1);
 vec2 lens=q*vec2(6.32,28.2);
 float d=length(lens);
 float radius=.646+.349*beadHash(tile+8.);
 float edge=1.-smoothstep(radius*.63,radius,d);
 float bright=1.-smoothstep(.141,.46,length(lens-vec2(-.19,.366)));
 float trail=(1.-smoothstep(.011,.042,abs(q.x)))*smoothstep(.006,.028,q.y)*(1.-smoothstep(.05,.561,q.y));
 return vec3(edge,bright,trail)*alive;
}
void main(){
 vec3 n=normalize(paneNormal);
 vec2 uv=abs(n.z)>.88?panePosition.xy:panePosition.zy;
 if(abs(n.y)>.26)uv=vec2(panePosition.z,panePosition.y*1.54);
 vec3 drop=drops(uv*vec2(13.,2.69),4.81)+.62*drops(uv*vec2(29.,3.93),9.57);
 vec2 tile=uv*vec2(49.,38.);
 vec2 cell=floor(tile),p=fract(tile)-vec2(.21+.58*beadHash(cell),.21+.58*beadHash(cell+37.1));
 float glint=step(.776,beadHash(cell+6.62))*(1.-smoothstep(.071,.179,length(p)));
 float a=.46*drop.r+.69*drop.g+.216*drop.b+.299*glint;
 vec3 colour=mix(vec3(.118,.286,.433),vec3(.944,.997,1.),min(1.,drop.g+.68*drop.b+.79*glint));
 gl_FragColor=vec4(colour,min(.928,a*uRain));
 #include <colorspace_fragment>
}`
function create(T,I){
  const d=I.layout,group=new T.Group(),weather=forecast()
  const {scene,camera}=I
  let seed=(Number(I.seed)||0)^0x9b1297a
  const random=(a=0,b=1)=>mix(a,b,((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const uniform=value=>({value}),vec=(...a)=>new T.Vector3(...a),C=c=>new T.Color(c)
  const skyTexture=makeClouds(T,random)
  group.name='climate';scene.add(group);I.groups.climate=group
  const fog=scene.fog=new T.FogExp2(0xc4e6e4,.008)
  const U={uTime:uniform(0),uClouds:uniform(skyTexture),uSun:uniform(vec(.55,.53,-.65)),
    uDay:uniform(1),uDusk:uniform(0),uNight:uniform(0),uRain:uniform(0),uCloud:uniform(0),
    uHaze:uniform(fog.color),uMist:uniform(0),uRainbow:uniform(0),uWet:uniform(0)}
  function surface(name,geo,vertexShader,fragmentShader,values={},order=2,sky=false){
    const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{...U,...values},transparent:!sky,
      side:T.DoubleSide,depthTest:true,depthWrite:false,fog:false})
    mat.forceSinglePass=true
    const o=new T.Mesh(geo,mat);o.name=name;o.frustumCulled=false;o.renderOrder=order
    group.add(o)
    return o
  }
  function instances(particles,surfaces){
    const geo=new T.InstancedBufferGeometry()
    const p=new T.PlaneGeometry(surfaces?2:1,surfaces?2:1)
    geo.setIndex(p.index)
    for(const k of ['position','uv'])geo.setAttribute(k,p.getAttribute(k))
    geo.setAttribute('aParticle',new T.InstancedBufferAttribute(new Float32Array(particles),4))
    if(surfaces)geo.setAttribute('aSurface',new T.InstancedBufferAttribute(new Float32Array(surfaces),4))
    geo.instanceCount=particles.length/4
    return geo
  }
  const sky=surface('cloud panorama',new T.PlaneGeometry(2,2),skyVS,skyFS,{},500,true)
  const wet=[],splashes=[],wave=[],puddles=[],shape=[],roofs=[],covers=[],drips=[]
  const rotate=(pos,yaw,x,z)=>[pos[0]+x*Math.cos(yaw)+z*Math.sin(yaw),pos[1]-x*Math.sin(yaw)+z*Math.cos(yaw)]
  const shade=(pos,yaw,w,l,bottom,top)=>{
    roofs.push(new T.Vector4(...pos,top,bottom));covers.push(new T.Vector4(w,l,Math.cos(yaw),-Math.sin(yaw)))
  }
  const eave=(pos,yaw,y,w,z,alongX=true)=>{
    const count=Math.ceil(14*w)
    for(let i=0;i<count;i++){
      const u=random(-w,w)
      const [x,v]=rotate(pos,yaw,alongX?u:z,alongX?z:u)
      drips.push(x,y,v,random())
    }
  }
  let glass=d.high(3.92,-.72),glassYaw=d.az-.59
  shade(glass,glassYaw,2.48,1.891,d.h-.3,d.h+3.61)
  for(const sign of [-1,1])eave(glass,glassYaw,d.h+2.24,1.79,sign*2.499,false)
  shade(d.shelter,-.14,2.464,1.517,.4,3.859)
  eave(d.shelter,-.14,3.719,2.391,1.621)
  const home=d.homes[0],shop=d.lane(home[0],home[1]),yaw=d.r+home[2],y=d.height(home[1])+.114
  shade(rotate(shop,yaw,0,1.05),yaw,2.28,2.518,y-.4,y+2.59)
  eave(shop,yaw,y+2.466,2.236,3.59)
  const ly=d.bank(...d.lh)
  shade(rotate(d.lh,0,0,2.12),0,1.117,1.33,ly,ly+2.6)
  eave(d.lh,0,ly+2.355,1.09,3.463)
  for(let i=0;i<4;i++){
    const pts=i===3?drips:[],extent=[5.1,14.1,43,1][i]
    const count=[798,3216,6576,0][i]
    for(let j=0;j<count;j++)pts.push(random(0,extent*2),random(0,extent*2),random(0,extent*2),random())
    wet.push(surface(i===3?'eaves':'rain '+i,instances(pts),rainVS,rainFS,
      {uLayer:uniform(i),uVolume:uniform(vec(extent,extent,extent)),uRoof:uniform(roofs),uCover:uniform(covers)},15-i))
  }
  const splash=(x,y,z,w,a=0,grade=0)=>{
    splashes.push(x,y,z,random());wave.push(w,w,a,grade)
  }
  for(let i=0;i<4700;i++){
    const x=random(-42,42),z=random(-35,47)
    if(d.shore(x,z)<-.32)splash(x,.048,z,random(.081,.23))
  }
  // More ringlets close to the quay, in the inlet and beneath the short bridge.
  for(const [x,z,r] of [[d.pier[0],d.pier[1],11],[...d.beach,9],[...d.pool,9],[3,-2,7]]){
    for(let i=0;i<531;i++){
      const u=x+random(-r,r),v=z+random(-r,r)
      if(d.shore(u,v)<-.1)splash(u,.051,v,random(.067,.186))
    }
  }
  const grade=d.height(0)-d.height(1)
  const addPool=(x,y,z,w,h,yaw=0,slope=0)=>{
    puddles.push(x,y,z,random());shape.push(w,h,yaw,slope)
  }
  for(let i=0;i<288;i++){
    const u=random(-1.838,1.863),v=random(-8.31,8.56),[x,z]=d.lane(u,v)
    splash(x,d.height(v)+.062,z,random(.046,.126),d.r,grade)
  }
  for(let i=0;i<24;i++){
    const u=random(-1.48,1.433),v=random(-8.311,8.43),[x,z]=d.lane(u,v)
    addPool(x,d.height(v)+.052,z,random(.276,.736),random(.178,.717),d.r,grade)
  }
  for(let i=0;i<141;i++){
    let x=d.pier[0]+random(-1.857,1.935),z=d.pier[1]+random(-7.428,.481)
    splash(x,1.151,z,random(.051,.116))
    if(i%10===0)addPool(x,1.14,z,random(.196,.55),random(.157,.42))
  }
  wet.push(surface('rain rings',instances(splashes,wave),puddleVS,rippleFS,{},6))
  const lane=d.lane(0,0)
  const pools=surface('sky in wet paving',instances(puddles,shape),puddleVS,puddleFS,
    {uLane:uniform(new T.Vector4(lane[0],lane[1],Math.cos(d.r),Math.sin(d.r))),
     uGrade:uniform(new T.Vector2(d.height(0),grade))},4)
  const colors=[0xc9e8e8,0xffb686,0x315883,0xa0b9c3,0xc9d7d7].map(C)
  const glassRain=[]
  let current
  function beadWindows(show){
    if(!I.glasshouse)return
    if(show&&!glassRain.length){
      I.glasshouse.traverse(child=>{
        const m=child.material
        if(!child.isMesh||!m?.isShaderMaterial||!m.uniforms?.night)return
        const pass=surface('water on glass',child.geometry,glassVS,glassFS,{},16)
        pass.matrixAutoUpdate=false;pass.userData.sharedGlass=true
        glassRain.push({child,pass})
      })
    }
    for(const {child,pass} of glassRain){
      pass.visible=show&&child.visible
      if(!pass.visible)continue
      child.updateWorldMatrix(true,false)
      pass.matrix.copy(child.matrixWorld);pass.matrixWorldNeedsUpdate=true
    }
  }
  function update(t,clockState){
    const state=current=weather.update(t,clockState)
    const {rain,cloud,mist,day,dusk,night,rainbow,wet:wetness}=state
    U.uTime.value=t;U.uRain.value=rain;U.uCloud.value=cloud;U.uMist.value=mist
    U.uDay.value=day;U.uDusk.value=dusk;U.uNight.value=night
    U.uRainbow.value=rainbow;U.uWet.value=wetness
    const l=I.clock?.config?.light||globalThis.IslandConfig?.light
    const meridian=l?ramp(l.day+.5,l.dusk+(l.night-l.dusk)*.53,clockState.hour):.53
    // Traverse the bay from the east toward the lighthouse. The climate
    // determines sun-up, the apparent arc is composed for the landscape.
    const a=1.47-2.235*meridian
    const elevation=.089+day*(.14+1.48*Math.sin(Math.PI*meridian))
    U.uSun.value.set(Math.sin(a),elevation,Math.cos(a)).normalize()
    state.lightDirection=U.uSun.value
    fog.color.copy(colors[0]).lerp(colors[1],dusk).lerp(colors[2],night).lerp(colors[3],cloud).lerp(colors[4],mist)
    const base=mix(.00817,.00511,night)*(1-.58*ramp(11,44,camera.position.y))
    fog.density=base+.0048*cloud+.052*mist
    for(const o of wet)o.visible=rain>.0001
    pools.visible=wetness>.0001
    beadWindows(rain>.002)
    return state
  }
  function dispose(){
    for(const o of group.children){if(!o.userData.sharedGlass)o.geometry.dispose();o.material.dispose()}
    skyTexture.dispose();group.removeFromParent()
    if(scene.fog===fog)scene.fog=null
    if(I.groups.climate===group)delete I.groups.climate
  }
  return {object3d:group,sky,update,save:weather.save,setWeather:weather.setWeather,playWeatherScript:weather.playWeatherScript,
    getState:()=>current,dispose}
}
globalThis.IslandClimate={create,forecast}
})()
