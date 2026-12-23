import * as T from '../../vendor/three/three.module.min.js';
import {paper,rng,tau,grid} from './workshop.js';

function journal(w){
  const {root,group,mesh,box,curve,oval}=w;
  const b=group(root,3.732,.419,2.817);
  b.rotation.y=-.28;
  box(.47,.022,.31,0,.012,0,'#426461',.006,b);
  const page=paper(c=>{
    c.fillStyle='#ffefd2';c.fillRect(0,0,512,512);
    const random=rng();
    c.fillStyle='#79644f';c.font='italic 23px Georgia';
    c.fillText('Sea notes',44,71);
    c.strokeStyle='#ad9175';c.lineWidth=2;
    for(let j=0;j<15;j++){
      if(j===4)continue;
      c.beginPath();c.moveTo(42,110+j*22);
      for(let k=0;k<(j%5===3?18:40);k++)c.lineTo(42+k*4,110+j*22-7*random());
      c.stroke();
    }
    c.fillStyle='#a7cecb';c.fillRect(289,62,178,175);
    c.fillStyle='#719ba5';c.fillRect(289,176,178,61);
    c.fillStyle='#f9e3ab';c.beginPath();c.arc(410,130,21,0,tau);c.fill();
    c.fillStyle='#527475';c.beginPath();c.moveTo(289,191);c.quadraticCurveTo(330,120,396,187);c.fill();
    c.fillStyle='#fef3d8';c.fillRect(322,106,18,61);c.fillStyle='#be5946';c.fillRect(322,119,18,14);c.fillRect(318,101,26,8);
    c.strokeStyle='#a6896a';c.beginPath();c.moveTo(312,273);c.lineTo(412,273);c.stroke();
    c.fillStyle='#705e4b';c.font='italic 18px Georgia';c.fillText('the lighthouse',306,300);
  },512,384);
  const mat=new T.MeshStandardMaterial({map:page,side:T.DoubleSide});
  for(const s of [-1,1])box(.224,.022,.29,.114*s,.032,0,'#f2d5a6',.004,b);
  function leaf(u,v){
    const x=2*u-1;return [x*.23,.046+.026*Math.sin(Math.abs(x)*2.8),.148-.296*v];
  }
  mesh(grid(40,4,leaf),mat,0,0,0,b);
  curve([[0,.054,.14],[0,.054,0],[.014,.051,-.155],[.038,.028,-.195]],.005,'#b65136',b);
  curve([[.202,.057,.169],[.167,.072,.10],[.12,.072,.058],[.094,.07,-.021]],.0024,'#68834f',b);
  for(let i=0;i<9;i++){
    const a=i*tau/9;
    oval(.094+.022*Math.sin(a),.078,-.021+.022*Math.cos(a),.009,.004,.02,'#f7bf53',b).rotation.y=a;
  }
  oval(.094,.081,-.021,.012,.006,.012,'#a46937',b);
  w.batch(b);
}
export function furnishings(w,shell){
  const {box,group,mesh,rod,curve,oval,ring,lathe,cylinder,root,small,oak,walnut,gold}=w;
  function mug(x,y,z,p=small){
    const ceramic='#ffefd0';
    lathe(x,y,z,[[0,0],[.049,0],[.057,.014],[.065,.091],[.062,.097],[.057,.093],[.049,.014],[0,.014]],ceramic,p);
    cylinder(x,y+.086,z,.057,.003,'#994723',p);
    ring(x,y+.095,z,.062,.003,gold,p);ring(x,y+.018,z,.056,.005,'#5c9492',p);
    curve([[x+.06,y+.083,z],[x+.096,y+.083,z],[x+.101,y+.048,z],[x+.058,y+.026,z]],.008,ceramic,p);
  }
  // Turned spindle and a scalloped silk shade.
  const x=2.315,z=4.79;
  lathe(x,0,z,[[0,.012],[.19,.012],[.19,.046],[.13,.065],[.077,.083],[.043,.14],[.02,.177],[.018,1.17],[.051,1.222],[.043,1.29],[.027,1.35],[.026,1.56],[0,1.57]],walnut);
  for(const y of [.164,1.271,1.348])ring(x,y,z,.042,.012,gold);
  const shade=new T.MeshStandardMaterial({color:'#ffdfa1',emissive:'#ffab48',emissiveIntensity:0,side:T.DoubleSide});
  const profile=(u,v)=>{
    const a=u*tau,r=.321-.139*v+.013*Math.cos(36*a);
    return [x+Math.cos(a)*r,1.368+.338*v-.029*Math.sin(9*a)*(1-v),z+Math.sin(a)*r];
  };
  mesh(grid(216,12,profile),shade,0,0,0,root);
  for(const v of [0,.069,1])curve(Array.from({length:216},(_,i)=>profile(i/216,v)),v===.069?.0035:.007,gold,small,true,256);
  rod([x,1.53,z],[x,1.759,z],.011,walnut);oval(x,1.774,z,.027,.043,.027,gold);
  rod([x+.207,1.424,z],[x+.207,1.204,z],.003,gold);oval(x+.207,1.196,z,.013,.022,.013,gold);
  const light=new T.PointLight('#ffb165',0,3.9,2);light.position.set(x,1.38,z);root.add(light);
  // Oval tea table. The model is seated at 2.85, 3.96, with knee room to spare.
  for(const s of [-1,1])for(const t of [-1,1])
    rod([3.95+s*.491,.027,2.82+t*.192],[3.95+s*.38,.38,2.82+t*.14],.031,walnut,small,.052);
  const top=lathe(3.95,.336,2.82,[[0,0],[.625,0],[.669,.026],[.683,.053],[.679,.069],[.661,.08],[0,.08]],oak,small,60);
  top.scale.z=.549;
  ring(3.95,.384,2.82,.683,.005,walnut).scale.y=.549;
  ring(3.95,.417,2.82,.622,.0027,gold).scale.y=.549;
  journal(w);
  cylinder(4.16,.422,2.681,.098,.012,walnut);
  ring(4.16,.429,2.681,.085,.002,gold);
  mug(4.16,.428,2.681);
  const tea=new T.MeshStandardMaterial({color:'#ffcd77',emissive:'#ff9b28',emissiveIntensity:0});
  cylinder(4.38,.425,2.86,.084,.017,gold);
  lathe(4.38,.433,2.86,[[0,0],[.054,.001],[.069,.044],[.062,.113],[.043,.137],[0,.137]],tea,root,16);
  for(const y of [.451,.558])ring(4.38,y,2.86,.061,.005,gold);
  for(let i=0;i<8;i++){
    const a=tau*i/8;
    rod([4.38+.064*Math.sin(a),.454,2.86+.064*Math.cos(a)],[4.38+.064*Math.sin(a),.556,2.86+.064*Math.cos(a)],.002,gold);
  }
  lathe(5.04,.014,3.97,[[0,0],[.175,0],[.157,.054],[.072,.087],[.035,.127],[.044,.416],[.18,.464],[.23,.464],[.236,.504],[0,.504]],walnut);
  cylinder(5.04,.523,3.97,.228,.024,oak);
  mug(5.096,.539,3.924);
  const bx=shell.wx-.52,bz=shell.wz+.37;
  lathe(bx,.553,bz,[[0,0],[.16,0],[.205,.033],[.229,.105],[.229,.14],[.209,.14],[.197,.060],[0,.045]],'#417f82');
  ring(bx,.686,bz,.224,.009,gold);
  cylinder(bx,.677,bz,.213,.009,'#88d0cd');
  const ripples=[.075,.13,.18].map(r=>{
    const ringMat=new T.MeshBasicMaterial({color:'#daf3ef',transparent:true,opacity:.60,depthWrite:false});
    return ring(bx,.686,bz,r,.003,ringMat,root);
  });
  return {floorLamp:{light,shade},ripples,tea};
}
