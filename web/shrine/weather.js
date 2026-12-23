'use strict'
let gustTime=-100,forcedLamp
H.gust=()=>gustTime=S.t
function gustAt(t){let u=min(mod(t-28,67),t-gustTime>=0?t-gustTime:100);return ramp(0,1.8,u)*(1-ramp(2,5,u))}
H.setHour=h=>S.hour=mod(h,24)
H.lights=v=>forcedLamp=v
H.getState=()=>({...S})
function light(t){
 const h=S.hour,u=uniforms,day=ramp(6.55,8.65,h)*(1-ramp(16,17.58,h)),dusk=ramp(15.17,16.27,h)*(1-ramp(16.23,17.58,h)),dawn=ramp(6.45,7.8,h)*(1-ramp(8,10,h)),noon=ramp(8,10.4,h)*(1-ramp(12,15,h))
 S.night=1-day;S.wind=gustAt(t-2);S.cloud=.66*ramp(.61,1,sin(.103*t-2.21))
 for(let id of ['night','wind','wet','rain','cloud','mist'])u[id].value=S[id]
 u.clock.value=t;u.lamp.value=forcedLamp??1-ramp(6.95,8.23,h)*(1-ramp(15.63,16.66,h))
 u.orb.value=1+.36*S.night+.17*S.cloud+.052*cos(t*1.45)+.25*(1-ramp(0,1,mod(t,36)))
 u.sun.value.set(cos((h-7)*.348),.16+.88*max(0,sin((h-7)*P/9.76)),sin((11-h)*.366)).lerp(V(.48,.75,-.43),S.night).normalize()
 u.keyLight.value.set(1.22,1.04,.827).lerp(V(1.07,1.09,1.035),noon).lerp(V(1.32,.73,.447),dusk).lerp(V(1.29,.973,.85),dawn).lerp(V(.82,.901,.986),S.rain).lerp(V(.466,.555,.835),S.night)
 u.shade.value.set(.542,.493,.642).lerp(V(.292,.254,.481),dusk).lerp(V(.24,.277,.464),S.night)
 u.haze.value.copy(rgb(0xffebce)).lerp(rgb(0xff9c76),dusk).lerp(rgb(0xf4c1c1),dawn).lerp(rgb(0xd1d6df),S.rain).lerp(rgb(0x343665),S.night)
 u.sky.value.copy(rgb(0x73bde7)).lerp(rgb(0x9d84b3),dusk).lerp(rgb(0xa0b3c5),S.rain).lerp(rgb(0x141838),S.night)
 u.haze.value.lerp(rgb(0xeee6e2).lerp(rgb(0x525477),S.night),S.mist)
 u.sky.value.lerp(rgb(0xebedf1).lerp(rgb(0x333653),S.night),S.mist)
 if(S.after){u.sun.value.y*=1-.56*S.after;u.sun.value.normalize();u.keyLight.value.lerp(V(1.34,.946,.603),S.after*day)}
 if(style==='wash'){u.shade.value.multiply(V(.681,.892,1.13));u.keyLight.value.multiply(V(1.14,.98,.83))}
 if(style==='paper'){u.shade.value.multiply(V(1.29,1.212,1.094));u.keyLight.value.multiply(V(.904,.92,.89))}
 if(style==='scarlet'){u.shade.value.multiply(V(.68,.42,.86));u.keyLight.value.multiply(V(1.14,.85,.86))}
 if(style==='a'){u.shade.value.multiplyScalar(.77);u.keyLight.value.multiply(V(1.13,.94,.82))}
 if(style==='c'){u.shade.value.multiplyScalar(1.26);u.keyLight.value.multiply(V(.86,1,1.21))}
}
function atmosphere(){
 let skybox=new T.Mesh(new T.SphereGeometry(170,48,32),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
 fragmentShader:`varying vec3 ray; uniform vec3 sky,haze;uniform float nearView,night,clock,mist;
 float hash(vec2 c){return fract(sin(dot(c,vec2(31.2,92.8)))*19461.83);}
 void main(){
 vec3 d=normalize(ray);float y=d.y;
 vec3 c=mix(haze,sky,smoothstep(-.04,.82,abs(y)+nearView*.08));
 if(nearView<.5)c=mix(haze,sky,clamp(.87+y,0.,1.)*.64);
 vec2 p=d.xz/(.12+abs(y));vec2 u=p*97.;;
 float star=hash(floor(u));float a=smoothstep(.941,1.,star)*smoothstep(.195,.04,length(fract(u)-.5));
 c+=a*night*night*(1.-mist*.9)*(.7+.22*sin(clock*1.3+star*58.));
 vec3 moon=normalize(mix(vec3(.207,-.261,-.96),vec3(-.084,.928,-.371),nearView));float r=distance(d,moon);
 c+=vec3(1.,.89,.68)*night*pow(night,3.)*(1.-mist*.95)*(.28*exp(-r*13.)+smoothstep(.045,.043,r));
 float w=sin(d.x*5.+d.z*9.+clock*.023)*.042+.024*sin(d.z*17.+d.x*3.);
 c+=.086*(1.-mist)*(1.-night)*smoothstep(.11,0.,abs(y-.336-w))*nearView;
 gl_FragColor=vec4(c,1.);
 }`}))
 skybox.layers.set(1);skybox.frustumCulled=false;skybox.renderOrder=-100;scene.add(skybox)
 let far=H.groups.far=group(scene);far.userData.unlit=true
 for(let i=0;i<3;i++){
 let p=[],idx=[],r=42+i*17
 for(let j=0;j<=200;j++){
 let a=j*U/200,h=4+4*i+3*sin(6*a+i)+2.7*sin(12*a)+2*sin(4*a)+rnd(-1.2,1.2)
 for(let y of [-22,h])p.push([sin(a)*r,y,cos(a)*r])
 if(j)idx.push(j*2-2,j*2,j*2+1,j*2-2,j*2+1,j*2-1)
 }
 add(far,meshGeo(p,idx),[0x587583,0x7786a6,0x9bacca][i])
 }
 for(let i=0;i<212;i++){
 let a=rnd(0,U),r=rnd(24,37),height=rnd(4,13)
 let col=choose([0x34594e,0x4f7272,0x416461])
 let x=sin(a)*r,z=cos(a)*r
 let shape=geo('fir'+i%9,()=>{
 let poly=[],idx=[]
 for(let j=0;j<40;j++){
 let w=(1-j/40)**.72*(.063+.121*noise(j*13+i))
 for(let s of sides)poly.push([w*s,j/40-.03*noise(i+s*j),0])
 let k=2*j;if(j)idx.push(k-2,k-1,k,k-1,k+1,k)
 }
 return meshGeo(poly,idx)})
 add(far,shape,col,x,-2,z,height+4,height+4,1,[0,a,0])
 }
 box(far,[0x6a864a,4],0,-3.41,0,112,.12,112)
}

