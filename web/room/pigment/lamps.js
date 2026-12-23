import * as T from '../../vendor/three/three.module.min.js';
import {paper,rng} from '../parlor/workshop.js';
const paint=`
 varying vec3 wP;
 uniform vec3 foam,floorFill,shaft;
 uniform vec2 drift;
 uniform float power,timber;
 float randomStudio(vec2 q){return fract(sin(dot(q,vec2(37.44,44.92)))*23719.524);}
 float valueStudio(vec2 u){
   vec2 q=floor(u),p=fract(u);p=p*p*(3.-2.*p);
   return mix(mix(randomStudio(q),randomStudio(q+vec2(1.,0.)),p.x),mix(randomStudio(q+vec2(0.,1.)),randomStudio(q+1.),p.x),p.y);
 }
 float part(vec2 x,vec2 b,float v){
    vec2 d=abs(x)-b;
    return 1.-smoothstep(-.02,v,length(max(d,0.))+min(max(d.x,d.y),0.));
 }
 float pool(vec3 delta,vec3 normal,float s){
   return (.14+.86*max(0.,dot(normal,normalize(delta))))/(s+dot(delta,delta));
 }
 vec3 studio(vec3 color,vec3 n,vec3 source){
   vec3 p=wP;
   float depth=max(.0,p.z-.53);
   vec2 q=p.xy-vec2(13.60,1.60)-drift*depth;
   float s=.016+depth*.015;
   float sun=part(q,vec2(1.599,.94),s);
   sun*=.136+.864*smoothstep(.0,s+.046,abs(abs(q.x)-1.021));
   sun*=.11+.89*smoothstep(.0,s+.036,abs(q.y-.618));
   sun*=1.-.81*smoothstep(1.13,1.61,abs(q.x))*(.48+.52*valueStudio(q*14.));
   float near=exp(-.59*length((p-vec3(13.601,1.439,.53))*vec3(.82,1.12,1.)));
   vec3 light=foam*(.72+n.y*.24-n.z*.266)*(.59+near*1.32)+floorFill*(.753-.38*n.y);
   light+=shaft*(.114+.886*max(0.,dot(n,normalize(vec3(-drift,-1.)))))*sun;
   vec3 clampLamp=vec3(13.845,1.727,2.458)-p;
   vec3 shade=vec3(14.88,1.92,1.436)-p;
   vec3 lowLamp=vec3(14.38,1.00,2.53)-p;
   light+=vec3(1.,.456,.16)*power*(.171*pool(clampLamp,n,.113)+.552*pool(shade,n,.124)+.095*pool(lowLamp,n,.16));
   light+=vec3(1.,.521,.18)*power*(.32*exp(-2.56*length((p-vec3(13.6,2.3,.89))*vec3(.173,1.,1.)))+.094);
   float wallFalloff=1.-smoothstep(.0,.44,abs(p.x-11.85));
   light+=vec3(.915,.532,.25)*power*.681*wallFalloff*exp(-abs(p.y-1.72));
   float occ=1.-.34*(1.-smoothstep(.04,.47,p.y))*(1.-abs(n.y));
   occ-=.175*(1.-smoothstep(.08,.32,depth));
   if(p.y<.072){
     occ-=.46*part(p.xz-vec2(13.744,2.11),vec2(.285,.295),.319);
     occ-=.52*part(p.xz-vec2(13.2,2.2),vec2(.136),.27);
     occ-=.46*part(p.xz-vec2(14.412,2.601),vec2(.211,.17),.24);
     occ-=.41*part(p.xz-vec2(12.135,1.438),vec2(.29,.911),.337);
   }
   if(timber>.5){
     vec2 w=vec2(p.x+p.z*.721,p.y+p.z*.356);
     w.y+=.018*sin(w.x*8.17)+.008*sin(w.x*11.9);
     float grain=.62*valueStudio(w*vec2(2.91,123.))+.38*valueStudio(w*vec2(2.11,37.));
     color*=vec3(.81,.74,.685)+grain*vec3(.37,.46,.562);
   }
   color*=1.+(randomStudio(floor(vec2(p.x+p.z*.7,p.y+p.z*.48)*531.))-.5)*.047;
   return (color*light*.772+source*.033)*max(.092,occ)+foam*vec3(.014,.017,.023);
 }
`;

