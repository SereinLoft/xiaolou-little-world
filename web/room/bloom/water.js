import * as T from '../../vendor/three/three.module.min.js';
const vs=`
varying vec3 world;
varying vec4 refl;
uniform mat4 mirror;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 world=p.xyz;
 refl=mirror*p;
 gl_Position=projectionMatrix*viewMatrix*p;
}`;
const fs=`
varying vec4 refl;
varying vec3 world;
uniform sampler2D sky;
uniform float seconds,night,dusk,ice;
float wave(vec2 p){
 float s=seconds*(1.-.72*ice);
 return sin(p.x*11.+p.y*17.+s*1.26)+.47*sin(p.y*46.+p.x*23.+s*1.82+sin(p.x*17.+s))+.25*sin(p.x*96.+p.y*43.-s*2.);
}
void main(){
 vec2 p=world.xz;
 vec2 uv=.5+.5*refl.xy/refl.w;
 vec2 rip=vec2(wave(p),wave(p.yx*1.34+1.77));
 vec3 reflected=texture2D(sky,clamp(uv+vec2(.0031,.0047)*rip,.002,.998)).rgb;
 vec3 view=normalize(cameraPosition-world);
 float low=1.-abs(view.y);
 float f=.251+.57*pow(low,1.9);
 float base=.71+.18*rip.y+.06*rip.x;
 vec3 pool=mix(vec3(.031,.398,.421),vec3(.055,.245,.271),dusk);
 pool=mix(pool,vec3(.016,.08,.193),night);
 vec3 hue=(.72+.28*base)*pool;
 vec3 c=mix(hue,clamp(reflected,vec3(0.),vec3(1.67)),f*.869);
 float glint=smoothstep(1.21,1.641,rip.y)*smoothstep(.94,1.61,rip.x);
 c+=glint*mix(vec3(1.22,1.45,1.44),vec3(2.,1.29,.53),dusk);
 c+=.2*hue*pow(abs(sin(53.*p.x+71.*p.y+rip.x*4.)),12.);
 gl_FragColor=vec4(c,.493+.39*low);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
// Reflect the actual boughs, sky, pavilion and lamps. Use the waterline as
// the reflected camera's near plane so the underside of the lawn cannot enter.
export function pondMirror(garden,world,renderer){
 const water=garden.root.children.filter(o=>['Stream current','Pond'].includes(o.name));
 const rt=new T.WebGLRenderTarget(896,504,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType});
 const uniforms={mirror:{value:new T.Matrix4()},sky:{value:rt.texture},seconds:{value:0},night:{value:0},dusk:{value:0},ice:{value:0}};
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.FrontSide,vertexShader:vs,fragmentShader:fs});
 const original=water.map(o=>o.material);
 const camera=new T.PerspectiveCamera(),dir=new T.Vector3(),plane=new T.Plane(),n=new T.Vector4(),q=new T.Vector4();
 const up=new T.Vector3(0,1,0),y=garden.root.position.y+.054;
 function draw(cam){
  if(cam.position.y<y+.012)return;
  cam.getWorldDirection(dir);dir.y*=-1;
  camera.position.copy(cam.position);camera.position.y=2*y-cam.position.y;
  camera.up.set(0,-1,0);camera.lookAt(dir.add(camera.position));camera.updateMatrixWorld(true);
  camera.projectionMatrix.copy(cam.projectionMatrix);
  const proj=camera.projectionMatrix,e=proj.elements;
  plane.set(up,-y-.009).applyMatrix4(camera.matrixWorldInverse);
  n.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
  q.set((Math.sign(n.x)+e[8])/e[0],(Math.sign(n.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
  n.multiplyScalar(2/n.dot(q));
  e[2]=n.x;e[6]=n.y;e[10]=n.z+1;e[14]=n.w;
  camera.projectionMatrixInverse.copy(proj).invert();
  uniforms.mirror.value.multiplyMatrices(proj,camera.matrixWorldInverse);
  const last=renderer.getRenderTarget(),shadow=renderer.shadowMap.needsUpdate;
  try{
    mat.visible=false;renderer.shadowMap.needsUpdate=false;
    renderer.setRenderTarget(rt);renderer.render(world,camera);
  }finally{
    renderer.setRenderTarget(last);renderer.shadowMap.needsUpdate=shadow;mat.visible=true;
  }
 }
 let enabled=false;
 return {draw,update(visible,t,mix,bucket){
   if(enabled!==visible){enabled=visible;water.forEach((o,i)=>o.material=visible?mat:original[i])}
   if(!visible)return;
   uniforms.seconds.value=t/1000;uniforms.night.value=+(bucket==='night');uniforms.dusk.value=+(bucket==='dusk');uniforms.ice.value=mix.winter;
 },dispose(){rt.dispose();mat.dispose()}};
}
