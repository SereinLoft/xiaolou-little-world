import * as T from '../../vendor/three/three.module.min.js';
import {paper,rng,tau} from './workshop.js';

// West window in metres. Project its four panes onto each fragment, including
// the sloping arms, the floor and the cloth. Softness grows away from the glass.
const varying='varying vec3 roomP;\n';
const source=`
uniform vec3 skylight, bounce, beam;
uniform vec2 direction;
uniform float lamp, tea, timber, textureGrain, occupied;
float randP(vec2 x){return fract(sin(dot(x,vec2(75.7,24.6)))*6272.85);}
float soft(vec2 p){
  vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(randP(a),randP(a+vec2(1.,0.)),f.x),mix(randP(a+vec2(0.,1.)),randP(a+1.),f.x),f.y);
}
float edge(float d,float s){return smoothstep(-s,s,d);}
float boxDistance(vec2 v,vec2 b) {
  vec2 d=abs(v)-b;
  return min(max(d.x,d.y),0.)+length(max(d,0.));
}
float stain(vec2 p,vec2 center, vec2 size, float r){
  return 1.-smoothstep(-.07,r,boxDistance(p-center,size));
}
vec3 lightParlor(vec3 tint,vec3 N,vec3 original){
  vec3 p=roomP, a=abs(N);
  float x=max(.0,p.x-.30);
  vec2 proj=p.zy-vec2(2.4,1.23)-x*direction;
  float fuzz=.014+.014*x;
  float sun=edge(-boxDistance(proj,vec2(1.115,.665)),fuzz);
  sun*=.16+.84*edge(abs(proj.x)-.043,fuzz);
  sun*=.25+.75*edge(abs(proj.y-.322)-.035,fuzz);
  float speck=soft(proj*vec2(13.,21.))+.46*soft(proj*35.);
  sun*=1.-.6*smoothstep(.45,.86,proj.x)*smoothstep(.55,.91,speck);
  sun*=.09+.91*max(dot(N,normalize(vec3(-1.,-direction.y,-direction.x))),0.);
  float nearWin=exp(-.37*length((p-vec3(.38,1.23,2.40))*vec3(1.,1.5,1.2)));
  float side=.76+.32*N.y-.27*N.x-.16*N.z;
  vec3 c=(skylight*side*(.38+nearWin)+bounce*(.75-.38*N.y)+beam*sun);
  // Reflected light from pleated lamp, a small glass votive and the window recess.
  vec3 d=vec3(2.315,1.53,4.79)-p;
  float pool=lamp*(.32+.68*max(dot(N,normalize(d)),0.))/(.14+dot(d,d));
  c+=vec3(1.,.465,.155)*pool;
  vec3 e=vec3(4.38,.54,2.86)-p;
  c+=vec3(1.,.405,.093)*tea*(.24+.76*max(dot(N,normalize(e)),0.))/(.028+dot(e,e));
  vec3 beacon=vec3(.73,.827,2.323)-p;
  c+=vec3(1.,.46,.13)*tea*.64/(.029+dot(beacon,beacon));
  c+=lamp*vec3(.36,.147,.032)*exp(-1.8*length((p-vec3(.57,2.10,2.4))*vec3(1.,2.2,.41)));
  float ao=1.-.26*(1.-smoothstep(.0,.24,p.y))*(1.-a.y);
  if(p.y<.07){
    ao-=.77*stain(p.xz,vec2(3.4,4.08),vec2(1.23,.42),.34);
    ao-=.58*stain(p.xz,vec2(3.95,2.82),vec2(.51,.18),.31);
    ao-=.50*stain(abs(p.xz-vec2(3.95,2.82)),vec2(.49,.192),vec2(.026),.081);
    ao-=.45*stain(abs(p.xz-vec2(3.40,4.125)),vec2(1.16,.275),vec2(.045),.11);
    ao-=.70*stain(p.xz,vec2(.69,2.40),vec2(.22,1.10),.22);
    ao-=.62*stain(p.xz,vec2(1.15,4.11),vec2(.20),.29);
    ao-=.37*stain(p.xz,vec2(5.04,3.97),vec2(.08),.23);
    ao-=.52*stain(p.xz,vec2(3.40,.69),vec2(1.06,.19),.20);
    ao-=.28*(1.-smoothstep(.01,.43,x));
    ao-=.24*(1.-smoothstep(.01,.37,5.30-p.z));
  }
  if(p.z>5.13){
    ao-=.42*stain(p.xy,vec2(3.5,.5),vec2(1.45,.41),.50);
    ao-=.40*stain(p.xy,vec2(3.48,1.65),vec2(.665,.49),.126);
  }
  if(p.x<.53)ao-=.33*(1.-smoothstep(0.,.24,abs(p.y-2.092)));
  if(p.y<.445&&p.y>.385&&p.z<3.12){
    ao-=.4*stain(p.xz,vec2(3.73,2.817),vec2(.217,.132),.055);
    ao-=.5*stain(p.xz,vec2(4.16,2.681),vec2(.062),.042);
  }
  if(p.z>3.57&&p.z<4.57&&p.x>2.15&&p.x<4.6&&p.y>.325&&p.y<.46){
    ao-=.55*occupied*stain(p.xz,vec2(2.86,3.95),vec2(.15,.16),.16);
    ao-=.32*stain(p.xz,vec2(4.23,4.20),vec2(.19,.12),.17);
    ao-=.28*(1.-smoothstep(.0,.12,abs(p.x-3.40)));
  }
  if(timber>.01){
    vec2 r=vec2(p.x+p.z*.76,p.z*.51+p.y*1.1);
    r.y+=.021*sin(5.*r.x)+.015*sin(8.*r.y+3.*r.x);
    float grain=soft(r*vec2(3.,97.))*.65+soft(r*vec2(1.4,23.))*.35;
    tint*=mix(vec3(1.),vec3(.91,.80,.73)+grain*vec3(.22,.32,.41),timber);
  }
  float fleck=randP(floor(vec2(p.x+.71*p.z,p.y-.64*p.z)*610.));
  tint*=1.+textureGrain*(fleck-.5)*.42;
  vec3 result=tint*c*.64+.069*original;
  result*=clamp(ao,.16,1.);
  return result+skylight*vec3(.009,.011,.019);
}
`;
export function lighting(w,lamp,tea,windowView){
  const shared={skylight:{value:new T.Color()},bounce:{value:new T.Color()},beam:{value:new T.Color()},
    direction:{value:new T.Vector2()},lamp:{value:0},tea:{value:0},occupied:{value:0}};
  // Only soften the view through the glazing. Keep the source pictures,
  // weather, time-of-day selection and crossfade intact.
  const glassTint={value:new T.Vector3()},haze={value:new T.Vector3()};
  for(const layer of [windowView.base,windowView.blend]){
    layer.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{glassTint,haze});
      shader.fragmentShader='uniform vec3 glassTint,haze;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #ifdef USE_MAP
          vec3 viewColour=vec3(0.);
          for(int i=0;i<13;i++){
            float a=float(i)*2.39996;
            vec2 offset=vec2(cos(a)*.00184,sin(a)*.00294)*sqrt(float(i));
            vec3 sampleColour=texture2D(map,vMapUv+offset,1.32).rgb;
            viewColour+=sampleColour*(.86+.56*smoothstep(.4,.9,sampleColour.g));
          }
          diffuseColor.rgb=glassTint*viewColour/13.+haze*(.25+vMapUv.y);
        #endif
      `);
    };
    layer.customProgramCacheKey=()=>'parlor-glass';
  }
  const painted=new Set();
  function finish(m){
    if(!m?.isMeshStandardMaterial||painted.has(m)||m.userData.skipPaint)return;
    painted.add(m);
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,shared,{timber:{value:m.userData.oak?1:0},textureGrain:{value:m.userData.grain??.068}});
      s.vertexShader=varying+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nroomP=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader=varying+source+s.fragmentShader.replace('#include <opaque_fragment>',
        'outgoingLight=lightParlor(diffuseColor.rgb,inverseTransformDirection(normal,viewMatrix),outgoingLight)+totalEmissiveRadiance;\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey=()=>'parlor14';
  }
  w.root.traverse(o=>finish(o.material));
  const softGlow=paper(g=>{
    const b=g.createRadialGradient(256,256,0,256,256,256);
    for(const [a,c] of [[0,1],[.16,.58],[.42,.19],[.74,.05],[1,0]])b.addColorStop(a,'rgba(255,255,255,'+c+')');
    g.fillStyle=b;g.fillRect(0,0,512,512);
  },128);
  function halo(x,y,z,r,color){
    const mat=new T.SpriteMaterial({map:softGlow,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
    const glow=new T.Sprite(mat);glow.position.set(x,y,z);glow.scale.set(r,r,1);
    glow.userData.ignoreRoomPick=true;w.root.add(glow);
    return mat;
  }
  const glow=halo(2.37,1.54,4.67,1.7,'#ffb45a'), flame=halo(4.38,.56,2.86,.67,'#ff9c44'),
        glass=halo(.68,1.69,2.43,3.7,'#ffedd7');
  const rnd=rng(),pos=[];
  for(let i=0;i<84;i++)pos.push(.6+rnd()*3.25,.25+rnd()*1.83,1.7+rnd()*2.1);
  const specks=new T.BufferGeometry();
  specks.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  const dust=new T.Points(specks,new T.PointsMaterial({color:'#ffedb9',transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:softGlow,size:.033}));
  w.root.add(dust);
  const palette={
    day: [[.673,.871,1.15],[.33,.255,.191],[3.31,2.81,1.79],[.54,-.39],0,0,.19],
    dusk:[[.38,.32,.72],[.343,.134,.106],[4.15,1.35,.25],[.59,-.205],.53,.058,.17],
    night:[[.064,.13,.39],[.028,.033,.09],[.17,.34,.66],[.48,-.40],.84,.106,.018],
    dawn:[[.75,.66,.89],[.38,.20,.14],[2.15,1.03,.57],[.6,-.33],.23,0,.14]
  };
  function light(bucket,decor,weather){
    const [s,b,c,angle,l,t,h]=palette[bucket]||palette.day;
    const wet=['rain','snow','cloudy'].includes(weather);
    const strength=decor.asleep||decor.lightsOn===false?0:l,fire=decor.asleep||decor.lightsOn===false?0:t;
    shared.skylight.value.setRGB(...s);shared.bounce.value.setRGB(...b);
    shared.beam.value.setRGB(...c).multiplyScalar(wet?.08:1);shared.direction.value.set(...angle);
    shared.lamp.value=strength;shared.tea.value=fire;
    glassTint.value.fromArray(bucket==='night'?[.67,.71,1.11]:bucket==='dusk'?[1.38,.89,.89]:[1.47,1.64,1.73]);
    haze.value.fromArray(bucket==='night'?[.009,.017,.055]:bucket==='dusk'?[.149,.074,.14]:[.218,.245,.275]);
    lamp.light.intensity=2.28*strength;lamp.shade.emissiveIntensity=1.34*strength;
    tea.emissiveIntensity=fire*12;
    glow.opacity=.28*strength;flame.opacity=fire*4.8;glass.opacity=wet?h*.36:h;
    dust.material.opacity=bucket==='night'||wet?.04:.46;
  }
  return {light,shared,tick(time,sitting){
    shared.occupied.value=Number(sitting);
    dust.position.y=.086*Math.sin(time*.00042);dust.position.x=.069*Math.cos(time*.00038);
    dust.rotation.y=.026*Math.sin(time*.00018);
    flame.opacity=shared.tea.value*(4.7+.22*Math.sin(time*.009)+.16*Math.cos(time*.0156));
  }};
}
