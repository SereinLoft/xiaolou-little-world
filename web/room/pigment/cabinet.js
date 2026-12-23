import {salon} from './salon.js';
import * as T from '../../vendor/three/three.module.min.js';
import {paper,rng,grid,tau} from '../parlor/workshop.js';
import {paperStar} from '../hush/keepsake.js';
import {sheet,driftingWhale,balloon} from './paper.js';
import {beacon} from './sky.js';
function sketches(i){
 const p=sheet(432,489,1132,332+i),{c,r,oval,line,path,shade,star}=p;
 c.fillStyle='#fff1d1';c.fillRect(0,0,1000,p.h);
 for(let j=0;j<2900;j++)oval(r()*1000,r()*p.h,r()*12,r()*2,'#56364a',.07);
 if(i===0){
   c.fillStyle=shade(71,907,['#49408a','#c16cab','#ffdf97','#f18a72']);
   c.fillRect(68,71,864,847);driftingWhale(p,450,511,.796,-.2);
 }else if(i===1){
   for(let j=0;j<9;j++){
     const x=199+j%3*294,y=212+281*Math.floor(j/3);
     const ink=['#3184bc','#48b8bd','#1c4568','#ec6746','#ffad4c','#f16578','#95589c','#594981','#e6c077'][j];
     for(let k=0;k<25;k++)line([[x-101+r()*44,y+70-k*6],[x+112-r()*34,y+53-k*6]],ink+'94',12+r()*14);
   }
 }else if(i===2){
   for(let j=0;j<12;j++)line([[63,j*71+112],[933,j*71+112]],'#c3b9a7',2.4);
   beacon(p,496,784,2.11,'dusk');
   path('M71 802 Q418 720 888 823 L883 890 L86 856 Z','#356c81');
   for(let j=0;j<30;j++)oval(r()*726+148,855+r()*41,67,7,'#75b6b5');
 }else if(i===3){
   c.fillStyle=shade(71,967,['#4993ba','#aee4e8','#f9da97']);c.fillRect(68,71,864,847);
   balloon(p,385,445,4.11);balloon(p,761,653,1.41,'#37699b');
 }else{
   for(let j=0;j<5;j++){
    const x=142+r()*653,y=286+r()*373;
    line([[500+r()*136,913],[x,y]],'#4e7053',18);
    for(let k=0;k<9;k++)oval(x+64*Math.cos(k*tau/9),y+64*Math.sin(k*tau/9),83,33,'#e38f32',1,k*tau/9);
    oval(x,y,55,56,'#634044');
   }
 }
 c.fillStyle='#664766';c.font='61px Georgia';c.fillText('No. 0'+(i+1),121,1033);
 for(let j=0;j<5;j++)oval(612+j*58,1012,19,18,['#42697b','#edad84','#ce5572','#898481','#a29248'][j]);
 const map=new T.CanvasTexture(p.image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
}
export function cabinet(w,parts,studio){
 const {group,small,root,mesh,box,ring,lathe,curve,rod,oval,cylinder,pad,oak,walnut,pine,gold,cream,jade,blue,red}=w;
 const {west,north,east,high}=parts;
 const gallery=salon(w,parts);
 const r=rng(28602),star=paperStar();
 const paints=['#c14c32','#ef725c','#ffc250','#ffe49f','#6eb2a0','#24788b','#36569b','#754c93','#9d3e56','#fcce97'];
 const glow=new T.MeshStandardMaterial({color:'#ffce75',emissive:'#ffb855',emissiveIntensity:0});
 const porcelain=new T.MeshStandardMaterial({color:'#fff1c1',emissive:'#ffb452',emissiveIntensity:0,side:T.DoubleSide});
 const glints=[];
 function swatch(q,x,y,z,i,size,turn,pin=true){
   const page=group(q,x,y,z);page.rotation.z=turn;
   const m=new T.MeshStandardMaterial({map:sketches(i),roughness:1});
   mesh(new T.PlaneGeometry(size,size*1.132),m,0,0,0,page);
   box(size,.01,.009,0,-size*.55,-.005,cream,.001,page);
   if(pin)oval(0,size*.512,.009,.013,.013,.011,i%2?red:gold,page);
   else box(size*.32,.036,.004,0,size*.551,.003,'#e8c48e',.001,page).rotation.z=.19;
 }
 function brushes(q,x,y,z,s,col,amount=9){
   const jar=group(q,x,y,z);jar.scale.setScalar(s);
   lathe(0,0,0,[[0,0],[.053,0],[.066,.153],[.059,.153],[.054,.132],[0,.134]],col,jar);
   for(const level of [.021,.11,.143])ring(0,level,0,level>.105?.066:.057,.0035,gold,jar);
   cylinder(0,.136,0,.051,.005,walnut,jar);
   for(let i=0;i<amount;i++){
     const a=i*2.39,k=r()*.031,x=k*Math.cos(a),z=k*Math.sin(a),h=.111+r()*.167;
     const g=group(jar,x,.12,z);
     g.rotation.set(.25*Math.cos(a),0,.332*Math.sin(a));
     cylinder(0,.5*h,0,.005,h,i%3===0?paints[i%10]:oak,g,.004,10);
     cylinder(0,h+.013,0,.008,.032,i%2?gold:cream,g,.006,10);
     oval(0,h+.041,0,.009,.021,.007,i%3?walnut:paints[i%10],g);
     oval(0,h+.054,0,.006,.011,.006,paints[(i+4)%10],g);
   }
 }
 function pot(q,x,y,z,s,col,blossoms){
   const bowl=group(q,x,y,z);bowl.scale.setScalar(s);
   lathe(0,0,0,[[.002,0],[.084,0],[.113,.13],[.128,.139],[.128,.17],[.091,.17],[.008,.161]],col,bowl);
   ring(0,.152,0,.128,.004,cream,bowl);
   for(let i=0;i<28;i++){
     const a=2.39*i,h=.187+r()*.082;
     const o=oval(.061*Math.cos(a),h,.061*Math.sin(a),.031,.113,.024,['#36664f','#9ca441','#6a984a','#6c8161'][i%4],bowl);
     o.rotation.set(r()*1.166,a,r()*.31,'YXZ');o.translateY(.041);
   }
   if(blossoms)for(let i=0;i<11;i++){
     const a=i*2.39,h=.34+r()*.3,R=r()*.195;
     const x=R*Math.cos(a),z=R*Math.sin(a);
     curve([[0,.171,0],[x*.57,h*.72,z*.57],[x,h,z]],.0031,'#517646',bowl);
     const flower=group(bowl,x,h,z);flower.rotation.set(-.73+r()*.6,-.661+r(),a);
     for(let j=0;j<11;j++){
       const k=j*tau/11;
       oval(.027*Math.cos(k),.027*Math.sin(k),0,.027,.011,.006,i%3===0?cream:i%3===1?'#ffbf4b':'#f28a39',flower).rotation.z=k;
     }
     oval(0,0,.008,.018,.018,.012,'#884731',flower);
   }
 }
 function book(q,x,y,z,i,s=1){
   const g=group(q,x,y+.019*s,z);g.rotation.y=.082*Math.sin(i*1.74);g.scale.setScalar(s);
   box(.304,.041,.21,0,0,0,paints[i%10],.005,g);
   box(.291,.026,.211,0,.001,-.006,cream,.002,g);
   box(.305,.042,.016,0,0,.101,paints[i%10],.005,g);
   for(const a of [-1,1])box(.006,.038,.003,a*.121,0,.109,gold,0,g);
   box(.085,.009,.003,0,0,.109,gold,0,g);
 }
 function tube(q,x,y,z,i,angle){
   const tube=group(q,x,y,z);tube.rotation.y=angle;
   box(.042,.033,.108,0,.015,0,cream,.012,tube);
   box(.044,.034,.047,0,.016,-.012,paints[i],.008,tube);
   box(.053,.01,.021,0,.005,.052,cream,.002,tube);
   cylinder(0,.016,-.063,.011,.022,pine,tube).rotation.x=Math.PI/2;
 }
 // Low oak paint chest. The palette is arranged in hue order.
 const chest=group(small,12.113,0,1.625);chest.rotation.y=1.443;
 box(1.52,.68,.542,0,.394,0,pine,.023,chest);
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const x=(j-1)*.487,y=.181+i*.214;
   box(.458,.189,.051,x,y,.278,oak,.012,chest);
   box(.423,.159,.016,x,y,.306,walnut,.006,chest);
   box(.408,.144,.011,x,y,.315,i%2?oak:'#cd905d',.005,chest);
   box(.128,.055,.009,x,y+.022,.326,gold,.004,chest);
   box(.098,.031,.009,x,y+.022,.331,cream,.002,chest);
   oval(x,y-.034,.336,.037,.02,.019,walnut,chest);
 }
 box(1.603,.073,.648,0,.746,0,oak,.021,chest);
 box(1.558,.021,.617,0,.714,0,gold,.006,chest);
 const board=group(west,11.955,1.578,1.511);board.rotation.y=Math.PI/2;
 box(1.644,1.126,.041,0,0,0,walnut,.014,board);
 box(1.59,1.075,.026,0,0,.026,'#b47b50',.012,board);
 box(1.69,.053,.198,0,-.553,.072,oak,.007,board);
 swatch(board,-.457,.203,.047,2,.371,-.104,false);
 swatch(board,.037,.195,.05,0,.427,.054);
 swatch(board,.491,.17,.049,1,.314,-.036,false);
 swatch(board,-.245,-.14,.056,3,.263,.102);
 swatch(board,.35,-.157,.066,4,.25,-.126);
 for(let i=0;i<4;i++)book(chest,-.49,.788+i*.048,.053,7-i,1.16);
 brushes(chest,-.523,.98,.049,.944,blue);
 brushes(chest,-.227,.79,.024,1.079,'#f4dcc0',12);
 pot(chest,.497,.787,-.035,1.135,blue,true);
 for(let i=0;i<5;i++)tube(chest,-.177+.094*i,.786,.193-.044*r(),i,.165+r()*.57);
 for(let j=0;j<12;j++){
   const x=-.689+j*.125,y=-.518;
   cylinder(x,y+.043,.112,.051,.091,paints[j%10],board);
   cylinder(x,y+.103,.112,.054,.028,cream,board);
   box(.049,.032,.003,x,y+.044,.161,cream,.001,board);
 }
 const work=group(small,14.412,.72,2.601);work.rotation.y=-.312;
 for(let i=0;i<4;i++)book(work,.0,-.505+.045*i,0,i+5,1.02);
 for(const s of [-1,1]){
   rod([.206*s,-.004,.16],[.206*s,-.004,-.16],.013,gold,work);
   for(const j of [-1,1])oval(s*.19,-.672,j*.14,.036,.046,.046,walnut,work);
 }
 brushes(work,.159,.002,-.117,.816,blue);
 brushes(work,-.12,.0,-.069,.96,cream,7);
 for(const [k,m] of paints.entries()){
  const a=.3+k*.533;
  oval(.063+.094*Math.cos(a),.021,.04+.063*Math.sin(a),.014,.009,.009,m,work).rotation.y=a;
 }
 tube(work,-.021,.001,.115,2,1.282);
 tube(work,-.132,.001,.111,6,-.52);
 pot(north,12.547,.709,.674,.894,walnut,false);
 pot(north,14.942,.709,.646,1.31,blue,true);
 for(let j=0;j<3;j++)book(north,14.536,.708+j*.041,.671,6-j);
 pot(north,14.575,.833,.699,.664,red,false);

 // Enamel pendant over the trolley of colours.
 const pendant=group(west,14.895,1.967,1.391);
 rod([0,.92,0],[0,.205,0],.008,walnut,pendant);
 cylinder(0,.205,0,.039,.091,gold,pendant);
 lathe(0,0,0,[[.001,.204],[.069,.191],[.098,.149],[.108,.104],[.16,.051],[.222,.023],[.235,.006],[.235,-.009],[.227,-.014],[.22,.008],[.169,.035],[.065,.144]],pine,pendant);
 ring(0,.002,0,.234,.008,gold,pendant);
 ring(0,.123,0,.103,.006,gold,pendant);
 oval(0,.024,0,.193,.065,.193,porcelain,pendant);
 oval(0,-.022,0,.052,.071,.052,porcelain,pendant);

 const lamp=new T.Sprite (new T.SpriteMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 const glimmer=paper(c=>{
   const g=c.createRadialGradient(256,256,0,256,256,256);
   for(const [f,a] of [[0,1],[.09,.74],[.32,.228],[.69,.039],[1,0]])g.addColorStop(f,'rgba(255,182,86,'+a+')');
   c.fillStyle=g;c.fillRect(0,0,512,512);
 },128);
 lamp.userData.ignoreRoomPick=true;lamp.material.map=glimmer;lamp.position.set(14.836,1.954,1.677);lamp.scale.set(1.287,1.24,1);west.add(lamp);
 const tip=lamp.clone();tip.userData.ignoreRoomPick=true;tip.material=lamp.material.clone();tip.position.set(13.784,1.66,2.461);tip.scale.set(.76,.76,1);root.add(tip);

 const swoop=u=>[11.836+u*3.526,2.431-.273*Math.sin(tau*u*.67)-.228*u,.815+.133*Math.sin(Math.PI*u)];
 curve(Array.from({length:55},(_,i)=>swoop(i/54)),.0055,walnut,north);
 const hanging=group(north);
 for(let i=0;i<35;i++){
    const [x,y,z]=swoop(i/34);
    if(i%4===1){
      const h=i===13?.2:i===25?.213:.108+.101*r();
      rod([x,y,z],[x,y-h,z],.0028,gold,hanging);
      const s=mesh(star,glow,x,y-h,z,hanging);s.scale.set(.042,.05,.012);s.rotation.set(.04,-.131,Math.sin(i*2.3)*.39);
      glints.push(x,y-h,z+.018);
      if(i%12===1)ring(x,y-h,z,.056,.003,gold,hanging).rotation.x=0;
    }else{
      oval(x,y-.013,z,.012,.017,.012,glow,hanging);
      glints.push(x,y-.013,z+.029);
    }
 }
 // A sketch line over the doorway and a few leaves of ivy.
 for(let i=0;i<3;i++){
    const k=group(east,15.292,1.68,1.945+i*.395);
    k.rotation.y=-Math.PI/2;
    swatch(k,0,.04*Math.sin(i*4),0,[3,1,0][i],.319,.117*Math.sin(i+1),true);
 }
 for(const [x,z,d] of [[12.064,.832,1],[15.194,.835,-1],[11.966,1.998,1],[15.257,2.691,-1]]){
    const vine=group(high,x,2.637,z);
    for(let j=0;j<4;j++){
       const l=.495+r()*.689;
       const coord=t=>[d*(.058*Math.cos(7*t+j)+j*.057),-t*l,.048*Math.sin(t*6.28)+.075*j];
       curve(Array.from({length:13},(_,k)=>coord(k/12)),.0041,'#476533',vine);
       for(let k=0;k<15;k++){
         const [a,b,c]=coord(k/15);
         const o=oval(a+(k%2?.029:-.029),b-.037,c,.037,.064,.016,['#548551','#398569','#6e9c56','#376946'][k%4],vine);
         o.rotation.set(-r()*.45,r()*1.37-.57,k%2?.752:-.711);
       }
    }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(glints,3));
 const points=new T.Points(g,new T.PointsMaterial({map:glimmer,size:.324,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
 north.add(points);w.batch(hanging);
 // A wide felt mat, the stool footrest, and pigment tins on its shelf.
 ring(13.2,.278,2.2,.155,.013,gold);
 for(let i=0;i<3;i++)rod([13.2,.278,2.2],[13.2+.158*Math.cos(i*tau/3),.278,2.2+.158*Math.sin(i*tau/3)],.006,gold);
 for(let j=0;j<8;j++){
   const a=tau*j/8;
   oval(13.201+.145*Math.sin(a),.597,2.202+.141*Math.cos(a),.009,.009,.009,gold);
 }
 const left=group(small,12.101,.009,2.601);
 lathe(0,0,0,[[.001,0],[.124,0],[.152,.352],[.144,.362],[.124,.357],[.114,.212],[0,.196]],blue,left);
 for(let i=0;i<4;i++){
   const tube=group(left,.063*Math.sin(i*2),.215,.081*Math.cos(i*2));
   tube.rotation.set(.165*Math.cos(i*2),0,-.169*Math.sin(i*2));
   const h=.494+r()*.311;
   cylinder(0,h/2,0,.042,h,i===2?'#96b1b0':cream,tube);
   cylinder(0,h,0,.033,.003,walnut,tube);
   for(const y of [.24,h-.077])ring(0,y,0,.043,.007,i===1?red:gold,tube);
 }
 // Keep the north and side cutaways independent of one another.
 w.batch(board);w.batch(east);w.batch(high);
 const olive=group(small,15.202,1.191,1.167);
 for(let j=0;j<150;j++){
    const a=j*2.39,h=r()*.852-.447,d=(.051+.219*r())*Math.sqrt(Math.max(0,1-(h/.48)**2));
    const x=d*Math.cos(a),z=d*Math.sin(a);
    const b=oval(x,h,z,.029,.067,.015,['#467359','#679544','#829f58','#48614b'][j%4],olive);
    b.rotation.set(randAngle(),a,-.49+randAngle());
    function randAngle(){return .72*(r()*2-1)}
 }
 return {set(bucket,v){
   gallery(bucket,v);glow.emissiveIntensity=v*2.84;porcelain.emissiveIntensity=v*2.61;
   points.material.opacity=.907*v;lamp.material.opacity=.922*v;
   tip.material.opacity=.618*v;
 },tick(t){points.position.y=.003*Math.sin(t*.0012)}};
}
