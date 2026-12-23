import * as T from '../../vendor/three/three.module.min.js';
import {paper,rng,tau} from '../parlor/workshop.js';
export function paperStar(){
 const p=[],corner=i=>{
  const a=i*Math.PI/5+Math.PI/2,r=i%2?.553:1;
  return [r*Math.cos(a),r*Math.sin(a),i%2?.094:0];
 };
 for(let i=0;i<10;i++){
   const a=corner(i),b=corner(i+1);
   p.push(0,0,.419,...a,...b,0,0,-.35,...b,...a);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(p.filter((_,i)=>i%3!==2).map(q=>q*.5+.5),2));g.computeVertexNormals();
 return g;
}
function letter(){
 const map=paper(c=>{
   const r=rng(746);
   c.fillStyle='#fff1cd';c.fillRect(0,0,512,512);
   for(let j=0;j<14200;j++){c.fillStyle='#bc70231a';c.fillRect(r()*512,r()*512,1.5,1)}
   c.strokeStyle='#ce945b';c.lineWidth=2;c.strokeRect(13,13,486,486);
   for(let i=0;i<6;i++){c.fillStyle='#cda67887';c.fillRect(49,114+65*i,407,1.4)}
   c.save();c.rotate(-.013);c.fillStyle='#362036';
   const lines=['你那一半晚霞，','我折成了星星。','等你关了灯，','就还给你一片天。'];
   for(const [i,s] of lines.entries()){
     for(const [j,t] of [...s].entries()){
       c.font='bold '+(44+r()*2)+'px KaiTi, serif';c.fillText(t,50+j*47+5*Math.sin(i),106+65*i+3*r());
     }
   }
   c.font='43px KaiTi,serif';c.fillStyle='#91432a';c.fillText('晚安呀。',60,412);
   c.font='bold 39px KaiTi,serif';c.fillStyle='#284d5f';c.fillText(XiaolouConfig.name,337,453);
   c.restore();
   for(const [x,y,s] of [[424,65,27],[452,104,14],[391,96,9],[299,452,11],[325,417,6]]){
    c.fillStyle='#da8528';c.beginPath();
    for(let i=0;i<8;i++){const a=i*tau/8,b=i%2?.24*s:s;c.lineTo(x+Math.cos(a)*b,y+Math.sin(a)*b)}
    c.fill();
   }
   c.fillStyle='#91432a';c.beginPath();c.moveTo(42,337);c.bezierCurveTo(126,307,190,377,282,345);c.bezierCurveTo(172,383,122,313,42,337);c.fill();
 },1024);
 map.anisotropy=8;return map;
}

