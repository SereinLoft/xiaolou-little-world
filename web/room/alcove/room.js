import * as T from '../../vendor/three/three.module.min.js';
import {grid,paper,tau,rng} from '../parlor/workshop.js';
import {seascape,books,vase} from '../inlay.js';
import {coast} from './tide.js';

function wallpaper(){
  const map=paper(c=>{
    c.fillStyle='#f1dfc1';c.fillRect(0,0,512,512);
    const random=rng(40);
    for(let i=0;i<5200;i++){
      c.fillStyle=i%2?'#fff2db4c':'#a8703320';c.fillRect(random()*512,random()*512,1+random()*8,.4+random());
    }
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const x=i*128+28+58*(j%2),y=j*128+57;
      c.save();c.translate(x,y);c.rotate(.65);
      for(let k=0;k<4;k++){
        c.rotate(Math.PI/2);c.fillStyle='#ac714927';c.beginPath();c.ellipse(0,8,3,7,0,0,tau);c.fill();
      }c.restore();
    }
  },512,512,true);
  return new T.MeshStandardMaterial({map,roughness:1});
}
export function shell(w,load){
  const {box,mesh,root,group,rod,oval,curve,gold,oak,teal,walnut}=w;
  const north=group(root),west=group(root),east=group(root),roof=group(root),south=group(root);
  const plaster=wallpaper(),sand='#edcb95',edge='#649586',dark='#315651';
  function wall(wd,ht,x,y,z,p,angle=0){
    const g=new T.PlaneGeometry(wd,ht),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*wd/1.25,uv.getY(i)*ht/1.25);
    mesh(g,plaster,x,y,z,p).rotation.y=angle;
  }
  wall(3.96,2.91,9.70,1.45,.395,north);
  wall(3.26,2.91,7.797,1.45,1.952,west,Math.PI/2);
  wall(1.89,2.91,11.61,1.45,1.273,east,-Math.PI/2);
  wall(.38,2.91,11.61,1.45,3.412,east,-Math.PI/2);
  wall(3.96,2.91,9.70,1.45,3.537,south,Math.PI);
  box(4,.08,3.3,9.70,2.898,1.948,'#ffe5c3',.005,roof);
  for(const z of [.54,1.98,3.46])box(3.92,.138,.145,9.7,2.808,z,walnut,.014,roof);
  for(const [y,h,dep,material] of [[.32,.631,.034,teal],[.066,.13,.078,dark],[.133,.018,.093,oak],[.594,.073,.069,edge],[.652,.047,.103,oak],[2.70,.095,.097,oak],[2.643,.039,.119,walnut]]){
    box(3.877,h,dep,9.708,y,.419,material,.006,north);
    box(dep,h,3.18,7.832,y,1.961,material,.006,west);
    box(3.842,h,dep,9.713,y,3.50,material,.006,south);
    box(dep,h,1.804,11.57,y,1.301,material,.006,east);
  }
  for(let i=0;i<10;i++){
    box(.029,.44,.027,7.88+i*.414,.351,.451,edge,.004,north);
    if(i<8)box(.032,.44,.031,7.866,.351,.46+i*.43,edge,.004,west);
  }
  for(const x of [7.875,10.224,11.541])box(.111,2.679,.117,x,1.34,.451,walnut,.01,north);
  const floor=new T.MeshStandardMaterial({color:'#cf9e73',map:load('floor-wood.jpg'),roughness:.94});
  floor.map.wrapS=floor.map.wrapT=T.RepeatWrapping;floor.map.repeat.set(2.6,2.04);
  mesh(new T.PlaneGeometry(3.87,3.171),floor,9.70,.005,1.95,root).rotation.x=-Math.PI/2;
  const rug=paper(c=>{
    const r=rng(64);c.fillStyle='#547775';c.fillRect(0,0,512,512);
    c.translate(256,256);
    for(const [radius,size,col] of [[244,12,'#d8ad6f'],[229,9,'#e2c89b'],[196,4,'#c28b4d'],[183,2,'#dfcca3'],[101,2,'#dbac69'],[74,6,'#bd8658']]){
      c.strokeStyle=col;c.lineWidth=size;c.beginPath();c.arc(0,0,radius,0,tau);c.stroke();
    }
    for(let j=0;j<32;j++){
      c.rotate(tau/32);c.fillStyle='#e9d0a0';c.beginPath();c.moveTo(-9,212);c.lineTo(0,201);c.lineTo(9,212);c.lineTo(0,223);c.fill();
      c.fillStyle=j%4?'#73988c':'#edc185';c.beginPath();c.moveTo(0,169);c.lineTo(-11,124);c.lineTo(0,108);c.lineTo(11,124);c.fill();
    }
    for(let j=0;j<9000;j++){c.fillStyle=j%2?'#ffe6b331':'#341d2225';c.fillRect(r()*512-256,r()*512-256,3,.8)}
  },768);
  const mat=new T.MeshStandardMaterial({map:rug,roughness:1});
  mesh(new T.CircleGeometry(1.264,112),mat,9.17,.013,1.973,root).rotation.x=-Math.PI/2;

  const tide=coast(w,north),cx=9.038;
  const head=(t,s=0)=>[cx+(1.022+s)*Math.cos(t),1.838+(.64+s)*Math.sin(t),.503];
  // A shallow arched fanlight with sunrise tracery and brass beading.
  for(const [s,r,m] of [[.048,.062,walnut],[.014,.031,oak],[-.019,.007,gold],[.105,.011,oak]]){
    curve(Array.from({length:55},(_,j)=>head(j*Math.PI/54,s)),r,m,north);
    for(const sign of [-1,1])box(2*r,1.102,.088,cx+(1.022+s)*sign,1.287,.503,m,.008,north);
  }
  box(2.082,.045,.065,cx,1.839,.494,oak,.008,north);
  for(const side of [-1,1])box(.026,1.12,.047,cx+.558*side,1.286,.498,walnut,.006,north);
  for(const t of [.57,1.08,1.57,2.06,2.57]){
    const p=head(t);rod([cx,1.838,.509],p,.011,oak,north);
  }
  for(const r of [.18,.207]){
    curve(Array.from({length:25},(_,i)=>[cx+r*Math.cos(Math.PI*i/24),1.84+r*Math.sin(Math.PI*i/24),.531]),.008,gold,north);
  }
  oval(cx,1.865,.55,.045,.053,.015,gold,north);
  box(2.255,.084,.34,cx,.73,.559,oak,.016,north);
  box(2.165,.058,.167,cx,.67,.532,walnut,.008,north);
  // Pale curtains, tied outside of the clear glass.
  const cloth=new T.MeshStandardMaterial({color:'#ffefcf',roughness:1,side:T.DoubleSide});
  const trim='#379384';
  for(const s of [-1,1]){
    const shape=(u,v)=>{
      const a=.335-.214*Math.exp(-((v-.31)**2)/.041);
      return [cx+s*(1.16-a*u-.033*Math.sin(v*5)),.522+v*1.99+.022*Math.cos(u*22)*(1-v),.646+.04*Math.cos(24*u+v)+.014*Math.sin(v*11)];
    };
    mesh(grid(52,32,shape),cloth,0,0,0,north);
    for(const u of [.895,.99])curve(Array.from({length:27},(_,i)=>shape(u,i/26)),u>.9?.01:.004,trim,north);
    const x=cx+s*1.07;
    for(const y of [1.10,1.125,1.15])curve([[x-s*.106,y+.034,.633],[x-s*.071,y,.721],[x,y-.01,.729],[x+s*.112,y+.045,.668]],.012,teal,north);
    curve([[x,1.14,.736],[x+.024,.991,.75],[x,.91,.753]],.006,gold,north);
    oval(x,.912,.753,.018,.024,.018,gold,north);
    w.cylinder(x,.857,.753,.018,.086,sand,north,.031);
  }
  rod([7.837,2.531,.624],[10.265,2.531,.624],.022,oak,north);
  for(const x of [7.848,10.243])oval(x,2.531,.624,.063,.046,.046,gold,north);
  // A writing shelf tucked between the two doorways on the landing.
  const rail=group(south,9.042,0,3.45);rail.rotation.y=Math.PI;
  box(1.588,.054,.267,0,.955,.106,oak,.007,rail);
  for(const k of [-1,1])box(.041,.413,.139,k*.651,.747,.052,walnut,.005,rail);
  books(w,rail,-.631,.987,.118,9);vase(w,rail,.435,.987,.113,.836);
  seascape(w,rail,0,1.874,.042,1.166,.745,2);
  for(let k=0;k<7;k++)box(.089,.089,.017,-2.247,.844+k*.198,.052,k%2?gold:teal,.007,rail).rotation.z=.785;
  w.batch(rail);
  // Continuous east backing above and beside the studio door.
  box(.037,2.88,1.124,11.612,1.44,2.71,'#f1d6be',0,east);
  return {north,west,east,tide,update(view,camera,t){
    const {x,y,z}=camera.position;
    const inside=(view==='study'||view==='study-page'||view==='study-shelf')&&y<2.87;
    north.visible=inside&&z>.46;west.visible=inside&&x>7.84;east.visible=inside&&x<11.57;
    south.visible=inside&&z<3.46;roof.visible=inside&&z<3.49&&z>.40&&x>7.82&&x<11.6;
    if(inside)tide.tick(t);
  }};
}
