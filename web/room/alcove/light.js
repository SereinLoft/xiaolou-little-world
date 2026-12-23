import * as T from '../../vendor/three/three.module.min.js';
import {rng,paper} from '../parlor/workshop.js';

const lightShader=`
  varying vec3 libraryP;
  uniform vec3 ambientSea, groundSea, shaft;
  uniform vec2 slant;
  uniform float lampPower, wood;
  float seedV(vec2 a){ return fract(sin(dot(a,vec2(71.7,13.5)))*17379.3); }
  float fibre(vec2 xy){
    vec2 p=floor(xy),f=fract(xy); f=f*f*(3.-2.*f);
    return mix(mix(seedV(p),seedV(p+vec2(1.,0.)),f.x),mix(seedV(p+vec2(0.,1.)),seedV(p+1.),f.x),f.y);
  }
  float stain(vec2 p,vec2 a,vec2 b,float soft){
    vec2 d=abs(p-a)-b;
    return 1.-smoothstep(-.02,soft,min(max(d.x,d.y),0.)+length(max(d,0.)));
  }
  vec3 studyLight(vec3 colour,vec3 n,vec3 source){
    vec3 p=libraryP;
    float depth=max(.0,p.z-.45);
    vec2 q=p.xy-vec2(9.038,1.838)-slant*depth;
    float width=.013+.014*depth;
    float edge=1.-length(vec2(q.x*1.01,max(0.,q.y)*1.607));
    float sun=smoothstep(-width,width,edge)*smoothstep(-width,width,q.y+1.063);
    sun*=.09+.91*smoothstep(.0,width+.032,abs(abs(q.x)-.547));
    sun*=.10+.90*smoothstep(.0,width+.038,abs(q.y));
    if(q.y>.0){
      float a=atan(q.y,q.x);
      sun*=1.-.76*smoothstep(.0,.19,q.y)*(1.-smoothstep(.023,.13+width,abs(sin((a+.02)*6.))));
    }
    sun*=1.-smoothstep(.60,.98,abs(q.x))*.52*smoothstep(.23,.79,fibre(q*14.));
    float nearWindow=exp(-.61*length((p-vec3(9.038,1.405,.45))*vec3(1.15,1.,.88)));
    float side=.68+.25*n.y-.20*n.z+.09*n.x;
    vec3 light=ambientSea*side*(.42+nearWindow*1.31)+groundSea*(.72-.38*n.y);
    float direct=max(0.,dot(n,normalize(vec3(-slant,-1.))));
    light+=shaft*(.085+.915*direct)*sun;
    vec3 d=vec3(9.562,.969,1.504)-p;
    float lamp=lampPower*(.14+.86*max(.0,dot(n,normalize(d))))/(.041+dot(d,d));
    light+=vec3(1.,.548,.199)*lamp;
    vec3 artLight=p-vec3(10.68,1.577,.953);
    light+=vec3(1.,.51,.158)*lampPower*.151/(.026+dot(artLight,artLight))*smoothstep(.014,.063,-artLight.y);
    vec3 reflection=p-vec3(9.118,.93,1.918);
    light+=vec3(1.,.54,.19)*lampPower*.125/(.107+dot(reflection,reflection));
    light+=lampPower*vec3(1.283,.525,.147)*exp(-3.22*length((p-vec3(8.198,1.94,1.42))*vec3(1.,1.,.33)));
    float under=1.-smoothstep(.20,.46,abs(p.z-.58));
    float bookArea=step(10.22,p.x)*step(p.z,1.12);
    float strips=exp(-10.*abs(fract((p.y-.087)/.395)-.79))*under*bookArea;
    light+=lampPower*vec3(1.42,.737,.334)*strips;
    float ao=1.-.30*(1.-smoothstep(.0,.25,p.y))*(1.-abs(n.y));
    if(p.y<.036){
      ao-=.46*stain(p.xz,vec2(9.4,1.86),vec2(.39,.83),.42);
      ao-=.42*stain(p.xz,vec2(8.737,1.949),vec2(.209,.203),.27);
      ao-=.6*stain(p.xz,vec2(10.862,.72),vec2(.64,.24),.26);
      ao-=.41*stain(abs(p.xz-vec2(9.4,1.86)),vec2(.372,.854),vec2(.034),.079);
      ao-=.42*stain(abs(p.xz-vec2(8.737,1.949)),vec2(.211,.201),vec2(.024),.05);
      ao-=.28*(1.-smoothstep(.04,.51,depth));
    }
    if(p.y>.636&&p.y<.654){
      ao-=.48*stain(p.xz,vec2(9.095,1.937),vec2(.165,.237),.047);
      ao-=.47*(1.-smoothstep(.09,.19,length(p.xz-vec2(9.723,1.504))));
      ao-=.44*(1.-smoothstep(.08,.15,length(p.xz-vec2(9.655,2.179))));
      ao-=.57*stain(p.xz,vec2(9.611,2.562),vec2(.135,.145),.066);
      ao-=.37*stain(p.xz,vec2(9.176,2.554),vec2(.089,.123),.037);
      ao-=.54*(1.-smoothstep(.032,.098,length(p.xz-vec2(9.396,2.594))));
    }
    ao-=.37*bookArea*(1.-smoothstep(.52,.91,p.z));
    if(wood>.0){
      vec2 r=vec2(p.z*.89+p.x*.49,p.x*.49+p.y*1.1);
      r.y+=.021*sin(6.*r.x)+.012*sin(7.92*r.y+3.*r.x);
      float grain=.53*fibre(r*vec2(3.,112.))+.47*fibre(r*vec2(1.47,25.));
      colour*=vec3(.87,.81,.72)+grain*vec3(.28,.34,.46);
    }
    colour*=1.+(seedV(floor(vec2(p.x+.73*p.z,p.y-.54*p.z)*631.))-.5)*.044;
    return (colour*light*.74+source*.048)*max(.12,ao)+ambientSea*vec3(.011,.013,.021);
  }
`;
export function illuminate(w,lamp,house){
  const ambientSea={value:new T.Color()},groundSea={value:new T.Color()},shaft={value:new T.Color()},slant={value:new T.Vector2()},lampPower={value:0};
  const props={ambientSea,groundSea,shaft,slant,lampPower};
  const materials=new Set();
  w.root.traverse(o=>{
    const m=o.material;
    if(!m?.isMeshStandardMaterial||materials.has(m))return;
    materials.add(m);
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,props,{wood:{value:Number(m===w.walnut||m===w.oak)}});
      s.vertexShader='varying vec3 libraryP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nlibraryP=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader=lightShader+s.fragmentShader.replace('#include <opaque_fragment>',
        'outgoingLight=studyLight(diffuseColor.rgb,inverseTransformDirection(normal,viewMatrix),outgoingLight)+totalEmissiveRadiance;\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey=()=>'writing-cove-v1';
  });
  const soft=paper(c=>{
    const grad=c.createRadialGradient(256,256,0,256,256,256);
    for(const [x,y] of [[0,1],[.17,.49],[.54,.092],[1,0]])grad.addColorStop(x,'rgba(255,255,255,'+y+')');
    c.fillStyle=grad;c.fillRect(0,0,512,512);
  },128);
  const halo=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,depthWrite:false,color:'#ffbb6a',blending:T.AdditiveBlending}));
  halo.scale.set(1.22,1.22,1);halo.position.set(9.605,1.032,1.62);halo.userData.ignoreRoomPick=true;w.root.add(halo);
  const random=rng(),coords=[];
  for(let i=0;i<115;i++)coords.push(8.2+random()*2.144,.64+random()*1.52,.61+random()*2.26);
  const specks=new T.BufferGeometry();
  specks.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  const dust=new T.Points(specks,new T.PointsMaterial({map:soft,color:'#ffe9ae',size:.021,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
  w.root.add(dust);
  const palette={
    day:[[.58,.833,1.14],[.36,.256,.189],[3.18,2.87,2.04],[.51,-.588],.032],
    dawn:[[.611,.526,.891],[.361,.203,.149],[2.38,1.07,.51],[.35,-.356],.12],
    dusk:[[.38,.304,.696],[.331,.148,.097],[4.48,1.517,.34],[-.44,-.354],.196],
    night:[[.093,.185,.512],[.031,.025,.061],[.246,.369,.68],[-.361,-.546],.351]
  };
  return {sunlight:{beam:shaft,direction:slant,north:true},
    set(bucket,decor,weather){
      house.tide.set(bucket);
      const [a,b,c,d,l]=palette[bucket]||palette.day;
      ambientSea.value.setRGB(...a);groundSea.value.setRGB(...b);
      shaft.value.setRGB(...c).multiplyScalar(['rain','cloudy','snow'].includes(weather)?.22:1);
      slant.value.fromArray(d);
      const level=decor.asleep||decor.lightsOn===false?0:decor.deskLamp||bucket==='dusk'?l:0;
      lampPower.value=level;lamp.shade.emissiveIntensity=level*.75;lamp.glass.emissiveIntensity=level*5.11;
      lamp.light.intensity=level*1.67;
      lamp.light.position.set(-.061,.94,-.104);
      halo.material.opacity=level*1.04;dust.material.opacity=bucket==='night'?.219:.462;
    },
    tick(time){
      dust.position.x=.044*Math.sin(time*.00032);dust.position.y=.064*Math.cos(time*.00039);
    }
  };
}
