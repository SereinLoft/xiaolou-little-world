'use strict'
const flatVS=`varying vec3 wp; varying vec2 st;
 void main(){st=uv;wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`
const hashGL=`
 float hash(vec2 v){vec3 p=fract(vec3(v.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float field(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}
`
const openWaterGL=`
 vec3 openWater(vec3 wp){
 float r=field(wp.xz*vec2(1.21,6.1)+vec2(uTime*.21,uTime*.61));
 vec3 sea=mix(uSea*vec3(.38,.786,.834),uEdge,.17+.18*floor(r*3.)/3.);
 sea+=step(.876,r)*.4*(1.-uNight);
 sea=mix(sea,uEdge,min(1.,haze(wp)+.31*smoothstep(31.,110.,length(wp.xz))));
 return sea;
 }
`
const mirrorRT=new T.WebGLRenderTarget(640,400),mirrorCam=new T.PerspectiveCamera(),mirrorMatrix=new T.Matrix4()
function reflect(){
 const v=camera.getWorldDirection(V()),up=V(0,1,0).applyQuaternion(camera.quaternion)
 mirrorCam.copy(camera);mirrorCam.position.y=-2-camera.position.y;v.y*=-1;up.y*=-1
 mirrorCam.up.copy(up);mirrorCam.lookAt(v.add(mirrorCam.position));mirrorCam.updateMatrixWorld()
 mirrorMatrix.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse)
 water.visible=fx.visible=false;U.uFlip.value=1
 renderer.shadowMap.autoUpdate=false
 firmament.position.copy(mirrorCam.position)
 renderer.setRenderTarget(mirrorRT);renderer.render(scene,mirrorCam)
 firmament.position.copy(camera.position)
 water.visible=fx.visible=true;U.uFlip.value=0
}
const marine=custom(flatVS,`
varying vec3 wp;varying vec2 st;
uniform sampler2D reflected;uniform mat4 mirrorMatrix;uniform vec4 trawlers[4];
`+hashGL+openWaterGL+`
void main(){
 vec2 p=wp.xz;
 if(wp.y<-.98 && p.x>9.69 && p.y<4.59)discard;
 float t=uTime;
 float storm=uStorm;
 vec2 q=p*vec2(1.36,5.6);
 float ripple=field(q+vec2(t*.38,t*.86))*.67+field(q*2.56+vec2(-t*.83,t*1.52))*.33;
 float chop=sin(p.y*10.+p.x*2.3+t*2.8+6.*ripple);
 float wave=(ripple-.5)*(.084+storm*.12)+chop*.0034;
 vec4 m=mirrorMatrix*vec4(wp.x,wp.y>-0.5?-1.:wp.y,wp.z,1.);
 vec2 uv=m.xy/m.w*.5+.5;uv+=vec2(wave*.42,wave);
 vec3 ref=texture2D(reflected,clamp(uv,.001,.999)).rgb;
 ref=floor(sqrt(ref)*6.+.54)/6.;ref*=ref;
 float sun=1.-cloudCover(wp)*.86;
 float c=field(p*.452+vec2(.11*t,-.085*t));
 float lee=12.;
 for(int i=0;i<4;i++){
   vec4 h=trawlers[i];
   vec2 d=p-h.xy;
   float along=dot(d,h.zw);
   float across=dot(d,vec2(h.w,-h.z));
   float l=i<2?3.43:2.41;
   float beam=i<2?1.289:.914;
   float s=length(vec2(across/beam,along/l));
   lee=min(lee,s);
 }
 float wash=1.-smoothstep(.74,1.68,lee+ripple*.21-.14);
 float band=field(p*vec2(.31,.617)+vec2(wave,.12*t))*.67+.33*c;
 float ridge=field(p*vec2(.82,2.14)+vec2(t*.163,ripple*.34+t*.36));
 float flicker=1.-smoothstep(.013,.042,abs(ridge-.493));
 float fan=1.-smoothstep(.35,2.2,abs(mod(t+.31*p.y+2.3,29.)-2.46));
 float edge=min(p.x+6.,p.y+6.);
 if(p.y<4.62)edge=min(edge,9.7-p.x);
 float shallows=smoothstep(0.,2.5,edge+wave*4.);
 vec3 tint=mix(uSea*vec3(.38,.54,.65),uSea*vec3(.89,1.03,1.02),shallows*.86);
 tint*=.72+.32*sun+.089*floor(c*3.)+wave*2.;
 vec3 sea=mix(tint*vec3(.67,.87,.92),ref*vec3(.52,.76,.81)+uSea*.04,.29+.13*chop);
 float foam=step(edge,.16+wave*5.+.055*sin(t+q.x))*step(.37,ripple);
 float shine=step(.709-.12*storm,ripple)*step(.39,chop);
 float moon=exp(-pow(abs(p.x-4.8+.24*p.y+wave*27.)*.66,1.4));
 float strip=exp(-abs(p.x-11.8+wave*16.)*1.54)+exp(-abs(p.x+5.1+wave*18.)*1.5);
 sea+=vec3(.9,.85,.61)*step(.53,ripple)*(.83*uGold+.38*uNight)*moon;
 // Broken columns below the pier lamps, cabin windows and the waiting room.
 float lane=0.;
 for(int j=0;j<5;j++){
  vec2 source=j==0?vec2(4.745,-5.911):j==1?vec2(1.682,-5.951):j==2?vec2(8.733,-5.73):j==3?vec2(-5.66,-.86):vec2(-5.64,9.924);
  vec2 dv=p-source;
  float falloff=1.-smoothstep(.34,7.98,dv.y);
  float x=dv.x-.346*dv.y+wave*(15.+dv.y*1.47);
  lane+=exp(-abs(x)*2.34)*falloff*step(-.1,dv.y);
 }
 float ember=.32+.68*step(.41,ripple)*step(-.39,chop);
 sea+=vec3(.991,.579,.162)*(lane*.822+strip*.578)*uNight*ember;
 sea+=vec3(.953,.452,.115)*lane*uGold*step(.55,ripple)*.52;
 float patches=floor(smoothstep(.19,.823,band)*4.)*.25;
 sea=mix(sea,sea*vec3(.49,.782,.914),.878-patches*.737);
 sea+=uSea*vec3(.542,.325,.217)*patches*.599*(1.-uNight);
 sea=mix(sea,vec3(.012,.123,.166)*(1.-.658*uNight),wash*.75);
 float seam=1.-smoothstep(.004,.028,abs(lee+wave*3.-1.08));
 float glint=step(.507,ripple)*flicker*(.15+fan*.26)+seam*step(.47,band)*.6;
 sea+=vec3(.92,1.,1.)*(glint*sun+foam*.6+shine*(.17+sun*.43))*(1.-uNight*.77);
 sea+=vec3(.87,.781,.53)*pow(max(0.,1.-abs(ridge-.647)*22.),2.)*step(.56,band)*sun*.38*(1.-uNight);
 if(wp.y>-.5){sea=mix(ref,uEdge,.17)+shine*.26;}
 sea=mix(sea,uEdge,haze(wp));
 // At eye level, ease into the same offshore water on both exposed sides.
 float joinSea=uVista*smoothstep(10.4,13.94,max(p.x,p.y))*step(wp.y,-.5);
 if(joinSea>0.)sea=mix(sea,openWater(wp),joinSea);
 gl_FragColor=vec4(sea,wp.y>-.5?uWet*.61:mix(.87,.964,joinSea));
 #include <colorspace_fragment>
}`,{trawlers:un(fleet.map(()=>new T.Vector4())),reflected:un(mirrorRT.texture),mirrorMatrix:un(mirrorMatrix)},{transparent:true,depthWrite:true,side:T.DoubleSide,forceSinglePass:true})
const puddles=[[-7.49,-2.44,1.18,.74],[3.31,-7.16,1.13,.559],[-7.612,4.78,.76,1.236],[-2.13,-10.674,1.64,.717],[11,-2,.78,1.11],[-1.72,-7.054,1.31,.587]]
;(()=>{
 let surface=plane(water,marine,4,-1,4,20,20,0,-pi/2);surface.renderOrder=1;surface.receiveShadow=false
 for(let [x,z,w,h] of puddles){
 let s=new T.Shape()
 for(let i=0;i<=55;i++){
 let a=i*tau/55,r=.904+.128*sin(3*a)+.062*sin(9*a)+.041*sin(22*a)
 s[i?'lineTo':'moveTo'](cos(a)*r*w,sin(a)*r*h)
 }
 let m=mesh(water,new T.ShapeGeometry(s),marine,x,.012,z);m.rotation.x=-pi/2;m.renderOrder=1
 }
 let cut=custom(flatVS,`varying vec2 st;varying vec3 wp;
 void main(){vec3 col=mix(vec3(.015,.173,.243),uSea*1.4,st.y);
 float stria=step(.77,sin(wp.x*7.+wp.z*7.+sin(uTime*.45+st.y*6.)))*st.y;
 gl_FragColor=vec4(col,.59-.31*st.y+stria*.078);
 #include <colorspace_fragment>
 }`,{},{transparent:true,depthWrite:false,side:T.FrontSide})
 // Faces and waterline trim are only visible from outside the cutaway.
 const south=group(water),east=group(water)
 plane(south,cut,4,-2.8,14,20,3.6).renderOrder=2
 plane(east,cut,14,-2.8,9.3,9.4,3.6,pi/2).renderOrder=2
 bar(south,plain(0x98e8db),[-6,-1,14],[14,-1,14],.031)
 bar(east,plain(0x98e8db),[14,-1,14],[14,-1,4.6],.031)
 H.cutaway={south,east}
 let floorG=group(water)
 box(floorG,0x6c9b89,4,-4.588,4,20,.183,20)
 for(let i=0;i<1321;i++){
 let x=rnd(-5.88,13.88),z=rnd(-5.88,13.88),r=rnd(.033,.246)
 oval(floorG,pick([0x89af98,0x92b6a7,0x447371,0xb8c6aa,0xb49771]),x,-4.46,z,r,r*rnd(.51,1),r*1.049,true)
 }
 for(let [x,z] of [[1.14,13.12],[8.14,12.8],[-2,9.61]]){
 ring(floorG,0x243b42,x,-4.23,z,.474,.146,1.39,.47)
 ring(floorG,steel,x,-4.202,z,.372,.042,1.39,.47)
 for(let i=0;i<26;i++)ring(floorG,0x774833,x+i*.155,-4.368,z-.37*sin(i*.31),.109,.025,i%2===0?1.57:0,0,10)
 }
 bake(floorG,MASONRY)
 for(let j=0;j<16;j++){
 let z=j<10?rnd(12.44,13.47):rnd(5,12),x=j<10?rnd(-5,12):rnd(12.72,13.322),a=group(water,x,-4.45,z)
 for(let i=0;i<9;i++){
 let h=rnd(.245,1.24),d=rnd(-.339,.339)
 line(a,pick([0x388558,0x86bb6c,0x3e9474]),[[0,0,0],[d*.67,h*.3,d*.5],[d*.457,h*.7,d],[d,h,d]],.038,6)
 }
 bake(a);tick(t=>a.rotation.z=sin(t*1.32+j)*.169)
 }
 for(let j=0;j<3;j++){
 let school=group(water)
 for(let i=0;i<11;i++){
 let x=rnd(-1.63,1.63),y=rnd(-.49,.53),z=rnd(-.52,.56)
 oval(school,j===2?brass:0xb0ece2,x,y,z,.176,.068,.046,true)
 oval(school,ink,x+.112,y+.014,z+.037,.018)
 cyl(school,seaBlue,x-.189,y,z,.096,.126,.004,4).rotation.z=-pi/2
 }
 bake(school);tick(t=>{
 let k=t*(1-.68*state.night)*.46+j*2
 school.position.set(4+5.2*sin(k*.56),-2.53+.315*cos(k)-state.night*.69,12.32+.81*sin(k*1.63))
 school.rotation.y=atan2(-1.32*cos(k*1.63),2.91*cos(k*.56))
 school.scale.setScalar(1+.53*(H.fishStartle?.(t)??0))
 })
 }
})()
// Small rain crowns on both the harbour and the concrete.
;(()=>{
 let s=new T.InstancedMesh(new T.RingGeometry(.871,1,14),new T.MeshBasicMaterial({color:0xe5fffd,transparent:true,depthWrite:false,side:T.DoubleSide}),520)
 water.add(s);s.frustumCulled=false;s.renderOrder=4
 const o=new T.Object3D(),pts=[]
 for(let i=0;i<s.count;i++){
 let [x,z,w,h]=pick(puddles)
 pts.push(i%4?[rnd(-5.88,13.821),-1,rnd(-5.833,13.9)]:[x+rnd(-.8,.8)*w,.014,z+rnd(-.7,.7)*h])
 }
 o.rotation.x=-pi/2
 tick(t=>{
 s.material.opacity=(.43+state.storm*.24)*(1-state.night*.57)
 s.count=floor(520*sat(state.rain));s.visible=s.count>0
 for(let j=0;j<s.count;j++){
 let a=mod(t*(.92+noise(j))+.787*j,1),[x,y,z]=pts[j]
 o.position.set(x,y+.013,z);o.scale.setScalar((.029+a*.115)*(1-ramp(.72,1,a))*(j%2?1:.7))
 o.updateMatrix();s.setMatrixAt(j,o.matrix)
 }
 s.instanceMatrix.needsUpdate=true
 })
})()

