import * as T from '../../vendor/three/three.module.min.js';
import {sheet,balloon} from '../pigment/paper.js';
import {sky,sea,coast,beacon} from '../pigment/sky.js';

function painting(bucket){
 const p=sheet(2460,1476,600,2845),{c,r,polygon,line,oval,glow}=p;
 const d=bucket==='day',n=bucket==='night',H=341,sun=659;
 sky(p,bucket,H,sun,d?262:n?270:283,d?19:24);
 if(d){
   const blue=p.shade(198,328,['#1279d6c5','#27a6eda9','#5cc8ff56']);
   c.fillStyle=blue;c.fillRect(0,0,1000,H);
   for(let k=0;k<6;k++){
     let x=[383,497,570,729,778,968][k],y=[219,253,309,294,246,276][k];
     for(let j=0;j<32;j++){
       const u=r()-.5;
       oval(x+u*93,y+r()*6-12*Math.cos(u*3),6+12*r(),3+r()*9,'#fff9d8',r()*.21);
     }
   }
   glow(sun,262,69,'#fffbd7fe');oval(sun,262,18,18,'#ffffdb');
 }
 sea(p,bucket,H,sun);
 c.save();c.translate(1000,0);c.scale(-1,1);coast(p,bucket,332,.65,false);c.restore();
 coast(p,bucket,329,.8,false);
 polygon([[693,348],[708,343],[732,342],[736,337],[748,335],[767,337],[780,334],[797,338],[810,339],[817,343],[832,345],[843,350],[779,353],[751,351],[735,353],[702,350]],n?'#181435':d?'#374d58':'#733962');beacon(p,747,342,.32,bucket);
 for(const [x,y,a] of [[368,351,.5],[708,364,.38],[535,369,.72]]){
    polygon([[x-20*a,y],[x+20*a,y],[x+11*a,y+a*5],[x-15*a,y+a*5]],'#44304b');
    polygon([[x-16*a,y-3*a],[x,y-39*a],[x,y-a*3]],n?'#9399da':'#ffffda');
    polygon([[x+2*a,y-32*a],[x+17*a,y-3*a],[x+2*a,y-3*a]],n?'#5379b4':'#df7764');
 }
 if(!n)balloon(p,786,239,.247,'#e74f52');
 if(!n)balloon(p,859,242,.316,d?'#ca4946':'#90425b');
 if(!n)for(const [x,y,s] of [[591,277,7],[600,261,5],[620,267,4],[548,259,5],[718,301,4]])line([[x-s,y-3],[x,y],[x+s,y-4]],'#453357',1.36);
 p.texture(13800);
 const map=new T.CanvasTexture(p.image);map.colorSpace=T.SRGBColorSpace;return map;
}
// The three painted sweeps meet below the treeline at either end of the bay.
export function bay(root){
 const maps={},uniforms={picture:{value:null},light:{value:1},cloud:{value:0}};
 const dome=new T.Mesh(new T.SphereGeometry(33,48,24),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,fog:false,uniforms,
   vertexShader:`varying vec3 ray;
   void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform sampler2D picture;uniform float light,cloud;varying vec3 ray;
   void main(){
    vec3 a=normalize(ray);
    float x=fract(atan(a.z,a.x)*.47746483+.5);
    float y=.566667-(asin(a.y)+.014)*.795775;
    vec2 uv=vec2(x,1.-y);
    vec2 dx=dFdx(uv),dy=dFdy(uv);
    dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
    vec3 c=textureGrad(picture,uv,dx,dy).rgb;
    c=mix(c,textureGrad(picture,vec2(1.-x,1.-y),dx,dy).rgb,.5*(1.-smoothstep(0.,.08,min(x,1.-x))));
    c*=mix(.5,1.,smoothstep(-.34,.014,y));
    float wave=sin(340.*y+x*24.)*.014+sin(214.*x+752.*y)*.012;
    c=mix(c,vec3(.027,.212,.279)*light+wave,smoothstep(.703,1.04,y));
    c=mix(c,vec3(.48,.61,.79)*light,cloud*.67);
    gl_FragColor=vec4(c*(.724+.499*c)+.002,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }));
 dome.renderOrder=-10;root.add(dome);
 // At bird's-eye height, carry the ocean up to the rocks below the pickets.
 // The water is painted from the same picture as the dome, in the direction the
 // viewer looks, so from any height it matches the painted sea at the horizon.
 const tide={clock:{value:0},ocean:{value:new T.Color()},shine:{value:new T.Color()},elevation:{value:0},picture:uniforms.picture,light:uniforms.light,cloud:uniforms.cloud};
 const surface=new T.Mesh(new T.PlaneGeometry(240,240),new T.ShaderMaterial({
    transparent:true,depthWrite:true,uniforms:tide,
    vertexShader:`varying vec3 p;
    void main(){vec4 a=modelMatrix*vec4(position,1.);p=a.xyz;gl_Position=projectionMatrix*viewMatrix*a;}`,
    fragmentShader:`varying vec3 p;
    uniform vec3 ocean,shine;
    uniform sampler2D picture;
    uniform float clock,elevation,light,cloud;
    void main(){
       // Rows .628 to .70 between columns .42 and .60 are open painted sea, clear
       // of the town, the coast and the sails. Every direction folds onto that
       // stretch, softened so no single stroke repeats around the viewer; far water
       // takes the upper rows, near water the lower.
       vec3 v=p-cameraPosition;
       float x=.42+.18*(.5-.5*cos(atan(v.z,v.x)));
       float y=mix(.70,.628,smoothstep(3.,40.,length(v.xz)));
       vec2 uv=vec2(x,1.-y);
       vec3 c=textureGrad(picture,uv,vec2(.004,0.),vec2(0.,.0022)).rgb;
       float wave=sin(340.*y+x*24.)*.014+sin(214.*x+752.*y)*.012;
       c=mix(c,vec3(.027,.212,.279)*light+wave,smoothstep(.703,1.04,y));
       c=mix(c,vec3(.48,.61,.79)*light,cloud*.67);
       c=c*(.724+.499*c)+.002;
       vec2 w=p.xz;
       float h=sin(w.y*10.+w.x*.9+clock*.923+1.4*sin(w.x*2.4+w.y*2.8+clock));
       float ridge=cos(w.y*24.-w.x*.933-clock*1.13+1.8*sin(w.x+clock*.38));
       vec2 q=abs(w-vec2(7.9,10.19))-vec2(7.92,4.397);
       float d=length(max(q,vec2(0.)))+.104*h+.05*ridge;
       float wake=1.-smoothstep(.02,.565,d);
       vec3 rgb=mix(c*(.985+.025*h+.012*ridge),ocean*(.86+.06*h),.18*exp(-d*.9))+shine*(wake*.3+.16*smoothstep(1.61,2.,ridge+h));
       gl_FragColor=vec4(rgb,elevation);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
    }`
 }));
 surface.position.set(7.9,-.637,10.19);surface.rotation.x=-Math.PI/2;surface.renderOrder=-9;
 root.add(surface);
 return {update(cam,b,cloud=0,deck=false,pavilionView=false,up=false,glass=false){
  dome.visible=!up;dome.rotation.y=0;
  uniforms.picture.value=maps[b]??=painting(b);
  uniforms.cloud.value=cloud; uniforms.light.value=b==='night'?.18:1;
  surface.visible=cam.position.y>2.25;
  tide.elevation.value=T.MathUtils.smoothstep(cam.position.y,2.25,3.95);
  tide.clock.value=performance.now()*.001;
  tide.ocean.value.set(b==='night'?'#14375d':b==='dusk'?'#965876':'#328eac');
  tide.shine.value.set(b==='night'?'#6faddf':b==='dusk'?'#ffb054':'#aaffff');
  dome.position.copy(cam.position);dome.position.y+=.68;
 },dispose(){Object.values(maps).forEach(m=>m.dispose())}};
}
