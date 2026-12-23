import * as T from '../../vendor/three/three.module.min.js';
import {seascape,books,vase,drawers} from '../inlay.js';
import {atelier} from '../parlor/workshop.js';
import {sheet} from './paper.js';
import {panorama} from './sky.js';
import {lamps} from './lamps.js';
import {cabinet} from './cabinet.js';
import {flight} from './flight.js';

export function finishStudio(kit,shell,studio){
 const w=atelier(kit),{root,small,group,box,cylinder,ring,oval,mesh,curve,rod}=w;
 root.name='天空也有潮汐';
 const hues={oak:'#b47751',pine:'#335e5e',walnut:'#774135',cream:'#ffedc9',gold:'#e4ab51',jade:'#529986',blue:'#235471',red:'#bc5150'};
 for(const [k,col] of Object.entries(hues))w[k]=w.mat(col);
 const {oak,pine,walnut,cream,gold,jade}=w;
 const north=group(root),west=group(root),east=group(root),high=group(root);
 const cx=13.60,maps={}, skyMat=new T.ShaderMaterial({
  uniforms:{picture:{value:null},time:{value:0},strength:{value:1}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D picture;uniform float time,strength;
  void main(){
    vec2 uv=v;
    float water=(1.-smoothstep(.234,.255,v.y))*smoothstep(.11,.30,v.x)*(1.-smoothstep(.63,.78,v.x));
    uv.x+=water*.00229*sin(v.y*457.+v.x*26.+time*.00098);
    vec3 color=texture2D(picture,uv).rgb*strength;
    color+=vec3(.28,.21,.116)*pow(abs(sin(v.y*751.+v.x*6.+time*.0014)),10.)*water*exp(-abs(v.x-.352)*13.);
    gl_FragColor=vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`});
 const sky=mesh(new T.PlaneGeometry(2.472,1.979),skyMat,cx,1.638,.429,north);
 sky.userData.sky=true;
 const rain=mesh(new T.PlaneGeometry(2.408,1.92),shell.glassWeather,cx,1.638,.507,north);
 rain.renderOrder=2;rain.visible=false;rain.userData.sky=true;shell.weatherPanes.push(rain);
 const frame=group(north,cx,0,.536);
 // Opaque plaster returns around a real reveal. The seascape ends behind the jamb.
 for(const k of [-1,1]){
   box(.644,2.155,.129,1.557*k,1.648,-.036,cream,.006,frame);
   box(.103,2.139,.173,1.219*k,1.642,.009,walnut,.009,frame);
   box(.034,2.045,.04,1.164*k,1.655,.081,gold,.004,frame);
   for(const y of [1.081,1.916])box(.277,.277,.037,1.467*k,y,.042,jade,.009,frame).rotation.z=.785;
   for(const y of [1.081,1.916])box(.18,.18,.026,1.467*k,y,.078,gold,.004,frame).rotation.z=.785;
 }
 for(const u of [-.608,0,.608]){
   box(.049,1.556,.102,u,1.458,.024,walnut,.006,frame);
   box(.009,1.541,.016,u,1.458,.082,gold,.002,frame);
 }
 box(2.38,.046,.106,0,1.249,.021,oak,.005,frame);
 box(2.39,.009,.018,0,1.254,.079,gold,.002,frame);
 // The mullions and the semicircle above the transom meet at the centre.
 box(3.736,.623,.128,0,.318,0,pine,.01,frame);
 for(let i=-3;i<=3;i++){
  box(.443,.446,.025,i*.494,.326,.079,jade,.015,frame);
  box(.401,.391,.032,i*.494,.326,.082,pine,.011,frame);
 }
 for(const k of [-1,1]){
   box(.166,2.917,.16,k*1.78,1.466,-.016,oak,.016,frame);
   box(.041,2.759,.096,k*1.68,1.41,.019,gold,.004,frame);
   box(.046,2.229,.085,k*1.021,1.687,0,oak,.008,frame);
   box(.007,2.218,.009,k*1.004,1.687,.048,gold,.001,frame);
 }
 box(3.643,.087,.422,0,.665,.111,oak,.018,frame);
 box(3.592,.019,.395,0,.616,.101,gold,.006,frame);
 box(3.56,.059,.089,0,2.218,0,oak,.008,frame);
 box(3.81,.29,.162,0,2.787,0,walnut,.008,frame);
 for(const k of [-1,1]){
   const u=k*1.153;
   curve([[u,2.19,.015],[u*.812,2.422,.015],[u*.501,2.588,.015],[0,2.658,.015]],.023,gold,frame);
   for(const a of [.27,.54,.81])rod([u*a,2.23,0],[u*(a-.051),2.659-.30*a*a,.0],.011,oak,frame);
 }
 box(.057,.512,.071,0,2.424,0,oak,.004,frame);
 w.batch(frame);
 function panel(parent,x,z,rot,width){
   const q=group(parent,x,0,z);q.rotation.y=rot;
   box(width,2.927,.061,0,1.437,0,'#fae6c5',.007,q);
   box(width,.648,.058,0,.327,.042,pine,.008,q);
   for(let j=0;j<Math.round(width/.371);j++){
      const a=width/Math.round(width/.371);
      box(a-.021,.522,.037,-width*.5+(j+.5)*a,.341,.069,'#417978',.012,q);
   }
   for(const [y,a,d,col] of [[.636,.05,.119,gold],[.658,.041,.165,oak],[2.469,.095,.14,walnut],[2.535,.042,.16,oak],[.062,.11,.143,walnut]])box(width,a,d,0,y,.065,col,.009,q);
 }
 panel(west,11.796,1.288,Math.PI/2,1.93);
 panel(east,15.401,3.974,-Math.PI/2,7.38);
 panel(high,11.774,2.86,Math.PI/2,1.34);
 panel(high,13.59,7.591,Math.PI,3.81);
 const drying=group(high,13.595,0,7.538);drying.rotation.y=Math.PI;
 drawers(w,drying,0,.212,2.56,5);
 seascape(w,drying,0,1.566,.049,1.752,1.028);
 books(w,drying,-.627,.737,.231,10);
 vase(w,drying,.988,.73,.211,1.13);
 for(const u of [-1.269,1.269]){
   box(.071,1.798,.095,u,1.612,.08,oak,.007,drying);
   for(let i=0;i<4;i++)box(.092,.043,.105,u,1.069+.352*i,.086,gold,.005,drying);
 }
 const swatch=group(east,15.341,0,4.77);swatch.rotation.y=-Math.PI/2;
 box(1.71,1.067,.073,0,1.537,.031,walnut,.006,swatch);
 box(1.65,.991,.018,0,1.537,.075,'#bd865e',0,swatch);
 for(let j=0;j<3;j++)for(let k=0;k<6;k++){
   const u=(k-2.5)*.245,v=1.249+j*.286;
   box(.194,.229,.009,u,v,.09,cream,0,swatch);
   box(.149,.152,.009,u,v+.013,.099,new T.Color().setHSL(.015+k*.139,.57,.32+.185*j).getStyle(),0,swatch);
   oval(u,v+.107,.105,.012,.013,.01,gold,swatch);
 }
 const studies=group(east,15.312,0,6.477);studies.rotation.y=-Math.PI/2;
 seascape(w,studies,0,1.586,.037,1.169,1.032,1);
 for(const x of [-.772,.771]){
   box(.047,1.692,.053,x,1.578,.009,oak,.004,studies);
   for(const y of [1.091,1.586,2.056])box(.081,.081,.04,x,y,.035,gold,.004,studies).rotation.z=.785;
 }
 box(1.433,.054,.154,0,.913,.078,oak,.007,studies);
 books(w,studies,-.523,.944,.09,8);
 w.batch(studies);w.batch(drying);w.batch(swatch);
 box(3.85,.082,7.423,cx,2.936,3.982,cream,0,high);
 for(let j=0;j<6;j++)box(3.733,.178,.161,cx,2.796,.705+j*1.204,walnut,.016,high);
 for(let j=0;j<18;j++){
   box(.202,.006,7.184,11.867+.205*j,.0061,3.97,j%4===0?'#ae6546':j%3===0?'#cc9769':'#be815c',.001);
 }
 const art=cabinet(w,{north,west,east,high},studio);
 w.batch();
 const light=lamps(w,studio),fish=flight(w,north);
 let blank,empty;
 return {sunlight:light.sunlight,
   light(bucket,decor,weather){
    const when=bucket==='dawn'?'dusk':bucket;
    if(!maps[when]){
      const p=sheet(1920,1200,625);panorama(p,when);
      const m=maps[when]=new T.CanvasTexture(p.image);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;
    }
    skyMat.uniforms.picture.value=maps[when];skyMat.uniforms.strength.value=when==='day'?1.12:when==='night'?.943:1.11;
    const level=light.set(when,weather,decor);
    art.set(when,level);fish.set(!!decor.flyWhale,when);
    if(decor.blank&&!blank){
      const t=new T.CanvasTexture(decor.blank);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
      blank=mesh(new T.PlaneGeometry(.716,.909),new T.MeshBasicMaterial({map:t}),0,0,.01397,studio.panel);
      blank.name='Sky without the whale';blank.userData.ignoreRoomPick=true;
    }
    if(blank)blank.visible=!!decor.blank;
   },
   update(view,cam,t){
    const inside=(view==='studio'||view.startsWith('studio-'))&&cam.position.y<2.94;
    const {x,z}=cam.position;
    north.visible=inside&&z>.423;shell.originalFrame.visible=!inside;
    west.visible=inside&&x>11.81;east.visible=inside&&x<15.425;
    high.visible=inside&&x>11.84&&x<15.451&&z>1.02&&z<7.58;
    if(!inside)return;
    skyMat.uniforms.time.value=t;
    art.tick(t);light.tick(t);fish.tick(t);
   }};
}
