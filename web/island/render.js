'use strict'
;(()=>{
 const T=THREE
 function create(I){
 const {renderer,scene,camera}=I;
 const main=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType});
 main.texture.colorSpace=T.LinearSRGBColorSpace;
 const plane=new T.PlaneGeometry(2,2),quadCamera=new T.OrthographicCamera(-1,1,1,-1,0,1),ink=new T.Scene(),finish=new T.Scene()
 const surface=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const vertexShader='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const U={image:{value:main.texture},depth:{value:main.depthTexture},night:{value:0},px:{value:new T.Vector2()},factor:{value:1},weather:{value:0}};
 const outlined=new T.ShaderMaterial({uniforms:U,vertexShader,fragmentShader:`
 varying vec2 v;uniform sampler2D image,depth;uniform vec2 px;uniform float night,factor,weather;
 float linearZ(vec2 xy){return .042/(1.-texture2D(depth,xy).r*(1.-.042/410.));}
 vec3 paint(vec2 p){
  float z=linearZ(p);vec3 orig=texture2D(image,p).rgb;
  vec3 c=sRGBTransferOETF(vec4(max(vec3(0.),orig),1.)).rgb;
  if(z<48.){
   float near=1.-smoothstep(3.,29.,z),lim=.076+.014*z,edge=0.,shade=0.;
   vec2 x=vec2(px.x,0.),y=vec2(0.,px.y);
   for(int i=0;i<4;i++){
    vec2 d=(i==0?x:i==1?-x:i==2?y:-y);
    float z1=linearZ(p+d)-z,farGap=linearZ(p+d*2.)-z;
    float w=clamp((.55+near*.76)*factor-1.,0.,1.);
    edge=max(edge,max(smoothstep(lim,lim*2.9,z1),w*smoothstep(lim*1.4,lim*4.,farGap)));
    float dz=z-linearZ(p+d*5.);
    shade+=smoothstep(.06,.3,dz)*(1.-smoothstep(.53,1.4,dz));
   }
   c*=1.-.054*shade*(1.-smoothstep(11.,32.,z));
   vec3 line=mix(vec3(.102,.212,.251),vec3(.05,.105,.178),night);
   c=mix(c,line,edge*(.245+near*.347)*(1.-.48*night)*(1.-smoothstep(16.,48.,z))*(1.-weather*.4));
  }
  return c;
 }
 void main(){
  vec3 col;
  if(factor>1.5){
   vec2 h=px*.5;
   col=.25*(paint(v-h)+paint(v+h)+paint(v+vec2(h.x,-h.y))+paint(v+vec2(-h.x,h.y)));
  }else col=paint(v);
  float a=dot((v-.5)*vec2(1.,.8),(v-.5)*vec2(1.,.8));
  vec3 day=col*vec3(1.014,1.016,1.028)+vec3(.008,.017,.045)*(1.-col);
  day=mix(day,day*vec3(.94,1.02,1.087),.56*(1.-smoothstep(.04,.69,day.r)));
  day+=vec3(.05,.032,.004)*pow(1.-distance(v,vec2(.98,.86))*.64,3.);
  day=day*(1.045-.187*a)-.009;
  vec3 dark=col*(1.038-.19*a)+vec3(.012,.008,.029)*(1.-col.g);
  gl_FragColor=vec4(mix(day,dark,night),1.);
 }`});
 const aaU={img:{value:surface.texture},lens:{value:surface.texture},pixel:{value:new T.Vector2()},ratio:{value:new T.Vector2(1,1)},blend:{value:0},warm:{value:0},evening:{value:0}};
 const aa=new T.ShaderMaterial({vertexShader,uniforms:aaU,fragmentShader:`
 varying vec2 v;uniform sampler2D img,lens;uniform vec2 pixel,ratio;uniform float blend,warm,evening;
 float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
 vec3 readAt(vec2 shift){return texture2D(img,v+shift*pixel).rgb;}
 vec3 filterLine(){
  vec3 c=texture2D(img,v).rgb;float g=lum(c);
  float a=lum(readAt(vec2(-1.,1.))),b=lum(readAt(vec2(1.,1.))),e=lum(readAt(vec2(-1.,-1.))),d=lum(readAt(vec2(1.,-1.)));
  float lo=min(g,min(min(a,b),min(d,e))),hi=max(g,max(max(a,b),max(d,e)));
  if(hi-lo<max(.035,.096*hi))return c;
  vec2 t=vec2(a+b-e-d,a+e-b-d);
  vec2 s=clamp(t/(min(abs(t.x),abs(t.y))+max(.012,(a+b+e+d)*.03)),-5.,5.);
  vec3 mid=.5*(readAt(-s/6.)+readAt(s/6.));
  vec3 broad=.5*mid+.25*(readAt(-.5*s)+readAt(.5*s));
  vec3 finalInk=lum(broad)<lo||lum(broad)>hi?mid:broad;
  return mix(c,finalInk,.72);
 }
 void main(){
  vec2 uv=(v-.5)*ratio+.5;
  vec3 c=filterLine();
  if(warm>.5){
   // Keep the sky and ocean clear. Shade stone, eaves and foliage separately from glass.
   float g=lum(c),shade=1.-smoothstep(.08,.61,g);
   float lamp=smoothstep(.39,.91,c.r)*smoothstep(.026,.34,c.r-c.b);
   float paper=smoothstep(.35,.78,g)*(1.-smoothstep(.78,.98,g));
   c=mix(c,c*vec3(.82,.9,1.)+vec3(.056,.038,.11),(.63+.28*evening)*shade);
   c+=vec3(.026,.008,-.032)*paper;
   c=mix(c,vec3(1.,.58,.19),.18*lamp);
   vec3 haze=vec3(0.);
   for(int i=0;i<8;i++){
    float a=float(i)*2.39996;
    vec2 d=vec2(cos(a),sin(a))*(.003+float(i)*.0023);
    vec3 n=texture2D(img,v+d*vec2(.625,1.)).rgb;
    haze+=smoothstep(.74,.995,n.r)*smoothstep(.51,.87,n.g)*smoothstep(.06,.31,n.r-n.b)*vec3(1.,.53,.18);
   }
   c+=haze*(.046*evening+.009)*(1.-.5*g);
  }
  if(blend>0.){vec3 t=texture2D(lens,uv).rgb;if(any(greaterThan(abs(uv-.5),vec2(.5))))t=vec3(.014,.024,.057);c=mix(c,t,blend);}
  gl_FragColor=vec4(c,1.);
 }`});
 ink.add(new T.Mesh(plane,outlined));finish.add(new T.Mesh(plane,aa));
 const lamps={sun:new T.DirectionalLight(0xffedce,2.053),base:new T.HemisphereLight(0xebf5ff,0xffe8cf,2.187)};
 const {sun,base}=lamps;scene.add(sun,sun.target,base);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
 sun.position.set(26,54,29);sun.target.position.set(0,3,2);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-32,right:32,bottom:-32,top:32,near:1,far:138});sun.shadow.mapSize.set(4096,4096);
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.017;sun.shadow.bias=-.000134;sun.shadow.radius=1.81;
 renderer.shadowMap.needsUpdate=true;
 const tones=[0xebf5ff,0xffe8cf,0xffedce,0xffccb8,0xe0a5a2,0xff9e57,0xadc5ff,0x705785,0xa6cfff,0xc4d2e1].map(c=>new T.Color(c));
 const source=new T.Vector3(),moon=new T.Vector3(.42,.8,.48).normalize();
 const lilac=new T.Color(0x999cdb),pearl=new T.Color(0x9d9fcd),amber=new T.Color(0xffb76a);
 function update(s){
  const {night,dusk,cloud,mist}=s
  let m=dusk/(1-night||1)
  source.copy(s.lightDirection).lerp(moon,night).normalize().multiplyScalar(69).add(sun.target.position);
  if(sun.position.distanceToSquared(source)>1e-10){sun.position.copy(source);renderer.shadowMap.needsUpdate=true}
  const color=(out,j)=>out.copy(tones[j]).lerp(tones[j+3],m).lerp(tones[j+6],night).lerp(tones[9],.24*cloud);
  color(base.color,0);color(base.groundColor,1);color(sun.color,2);
  base.intensity=2.24-.9*night-.35*dusk-.39*cloud;
  sun.intensity=(2.03-.77*night+.26*dusk)*(1-.84*cloud);
  aaU.warm.value=I.warm?1:0;aaU.evening.value=night+dusk;
  if(I.warm){
   base.color.lerp(lilac,.25+.42*dusk+.13*night)
   base.groundColor.lerp(pearl,.45+.31*dusk)
   base.intensity*=.94-.18*dusk-.08*night
   sun.color.lerp(amber,.27*(1-night))
   sun.intensity*=1.03-.26*dusk
  }
  U.night.value=night;U.weather.value=mist;
 }
 function resize(w,h,q=1){
   w=Math.round(w);h=Math.round(h);q=q>1?2:1;
   renderer.setSize(w,h,false);main.setSize(w*q,h*q);surface.setSize(w,h);
   U.px.value.set(1/(w*q),1/(h*q));U.factor.value=q;aaU.pixel.value.set(1/w,1/h)
   aaU.ratio.value.set(max(1,w/(1.6*h)),max(1,h*1.6/w))
   camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 let slide=null;
 function lens(canvas,amount=1){
  if(!canvas){aaU.blend.value=0;return}
  if(slide?.image!==canvas){
    if(slide)slide.dispose();
    slide=new T.CanvasTexture(canvas);slide.colorSpace=T.NoColorSpace;slide.generateMipmaps=true
    aaU.lens.value=slide
  }
  aaU.blend.value=amount
 }
 function draw(){
  renderer.setRenderTarget(main);renderer.render(scene,camera);
  I.stats.calls=renderer.info.render.calls;I.stats.triangles=renderer.info.render.triangles;
  renderer.setRenderTarget(surface);renderer.render(ink,quadCamera)
  renderer.setRenderTarget(null);renderer.render(finish,quadCamera)
 }
 return {draw,resize,lens,update,lamps,main,surface}
 }
 globalThis.IslandRender={create}
})();
