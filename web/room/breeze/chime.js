import * as T from '../../vendor/three/three.module.min.js';
import {paintedTexture} from '../materials.js';
import {grid} from '../parlor/workshop.js';
import {palette as P,tau} from './tools.js';
import {craft} from '../craft.js';
export function chime(w){
 const {ring,curve,group,root,mesh,cylinder,oval,glow,c}=w;
 const hook=group(root,2.754,2.169,7.349);
 hook.rotation.y=-2.32;
 const bell=group(hook,0,-.675,0);
 cylinder(0,-.313,0,.00246,.581,c.nut,hook);
 for(let i=0;i<4;i++){
   const y=-.54+.087*i;
   oval(0,y,0,.009,.014,.009,i%2?c.gold:c.foam,hook);
   if(i===1){ring(0,y,0,.026,.002,c.honey,hook).rotation.x=0;}
 }
 ring(0,.108,0,.023,.003,c.honey,bell).rotation.x=0;
 cylinder(0,.098,0,.019,.019,c.gold,bell,.025);
 const glass=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec3 n,v;varying float h;
   void main(){vec4 p=modelViewMatrix*vec4(position,1.);
    v=-p.xyz;n=normalMatrix*normal;h=position.y;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec3 n,v;varying float h;
   void main(){
    vec3 N=normalize(n);
    vec3 V=normalize(v);float d=abs(dot(V,N));
    float edge=pow(1.-d,2.);
    float band=smoothstep(.9,.996,dot(N,normalize(vec3(-.54,.49,.52))));
    float lobe=pow(max(0.,dot(N,normalize(vec3(.61,.11,.59)))),86.);
    vec3 glass=mix(vec3(.041,.431,.61),vec3(.33,.775,.824),smoothstep(-.066,.074,h));
    vec3 rgb=mix(glass,vec3(.978,.843,.572),edge)+vec3(.84,1.,.97)*(band+1.41*lobe);
    gl_FragColor=vec4(rgb,.089+.759*edge+.594*band+.82*lobe);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
 const profile=[[.083,-.066],[.098,-.044],[.107,-.014],[.107,.015],[.102,.036],[.091,.057],[.074,.075],[.048,.089],[.028,.094],[.003,.097]];
 const shell=mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),64),glass,0,0,0,bell);shell.renderOrder=9;
 for(const [hi,r] of [[-.064,.085],[-.054,.093],[.075,.074]])ring(0,hi,0,r,hi<-.06?.0032:.0015,c.honey,bell);
 for(let j=0;j<16;j++){
    const a=tau*j/16;
    const o=mesh(w.star,j%2?c.cream:c.honey,.104*Math.sin(a),-.036-.009*Math.cos(2*a),.104*Math.cos(a),bell);
    o.scale.setScalar(j%2?.0047:.008);o.rotation.y=a;
 }
 const sheen=new T.MeshBasicMaterial({color:'#fffde6'});
 curve([[-.042,.078,.047],[-.065,.056,.063],[-.08,.029,.067]],.0031,sheen,bell);
 oval(-.085,.015,.069,.004,.006,.005,sheen,bell);
 curve([[.073,-.013,.081],[.076,.004,.077],[.075,.016,.076]],.0019,sheen,bell);
 const toy=craft(bell,'Enamel whale');
 toy.group.position.set(0,.005,0);
 toy.ball('#419cd1',[-.015,.002,0],[.054,.033,.032]);
 toy.ball('#ffefcb',[-.017,-.014,.001],[.047,.019,.029]);
 toy.rod('#4399cb',[.012,.002,0],[.064,.015,0],.023,.007,14);
 for(const s of [-1,1]){
   toy.ball('#467cbd',[.069,.023,s*.012],[.01,.02,.012],[s*.52,0,-s*.9]);
   toy.ball('#4bbdd7',[-.004,-.018,.029*s],[.021,.008,.009],[0,-s*.286,-.376]);
   toy.ball('#0f2848',[-.044,.004,.028*s],.004);
   toy.ball('#ff9a88',[-.038,-.003,.028*s],[.005,.002,.002]);
   toy.ball('#fff9c4',[-.023,.017,.029*s],.0029);
 }
 const glaze=toy.finish({roughness:.34,metalness:.058});
 glaze.material.emissive.set('#1969a3');
 cylinder(0,.068,0,.0013,.092,c.cream,bell);
 cylinder(0,-.068,0,.00146,.077,c.gold,bell);
 oval(0,-.088,0,.013,.014,.013,c.gold,bell);
 const tail=group(bell,0,-.094,0);
 cylinder(0,-.019,0,.00117,.038,c.gold,tail);
 const slip=paintedTexture(280,896,p=>{
   const g=p.createLinearGradient(0,0,0,896);
   g.addColorStop(0,'#fff3c9');g.addColorStop(.67,'#ffead1');g.addColorStop(1,'#efac98');
   p.fillStyle=g;p.fillRect(0,0,280,896);
   p.lineWidth=5;p.strokeStyle='#ba6a44';p.strokeRect(13,12,254,871);p.lineWidth=2;p.strokeRect(24,23,232,849);
   p.fillStyle='#326377';p.font='bold 118px KaiTi,STKaiti,serif';p.textAlign='center';
   [...'晚风来信'].forEach((a,i)=>p.fillText(a,140,223+148*i));
   for(let k=0;k<3;k++){
     p.beginPath();for(let i=0;i<10;i++){const a=tau*i/10,v=(i%2?12:29)*(k===1?1:.604);p.lineTo(81+k*59+v*Math.sin(a),768-v*Math.cos(a))}p.closePath();p.fill();
   }
   p.fillStyle='#ce8c3e';p.beginPath();p.arc(140,58,18,0,tau);p.fill();
 });
 const paper=grid(5,22,(u,v)=>[(u-.5)*.058,(v-1)*.186-.024,0]);
 const ribbon=mesh(paper,new T.MeshStandardMaterial({map:slip,roughness:.94,side:T.DoubleSide}),0,0,0,tail);
 const attr=ribbon.geometry.attributes.position,uv=paper.attributes.uv;
 glow(bell,[0,-.088,0],.179,'#ffad48',.858);
 glow(bell,[0,.067,0],.167,'#7ae7ff',.51);
 let at=-1e4;
 return {strike(time){at=time},tick(time,amount){
   const t=time*.001,dt=Math.max(0,(time-at)/1000);
   const tap=Math.exp(-dt*1.62)*Math.sin(10.57*dt);
   hook.rotation.z=.024*Math.sin(t*1.637)+.131*tap;
   bell.rotation.y=.24*Math.sin(.961*t)+tap*.637;
   toy.group.rotation.z=.155*Math.sin(t*1.62);
   tail.rotation.z=.192+.261*Math.sin(t*2.117+.58)+tap*.51;
   tail.rotation.x=.248*Math.sin(t*2.478);
   for(let i=0;i<attr.count;i++){
     const v=1-uv.getY(i);
     attr.setZ(i,v*.014*Math.sin(t*3.23-v*4.18));
   }
   attr.needsUpdate=true;paper.computeVertexNormals();
   glaze.material.emissiveIntensity=.211+.56*amount;
   ribbon.material.emissive.set('#e6a567').multiplyScalar(.098+.17*amount);
 }};
}
