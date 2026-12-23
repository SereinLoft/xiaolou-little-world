import * as T from '../../vendor/three/three.module.min.js';
import {paper,rng,tau,grid} from './workshop.js';

function textile(w,color,grain=.19){
  const m=w.mat(color);m.userData.grain=grain;return m;
}
function throwMap(){
  return paper(c=>{
    c.fillStyle='#f6e5be';c.fillRect(0,0,512,512);
    for(const y of [30,44,78,365,406,432,466,474]){
      c.fillStyle=y===365||y===44?'#b47659':'#528788';
      c.fillRect(0,y,512,y===406?20:y===44||y===365?9:4);
    }
    for(let i=0;i<16;i++)for(let j=0;j<15;j++){
      const x=i*34, y=j*34;
      c.save();c.translate(x,y);c.rotate(.78);
      c.strokeStyle='rgba(166,119,67,.32)';c.lineWidth=2;c.strokeRect(-11,-11,22,22);c.restore();
    }
    c.globalAlpha=.25;
    for(let x=0;x<512;x+=5)for(let y=0;y<512;y+=8){
      c.strokeStyle=x%2?'#663419':'#fffde2';c.lineWidth=1.5;c.beginPath();
      c.moveTo(x-2,y);c.lineTo(x,y+4);c.lineTo(x+2,y);c.stroke();
    }
  });
}
function knitted(w){
  const {group,mesh,root,curve}=w;
  const yarn=new T.MeshStandardMaterial({side:T.DoubleSide,map:throwMap(),roughness:1});
  const path=new T.CatmullRomCurve3([[4.15,.45],[4.39,.48],[4.49,.57],[4.55,.655],[4.66,.663],[4.76,.616],[4.807,.44],[4.82,.21]].map(([x,y])=>new T.Vector3(x,y,0)));
  function point(u,v){
    const p=path.getPointAt(1-v),t=path.getTangentAt(1-v);
    const d=.018*Math.sin(u*27+v*4)+.01*Math.sin(u*46-v)+.008*Math.cos(u*12);
    return [p.x-t.y*d,p.y+t.x*d+.012*Math.sin(11*u),3.61+.61*u+.073*v+.028*Math.sin(v*6+u*4)];
  }
  mesh(grid(62,46,point),yarn,0,0,0,root);
  for(const u of [0,1])curve(Array.from({length:41},(_,i)=>point(u,i/40)),.006,'#e1c99e');
  const fringe=group(root),random=rng();
  for(let i=0;i<38;i++){
    const [x,y,z]=point((i+.5)/38,0);
    const end=y-.041-random()*.042;
    curve([[x,y,z],[x+.003,y-.02,z+.003],[x+.006+random()*.01,end,z-.011+random()*.02]],.0045,'#f0d5a0',fringe);
  }
  w.batch(fringe);
  return fringe;
}
function piping(w,o,width,depth,height,colour){
  const points=[];
  for(let i=0;i<64;i++){
    const a=i*tau/64,p=n=>Math.sign(n)*Math.abs(n)**.31;
    points.push([width*p(Math.cos(a)),height,depth*p(Math.sin(a))]);
  }
  w.curve(points,.005,colour,o,true);
}
function cushion(w,x,y,z,colour,angle,star=false){
  const c=w.pad(.445,.407,.168,.079,.052,x,y,z,textile(w,colour));
  c.rotation.set(.19,-.173,angle);
  // Follow the actual bulge of the face, with the seam inset from the bevel.
  const seam=[];
  for(let i=0;i<72;i++){
    const a=i*tau/72,p=n=>Math.sign(n)*Math.abs(n)**.62;
    const x=.192*p(Math.cos(a)), y=.17*p(Math.sin(a));
    const dx=Math.max(0,Math.abs(x)-.1435),dy=Math.max(0,Math.abs(y)-.1245);
    const z=.005+Math.sqrt(.079**2-dx*dx-dy*dy)+.052*(1-(x/.2225)**2)*(1-(y/.2035)**2);
    seam.push([x,y,-z]);
  }
  w.curve(seam,.0027,star?'#f8bb7d':'#edbf75',c,true);
  if(star){
    const shape=new T.Shape();
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5+1.57,r=i%2?.058:.119;
      shape[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a));
    }
    shape.closePath();
    const starGeo=new T.ExtrudeGeometry(shape,{depth:.006,bevelSize:.007,bevelThickness:.006,bevelSegments:3});
    w.mesh(starGeo,'#ffdf91',0,0,-.14,c);
    for(let i=0;i<5;i++){
      const a=i*tau/5+.94;w.oval(.15*Math.cos(a),.15*Math.sin(a),-.111,.013,.013,.013,'#f9e9b6',c);
    }
  }
  return c;
}
export function sitting(w,loadTexture){
  const {box,pad,root,rod,mesh}=w;
  const rug=new T.MeshStandardMaterial({map:loadTexture('rug-sage.jpg'),roughness:1});
  const floor=mesh(new T.PlaneGeometry(3.67,2.62),rug,3.65,.029,3.55,root);
  floor.rotation.x=-Math.PI/2;
  box(3.66,.018,2.606,3.65,.018,3.55,'#d6b981',.004);
  for(let i=0;i<80;i++){
    const x=1.845+i*.0453;
    rod([x,.025,2.247],[x-.012,.012,2.185+.012*Math.sin(i*8)],.008,'#efe0be');
  }
  const seat=textile(w,'#9cbfa0'),back=textile(w,'#90b392'),deep=textile(w,'#648969'),pale='#c6d9af';
  for(const x of [2.24,4.56])for(const z of [3.85,4.40])rod([x,.024,z],[x+.06*Math.sign(3.4-x),.225,z],.045,w.oak,w.small,.067);
  box(2.52,.10,.726,3.4,.178,4.161,w.oak,.039);
  pad(2.6,.15,.742,.06,.009,3.4,.244,4.167,deep);
  pad(2.56,.624,.205,.095,.011,3.4,.59,4.471,deep).rotation.x=.12;
  let chatSeat;
  for(const s of [-1,1]){
    const x=3.4+s*.552;
    const base=pad(1.087,.126,.587,.057,.014,x,.356,4.046,seat);
    piping(w,base,.541,.287,.026,pale);
    if(s<0)chatSeat=base;
    const rest=pad(1.106,.585,.243,.114,.032,x,.666,4.37,back);
    rest.rotation.x=.155;
    for(const i of [-1,1])w.oval(.236*i,.054,-.145,.023,.023,.012,deep,rest);
    pad(.255,.445,.98,.114,.016,3.4+s*1.233,.411,4.045,back);
  }
  const winterCushion=cushion(w,4.14,.648,4.115,'#d17a56',-.21,true);
  cushion(w,2.47,.622,4.159,'#f5dfa7',.215);
  const throwBlanket=knitted(w);
  return {chatSeat,winterCushion,throwBlanket};
}
export function curtains(w,shell){
  const {mesh,rod,oval,ring,root}=w;
  const flax=new T.MeshStandardMaterial({color:'#fff0cb',side:T.DoubleSide,roughness:1,transparent:true,depthWrite:false,opacity:.66});
  const linen=new T.MeshStandardMaterial({color:'#77a499',side:T.DoubleSide,roughness:.94});
  linen.userData.grain=.2;
  const seam='#ffe0a3';
  rod([.53,2.11,.957],[.53,2.11,3.843],.018,w.oak);
  const panels=[];
  for(const {side} of shell.curtains){
    const z=2.4-side*1.36;
    const gauze=grid(52,30,(u,v)=>[u*(.50+.16*(1-v)-.094*Math.sin(v*3.5)),1.61*v+.016*Math.cos(u*29)*(1-v),.033*Math.sin(32*u+v*.49)]);
    const panel=mesh(gauze,flax,.50,.505,z,root);
    panel.rotation.y=Math.PI/2;
    panels.push({panel,side});
    oval(.53,2.11,z-side*.085,.038,.038,.065,w.gold);
    const shape=(u,v)=>{
      const a=.524-.32*Math.exp(-((v-.38)**2)/.048);
      return [.598+.054*Math.sin(u*26+v*.59)+.041*Math.cos(3*v)+.05*(1-v),
        .116+v*1.982+.026*Math.cos(u*26)*(1-v),
        z+side*(.234-a*u-.103*(v-.45)**2)];
    };
    mesh(grid(64,40,shape),linen,0,0,0,root);
    for(const u of [.02,.95,.99])w.curve(Array.from({length:27},(_,j)=>shape(u,j/26)),.005,seam);
    for(let j=0;j<7;j++)ring(.53,2.107,shape(j/6,1)[2],.031,.005,w.gold).rotation.y=Math.PI/2;
    for(const v of [.357,.375,.391]){
      const y=.116+v*1.982;
      w.curve([[.556,y+.043,z+.245*side],[.682,y,z+.18*side],[.728,y-.017,z+.097*side],[.696,y,z],[.53,y+.049,z-.013*side]],.014,w.gold);
    }
    w.rod([.725,.855,z+.09*side],[.747,.742,z+.08*side],.006,w.gold);
    oval(.747,.742,z+.08*side,.023,.025,.023,w.gold);
    w.cylinder(.747,.668,z+.08*side,.018,.119,seam,w.small,.036);
  }
  shell.curtains.splice(0,shell.curtains.length,...panels);
}
