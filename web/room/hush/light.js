import * as T from '../../vendor/three/three.module.min.js';
import {rng,paper} from '../parlor/workshop.js';

const shader=`
 varying vec3 roomP;
 uniform vec3 sky,base,shaft;
 uniform vec2 slope;
 uniform float warmth,fibre;
 float hash(vec2 p){return fract(sin(dot(p,vec2(34.71,18.56)))*47127.63);}
 float noiseBed(vec2 u){
   vec2 p=floor(u),v=fract(u);v=v*v*(3.-2.*v);
   return mix(mix(hash(p),hash(p+vec2(1.,0.)),v.x),mix(hash(p+vec2(0.,1.)),hash(p+1.),v.x),v.y);
 }
 float stain(vec2 v,vec2 b,float soft){
   vec2 x=abs(v)-b;
   return 1.-smoothstep(-.02,soft,length(max(x,0.))+min(max(x.x,x.y),0.));
 }
 vec3 bedroom(vec3 albedo,vec3 N,vec3 lit){
   vec3 p=vec3(5.6-roomP.z,roomP.y,roomP.x-8.13);
   vec3 n=vec3(-N.z,N.y,N.x);
   float depth=max(0.,p.x+1.984);
   vec2 q=p.zy-vec2(1.56,1.51)+vec2(slope.x,-slope.y)*depth;
   float s=.025+depth*.022;
   float sun=stain(q,vec2(1.174,.857),s);
   sun*=.10+.90*smoothstep(.0,s+.022,abs(abs(q.x)-.742));
   sun*=.08+.92*smoothstep(.0,s+.034,abs(q.y-.525));
   sun*=1.-.73*smoothstep(.77,1.17,abs(q.x))*(.43+.71*noiseBed(q*18.));
   vec3 ray=normalize(vec3(-1.,-slope.y,slope.x));
   float near=exp(-.448*length((p-vec3(-1.98,1.51,1.559))*vec3(1.,1.3,1.14)));
   vec3 rgb=sky*(.55+near*1.34)*(.72+.26*n.y-.15*n.x+.084*n.z)+base*(.736-.34*n.y);
   rgb+=shaft*(.064+.936*max(.0,dot(ray,n)))*sun;
   vec3 j=vec3(1.347,.868,.479)-p;
   float lamp=(.28+.72*max(.0,dot(n,normalize(j))))/(.117+dot(j,j));
   vec3 l=vec3(-1.336,1.092,.533)-p;
   float shade=(.25+.75*max(.0,dot(n,normalize(l))))/(.102+dot(l,l));
   rgb+=vec3(1.,.432,.133)*warmth*(.273*lamp+.431*shade);
   rgb+=vec3(.946,.44,.22)*warmth*exp(-4.*length((p-vec3(.28,1.918,-.126))*vec3(.45,1.,1.34)));
   float ao=1.-.275*(1.-smoothstep(.04,.473,p.y))*(1.-abs(n.y));
   ao-=.24*(1.-smoothstep(.02,.24,min(p.z+.25,depth)));
   if(p.y<.055){
      ao-=.72*stain(p.xz-vec2(.0,1.207),vec2(.894,1.085),.481);
      ao-=.47*stain(vec2(abs(p.x)-1.457,p.z-.411),vec2(.276,.233),.249);
      ao-=.48*stain(vec2(abs(p.x)-.89,abs(p.z-1.235)-1.09),vec2(.058),.113);
   }
   if(p.y>.55&&p.y<.686){
     ao-=.53*stain(p.xz-vec2(1.347,.414),vec2(.094),.091);
     ao-=.45*stain(p.xz-vec2(1.648,.489),vec2(.07,.037),.075);
     ao-=.37*stain(p.xz-vec2(-1.351,.437),vec2(.081),.089);
     ao-=.41*stain(p.xz-vec2(.01,.42),vec2(.706,.302),.15);
   }
   if(fibre>.5){
     vec2 xy=vec2(p.x+p.z*.83,p.y+p.z*.47);
     xy.y+=.012*sin(xy.x*17.)+.045*sin(xy.x*4.);
     float grain=.68*noiseBed(xy*vec2(3.,119.))+.32*noiseBed(xy*vec2(3.,33.));
     albedo*=vec3(.834,.753,.691)+grain*vec3(.303,.432,.55);
   }
   albedo*=1.+(hash(floor(vec2(p.x+p.z*.624,p.y+p.z*.54)*524.))-.5)*.047;
   return (albedo*rgb*.745+lit*.043)*max(.07,ao)+sky*vec3(.014,.015,.021);
 }`;
export function lighting(w,jar){
 const sky={value:new T.Color()},base={value:new T.Color()},shaft={value:new T.Color()},slope={value:new T.Vector2()},warmth={value:0};
 const props={sky,base,shaft,slope,warmth};
 const set=new Set();
 w.root.traverse(o=>{
  const m=o.material;if(!m?.isMeshStandardMaterial||set.has(m))return;
  set.add(m);
  m.customProgramCacheKey=()=>'southern-lamp-v1';
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,props,{fibre:{value:Number(m===w.oak||m===w.walnut)}});
    s.vertexShader='varying vec3 roomP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nroomP=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=shader+'\n'+s.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight=bedroom(diffuseColor.rgb,inverseTransformDirection(normal,viewMatrix),outgoingLight)+totalEmissiveRadiance;\n#include <opaque_fragment>');
  };
 });
 const values={
  day:[[.611,.876,1.18],[.421,.28,.248],[3.56,3.08,2.06],[-.23,-.702],.0],
  dusk:[[.472,.336,.721],[.41,.177,.113],[4.51,1.534,.48],[.523,-.343],.676],
  night:[[.118,.24,.652],[.053,.051,.124],[.313,.642,1.124],[.212,-.43],1.]
 };
 const r=rng(144),pts=[];
 for(let i=0;i<152;i++)pts.push(-1.815+r()*2.977,.43+r()*1.947,r()*2.73);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 const tex=paper(c=>{
  const tx=c.createRadialGradient(256,256,0,256,256,256);
  tx.addColorStop(0,'white');tx.addColorStop(.3,'#ffffff71');tx.addColorStop(1,'#ffffff00');c.fillStyle=tx;c.fillRect(0,0,512,512)
 },64);
 const dust=new T.Points(g,new T.PointsMaterial({color:'#ffe8ac',map:tex,size:.027,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 w.root.add(dust);
 return {sunlight:{beam:shaft,direction:slope,south:true},set(b,d,weather){
   const [s,g,a,q,v]=values[b]||values.dusk;
   sky.value.setRGB(...s).multiplyScalar(d.wish?.42:1);base.value.setRGB(...g);shaft.value.setRGB(...a).multiplyScalar(['cloudy','rain','snow'].includes(weather)?.253:1);
   slope.value.fromArray(q);warmth.value=Math.max(v,d.bedLamp*.75||0);dust.material.opacity=b==='night'?.309:.475;
   if(d.lightsOn===false)warmth.value=0;
   if(d.wish)warmth.value=.143;
   return d.wish?.83:warmth.value;
 },tick(t){dust.position.y=.071*Math.sin(t*.000415);dust.position.z=.044*Math.sin(t*.00034)}};
}