export function lamps(w,room){
 const foam={value:new T.Color()},floorFill={value:new T.Color()},shaft={value:new T.Color()},drift={value:new T.Vector2()},power={value:0};
 const props={foam,floorFill,shaft,drift,power},done=new Set();
 function finish(m,isWood){
   if(!m?.isMeshStandardMaterial||done.has(m))return;
   done.add(m);
   m.onBeforeCompile=s=>{
     Object.assign(s.uniforms,props,{timber:{value:+isWood}});
     s.vertexShader='varying vec3 wP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwP=(modelMatrix*vec4(transformed,1.)).xyz;');
     s.fragmentShader=paint+s.fragmentShader.replace('#include <opaque_fragment>',
       'outgoingLight=studio(diffuseColor.rgb,inverseTransformDirection(normal,viewMatrix),outgoingLight)+totalEmissiveRadiance;\n#include <opaque_fragment>');
   };
   m.customProgramCacheKey=()=>'studio-north-3';
 }
 w.root.traverse(o=>finish(o.material,o.material===w.oak||o.material===w.walnut));
 // Studio pieces have shared source materials. Only the copies receive our local shader.
 const cloned=new Map();
 for(const group of [room.furniture,room.artAnchor,room.brush]){
   group.traverse(o=>{
     if(!o.isMesh||!o.material.isMeshStandardMaterial)return;
     const k=o.material,color=k.color.getHexString();
     if(!cloned.has(k)){
        const m=k.clone();
        const wood=color==='d8bc96'||color==='c2a07a';
        if(wood)m.color.set(color==='d8bc96'?'#bc7b4c':'#88543a');
        m.emissiveIntensity=0;
        cloned.set(k,m);finish(m,wood);
     }
     o.material=cloned.get(k);
   });
 }
 const filter=paper(c=>{
   const g=c.createRadialGradient(256,256,0,256,256,256);g.addColorStop(0,'white');g.addColorStop(.24,'#fff1b281');g.addColorStop(1,'#efdbaf00');
   c.fillStyle=g;c.fillRect(0,0,512,512);
 },128);
 const r=rng(381),dots=[];
 for(let i=0;i<122;i++)dots.push(11.95+r()*3.11,.27+r()*2.25,.69+r()*2.17);
 const specks=new T.BufferGeometry();specks.setAttribute('position',new T.Float32BufferAttribute(dots,3));
 const dust=new T.Points(specks,new T.PointsMaterial({size:.023,map:filter,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 w.root.add(dust);
 const tones={
  day:[[.627,.918,1.21],[.43,.31,.232],[3.87,3.222,2.15],[.442,-.719],.02],
  dusk:[[.389,.352,.742],[.374,.199,.113],[3.94,1.545,.386],[-.592,-.392],.735],
  night:[[.094,.206,.573],[.058,.047,.143],[.292,.557,.961],[-.455,-.543],1]
 };
 const bounce=new T.PointLight('#ffbc78',0,2.15,2);
 bounce.position.set(13.128,1.672,2.91);w.root.add(bounce);
 return {sunlight:{beam:shaft,direction:drift,studio:true},set(bucket,weather,d){
    const [a,b,c,q,v]=tones[bucket]||tones.day;
    foam.value.setRGB(...a);floorFill.value.setRGB(...b);shaft.value.setRGB(...c).multiplyScalar(['rain','cloudy','snow'].includes(weather)?.26:1);
    power.value=d.studioLights||bucket==='day'?v:0;
    drift.value.fromArray(q);dust.material.opacity=bucket==='night'?.274:.671;
    bounce.intensity=power.value*.673;
    room.glow.material.opacity=.327;
    return power.value;
 },tick(t){dust.position.y=.05*Math.sin(t*.00071);dust.position.x=.067*Math.cos(t*.00038)}};
}
