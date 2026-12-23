import * as T from '../../vendor/three/three.module.min.js';

// A half-resolution ambient occlusion pass for the living-room camera only.
// Paired depth differences cancel the slope of a flat tabletop or wall.
const vertexShader=`
  varying vec2 pixel;
  void main(){ pixel=uv;gl_Position=vec4(position.xy,0.,1.); }
`;
const shared=`
  varying vec2 pixel;
  uniform vec2 inverseSize, clipRange;
  uniform float lens;
  uniform sampler2D picture,zBuffer;
  float dist(vec2 uv){
    float z=texture2D(zBuffer,uv).x;
    return clipRange.x / (1.0-clipRange.y*z);
  }
`;
const gather=shared+`
  uniform vec2 direction;
  uniform vec3 beam;
  uniform float north;
  uniform mat4 viewToWorld;
  // Intersect the eye ray with the daylight shaft in pane coordinates.
  vec3 air(float z){
    vec3 ray=mat3(viewToWorld)*vec3((pixel-.5)*lens/inverseSize,-1.);
    vec3 start=viewToWorld[3].xyz-vec3(.3,1.23,2.4);
    if(north>2.5){
      start=viewToWorld[3].zyx-vec3(.525,1.584,13.597);
      ray=ray.zyx;
      start.z*=.682;ray.z*=.682;
    }else if(north>1.5){
      start=vec3(7.584,0.,9.692)+viewToWorld[3].zyx*vec3(-1.,1.,-1.);
      start.y-=1.50;ray=ray.zyx*vec3(-1.,1.,-1.);
    }else if(north>.5){
      start=viewToWorld[3].zyx-vec3(.45,1.49,9.038);
      ray=ray.zyx;
    }
    vec3 a=vec3(start.zy-start.x*direction,start.x);
    vec3 d=vec3(ray.zy-ray.x*direction,ray.x);
    d=mix(d,vec3(.0001),lessThan(abs(d),vec3(.0001)));
    vec3 m=(vec3(-1.09,-.656,.08)-a)/d;
    vec3 n=(vec3(1.09,.656,4.34)-a)/d;
    vec3 lo=min(m,n),hi=max(m,n);
    float entry=max(max(max(lo.x,lo.y),lo.z),0.);
    float exitPoint=min(min(min(hi.x,hi.y),hi.z),z);
    float span=clamp(exitPoint-entry,0.,3.);
    return beam*.030*span;
  }
  float slope(float dz,float r){
    return dz*inversesqrt(r*r+dz*dz)* (1.-smoothstep(.16,.54,abs(dz)));
  }
  void main(){
    float z=dist(pixel);
    float px=max(.00016,z*lens);
    float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    vec2 dir=vec2(cos(noise*3.14159),sin(noise*3.14159));
    vec3 glow=vec3(0.);
    float shade=0.;
    for(int i=0;i<11;i++){
      float t=(float(i)+.45+noise*.32)/11.;
      float radius=2.1+min(96.,.16/px)*t*t;
      vec2 delta=dir*inverseSize*radius;
      float bias=.001+.042*radius*px;
      float a=slope(z-dist(pixel+delta)-bias,px*radius);
      float b=slope(z-dist(pixel-delta)-bias,px*radius);
      shade+=max(0.,a+b);
      vec3 s=texture2D(picture,pixel+delta*1.21).rgb;
      glow+=min(vec3(3.),max(vec3(0.),s-.69));
      dir=mat2(-.73737,-.67549,.67549,-.73737)*dir;
    }
    gl_FragColor=vec4(glow/11.+air(z),clamp(.104*shade,0.,.72));
  }
`;
const compose=shared+`
  uniform sampler2D soft;
  void main(){
    vec3 colour=texture2D(picture,pixel).rgb;
    vec4 veil=texture2D(soft,pixel)*2.;
    for(int i=0;i<8;i++){
      float angle=float(i)*2.4;
      vec2 a=vec2(cos(angle),sin(angle));
      veil+=texture2D(soft,pixel+inverseSize*(1.49+.49*float(i))*a);
    }
    veil/=10.;
    colour*=mix(vec3(1.),vec3(.18,.14,.24),veil.a);
    colour+=veil.rgb*.25;
    vec2 off=(pixel-.5)*vec2(1.28,1.05);
    colour*=1.09-.435*dot(off,off);
    colour+=vec3(.0022,.002,.0038);
    gl_FragColor=vec4(colour,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
export function livingLens(renderer){
  const size=new T.Vector2();
  let full,blur,first,second,quad,uniforms;
  const eye=new T.OrthographicCamera(-1,1,1,-1,0,2);
  function setup({beam,direction}){
    full=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(1,1)});
    blur=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
    uniforms={inverseSize:{value:new T.Vector2()},clipRange:{value:new T.Vector2()},lens:{value:1},beam,direction,viewToWorld:{value:null},
      zBuffer:{value:full.depthTexture},picture:{value:full.texture},soft:{value:blur.texture}};
    const pass=(fragmentShader,toneMapped)=>new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,toneMapped,depthWrite:false,depthTest:false});
    first=pass(gather,false);second=pass(compose,true);
    quad=new T.Mesh(new T.PlaneGeometry(2,2),first);quad.frustumCulled=false;
  }
  // Request both passes ahead of the first picture; see ../programs.js.
  function prepare(){
    if(full||!renderer.extensions.has('EXT_color_buffer_float'))return;
    setup({});
    for(const [pass,target] of [[first,blur],[second,null]]){quad.material=pass;renderer.setRenderTarget(target);renderer.compile(quad,eye);}
    renderer.setRenderTarget(null);
  }
  function render(world,camera,sun){
    if(!renderer.extensions.has('EXT_color_buffer_float')){renderer.render(world,camera);return}
    if(!full)setup(sun);
    uniforms.beam=sun.beam;uniforms.direction=sun.direction;
    uniforms.north??={value:0};uniforms.north.value=sun.studio?3:sun.south?2:Number(!!sun.north);
    uniforms.viewToWorld.value=camera.matrixWorld;
    renderer.getDrawingBufferSize(size);
    full.setSize(size.x,size.y);blur.setSize(Math.ceil(size.x/2),Math.ceil(size.y/2));
    uniforms.inverseSize.value.set(1/size.x,1/size.y);
    uniforms.clipRange.value.set(camera.near,1-camera.near/camera.far);
    uniforms.lens.value=2/(camera.projectionMatrix.elements[5]*size.y);
    renderer.setRenderTarget(full);renderer.render(world,camera);
    quad.material=first;renderer.setRenderTarget(blur);renderer.render(quad,eye);
    quad.material=second;renderer.setRenderTarget(null);renderer.render(quad,eye);
  }
  return {render,prepare,dispose(){
    if(!full)return;
    full.dispose();blur.dispose();quad.geometry.dispose();first.dispose();second.dispose();
    full=blur=quad=first=second=uniforms=null;
  }};
}
