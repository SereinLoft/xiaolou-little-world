import * as T from '../../vendor/three/three.module.min.js';
import {grid,rng,tau,paper} from '../parlor/workshop.js';

export function library(w,house,load){
  const {box,rod,curve,oval,ring,mesh,group,cylinder,lathe,oak,walnut,teal,gold,small,root}=w;
  const random=rng(1127);
  const covers=['#4f8278','#af5941','#e7c282','#395568','#d89859','#717d57','#784344','#538e97','#aa7357','#698372'];
  const gilt='#e5be78';
  function book(x,y,z,h,dx,i,parent=small){
    const color=covers[i%covers.length],d=.164+random()*.039;
    const g=group(parent,x,y,z-d/2);
    box(dx,h,d,0,h*.5,0,color,.005,g);
    box(dx-.012,.009,d-.017,0,h-.001,-.003,'#ead5ab',.002,g);
    for(const f of (i%3?[.097,.78,.837]:[.084,.132,.886]))box(dx*.84,.005,.003,0,h*f,d/2,gilt,0,g);
    if(i%4===1)box(dx*.63,h*.189,.003,0,h*.61,d*.5,'#f1d09b',0,g);
    else if(i%4===0)box(dx*.39,dx*.39,.003,0,h*.5,d/2,gilt,.001,g).rotation.z=.785;
    else for(let k=0;k<4;k++)box(dx*.49,.003,.004,0,h*.65-.011*k,d/2,gilt,0,g);
  }
  function row(x,end,y,z,p){
    for(let i=0;x<end-.044;i++){
      const width=Math.min(end-x,.034+random()*.042);
      book(x+width*.5,y,z+.015*random(),.191+random()*.109,width-.003,Math.floor(random()*covers.length),p);
      x+=width;
    }
  }
  function pile(x,y,z,count,parent=small){
    for(let j=0;j<count;j++){
      const g=group(parent,x,y+.024+j*.048,z);
      g.rotation.y=(random()-.5)*.34;
      box(.28,.046,.187,0,0,0,covers[j+2],.005,g);
      box(.272,.032,.179,.006,0,.008,'#f1d8a3',.003,g);
      box(.015,.05,.19,-.138,0,0,covers[j+2],.002,g);
    }
  }
  const cx=10.862;
  box(1.284,2.352,.057,cx,1.202,.50,'#273e41',.012);
  for(const s of [-1,1]){
    box(.083,2.373,.472,cx+s*.612,1.217,.708,teal,.009);
    box(.085,2.33,.058,cx+s*.61,1.225,.941,'#547d73',.01);
    box(.01,2.235,.006,cx+s*.61,1.237,.974,gold,.001);
    for(const y of [.095,2.334])box(.103,.125,.087,cx+s*.611,y,.954,oak,.007);
  }
  for(const y of [.105,.452,.84,1.238,1.636,2.033,2.40]){
    box(1.199,.054,.417,cx,y,.731,oak,.006);
    box(1.178,.043,.027,cx,y,.941,teal,.004);
    box(1.158,.006,.009,cx,y+.014,.957,gold,.001);
  }
  for(const [y,width,d,h,color] of [[.061,1.335,.518,.118,walnut],[.117,1.331,.5,.044,oak],[2.379,1.355,.514,.106,walnut],[2.44,1.422,.549,.062,oak],[2.338,1.323,.491,.034,gold]])
    box(width,h,d,cx,y,.725,color,.01);
  for(const s of [-1,1]){
    const x=cx+s*.275;
    box(.542,.284,.046,x,.274,.924,teal,.009);
    box(.469,.216,.015,x,.274,.953,'#31514f',.006);
    box(.436,.186,.014,x,.274,.966,'#4f7a71',.004);
    box(.121,.058,.017,x,.283,.981,gold,.007);
    box(.099,.038,.01,x,.283,.991,'#ffdfab',.002);
    oval(x,.232,1,.031,.025,.024,gold);
  }
  row(10.319,11.416,.48,.905,small);
  row(10.31,10.754,.868,.91,small);
  pile(11.199,.87,.795,3);
  row(11.09,11.412,1.266,.914,small);
  row(10.31,10.867,1.663,.909,small);
  row(11.306,11.409,1.663,.9,small);
  row(10.925,11.4,2.06,.914,small);
  pile(10.64,2.06,.787,2);
  // The original framed sunset is still tucked into the bookcase.
  const frame=new T.MeshStandardMaterial({map:load('photo-frame.png'),alphaTest:.32,roughness:.71});
  mesh(new T.PlaneGeometry(.298,.298),frame,10.90,1.017,.828,root).rotation.x=-.14;
  // Tiny gaff-rigged model under a brass moon.
  const sail=group(small,10.674,1.272,.782);
  box(.381,.026,.143,0,.014,0,walnut,.007,sail);
  oval(0,.078,0,.226,.048,.061,'#1e4651',sail);
  box(.417,.013,.104,0,.096,0,oak,.003,sail);
  rod([0,.071,0],[0,.336,0],.006,walnut,sail);
  for(const s of [-1,1]){
    const shape=new T.Shape();shape.moveTo(.011*s,.302);shape.lineTo(.012*s,.122);shape.lineTo(.158*s,.129);shape.closePath();
    mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color:s===1?'#d48754':'#fff0ba',side:T.DoubleSide}),0,0,.008,sail);
    rod([s*.208,.101,0],[0,.325,0],.0017,gold,sail);
  }
  for(const x of [-.12,-.06,0,.06,.12])oval(x,.075,.056,.012,.012,.006,gold,sail);
  // A small terrestrial globe in a tilted meridian.
  const globe=group(small,11.089,1.663,.791);
  const earth=paper(g=>{
    g.fillStyle='#277483';g.fillRect(0,0,512,512);
    for(const [x,y,a,b] of [[94,143,61,41],[143,263,29,71],[242,218,54,62],[337,135,106,33],[427,314,39,23],[216,112,23,21]]){
      for(let i=0;i<56;i++){
        const angle=random()*tau,r=random();
        g.fillStyle=i%3?'#d5b378':'#9a9f73';g.beginPath();g.ellipse(x+a*r*Math.cos(angle),y+b*r*Math.sin(angle),random()*15+3,random()*18+4,0,0,tau);g.fill();
      }
    }
    g.strokeStyle='#eed39a66';g.lineWidth=1;
    for(let i=0;i<=512;i+=32){g.beginPath();g.moveTo(0,i);g.lineTo(512,i);g.moveTo(i,0);g.lineTo(i,512);g.stroke()}
  });
  const sphere=mesh(new T.SphereGeometry(.117,38,22),new T.MeshStandardMaterial({map:earth}),0,.181,0,globe);
  sphere.rotation.set(.082,.55,.32);
  ring(0,.181,0,.136,.006,gold,globe).rotation.set(0,.46,0);
  cylinder(0,.017,0,.085,.031,walnut,globe);rod([0,0,0],[0,.067,0],.019,gold,globe);
  // A book niche on the west wall, clear of the doorway to the living room.
  const side=group(house.west,7.874,0,1.44);
  side.rotation.y=Math.PI/2;
  box(1.578,1.986,.102,0,1.189,0,walnut,.011,side);
  for(const x of [-.78,.78])box(.054,2.095,.359,x,1.15,.123,teal,.005,side);
  for(const y of [.19,.57,.947,1.348,1.746,2.165])box(1.67,.055,.397,0,y,.112,oak,.01,side);
  for(const y of [.22,1.776])row(-.712,.701,y,.275,side);
  for(const y of [.60,.975]){
    row(-.014,.716,y,.274,side);
    box(.675,.336,.038,-.361,y+.16,.225,teal,.009,side);
    box(.618,.27,.029,-.361,y+.16,.247,'#3e625f',.005,side);
    box(.126,.05,.015,-.361,y+.19,.272,gold,.002,side);
    box(.10,.03,.009,-.361,y+.19,.284,'#ffe4ab',.001,side);
  }
  row(-.71,.07,1.377,.27,side);
  pile(.413,1.378,.11,4,side);

  const blade=grid(6,8,(u,v)=>[(u-.5)*.87*Math.sin(Math.PI*v)**.6,v,.2*Math.sin(3.28*v)+.17*Math.abs(.5-u)]);
  const greens=['#355d49','#47755c','#83a65c','#a2b65f','#5e985d'].map(color=>new T.MeshStandardMaterial({color,side:T.DoubleSide}));
  function trail(x,y,z,s,host){
    const p=group(host,x,y,z);p.scale.setScalar(s);
    lathe(0,0,0,[[.0,0],[.083,0],[.116,.136],[.125,.138],[.125,.17],[0,.17]],'#bc6648',p);
    ring(0,.136,0,.119,.005,gold,p);
    for(let j=0;j<9;j++){
      const pts=[],h=.15+random()*.53,side=(random()-.5)*.71;
      pts.push([0,.16,0]);
      for(let i=0;i<12;i++){
        const t=i/11,px=side*(1-Math.exp(-t*6))+.036*Math.sin(8*t+j),py=.23-t*h+.055*Math.sin(4*t),pz=.16+.093*t+.032*Math.sin(j);
        pts.push([px,py,pz]);
        const leaf=mesh(blade,greens[Math.floor(random()*5)],px,py,pz,p);
        leaf.scale.setScalar(.12-.053*t);leaf.rotation.set(.53+random(),i*.68,(i%2?-1:1)*(1.9+.75*random()));
      }
      curve(pts,.0035,'#5e8044',p);
    }
  }
  trail(10.502,2.471,.839,1.04,small);
  trail(-.527,2.193,.157,.86,side);
  trail(11.298,1.011,.881,.51,small);
  w.batch(side);
}
