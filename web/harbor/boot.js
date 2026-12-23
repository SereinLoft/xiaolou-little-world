'use strict'
const mainRT=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
if(renderer.extensions.has('EXT_color_buffer_float')){
 mainRT.texture.type=T.HalfFloatType
 mainRT.texture.colorSpace=T.LinearSRGBColorSpace
}else mainRT.texture.colorSpace=T.SRGBColorSpace
scene.traverse(o=>{if(o.material)keepNormal(o.material)})
const postScene=new T.Scene(),postCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
const quad=new T.PlaneGeometry(2,2),vs=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`
const post=custom(vs,`
 uniform sampler2D img,dep;
 uniform float nearClip,farClip,lens,scale;
 // Each input texel is one subpixel. The pen only covers the near side of an edge.
 float depthAt(ivec2 p){
 return nearClip/(1.-texelFetch(dep,p,0).r*(1.-nearClip/farClip));
 }
 vec3 normalAt(float id){
 vec2 n=(vec2(mod(id-8.,15.),floor((id-8.)/15.))-7.)/14.;
 vec2 xy=vec2(n.x+n.y,n.x-n.y);
 return normalize(vec3(xy,max(0.,1.-abs(xy.x)-abs(xy.y))));
 }
 float edge(ivec2 p,float id,vec3 n,float z,float limit){
 p=clamp(p,ivec2(0),textureSize(img,0)-1);
 float other=floor(texelFetch(img,p,0).a*255.+.5);
 if(id>235.&&id==other)return 0.;
 float dz=depthAt(p)-z;
 float gap=smoothstep(limit,limit*2.7,dz);
 // Only strongly turned planes get a light crease. No hatching within a crown.
 if(id>235.||other>235.||other<7.)return gap;
 vec3 adjacent=normalAt(other);
 float turn=1.-smoothstep(-.035,.29,dot(n,adjacent));
 float crease=turn*smoothstep(.03,.49,n.z-adjacent.z)*(1.-smoothstep(limit,limit*2.,abs(dz)));
 return max(gap,.59*crease);
 }
 float span(ivec2 p,int k,float id,vec3 n,float z,float limit){
 ivec2 a=ivec2(k,0),b=a.yx;
 float h=max(edge(p+a,id,n,z,limit),edge(p-a,id,n,z,limit));
 float v=max(edge(p+b,id,n,z,limit),edge(p-b,id,n,z,limit));
 return max(h,v);
 }
 vec3 outline(ivec2 p){
 vec4 surface=texelFetch(img,p,0);
 float id=floor(surface.a*255.+.5);
 if(id<7.||id>250.)return surface.rgb;
 float z=depthAt(p);
 // Effective distance compensates for the overview's 337 m telephoto lens.
 float d=z*lens;
 float f=smoothstep(2.,41.,d);
 float width=mix(1.5,.5,f)*scale;
 float limit=.038+.013*d;
 vec3 n=normalAt(id);
 float stroke=span(p,1,id,n,z,limit);
 if(width>1.&&stroke<1.)stroke=max(stroke,min(width-1.,1.)*span(p,2,id,n,z,limit));
 if(width>2.&&stroke<1.)stroke=max(stroke,(width-2.)*span(p,3,id,n,z,limit));
 float opacity=mix(.70,.64,f)*(1.-.57*uFog);
 vec3 ink=vec3(.0273209,.0684782,.0843762)*(1.-.63*uNight);
 if(stroke<=0.)return surface.rgb;
 // Blend the fine stroke in approximate perceptual space before area averaging.
 vec3 shade=mix(sqrt(max(vec3(0.),surface.rgb)),sqrt(ink),stroke*opacity*min(1.,width));
 return shade*shade;
 }
 void main(){
 ivec2 p=ivec2(gl_FragCoord.xy)*int(scale);
 vec3 c=outline(p);
 if(scale>1.)c=.25*(c+outline(p+ivec2(1,0))+outline(p+ivec2(0,1))+outline(p+ivec2(1,1)));
 gl_FragColor=sRGBTransferOETF(vec4(c,1.));
 }`,{img:un(mainRT.texture),dep:un(mainRT.depthTexture),nearClip:un(.075),farClip:un(560),lens:un(1),scale:un(2)})
postScene.add(new T.Mesh(quad,post))
// A short directional FXAA pass softens the remaining stair steps after the
// four outlined subpixels have been resolved. Work in perceptual colour.
const resolved=new T.WebGLRenderTarget(1,1,{depthBuffer:false}),aaScene=new T.Scene()
const aa=custom(vs,`
 varying vec2 v;uniform sampler2D frame;uniform vec2 px;
 float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
 vec3 readAt(vec2 delta){return texture2D(frame,v+px*delta).rgb;}
 void main(){
 vec3 centre=readAt(vec2(0.));
 float c=luma(centre);
 float a=luma(readAt(vec2(-1.,1.))),b=luma(readAt(vec2(1.,1.)));
 float d=luma(readAt(vec2(-1.,-1.))),e=luma(readAt(vec2(1.,-1.)));
 float lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e)));
 gl_FragColor=vec4(centre,1.);
 if(hi-lo<max(.035,hi*.094))return;
 vec2 tangent=vec2(a+b-d-e,a+d-b-e);
 float bias=max(.012,(a+b+d+e)*.03);
 vec2 stepUV=clamp(tangent/(min(abs(tangent.x),abs(tangent.y))+bias),-5.,5.);
 vec3 core=.5*(readAt(-stepUV/6.)+readAt(stepUV/6.));
 vec3 wide=.5*core+.25*(readAt(-.5*stepUV)+readAt(.5*stepUV));
 vec3 filtered=luma(wide)<lo||luma(wide)>hi?core:wide;
 gl_FragColor=vec4(mix(centre,filtered,.64),1.);
 }`,{frame:un(resolved.texture),px:un(new T.Vector2())})
aaScene.add(new T.Mesh(quad,aa))
function resize(){
 renderer.setPixelRatio(H.exporting?1:min(devicePixelRatio,1.5))
 renderer.setSize(innerWidth,innerHeight,false)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 let {width:w,height:h}=canvas
 let scale=w*h<=8294400&&max(w,h)*2<=renderer.capabilities.maxTextureSize?2:1
 post.uniforms.scale.value=scale
 mainRT.setSize(w*scale,h*scale);mirrorRT.setSize(min(852,w),min(512,h))
 resolved.setSize(w,h);aa.uniforms.px.value.set(1/w,1/h)
 sky.uniforms.resolution.value.set(w*scale,h*scale)
}
window.addEventListener('resize',resize)
const orbit={target:V(0,.343,0),radius:55.4,angle:.535,tilt:.503,fov:33.44},manual={down:false}
function defaultView(s=orbit){
 let {target,radius:r,angle:a,tilt:q,fov}=s
 r*=max(1,1.337/camera.aspect)
 let lens=r+282*ramp(14,55.4,r);fov=Math.atan(r/lens*Math.tan(fov*pi/360))*360/pi;r=lens
 frameAt(V(sin(a)*cos(q),sin(q),cos(a)*cos(q)).multiplyScalar(r).add(target).toArray(),target.toArray(),fov)
}
// Use a second lens for distant scenery so that the miniature's waterline stays visible.
const bayRT=new T.WebGLRenderTarget(1600,400),bayView=new T.PerspectiveCamera(35,4,.1,194)
const bay=new T.Scene(),headlands=H.horizon.clone(true)
bay.add(headlands)
const realBeacon=H.horizon.getObjectByName('Star crossing beacon')
const backdropBeacon=headlands.getObjectByName('Star crossing beacon')
headlands.children[H.horizon.children.indexOf(H.disk)].visible=false
const westArm=group(bay,66,-1.0,1,.508)
box(westArm,0x607e88,0,.42,0,33,.98,2.2)
box(westArm,0xbad1c3,0,.97,0,33,.18,2.27)
for(let j=-7;j<=7;j++)box(westArm,0x4c7785,j*2.16,.598,-1.12,.163,.96,.08)
for(let j=-2;j<=2;j++)cyl(westArm,0x557689,j*6.95,1.52,0,.097,1.01)
for(let j=0;j<3;j++)cyl(westArm,j===1?milk:red,-16,1.72+1.13*j,0,.53,1.134,.491,12)
cyl(westArm,ink,-16,4.61,0,.843,.204);cyl(westArm,brass,-16,5.071,0,.434,.796)
cyl(westArm,red,-16,5.642,0,.699,.415,.145)
bake(westArm,NO_PEN)
function panorama(p){
 let f=ramp(14,36,p.y)*ramp(25,50,p.length())
 sky.uniforms.panorama.value=f
 if(f<.001)return
 // The panorama clone shares materials, but not the lamp's transform.
 if(backdropBeacon&&realBeacon){
   backdropBeacon.visible=realBeacon.visible
   backdropBeacon.quaternion.copy(realBeacon.quaternion)
 }
 let a=.596+.14*sin(atan2(p.x,p.z)-.535),q=bayView.position.set(0,6,-16)
 bayView.lookAt(q.x+sin(a),q.y-.02,q.z+cos(a))
 U.uFlip.value=1;U.uVista.value=1
 renderer.shadowMap.autoUpdate=false
 renderer.setClearAlpha(0);renderer.setRenderTarget(bayRT);renderer.render(bay,bayView)
 renderer.setClearAlpha(1)
 sky.uniforms.headlands.value=bayRT.texture
 U.uFlip.value=0
}
function draw(){
 H.contact?.()
 let p=camera.position
 H.waitingGlow.material.opacity=.482*lampLevel(6)*ramp(.33,3.34,p.distanceTo(H.waitingGlow.position))
 camera.far=post.uniforms.farClip.value=max(560,p.length()+222);camera.near=post.uniforms.nearClip.value=max(.075,p.length()-87);camera.updateProjectionMatrix()
 firmament.position.copy(camera.position);firmament.scale.setScalar((camera.far-39)/174)
 U.uCabin.value.copy(fleet[0].g.localToWorld(V(0,2,.42)))
 H.cutaway.south.visible=p.z>14
 H.cutaway.east.visible=p.x>14
 post.uniforms.lens.value=Math.tan(camera.fov*pi/360)/Math.tan(pi/6)
 fleet.forEach(({g},i)=>marine.uniforms.trawlers.value[i].set(g.position.x,g.position.z,sin(g.rotation.y),cos(g.rotation.y)))
 let vista=ramp(-.664,.038,p.y)*(1-ramp(5.99,11.81,p.y))*(1-ramp(41,52,p.length()))
 panorama(p)
 U.uVista.value=vista
 H.horizon.visible=vista>.005
 H.disk.material.opacity=vista
 if(H.ocean){
 let near=max(vista,H.offshore)
 H.ocean.material.uniforms.seaReach.value=near
 H.ocean.visible=near>.001
 }
 if(camera.position.y>-.87)reflect()
 renderer.shadowMap.autoUpdate=true
 renderer.setRenderTarget(mainRT);renderer.render(scene,camera)
 renderer.setRenderTarget(resolved);renderer.render(postScene,postCam)
 renderer.setRenderTarget(null);renderer.render(aaScene,postCam)
}
function update(t){
 H.port?.clock(t)
 if(!H.exporting&&+param("timelapse")>0)state.hour=mod(24*t/+param("timelapse"),24)
 front(t)
 applyClimate(t)
 H.xiaolou.before(t)
 for(let fn of H.updates)fn(t)
 H.xiaolou.update(t)
 if(H.player.active&&!H.exporting){H.player.tick(t);H.player.view()}
 else if(!H.port?.view(t)&&!manual.active&&!H.inspect?.())defaultView()
}
H.draw=draw;H.update=update;H.frameAt=frameAt;H.resize=resize
canvas.addEventListener('pointerdown',e=>{
 manual.down=true;manual.button=e.button;canvas.setPointerCapture(e.pointerId)
})
canvas.oncontextmenu=e=>e.preventDefault()
canvas.addEventListener('pointerup',()=>manual.down=false)
function engage(){
 if(manual.active)return
 let d=camera.getWorldDirection(V()).negate()
 if(H.inspecting)orbit.target.copy(camera.position).addScaledVector(d,-(orbit.radius=3))
 orbit.angle=atan2(d.x,d.z);orbit.tilt=Math.asin(d.y);if(H.inspecting)orbit.fov=camera.fov
 manual.active=true
}
canvas.addEventListener('pointermove',e=>{
 if(!manual.down||H.exporting)return
 if(H.player.active){H.player.turn(e.movementX,e.movementY);return}
 engage()
 if(manual.button||e.shiftKey){
 let v=V(-e.movementX,e.movementY,0).applyQuaternion(camera.quaternion)
 orbit.target.addScaledVector(v,orbit.radius*.00084)
 }else{
 orbit.angle-=e.movementX*.0061;orbit.tilt=max(-.46,min(1.48,orbit.tilt+e.movementY*.005))
 }
 defaultView();if(H.paused)draw()
})
canvas.addEventListener('wheel',e=>{
 if(H.exporting)return
 if(H.player.active){H.player.zoom(e.deltaY);return}
 engage()
 orbit.radius=min(103,max(.68,orbit.radius*Math.exp(e.deltaY*.001)))
 defaultView();H.approach?.();if(H.paused)draw()
},{passive:true})
canvas.addEventListener('dblclick',()=>{manual.active=false;Object.assign(orbit,{target:V(0,.343,0),radius:55.4,angle:.535,tilt:.503,fov:33.44});update(state.t);draw()})
let previous=0
function loop(now){
 let dt=previous?min(.14,(now-previous)*.001):0;previous=now
 if(!H.exporting&&!H.paused){update(state.t+dt);draw()}
 requestAnimationFrame(loop)
}
H.paused=param('paused')==='1'
resize()
H.ready=(async()=>{
 await H.init?.()
 update(+param('t')||0);draw()
 // Present the settled first frame before exposing a paused view to the capture client.
 await new Promise(requestAnimationFrame)
 draw()
 await new Promise(requestAnimationFrame)
 requestAnimationFrame(loop)
})()
