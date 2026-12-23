'use strict'
// 汐见港 · metres, +Y up, heading zero looks south (+Z).
const T=THREE, V=(...a)=>new T.Vector3(...a), C=c=>new T.Color(c),
 pi=Math.PI, tau=2*pi, {sin,cos,abs,sqrt,atan2,min,max,floor}=Math,
 mix=(a,b,u)=>a+(b-a)*u, sat=x=>min(1,max(0,x)), smooth=x=>sat(x)**2*(3-2*sat(x)),
 ramp=(a,b,x)=>smooth((x-a)/(b-a)), mod=(v,d)=>((v%d)+d)%d,
 blend=(a,b,p)=>a.map((x,i)=>mix(x,b[i],p)), dir=y=>[sin(y),0,cos(y)],
 dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i])),
 url=new URLSearchParams(location.search), param=k=>url.get(k), seed=Number(param('seed')||1),
 noise=n=>mod(Math.sin(n*136.743+seed*33.73)*73145.237,1)
let sequence=0
function rnd(a=0,b=1){return mix(a,b,noise(++sequence))}
const pick=a=>a[floor(rnd(0,a.length))]
const canvas=document.querySelector('canvas'), renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',alpha:false,antialias:false}),
 scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.075,280),
 H=window.H={scene,camera,renderer,groups:{},props:{},seed,updates:[],views:{},colliders:[],walkable:[]},
 tick=f=>H.updates.push(f), state={hour:14,t:0,weather:'sunshower',rain:.53,storm:0,mist:0,day:1,light:1,wet:.7,night:0,gold:0,wind:0,cloud:0},
 ink=0x294753,steel=0x537584,silver=0xa1b8bb,milk=0xfff9e2,white=0xf7faf2,
 teak=0xb66c41,honey=0xeca85f,flame=0xed6537,red=0xc63934,seaBlue=0x177395,brass=0xeeb744
function put(p,o,x=0,y=0,z=0,ry=0){p.add(o);o.position.set(x,y,z);o.rotation.y=ry;return o}
function group(p=scene,...a){return put(p,new T.Group(),...a)}
function layer(name){let g=group();g.name=name;return H.groups[name]=g}
const quay=layer('quay'),warehouse=layer('warehouse'),waiting=layer('waitingRoom'),boats=layer('boats'),
 beacon=layer('lighthouse'),hill=layer('hill'),water=layer('water'),props=layer('props'),fx=layer('effects')
const sun=new T.DirectionalLight(0xfff5d3,1)
scene.add(sun,sun.target)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-20,right:20,bottom:-20,top:20,near:1,far:100})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias=-.00018;sun.shadow.normalBias=.024;sun.shadow.radius=1.4
const un=value=>({value}),U={uCabin:un(V(-4.02,1,7.01)),uVista:un(1),uTime:un(0),uSun:un(V(-.5,.8,.35)),uSky:un(C(0xcfe9ea)),uEdge:un(C(0xeef7f3)),
 uFill:un(V(.475,.622,.701)),uKey:un(V(.55,.45,.3)),uSea:un(C(0x69bdbb)),uFog:un(0),uRain:un(.5),uStorm:un(0),
 uNight:un(0),uGold:un(0),uCloud:un(0),uGust:un(0),uMistFront:un(0),uRainbow:un(0),uFront:un(0),uWet:un(.7),uFlip:un(0)}
