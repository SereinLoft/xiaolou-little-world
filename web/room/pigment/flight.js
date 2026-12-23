import * as T from '../../vendor/three/three.module.min.js';
import {grid,paper,tau,rng} from '../parlor/workshop.js';

// The painted visitor is a swimming body built along the spine. Each cross
// section follows the displacement AND slope of the spine. Flukes flex in
// pitch and the paired flippers roll independently at the shoulder.
export function flight(w,north,voyage){
 const {group,root,mesh,oval,curve}=w;
 const g=group(root),r=rng(84231),rest=[];
 const skeleton=[
  [-.846,.009,.006,.002],[-.817,.022,.101,.127],[-.749,.037,.161,.182],[-.613,.051,.213,.229],[-.415,.056,.244,.257],[-.187,.049,.237,.232],
  [.007,.015,.186,.177],[.227,-.037,.130,.128],[.466,-.047,.083,.079],[.605,-.002,.049,.051],[.701,.058,.034,.042],[.736,.088,.014,.021]
 ];
 function profile(t){
   const u=Math.min(.999999,t)*(skeleton.length-1),i=Math.floor(u),a=u-i;
   const p=skeleton[Math.max(0,i-1)],q=skeleton[i],s=skeleton[i+1],t2=skeleton[Math.min(i+2,skeleton.length-1)];
   return q.map((v,k)=>.5*(2*v+a*(s[k]-p[k]+a*(2*p[k]-5*v+4*s[k]-t2[k]+a*(3*(v-s[k])+t2[k]-p[k])))));
 }
 function surface(t,v){
   const [x,y,h,d]=profile(t);return [x,y+h*Math.sin(v),d*Math.cos(v)];
 }
 const skin=new T.ShaderMaterial({side:T.DoubleSide,
  uniforms:{light:{value:1},clock:{value:0}},
  vertexShader:`
    varying vec3 normalV;
    varying vec3 pos;
    varying vec3 eye;
    varying vec2 localUV;
    void main(){
      localUV=uv;normalV=normalize(normalMatrix*normal);pos=position;
      vec4 p=modelViewMatrix*vec4(position,1.);eye=-p.xyz;gl_Position=projectionMatrix*p;
    }
  `,
  fragmentShader:`
   varying vec3 normalV,pos,eye;
   varying vec2 localUV;
   uniform float light,clock;
   float rnd(vec2 p){return fract(sin(dot(p,vec2(46.2,73.642)))*24315.7);}
   void main(){
     vec3 n=normalize(normalV);if(!gl_FrontFacing)n=-n;
     float rim=pow(1.-max(0.,dot(n,normalize(eye))),2.3);
     float v=sin(localUV.y*6.283185);
     vec3 rgb=mix(vec3(.028,.106,.549),vec3(.037,.608,.892),smoothstep(.78,-.65,v));
     rgb=mix(rgb,vec3(.28,.094,.563),.35+.28*sin(pos.x*6.+pos.z*17.+pos.y*8.));
     float ivory=1.-smoothstep(-.584,-.529,v+localUV.x*.22-.112);
     vec3 pearl=mix(vec3(.522,.879,.96),vec3(1.,.854,.67),pow(abs(v),3.));
     pearl*=1.-.19*pow(.5+.5*sin(102.*pos.x-18.*v),6.);
     float ripple=sin(12.*pos.x+7.*pos.y+5.*pos.z-clock*.001);
     float veil=.6+.37*sin(pos.x*33.+v*10.+ripple);
     rgb+=vec3(.018,.205,.275)*veil*pow(.5+.5*ripple,2.);
     rgb=mix(rgb,pearl,ivory);
     vec2 st=localUV*vec2(80.,70.);
     float stars=step(.899,rnd(floor(st)))*(1.-smoothstep(.024,.105,length(fract(st)-.5)));
     rgb+=stars*vec3(.954,.854,.519)*(1.-ivory);
     rgb*=.742+.222*n.y;
     rgb+=vec3(.92,.902,.482)*rim*1.47;
     gl_FragColor=vec4(rgb*light,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`.replace('smoothstep(.78,-.65,v)','1.-smoothstep(-.65,.78,v)')
 });
 function flex(geo,mat,kind=0){
   const o=mesh(geo,mat,0,0,0,g);o.frustumCulled=false;
   const attr=geo.getAttribute('position');attr.setUsage(T.DynamicDrawUsage);
   rest.push({geo,attr,base:attr.array.slice(),kind});return o;
 }
 flex(grid(78,44,(u,v)=>surface(u,v*tau)),skin);
 const ocean=new T.MeshBasicMaterial({color:'#438dd9',side:T.DoubleSide});
 const pearl=new T.MeshBasicMaterial({color:'#b7f6fa',side:T.DoubleSide});
 const twilight=new T.MeshBasicMaterial({color:'#395db3',side:T.DoubleSide});
 const eye=new T.MeshBasicMaterial({color:'#142355'}),gold=new T.MeshBasicMaterial({color:'#fff4b6'});
 function ribbon(path,width,m,k){
   const cr=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
   flex(new T.TubeGeometry(cr,36,width,6,false),m,k);
 }
 for(const s of [-1,1]){
   const fluke=(u,v)=>{
     const q=Math.sin(Math.PI*u)**.58;
     const x=.705+.267*u+.177*(v-.5)*q-.059*Math.sin(Math.PI*u);
     const z=s*(.011+.363*u);
     return [x,.059+.095*u-.034*q+.044*q*Math.sin(v*Math.PI)-s*.204*u,z*.786];
   };
   const flipper=(u,v)=>{
     const q=Math.sin(Math.PI*u)**.577;
     return [-.339+.408*u+(.197*v-.137)*q,-.036-.214*u-.097*q+.046*q*Math.sin(Math.PI*v),s*(.197+.293*u-.108*u*u)];
   };
   for(const [part,f] of [[0,fluke],[1,flipper]]){
     flex(grid(27,12,f),part?ocean:twilight,part);
     for(const a of [0,1])ribbon(Array.from({length:23},(_,j)=>f(j/22,a)),.0051,part&&a?pearl:gold,part);
   }
   const cheek=group(g,-.584,.045,s*.236);
   cheek.rotation.y=s*-.19;
   curve([[-.06,.024,.003*s],[-.032,.004,.006*s],[.001,-.003,.009*s],[.034,.005,.009*s],[.059,.027,.009*s]],.008,eye,cheek);
   oval(.063,-.031,.002*s,.033,.01,.006,new T.MeshBasicMaterial({color:'#ffb29a'}),cheek);
   const line=[];
   for(const [t,a] of [[.292,.628],[.355,.441],[.404,.716],[.471,.353],[.526,.47],[.594,.216],[.68,.231],[.79,.112]]){
     const p=surface(t,a);p[2]*=s*1.024;line.push(p);
   }
   ribbon(line,.00191,gold);
   for(const [x,y,z] of line){
     const orb=new T.SphereGeometry(.0105,7,5);orb.translate(x,y,z);flex(orb,gold);
   }
 }
 const dorsal=(u,v)=>{
    const f=Math.sin(u*Math.PI*.5),q=1-u;
    return [.045+.214*f+q*(v-.5)*.159,.132+.092*f+.047*Math.sin(u*Math.PI)-.05*q*v,(v-.5)*.032*q];
 };
 flex(grid(18,7,dorsal),twilight);
 ribbon(Array.from({length:15},(_,i)=>dorsal(i/14,0)),.0035,pearl);
 const shine=paper(c=>{
   const a=c.createRadialGradient(256,256,0,256,256,256);
   for(const [k,v] of [[0,1],[.1,.76],[.23,.33],[.61,.067],[1,0]])a.addColorStop(k,'rgba(255,224,137,'+v+')');
   c.fillStyle=a;c.fillRect(0,0,512,512);
   c.fillStyle='#fffcda';c.beginPath();
   for(let i=0;i<8;i++){
    const a=i*tau/8,b=i%2?14:117;
    c.lineTo(256+b*Math.cos(a),256+1.42*b*Math.sin(a));
   }c.fill();
 },128);
 const dust=group(root);
 const stars=Array.from({length:96},(_,i)=>{
   const m=new T.SpriteMaterial({map:shine,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
   const o=new T.Sprite(m);o.userData.ignoreRoomPick=true;dust.add(o);return {o,f:r(),size:.014+r()**3*.116,phase:r()*tau,a:.036+.198*r()};
 });
 const waterLight=new T.PointLight('#5bddff',0,2.6,2);if(!voyage)g.add(waterLight);
 const launch=voyage?.route??new T.CatmullRomCurve3([new T.Vector3(13.67,1.348,2.241),new T.Vector3(13.605,1.56,2.628),new T.Vector3(13.334,1.83,2.29),new T.Vector3(12.983,1.914,1.899),new T.Vector3(12.725,1.83,1.504)]);
 let active=false,start=-1;
 g.visible=dust.visible=false;
 return {body:g,set(show,period){
    if(active!==show)start=-1;
    active=show;g.visible=dust.visible=show;
    skin.uniforms.light.value=period==='night'?1.26:1.09;
 },tick(t){
   if(!active)return;
   if(start<0)start=t;
   const elapsed=(t-start)*.001,a=T.MathUtils.smoothstep(elapsed,.0,2.48);
   const later=Math.max(0,elapsed-2.48),beat=2.351*elapsed;
   skin.uniforms.clock.value=t;
   const size=.23+.54*a;
   g.scale.setScalar(size);g.rotation.order='YXZ';
   launch.getPoint(a,g.position);
   g.position.x-=.188*Math.sin(.53*later);g.position.y+=.032*Math.sin(1.147*later);
   g.position.z+=.137*Math.sin(.61*later);
   g.rotation.set(.017+.104*Math.sin(beat*.5),-.61+.757*a+.145*Math.sin(.591*later),-.081+.066*Math.sin(beat*.6));
   if(voyage)voyage.swim(g,a,beat,later);
   waterLight.intensity=.187*a;
   const sn=Math.sin(beat),cs=Math.cos(beat);
   for(const {geo,attr,base,kind} of rest){
     for(let i=0;i<attr.count;i++){
       const x=base[i*3],y=base[i*3+1],z=base[i*3+2];
       const f=Math.max(0,x+.186),px=f*3.16;
       const v=Math.sin(beat-px),dv=Math.cos(beat-px);
       const dy=.144*f*f*v;
       const slope=.144*(2*f*v-3.16*f*f*dv);
       const fin=kind?Math.max(0,Math.abs(z)-.185)*.268:0;
       attr.setXYZ(i,x-slope*y,y+dy+fin*cs,z-.039*f*f*dv-fin*.147*sn*Math.sign(z));
     }
     attr.needsUpdate=true;geo.computeVertexNormals();
   }
   for(const {o,f,size:radius,phase,a:amp} of stars){
      const k=(f+elapsed*.24)%1;
      const first=launch.getPoint(Math.max(0,a-1.06*k));
      const end=new T.Vector3(g.position.x+.465+1.183*k,g.position.y+.047+.107*Math.cos(4.*k+beat-.68),g.position.z+.3*k);
      if(voyage?.route&&voyage.terraceSky)end.set(g.position.x+.098+k*.58,g.position.y+.072+.175*Math.cos(4*k+beat-.68),g.position.z-.123*k);
      else if(voyage)end.set(g.position.x+.076+k*.34,g.position.y+.045+.1*Math.cos(4*k+beat-.68),g.position.z+.351+k*1.241);
      o.position.lerpVectors(first,end,T.MathUtils.smoothstep(elapsed,2.31,4.71));
      o.position.y+=Math.sin(phase+beat*.59)*amp*.75;
      o.position.x+=Math.cos(phase+beat*.35)*amp;
      o.position.z+=Math.cos(phase+beat)*amp;
      o.scale.setScalar(radius*(.84+.245*Math.sin(phase+beat)));
      o.material.opacity=.866*Math.sin(Math.PI*k);
   }
 }};
}