function shafts(){
 let fx=H.groups.fx
 for(let [x,y,z,w,len] of [[-2.4,10.68,-5.62,1.44,15.2],[-1.39,10.78,-6.37,.427,14.1],[-.26,11.16,-5.89,.765,15.4],[-9,5.9,-6.3,1.18,5.46],[13.1,9.4,5.4,1.42,15.4],[11.84,9.4,5.08,.5,15.7],[6.14,8.66,12.3,1.38,13.1],[1.2,7.7,7.65,.47,12.4]]){
 let m=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float rain,cloud,night,mist;
 void main(){float r=abs(v.x-.5)*2.;float a=(1.-smoothstep(.31,1.,r))*(.22+.78*sin(3.14159*v.y));gl_FragColor=vec4(1.,.78,.39,a*(.114+mist*.055)*(1.-rain)*(1.-night)*(1.-cloud));}`})
 let o=new T.Mesh(new T.PlaneGeometry(2*w,len),m);fx.add(o);o.layers.set(1)
 tick(t=>{
 let dawn=V(.57,.81,.46).normalize()
 let dir=x===-9?V(0,1,0):V(-.34,.77,-.62).normalize().lerp(dawn,ramp(10,8,S.hour)).normalize()
 if(z>0){dir=dawn;o.visible=S.mist>.004;o.scale.x=S.mist}
 let across=V().crossVectors(dir,camera.position.clone().sub(V(x,y,z))).normalize()
 o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(across,dir,V().crossVectors(across,dir)))
 o.position.set(x,y,z).addScaledVector(dir,-len/2)
 })
 }
 let pts=group(fx);pts.userData.unlit=true
 for(let i=0;i<320;i++){let y=rnd(0,9);oval(pts,[0xffe898,9],rnd(-2.55,2.73)+.26*(9-y),y,2.3-y*.77,.017,.017,.017,null,4)}
 tick(t=>{pts.position.set(.22*sin(t*.69),.21*sin(t*.32),.15*cos(t*.71));pts.visible=S.rain<.6&&S.mist<.16})
}
let climate=null
H.setWeather=(weather,{transition=weather==='afterRain'?60:40}={})=>{
 climate={weather,start:S.t,from:[S.rain,S.wet,S.mist],transition}
 S.weather=weather;H.climate(S.t)
}
H.setRain=(rain,wet=rain)=>{climate=null;Object.assign(S,{rain:clamp(rain),wet:clamp(wet),mist:0})}
H.climate=t=>{
 if(!climate)return
 let {weather,start,from,transition}=climate,dt=max(0,t-start),u=transition?sm(dt/transition):1
 let goal=weather==='shower'?[1,1,0]:weather==='mist'?[0,.27,1]:weather==='afterRain'?[0,1-clamp((dt-transition)/240),0]:[0,0,0]
 ;[S.rain,S.wet,S.mist]=blend(from,goal,u)
 if(weather==='afterRain')S.after=u*S.wet
 else S.after=0
}
function rainLines(g){
 let geom=new T.BufferGeometry(),p=[],uv=[]
 for(let i=0;i<1500;i++){
 let x=rnd(-16,16),z=rnd(-16,16),y=rnd(0,12),roof=H.shelters.find(a=>x>a.x0&&x<a.x1&&z>a.z0&&z<a.z1)
 for(let j=0;j<2;j++){p.push(x,y,z);uv.push(roof?roof.eaveY:z< -4.2&&x> -4?3.24:0,j)}
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(p,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 let a=new T.LineSegments(geom,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
 vertexShader:`uniform float clock;varying float f;void main(){vec3 v=position;float y=mod(v.y-clock*(6.1+fract(v.x)),12.);v.y=y+uv.y*.43;v.x+=.047*y+.026*uv.y;f=smoothstep(uv.x,uv.x+.12,y);gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
 fragmentShader:`varying float f;uniform float rain;void main(){gl_FragColor=vec4(.78,.918,1.,rain*f*.79);}`}))
 a.frustumCulled=false;g.add(a);a.layers.set(1)
 tick(()=>a.visible=S.rain>.001)
}
const vapour=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 st;uniform vec3 haze;uniform float mist;
 void main(){float a=length(st*2.-1.);gl_FragColor=vec4(haze,mist*.437*(1.-smoothstep(.09,1.,a)));}`})
function weatherFX(){
 let g=H.groups.fx;rainLines(g)
 let drops=group(g),pools=group(g),dew=group(g)
 for(let j=0;j<36;j++){
 let p=group(drops),x=j<30?rnd(-3.64,3.71):rnd(1.31,2.178),z=j<30?rnd(9.61,15.51):rnd(-6.75,-5.72)
 ring(p,[0xc1efff,12],0,0,0,1,.026,flat,28)
 p.position.set(x,j<30?.036:4.198,z)
 tick(t=>p.scale.setScalar((j<30?.366:.122)*mod(t*.725+j*.381,1)*S.rain))
 }
 for(let a of H.shelters){
 let z=a.z1
 for(let i=0;i<15;i++){
 let x=mix(a.x0,a.x1,(i+.42)/15),y=H.floorAt(x,z)||.02,d=group(drops),splash=group(drops)
 oval(d,[0xc7edff,12],x,0,z,.005,.029,.005,null,6)
 ring(splash,metal,0,0,0,.136,.005)
 splash.position.set(x,y+.036,z)
 tick(t=>{let f=mod(t*1.29+.535*i,1);d.position.y=mix(a.eaveY,y,f*f);splash.scale.setScalar(mod(f+.146,1)*S.rain)})
 }}
 for(let i=0;i<168;i++){
 let z=rnd(-4.146,11.763),x=i<80?9+choose(sides)*2.576:rnd(-3.54,4.86)
 oval(dew,[0xc6e4ed,12],x,abs(x-9)<3?stairY(z)+.039:.017,z,.009,.006,.009,null,8)
 }
 for(let [x,z,y] of [[9,11.2,.069],[8,7.64,.078],[-2.5,4.7,.075],[3.99,5.12,.081],[9,-5.183,3.289],[-9.31,7.85,.077]]){
 oval(pools,[0x9abbd1,5],x,y,z,.74,.015,.316,null,24,water)
 for(let i=0;i<6;i++)oval(pools,i%2?verm:gold,x+rnd(-.41,.41),y+.026,z+rnd(-.18,.18),rnd(.065,.186),.005,.016,null,8,water)
 }
 // Low, soft banks move independently along the creek and over the lime slices.
 for(let i=0;i<15;i++){
 let w=rnd(1.3,3.66),h=rnd(.123,.43),a=new T.Mesh(new T.PlaneGeometry(i<9?w:2.1*w,h*2.4),vapour)
 a.layers.set(1);g.add(a)
 tick(t=>{
 a.visible=S.mist>.002
 a.position.set((i<9?1.5:2.83*sin(i*3.71))+.46*sin(.27*t+i),.28+.072*sin(.27*t+i),-3+1.25*i)
 a.quaternion.copy(camera.quaternion)
 })
 }
 for(let i=0;i<7;i++){
 let a=new T.Mesh(new T.PlaneGeometry(4.19,.692),vapour)
 a.layers.set(1);g.add(a)
 tick(t=>{
 a.visible=S.mist>.001
 a.position.set((i<2?13.31:i<5?6.74:1.42)+2.1*sin(.13*t+i*1.731),3.463+.072*sin(.21*t+i),[-11.08,-12.49,-9.76,-7.08,-5.84,-6.87,-5.07][i])
 a.quaternion.copy(camera.quaternion)
 })
 }
 for(let i=0;i<94;i++)oval(drops,metal,choose([-13.57,-6.518])+rnd(-.919,.91),rnd(1.024,3.742),-1.516,.009,.024,.009,null,6,water)
 tick(t=>{
 pools.visible=S.wet>.01;pools.scale.y=1;dew.visible=S.wet>.32
 drops.visible=S.rain>.035
 })
}
function drifting(){
 let g=H.groups.fx,swirl=null
 H.leaves={swirl(pos){swirl={pos,t:S.t}},release(){swirl=null}}
 for(let i=0;i<13;i++){
 let p=group(g),k=i%3===0
 for(let j=0;j<7;j++)leaf(p,rnd(-1.72,1.72),rnd(-.5,.5),rnd(-1.42,1.42),rnd(.061,.124),rnd(0,U),!k,rnd(-.79,.79))
 tick(t=>{
 let u=mod(i*.237+t*(k?.151:.092),1)
 p.position.set((k?4.484:-1.58)+.71*sin(12*u+i),(.996-u)*8.58,-3.5+11*u)
 p.rotation.set(u*4,k?t*1.32:.47*sin(6*u),.33*cos(13*u))
 p.visible=i<13-S.rain*9
 p.scale.setScalar(ramp(0,.081,u)*(1-ramp(.924,1,u)))
 })
 }
 let tornado=group(g)
 for(let i=0;i<83;i++){
 let v=i*2.39,r=rnd(.212,1.49)
 leaf(tornado,r*cos(v),rnd(0,1.506),r*sin(v),rnd(.064,.13),v,true,rnd(-1.43,1.43))
 }
 tick(t=>{
 let f=swirl?mod(t-swirl.t,6):mod(t-29,67)
 tornado.visible=f<6;let a=swirl?.pos||[-1.27,.073,-1.046]
 tornado.position.set(...a);tornado.rotation.y=-1.55*f;tornado.scale.y=sin(P*f/6)**2
 })
 for(let j=0;j<7;j++){
 let p=group(g);leaf(p,0,0,0,.107,.74)
 tick(t=>{let u=mod(t*.087+j*.1428,1);p.position.set(1.46+.325*sin(9*u+j),.078,-3.154+u*12.398);p.rotation.y=t*.736+j})
 }
}
H.buildWeather=()=>{weatherFX();drifting()}