const uniformsGLSL=`
 uniform float uVista,uTime,uFog,uRain,uStorm,uNight,uGold,uCloud,uGust,uFront,uWet,uFlip,uRainbow,uMistFront;
 uniform vec3 uCabin,uSun,uSky,uEdge,uFill,uKey,uSea;
 float cloudCover(vec3 p){
   float wave=sin(.138*p.x+.108*p.z+uTime*.164-1.2);
   return clamp(uCloud+.29*smoothstep(.65,1.,wave)+uFront*p.z*.035,0.,1.);
 }
 float haze(vec3 p){
   float d=distance(cameraPosition,p);
   d-=max(0.,length(cameraPosition)-55.);
   float q=d-clamp(length(cameraPosition)-17.,0.,38.);
   float bands=smoothstep(3.,14.,q)*.25+smoothstep(15.,19.,q)*.24+smoothstep(21.,26.,q)*.29+smoothstep(32.,46.,q)*.26;
   return clamp(smoothstep(36.,110.,d)*.35+clamp(uFog+uMistFront*p.z*.04,0.,1.)*bands*smoothstep(2.,9.,d)*(1.-smoothstep(.7,9.,p.y)*.32),0.,1.);
 }
`
// Translucent paint must not alter the underlying normal. Depth-writing
// water instead clears it. The colour blend itself stays unchanged.
function keepNormal(m){
 if(!m.transparent||m.blending===T.CustomBlending)return
 m.blendSrc=T.SrcAlphaFactor
 m.blendDst=m.blending===T.AdditiveBlending?T.OneFactor:T.OneMinusSrcAlphaFactor
 m.blendSrcAlpha=T.ZeroFactor
 m.blendDstAlpha=m.depthWrite?T.ZeroFactor:T.OneFactor
 m.blending=T.CustomBlending
}
// Encode view normals in the unused alpha of the linear opaque pass. The palette
// leaves 0/255 for uninked surfaces, 239 for foliage and 245 for stone courses.
const NO_PEN=255,CROWN=239,MASONRY=245
function paint(color,map=null,alpha=1,pen=0){
 let m=new T.MeshLambertMaterial({color,map,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1,side:alpha<1?T.DoubleSide:T.FrontSide})
 m.forceSinglePass=true
 keepNormal(m)
 m.userData.pen=pen
 m.onBeforeCompile=s=>{
 s.uniforms.inkCode=un(m.userData.pen)
 Object.assign(s.uniforms,U)
 s.vertexShader='varying vec3 vPier;\n'+s.vertexShader.replace('#include <project_vertex>',`
 #include <project_vertex>
 vPier=(modelMatrix*vec4(transformed,1.)).xyz;`)
 s.fragmentShader=uniformsGLSL+'varying vec3 vPier;uniform float inkCode;\n'+s.fragmentShader.replace('void main() {','#include <shadowmask_pars_fragment>\nvoid main() {')
 .replace(/#include <lights_lambert_fragment>[\s\S]+?#include <opaque_fragment>/,`
 vec3 P=vPier;
 if(uFlip>.5 && P.y<-.96) discard;
 vec3 N=inverseTransformDirection(normal,viewMatrix);
 float cloud=cloudCover(P);
 float nl=dot(N,uSun);
 float lit=(.22*smoothstep(-.32,-.24,nl)+.54*smoothstep(.03,.09,nl)+.24*smoothstep(.58,.67,nl))*(uFlip>.5?1.:getShadowMask());
 float top=smoothstep(.89,1.,N.y);
 float pavement=top*(1.-smoothstep(.02,.12,abs(P.y)));
 float wet=uWet*pavement;
 float glint=pow(max(dot(normalize(uSun+normalize(cameraPosition-P)),N),0.),23.);
 vec3 shade=uFill*(.85+.15*N.y)+uKey*lit*(1.-cloud*.85);
 shade+=vec3(.038,.14,.15)*smoothstep(.0,1.,-N.y);
 shade*=1.-.20*wet;
 #ifdef CAT_FUR
 // Rounded forms stay readable in the shade under the boat.
 shade*=.66+.21*N.y+.31*max(0.,dot(N,normalize(cameraPosition-P)));
 shade+=vec3(.21,.157,.102)*max(0.,dot(N,vec3(.47,.61,-.637)))*(1.-uNight);
 #endif
 if(uNight>.0){
 float lanterns=0.;
 if(P.z<-8.5)lanterns=max(1.-smoothstep(.6,3.68,distance(P,vec3(5.,1.97,-11.67))),1.-smoothstep(.5,4.35,distance(P,vec3(-2.12,2.5,-11.53))));
 lanterns+=1.-smoothstep(.45,2.52,distance(P,vec3(8.95,1.4,-10.248)));
 lanterns+=1.-smoothstep(.41,2.98,distance(P,vec3(11.95,5.15,2.02)));
 lanterns+=.966*(1.-smoothstep(.94,2.06,min(distance(P,uCabin),distance(P,vec3(-4.31,1.021,-1.23)))));
 shade+=vec3(1.,.524,.132)*uNight*lanterns;
 }
 if(P.x>2.1&&P.x<7.89&&P.z< -9.419)shade+=uStorm*vec3(.31,.166,.061);
 shade*=mix(vec3(.34,.7,.76),vec3(1.),smoothstep(-3.8,-.8,P.y));
 vec3 outgoingLight=diffuseColor.rgb*shade+totalEmissiveRadiance;
 outgoingLight+=uKey*glint*lit*(.15+wet*.37)+wet*.056*uEdge;
 outgoingLight=mix(outgoingLight,uEdge,haze(P));
 if(length(P.xz)>49.)outgoingLight=mix(mix(uSky,uEdge,.7),outgoingLight,uVista);
 #include <opaque_fragment>
 #ifdef OPAQUE
 if(uFlip<.5){
 vec2 hemi=normal.xy/dot(abs(normal),vec3(1.));
 vec2 q=floor(7.5+7.*vec2(hemi.x+hemi.y,hemi.x-hemi.y));
 gl_FragColor.a=(inkCode>.5?inkCode:8.+q.x+15.*q.y)/255.;
 }
 #endif`)
 }
 return m
}
const paints=new Map(),solid=c=>{if(c?.isMaterial)return c;if(!paints.has(c))paints.set(c,paint(c));return paints.get(c)}
const plainPaints=new Map()
function plain(c){
 if(c?.isMaterial)return c
 if(!plainPaints.has(c))plainPaints.set(c,paint(c,null,1,NO_PEN))
 return plainPaints.get(c)
}
const glass=paint(0xbceff2,null,.135),darkGlass=paint(0x3f94ad,null,.34)
function luminous(col=0xffde8e,power=1,slot=0){
 let m=paint(col);m.emissive.set(col)
 tick(()=>m.emissiveIntensity=power*(.075+1.85*lampLevel(slot)))
 return m
}
function lampLevel(i){let h=state.hour;return max(ramp(16.53+i*.163,16.685+i*.163,h),ramp(7.07-i*.07,6.67-i*.07,h),state.storm*.63)}
function mesh(p,geo,c,...a){
 let o=put(p,new T.Mesh(geo,solid(c)),...a)
 o.castShadow=!o.material.transparent;o.receiveShadow=true
 return o
}
const cubeGeo=new T.BoxGeometry(),orbGeo=new T.SphereGeometry(1,12,8),stoneGeo=new T.DodecahedronGeometry(1,0),
 cylinders=new Map()
function box(p,c,x,y,z,w,h,d,ry=0,rx=0,rz=0){let o=mesh(p,cubeGeo,c,x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz,'YXZ');return o}
function oval(p,c,x,y,z,w,h=w,d=w,rough=false){let o=mesh(p,rough?stoneGeo:orbGeo,c,x,y,z);o.scale.set(w,h,d);return o}
function cyl(p,c,x,y,z,r,h,rt=r,n=16){
 let k=n+':'+rt/r
 if(!cylinders.has(k))cylinders.set(k,new T.CylinderGeometry(rt/r,1,1,n))
 let o=mesh(p,cylinders.get(k),c,x,y,z);o.scale.set(r,h,r);return o}
function ring(p,c,x,y,z,r,t,rx=0,ry=0,n=24){let o=mesh(p,new T.TorusGeometry(r,t,6,n),c,x,y,z);o.rotation.set(rx,ry,0,'YXZ');return o}
function bar(p,c,a,b,r=.025,n=7){
 let v=V(...b).sub(V(...a)),o=cyl(p,c,...blend(a,b,.5),r,v.length(),r,n)
 o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
function line(p,c,points,r=.02,n=0){
 let path=new T.CatmullRomCurve3(points.map(a=>V(...a)))
 return mesh(p,new T.TubeGeometry(path,n||max(8,points.length*3),r,5),plain(c))}
function plane(p,c,x,y,z,w,h,ry=0,rx=0){
 let o=mesh(p,new T.PlaneGeometry(w,h),c,x,y,z);o.rotation.set(rx,ry,0,'YXZ');o.castShadow=false;return o}
function sheet(w,h,draw){
 let cv=document.createElement('canvas');cv.width=w;cv.height=h
 let ctx=cv.getContext('2d');draw(ctx,w,h)
 let m=new T.CanvasTexture(cv);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m
}
function label(p,x,y,z,w,h,words,bg='#f7eed0',fg='#225564',ang=0){
 let rows=words.split('|'),W=512,F=max(80,Math.round(W*h/w))
 let tex=sheet(W,F,(a,b,d)=>{
 a.fillStyle=bg;a.fillRect(0,0,b,d);a.fillStyle=fg;a.strokeStyle=fg;a.lineWidth=min(b,d)*.025;a.strokeRect(7,7,b-14,d-14)
 a.textAlign='center';a.textBaseline='middle';let dy=(d-28)/rows.length
 rows.forEach((s,i)=>{a.font='bold '+min(dy*.78,(b-35)/max(1,s.length)*1.07)+'px "Microsoft YaHei","Yu Gothic",sans-serif';a.fillText(s,b/2,14+dy*(i+.54),b-32)})
 })
 return plane(p,paint(white,tex),x,y,z,w,h,ang)
}
// Bake local static scenery by surface, preserving UVs and authored colours.
function bake(root,pen=0){
 let pools=new Map(),todo=[]
 root.updateWorldMatrix(true,true)
 let inv=root.matrixWorld.clone().invert()
 function scan(o){
 if(o.userData.live)return
 if(o.isMesh && !o.isSkinnedMesh && !o.children.length){
 let m=o.material
 if(!m.isMeshLambertMaterial||m.map||m.emissive.getHex()||m.vertexColors)return
 let key=m.transparent?m:pen||m.userData.pen
 if(!pools.has(key))pools.set(key,{p:[],n:[],c:[],j:[]})
 let {p,n,c,j}=pools.get(key),g=o.geometry,base=p.length/3,v=V(),A=inv.clone().multiply(o.matrixWorld),B=new T.Matrix3().getNormalMatrix(A)
 for(let i=0;i<g.attributes.position.count;i++){
 v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(A).toArray(p,p.length)
 v.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(B).toArray(n,n.length)
 m.color.toArray(c,c.length)
 }
 if(g.index)for(let i of g.index.array)j.push(i+base)
 else for(let i=0;i<g.attributes.position.count;i++)j.push(i+base)
 todo.push(o)
 }else o.children.forEach(scan)
 }
 root.children.forEach(scan)
 for(let o of todo)o.removeFromParent()
 for(let [k,{p,n,c,j}] of pools){
 let g=new T.BufferGeometry()
 for(let [s,data] of Object.entries({position:p,normal:n,color:c}))g.setAttribute(s,new T.Float32BufferAttribute(data,3))
 g.setIndex(j)
 let m=paint(0xffffff,null,k?.opacity??1,typeof k==='number'?k:0);m.vertexColors=true
 mesh(root,g,m)
 }
 return root
}
function live(o){o.userData.live=true;return o}
function block(id,x,z,w,d,top=2,bottom=0){H.colliders.push({id,x,z,w,d,top,bottom})}
function patch(id,x0,z0,x1,z1,y=0,y1=y){
 H.walkable.push({id,poly:[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],x0,z0,x1,z1,y,y1})
}
function frameAt(eye,focus,fov=40){
 camera.position.set(...eye);camera.fov=fov;camera.lookAt(...focus);camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
function custom(v,f,uniforms={},options={}){
 return new T.ShaderMaterial({vertexShader:v,fragmentShader:uniformsGLSL+f,uniforms:{...U,...uniforms},...options})
}

