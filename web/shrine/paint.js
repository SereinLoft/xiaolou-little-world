'use strict'
// 星落庭 · directly shade in display space so the pigments match the palette.
const T=THREE,V=(...v)=>new T.Vector3(...v),{sin,cos,abs,sqrt,atan2,min,max,floor,hypot,PI:P}=Math,U=2*P,
 q=new URLSearchParams(location.search),arg=k=>q.get(k),seed=+(arg('seed')||1),
 clamp=(a,l=0,h=1)=>min(h,max(l,a)),mix=(a,b,f)=>a+(b-a)*f,sm=x=>(x=clamp(x),x*x*(3-2*x)),
 ramp=(a,b,x)=>sm((x-a)/(b-a)),mod=(x,b)=>((x%b)+b)%b,blend=(a,b,f)=>a.map((v,i)=>mix(v,b[i],f)),
 noise=i=>mod(sin(i*12.991+seed*77.8)*43758.545,1),choose=a=>a[floor(rnd(0,a.length))],rgb=c=>V(c>>16,(c>>8)&255,c&255).multiplyScalar(1/255)
let indexRand=0
function rnd(a=0,b=1){return mix(a,b,noise(++indexRand))}
const canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false}),
 scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.025,260),
 H=window.H={BASE:'/shrine/',scene,camera,renderer,groups:{},props:{},seed,paused:arg('paused')==='1',colliders:[],walkable:[],shelters:[],views:{},updates:[]},
 S={t:0,hour:15,weather:'clear',rain:0,mist:0,wet:0,night:0,cloud:0,wind:0},
 tick=f=>H.updates.push(f), world=o=>o.getWorldPosition(V()),el=id=>document.getElementById(id)
const sunCamera=new T.OrthographicCamera(-24,24,22,-22,.1,100),
 shadow=new T.WebGLRenderTarget(4096,4096,{depthTexture:new T.DepthTexture(4096,4096)}),
 depthMat=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide}),
 target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)}),
 uniforms={},style=arg('style')||'b'