export function cabinet(w){
 const {root,group,small,box,mesh,oval,lathe,rod,ring,curve,cylinder,sea,gold,oak,walnut,pale,ink}=w;
 const r=rng(24923),Y=.67;
 const chest=group(small,1.486,0,.411);
 for(const x of [-.239,.239])for(const z of [-.203,.203]){
   cylinder(x,.103,z,.033,.157,walnut,chest,.028);
   ring(x,.051,z,.032,.005,gold,chest);
 }
 box(.589,.467,.499,0,.381,0,walnut,.032,chest);
 for(let j=0;j<2;j++){
   box(.554,.198,.035,0,.28+.214*j,.258,oak,.013,chest);
   box(.49,.139,.014,0,.28+.214*j,.279,walnut,.007,chest);
   box(.476,.127,.015,0,.28+.214*j,.284,'#cf9363',.005,chest);
   oval(0,.28+.214*j,.308,.045,.023,.026,gold,chest);
 }
 box(.688,.067,.606,0,Y-.0335,0,oak,.024,chest);
 box(.646,.012,.564,0,Y-.064,0,gold,.006,chest);
 const jar=group(root,1.347,Y,.414),stars=group(jar);
 const glass=new T.MeshStandardMaterial({color:'#a4eeef',transparent:true,opacity:.152,side:T.DoubleSide,roughness:.14,depthWrite:false});
 const shape=lathe(0,0,0,[[0,.006],[.113,.006],[.132,.015],[.143,.061],[.143,.238],[.132,.279],[.088,.31],[.088,.34],[.104,.346],[.104,.365],[.083,.369],[.082,.322]],glass,jar,64);
 shape.renderOrder=3;
 const ice=new T.MeshBasicMaterial({color:'#ffe9bb',transparent:true,opacity:.493,depthWrite:false});
 for(const [y,radius] of [[.019,.132],[.03,.136],[.352,.102],[.363,.104]])ring(0,y,0,radius,.003,ice,jar).renderOrder=4;
 for(const a of [-1.02,1.041,1.234]){
   const line=[[.135,.035],[.143,.091],[.144,.207],[.14,.236],[.119,.286],[.098,.297]];
   curve(line.map(([s,y])=>[s*Math.sin(a),y,s*Math.cos(a)]),a>1.1?.0014:.0031,ice,jar).renderOrder=4;
 }
 lathe(0,.342,0,[[.001,0],[.08,0],[.081,.027],[.094,.031],[.097,.057],[.086,.064],[.001,.064]],'#b47541',jar);
 ring(0,.382,0,.096,.003,gold,jar);
 const cord='#ba493a';
 ring(0,.322,0,.093,.005,cord,jar);ring(0,.331,0,.093,.004,gold,jar);
 const knot=group(jar,.008,.328,.093);
 for(const k of [-1,1]){
  curve([[0,0,0],[k*.036,.018,.002],[k*.061,.007,-.013],[k*.049,-.006,-.005],[.001,0,0]],.005,cord,knot);
  curve([[0,0,0],[k*.022,-.036,.021],[k*.056,-.081,.042],[k*.044,-.115,.049]],.005,cord,knot);
  oval(k*.044,-.117,.049,.008,.009,.008,gold,knot);
 }
 const palette=['#eda056','#ffc265','#fb7852','#ec6362','#ffd991','#89dacf','#faad95'];
 const origami=paperStar();
 const colours=palette.map(col=>new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:0,flatShading:true}));
 for(let j=0;j<66;j++){
  const h=Math.floor(j/11),a=(j%11)*tau/9+h*.48,R=j%11>8?.038:.097;
  const s=mesh(origami,colours[Math.floor(r()*7)],Math.sin(a)*R,.035+h*.041+r()*.018,Math.cos(a)*R,stars);
  s.scale.setScalar(.029+r()*.023);s.rotation.set(r()*.9-.43,a,r()*6);
 }
 w.batch(stars);
 const card=group(chest,.157,Y,.083);card.rotation.y=-.106;
 box(.165,.028,.116,0,.013,0,walnut,.007,card);
 const page=group(card,0,.155,-.035);page.rotation.x=-.256;
 box(.297,.302,.009,0,0,0,'#ddb57e',.003,page);
 const note=new T.MeshStandardMaterial({map:letter(),roughness:1});
 mesh(new T.PlaneGeometry(.294,.298),note,0,0,.0051,page);
 for(const [i,x] of [-.132,.004,.222,-.245,.073].entries()){
   const s=mesh(origami,colours[i],x,Y+.015,.18+.041*Math.sin(i),chest);
   s.rotation.set(-1.54,0,1.14*i);s.scale.setScalar(.033);
 }
 const bulb=new T.PointLight('#ffb063',0,1.99,2);
 bulb.position.set(1.35,.87,.53);root.add(bulb);
 const glow=paper(c=>{
   const g=c.createRadialGradient(256,256,0,256,256,256);
   for(const [t,a] of [[0,1],[.16,.53],[.47,.11],[1,0]])g.addColorStop(t,'rgba(255,175,82,'+a+')');
   c.fillStyle=g;c.fillRect(0,0,512,512);
 },128);
 const halo=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 halo.scale.set(.892,.892,1);halo.position.set(0,.185,.146);halo.renderOrder=6;jar.add(halo);
 let power=0;
 return {lamp:{light:bulb,shade:colours[0]},set(bucket,level,decor){
   power=level;bulb.intensity=power*.496;
   colours.forEach((m,i)=>m.emissiveIntensity=power*(.68+.54*Math.sin(i*11.3)**2));
 },tick(t){halo.material.opacity=power*(.493+.051*Math.sin(t*.0014));}};
}