for(let [k,value] of Object.entries({clock:0,night:0,wet:0,rain:0,mist:0,cloud:0,wind:0,sun:V(),sky:V(),haze:V(),keyLight:V(),shade:V(),lamp:0,nearView:0,shadowTex:shadow.depthTexture,sunVP:new T.Matrix4(),palette:({wash:1,paper:2,scarlet:3})[style]||0,ink:({a:.76,c:.22,wash:.21,paper:.034,scarlet:.87})[style]??.45,lights:Array.from({length:48},()=>new T.Vector4(0,0,0,100)),orb:1}))uniforms[k]={value}
const common=`
 uniform float clock,night,wet,rain,mist,cloud,wind,lamp,nearView,orb;
 uniform vec3 sun,sky,haze,keyLight,shade;
 uniform mat4 sunVP;
 varying vec3 wp,N,pigment,localP;
 varying vec2 st;
 varying float kind;
`
function paint(map=null,alpha=1,base=0xffffff,mode=0,actor=false){
 return new T.ShaderMaterial({
 uniforms:{...uniforms,tex:{value:map},base:{value:rgb(base)},mode:{value:mode},alpha:{value:alpha}},
 defines:{...(map?{PRINT:1}:{}),...(actor?{ACTOR:1}:{})},
 side:T.DoubleSide,transparent:alpha<1,depthWrite:alpha===1,
 vertexShader:common+`
 attribute vec4 paintData;
 uniform vec3 base;
 uniform float mode;
 #include <common>
 #include <morphtarget_pars_vertex>
 #include <skinning_pars_vertex>
 void main(){
 #include <skinbase_vertex>
 #include <beginnormal_vertex>
 #include <morphnormal_vertex>
 #include <skinnormal_vertex>
 #include <begin_vertex>
 #include <morphtarget_vertex>
 #include <skinning_vertex>
 vec4 w=modelMatrix*vec4(transformed,1.);
 #if defined(PRINT) || defined(ACTOR)
 pigment=base; kind=mode;
 #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
 pigment*=pow(max(color.rgb,vec3(0.)),vec3(.454545));
 #endif
 #else
 pigment=paintData.rgb;kind=paintData.a;
 #endif
 wp=w.xyz;localP=position;
 if(kind==3.||kind==14.) wp.x+=(.023+.092*wind)*sin(wp.z*1.3+clock*1.7+wp.y)*(.5+.5*sin(wp.x*2.5+clock));
 if(kind==5.)wp.y+=.008*sin(wp.z*4.+clock*1.7+wp.x);
 N=normalize(transpose(mat3(viewMatrix))*normalMatrix*objectNormal); st=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`,
 fragmentShader:common+`
 uniform sampler2D shadowTex,tex;
 uniform float alpha;
 uniform vec4 lights[48];
 float hash(vec2 v){vec3 p=fract(vec3(v.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float field(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec3 c=pigment,n=normalize(N),v=normalize(cameraPosition-wp);float a=alpha;
 #ifdef PRINT
 vec4 m=texture2D(tex,st);
 #ifdef ACTOR
 m.rgb=pow(max(m.rgb,vec3(.00001)),vec3(.45455));
 #endif
 c*=m.rgb;a*=m.a;if(a<.1)discard;
 #endif
 if(dot(n,v)<0.)n=-n;
 float k=floor(kind+.5),d=length(cameraPosition-wp);
 vec2 uv=wp.xz+wp.y*vec2(.39,.57);
 bool inside=wp.x< -4.26&&wp.z< -1.1&&wp.z> -10.1&&wp.y<4.85;
 bool dry=inside||(wp.x< -4.2&&wp.z<.7&&wp.z> -10.7)||(wp.z< -8.8&&abs(wp.x-9.)<3.3)||(wp.z< -4.4&&wp.z> -7.8&&abs(wp.x-2.3)<1.97);
 float damp=dry?0.:wet;
 float slope=1.-abs(dot(n,sun));
 vec3 coord=(sunVP*vec4(wp+n*sign(dot(n,sun))*(.006+.019*slope),1.)).xyz*.5+.5;
 // Tent-filtered PCF. Compare at texel centres, blend visibility, not depth.
 vec2 texel=coord.xy*4096.-.5,origin=floor(texel),frac=fract(texel);
 float lit=0.,bias=.000095+.00019*slope;
 for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){
 vec2 tap=vec2(float(i),float(j)),w=max(vec2(0.),2.-abs(tap-frac));
 lit+=w.x*w.y*step(coord.z-bias,texture2D(shadowTex,(origin+tap+.5)/4096.).r);
 }
 lit*=.0625;
 if(any(greaterThan(abs(coord.xy-.5),vec2(.499))))lit=1.;
 float nd=dot(n,sun),rim=pow(1.-abs(dot(n,v)),3.);
 float mott=field(uv*.83+vec2(.05*sin(clock),0.))+.32*field(uv*4.+.09*sin(clock));
 float dapple=smoothstep(.35,.46,mott);
 float light=(.34*smoothstep(-.26,-.09,nd)+.5*smoothstep(-.015,.134,nd)+.16*smoothstep(.52,.71,nd))*lit;
 light*=1.-cloud*.52-rain*.46-mist*.22;
 if(k==15.||k==16.||k==17.){
 vec3 b=localP;
 float v1=sin(b.x*37.+b.z*21.)*.006+sin(b.y*54.)*.004;
 if(k==15.&&b.y>-.019+.086*exp(-410.*b.x*b.x)+v1)c=b.x<.012+v1?vec3(.976,.483,.142):vec3(.169,.13,.144);
 if(k==16.&&b.y>.03+.072*sin(26.*b.z+18.*b.x)+v1)c=sin(23.*b.z-16.*b.x)+b.x*3.>.1?vec3(.975,.488,.169):vec3(.193,.158,.17);
 if(k==17.&&b.y>.021*sin(b.z*27.)-.016&&cos(b.x*38.+b.z*21.)>.1)c=vec3(1.,.191,.066);
 }
 if(k==1.){c*=.91+.1*field(uv*7.)+.07*field(uv*60.);c=mix(c,vec3(.47,.55,.28),.38*smoothstep(.93,1.,mott));}
 if(k==2.){float r=wp.y+wp.z*.84+wp.x*.031;c*=.94+.07*field(vec2(wp.x*.66+wp.z,r*66.+sin(uv.x*4.)))+.013*sin(r*146.+mott*7.);}
 if(k==18.){
 float angle=atan(wp.z+5.63,wp.x+1.48+clamp((wp.y-3.24)*.11,0.,.42));
 float grain=field(vec2(angle*31.+.6*sin(wp.y*2.3+angle*8.),wp.y*1.19));
 c*=.83+.23*grain+.083*field(vec2(wp.x*9.+wp.z*6.,wp.y*1.7));
 light=.67*light+.33*lit*smoothstep(-.53,.67,nd);
 }
 if(k==3.||k==14.){light=max(light,(.19+.38*lit+.28*max(0.,dot(-sun,v)))*(.45+.55*dapple));c*=.9+.17*mott;}
 if(k==4.){c*=.8+.23*dapple+.12*field(uv*10.);light*=.44+.56*dapple;}
 if(k==11.)c*=.94+.045*sin(wp.x*450.)+.03*sin(wp.z*530.);
 if(k==5.){
 float r=field(vec2(wp.x*3.,wp.z*17.)+sin(clock+wp.z)*.65);
 float band=smoothstep(.818,.859,r);
 c=mix(c,vec3(.85,1.,1.),band*.85+.14*field(uv*4.));
 a=mix(a,.72,band);c=mix(c,vec3(1.,.71,.35),night*step(.67,r));c+=.19*pow(1.-abs(dot(n,v)),2.);
 }
 if(k==19.){
 float x=wp.x-1.5,z=wp.z;
 float idx=clamp(floor((z+2.79)/1.47),0.,6.);
 vec2 rel=vec2(x-.43*sin(idx*4.3),z+2.45-idx*1.47);
 float bend=exp(-dot(rel*vec2(5.1,3.),rel*vec2(5.1,3.)));
 float course=x-.182*tanh(rel.x*14.)*bend+.037*sin(z*3.1+clock*.97);
 float lane=floor(course*17.);
 float speed=.82+.63*hash(vec2(lane,8.));
 float phase=fract((z-clock*speed)*.75+hash(vec2(lane,4.)));
 float streak=(1.-smoothstep(.017,.145,abs(fract(course*17.)-.5)))*smoothstep(.13,.32,phase)*(1.-smoothstep(.32,.41,phase));
 float wake=(1.-smoothstep(.03,.112,abs(rel.x+.039*sin(z*22.-clock*12.))))*smoothstep(.12,.2,rel.y)*(1.-smoothstep(.23,.7,rel.y))*smoothstep(.25,.58,field(vec2(x*21.,(z-clock)*12.)));
 float shoal=smoothstep(.19,.79,abs(x)+.12*sin(z*2.7));
 c=mix(vec3(.064,.495,.664),vec3(.343,.876,.781),shoal);
 a=.78-.45*shoal;
 float foam=clamp(streak*.87+wake+.7*bend,0.,1.);
 c=mix(c,vec3(.96,1.,1.),foam);a=mix(a,1.,foam);
 }
 if(k==20.){
 float ribbon=field(vec2(wp.x*32.,(wp.y+clock*2.8)*2.2));
 c=mix(c,vec3(.91,1.,1.),smoothstep(.51,.82,ribbon));light=max(light,.57);
 }
 vec3 shadowColor=shade+vec3(.11,.13,.16)*max(n.y,0.);
 vec3 col=c*mix(shadowColor,keyLight,light);
 col+=vec3(.06,.037,.067)*(.78-.5*night);
 if(inside){col*=.83;col+=night*vec3(.226,.098,.036)*max(0.,1.-length((wp-vec3(-9.5,2.,-1.59))*vec3(.18,.28,.48)));}
 
 if(k==15.||k==16.||k==17.||all(greaterThan(c,vec3(.95,.84,.77))))col+=c*vec3(.19,.173,.106)*(1.-light)*(.96-.61*night);
 float shine=pow(max(dot(n,normalize(v+sun)),0.),32.);
 if(k==6.||k==7.||k==5.)col+=keyLight*(.07+.37*step(.56,shine)+.13*rim)*(.48+.52*lit);
 if(k==1.||k==2.||k==4.)col=mix(col,col*.68+vec3(.25,.28,.35)*smoothstep(.78,.9,shine+rim),damp);
 col+=rim*keyLight*(.055+.17*lit)*(1.-cloud*.65);
 float glow=0.;
 if(lamp>.001||inside){
 for(int i=0;i<48;i++){vec3 delta=wp-lights[i].xyz;float f=max(0.,1.-dot(delta,delta)*.121);glow+=clamp(lamp*2.-lights[i].w,0.,1.)*f*f;}
 col+=vec3(1.,.56,.211)*min(glow,1.42)*(.225+c*.37);
 }
 if(k==8.||k>=40.){float l=k==8.?1.:clamp(lamp*2.-(k-40.)/32.,0.,1.);col=mix(col,c*vec3(1.56,1.08,.68)+.19,.24+.76*l);}
 if(k==9.)col=c*orb*(.935+.11*sin(clock+wp.y*9.));
 if(k==12.)col=c;
 if(k==19.||k==20.)col=mix(col,c,.59-.34*night);
 if(k==22.){
 float fur=.55+.324*n.y+.106*dot(n,sun)+.11*lit+.024*rim;
 col=mix(vec3(.587,.655,.802),c,clamp(fur,0.,1.));
 col*=mix(vec3(1.),vec3(.784,.83,.972),night);
 }
 if(k==25.){
 float gloss=smoothstep(-.19,.92,n.y+.18*sin(wp.z*10.));
 col=mix(c*.53,vec3(.296,.31,.563),gloss*.69);
 col+=vec3(.09,.115,.21)*rim+.069*shine;
 col*=1.-.18*night;
 }
 if(k==24.)col=c*(.91+.088*n.y+.046*lit);
 if(k==23.)col=c*(.89+.11*lit);
 if(k==5.)col+=vec3(1.,.58,.21)*night*.74*step(.63,field(vec2(4.*wp.x,18.*wp.z+sin(clock))))*smoothstep(.56,.04,abs(fract(wp.x*.39)-.55));
 if(inside||k==2.){vec3 dv=wp-vec3(-9.,2.24,-6.3);col+=vec3(.078,.285,.52)*orb*max(0.,1.-length(dv)/3.35)*.65;}
 if((k==2.||k==1.)&&n.y>.42&&wp.z> -8.){
 float fleck=field(uv*9.+.1*sin(clock))+field(uv*19.-.13*cos(clock));
 col+=vec3(.079,.059,.034)*smoothstep(1.32,1.53,fleck)*lit*(1.-cloud)*(1.-night);
 }
 if(k==6.)col=mix(col,c*vec3(1.32,1.071,.77),.546-.24*night);
 #ifdef ACTOR
 // A painted face already contains blush, lash lines and shadows.
 // Only multiply by smooth irradiance here, never classify the texture by brightness.
 float soft=.28+.19*clamp(n.y,0.,1.)+.3*lit*smoothstep(-.65,.85,nd);
 vec3 bounce=mix(vec3(.83,.8,.875),vec3(.57,.55,.728),night);
 vec3 fill=mix(bounce,keyLight*.46+vec3(.52),soft);
 fill+=vec3(.24,.16,.083)*min(glow,1.)+.053*rim;
 col=c*fill+vec3(.023,.014,.034);
 #endif
 col=mix(col,vec3(dot(col,vec3(.32,.56,.12))),rain*.18);
 float fog=smoothstep(6.,65.,d)*.68*nearView;
 if(mist>.0001){
 // Four banks of fog. In overview the distance starts at the front cut, not the camera.
 float bank=field(wp.xz*.245+vec2(.064*clock,.017*clock));
 float base=wp.z< -4.2&&wp.x> -4.?3.24:0.;
 float ground=1.-smoothstep(.35,1.83+bank*.83,wp.y-base);
 float stream=(1.-smoothstep(.53,2.13,abs(wp.x-1.5)))*step(-4.,wp.z);
 float pool=1.-smoothstep(4.4,6.,length(wp.xz-vec2(0.,12.9)));
 float wisp=ground*(.14+.26*max(stream,pool))*smoothstep(.15,.79,bank);
 float nearFog=.23*smoothstep(.94,4.93,d)+.27*smoothstep(3.36,8.31,d)+.28*smoothstep(8.3,15.8,d)+.19*smoothstep(15.1,29.,d);
 float farFog=.04+.22*(1.-smoothstep(-1.,13.,wp.z))+.39*(1.-smoothstep(-15.,-3.,wp.z));
 float f=mix(farFog,nearFog,nearView);
 f+=wisp*(1.-f)*smoothstep(.21,3.1,d);
 fog=max(fog,clamp(f,0.,.975)*mist);
 }
 col=mix(col,haze,clamp(fog,0.,.98));
 col+=vec3(1.,.55,.23)*glow*mist*night*.112;
 gl_FragColor=vec4(col,a);
 }`
 })
}
const solid=paint(),water=paint(null,.38),glass=paint(null,.16),film=new T.Scene(),screenCam=new T.Camera()
const post=new T.ShaderMaterial({uniforms:{...uniforms,frame:{value:target.texture},depth:{value:target.depthTexture},px:{value:new T.Vector2()}},
 vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D frame,depth;uniform vec2 px;varying vec2 st;uniform float ink,night,mist,nearView,palette;
 void main(){
 vec3 c=texture2D(frame,st).rgb;float z=texture2D(depth,st).r;
 float closest=z;float edge=0.;vec3 halo=vec3(0.);
 for(int i=0;i<8;i++){float a=float(i)*.785398;
 vec2 dir=vec2(sin(a),cos(a))*px;
 float tap=texture2D(depth,st+dir*((palette==3.?1.75:palette==1.?.83:1.12)-.29*mist)).r;
 closest=min(closest,tap);
 float dz=z-tap;
 edge=max(edge,dz/max(.00005,1.-z));
 vec3 b=texture2D(frame,st+dir*float(3+i)).rgb;
 halo+=max(b-.75,0.);
 }
 float paper=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
 float dist=.025/(1.-closest+.025/260.);
 float fade=1.-mist*smoothstep(1.,14.,mix(dist-34.,dist,nearView));
 c=mix(c,c*.33+vec3(.106,.067,.136),smoothstep(.016,.059,edge)*ink*fade*(1.-.66*nearView*smoothstep(12.,35.,dist)));
 c+=halo*(.033+.059*night)+.006*paper;
 float y=dot(c,vec3(.28,.59,.13));
 if(palette==1.)c=mix(vec3(y),c,.69)*vec3(.92,1.,1.054)+vec3(.022,.044,.067)*(1.-y);
 if(palette==2.)c=mix(vec3(y),c,.81)*vec3(.826,.8,.716)+vec3(.219,.157,.088)+.043*paper;
 if(palette==3.)c=clamp(mix(vec3(y),c,1.34)*1.108-.069,0.,1.);
 gl_FragColor=vec4(c*(1.04-.145*dot(st-.5,st-.5)),1.);
 }`})
film.add(new T.Mesh(new T.PlaneGeometry(2,2),post))
function resize(){
 let w=innerWidth,h=innerHeight
 renderer.setPixelRatio(min(1.5,devicePixelRatio));renderer.setSize(w,h)
 // Resolve four fixed subpixels together. Blended multisample edges can vary across identical draws.
 let ss=canvas.width*canvas.height<=2100000&&max(canvas.width,canvas.height)*2<=renderer.capabilities.maxTextureSize?2:1
 target.setSize(canvas.width*ss,canvas.height*ss)
 post.uniforms.px.value.set(1/canvas.width,1/canvas.height);camera.aspect=w/h;camera.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
H.draw=()=>{
 sunCamera.position.copy(uniforms.sun.value).multiplyScalar(48);sunCamera.lookAt(0,0,0);sunCamera.updateMatrixWorld()
 uniforms.sunVP.value.multiplyMatrices(sunCamera.projectionMatrix,sunCamera.matrixWorldInverse)
 renderer.setRenderTarget(shadow);scene.overrideMaterial=depthMat;renderer.render(scene,sunCamera);scene.overrideMaterial=null
 renderer.setRenderTarget(target);renderer.render(scene,camera)
 H.stats=()=>({calls:H.drawCalls,triangles:H.triangles})
 H.drawCalls=renderer.info.render.calls;H.triangles=renderer.info.render.triangles
 renderer.setRenderTarget(null);renderer.render(film,screenCam)
}
camera.layers.enable(1)

