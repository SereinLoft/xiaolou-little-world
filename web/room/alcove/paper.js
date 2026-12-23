import * as T from '../../vendor/three/three.module.min.js';
import {grid,paper,tau,rng} from '../parlor/workshop.js';
import {tableTop} from './plan.js';

function writing(){
  return paper(c=>{
    const r=rng(31);
    c.fillStyle='#fff1cf';c.fillRect(0,0,512,512);
    const fold=c.createLinearGradient(219,0,292,0);
    for(const [t,col] of [[0,'#bf895500'],[.46,'#b88b5d46'],[.5,'#7751326e'],[.6,'#ad7a4636'],[1,'#bb945a00']])fold.addColorStop(t,col);
    c.fillStyle=fold;c.fillRect(212,0,88,512);
    for(let i=0;i<4000;i++){c.fillStyle='#86512e17';c.fillRect(r()*512,r()*512,r()*2,.68)}
    function text(s,x,y,font,col='#624937'){c.fillStyle=col;c.font=font;c.fillText(s,x,y)}
    function line(points,col,width=1){
      c.beginPath();for(const p of points)c.lineTo(...p);c.lineWidth=width;c.strokeStyle=col;c.stroke();
    }
    function stamp(x,y,w,h){
      c.save();c.translate(x,y);c.rotate(-.063);
      c.fillStyle='#cc9c6e';c.fillRect(-6,0,w+16,h+25);c.fillStyle='#fffdf2';c.fillRect(-9,-3,w+16,h+25);
      const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#778ac4');g.addColorStop(.53,'#ffbd8c');g.addColorStop(.56,'#ffdfa4');g.addColorStop(.58,'#79b8c8');g.addColorStop(1,'#326888');
      c.fillStyle=g;c.fillRect(0,4,w,h);
      c.fillStyle='#ffeaad';c.beginPath();c.arc(w*.72,h*.39,14,0,tau);c.fill();
      for(let j=0;j<65;j++){
        c.fillStyle='#ffe8b1a6';c.fillRect(w*.72+(r()-.5)*39,h*.62+h*.33*r(),r()*10+3,1.45);
      }
      c.fillStyle='#435e69';c.beginPath();c.moveTo(0,h*.47);c.lineTo(60,h*.49);c.lineTo(110,h*.71);c.lineTo(0,h*.82);c.fill();
      c.fillStyle='#fff3d2';c.fillRect(44,35,13,51);c.fillStyle='#b45032';c.fillRect(44,52,13,9);c.fillRect(44,69,13,8);
      c.fillStyle='#583e32';c.fillRect(41,35,19,4);c.fillRect(45,25,11,12);c.fillStyle='#ffda73';c.fillRect(47,27,7,8);
      c.fillStyle='#9a4936';c.beginPath();c.moveTo(41,25);c.lineTo(50,15);c.lineTo(60,25);c.fill();
      text('Hoshijima',46,h+18,'italic 16px Georgia');
      c.restore();
    }
    c.save();c.scale(1,1.7);text('潮汐手记',29,32,'bold 20px KaiTi,serif','#29625c');
    text('No. 07',164,32,'italic 12px Georgia');
    text('潮汐来信',292,38,'bold 19px KaiTi,serif','#39625a');c.restore();
    line([[28,73],[218,73]],'#bd8652',1.6);stamp(38,108,169,157);
    for(let j=0;j<6;j++)line([[29,327+j*25],[221,327+j*25]],'#b898715a');
    for(let j=0;j<11;j++)line([[285,114+j*29],[481,114+j*29]],'#b898715a');
    const dedication=['我给灯塔画了一扇窗。','这样，海上的人看见灯，','守灯的人也能看见海。','','今天的晚霞，','想留一半给你。'];
    c.save();c.scale(1,1.61);
    for(const [j,row] of dedication.entries())for(const [i,ch] of [...row].entries()){
      text(ch,292+i*16.6,(110+j*29+r()*2)/1.61,'bold 16px KaiTi,serif','#102634');
    }
    c.restore();
    // A pressed sprig held down with a little translucent tape.
    line([[67,469],[115,390],[152,300]],'#6a7746',2.1);
    for(let i=0;i<7;i++){
      const sign=i%2?1:-1;c.fillStyle=i%3?'#6f8e60':'#95a46a';c.beginPath();
      c.ellipse(84+i*10+sign*9,435-i*20,7,22,sign*1.02,0,tau);c.fill();
    }
    c.fillStyle='#dfb37896';c.fillRect(52,411,86,25);
    for(let i=0;i<9;i++){
      const a=tau*i/9;c.fillStyle='#db8533';c.beginPath();c.ellipse(150+12*Math.cos(a),311+14*Math.sin(a),6,14,a+1.57,0,tau);c.fill();
    }
    c.fillStyle='#815330';c.beginPath();c.arc(150,311,6,0,tau);c.fill();
    c.fillStyle='#a26950';c.beginPath();c.arc(452,442,25,0,tau);c.strokeStyle='#a26950';c.stroke();
    text('✦',439,455,'30px serif');
  },1536,1024);
}
export function notebook(w,desk){
  const {group,box,mesh,curve,oval,cylinder,root,gold,walnut,ring}=w;
  const x=-.305,z=.077,y=tableTop+.007;
  const green='#38665e',pages='#f4dab0';
  const openBook=group(desk,x,y,z);
  box(.346,.009,.508,0,.005,0,green,.003,openBook);
  for(const s of [-1,1])box(.333,.021,.238,0,.017,s*.123,pages,.004,openBook);
  const page=(u,v)=>[(v-.5)*.325,.026+.011*Math.sin(Math.abs(2*u-1)*Math.PI),.489*(u-.5)];
  const pagePrint=writing();
  pagePrint.anisotropy=8;
  mesh(grid(44,4,page),new T.MeshStandardMaterial({map:pagePrint,roughness:1,side:T.DoubleSide}),0,0,0,openBook);
  curve([[.16,.033,0],[0,.032,0],[-.167,.031,-.007],[-.19,-.002,-.002],[-.201,-.07,-.024]],.0047,'#ab4736',openBook);
  oval(-.201,-.068,-.024,.003,.012,.009,gold,openBook);
  const closedBook=group(desk,x,y,z);
  box(.334,.037,.257,0,.022,0,green,.007,closedBook);
  box(.318,.025,.251,0,.022,.01,pages,.004,closedBook);
  ring(0,.041,0,.057,.0021,gold,closedBook);
  for(let i=0;i<8;i++)box(.069,.002,.003,0,.042,0,gold,.0004,closedBook).rotation.y=i*tau/8;
  box(.258,.005,.194,0,.012,0,green,.001,closedBook);
  closedBook.rotation.y=-.13;
  const note=group(desk,-.215,tableTop+.004,.678);
  note.rotation.y=.165;
  box(.161,.007,.235,0,0,0,'#ffedc2',.002,note);
  for(const s of [-1,1])w.rod([.08,.004,.112*s],[0,.004,0],.0016,'#c99b6b',note);
  cylinder(0,.008,0,.022,.009,'#bc412e',note,.021,15);
  ring(0,.014,0,.016,.0016,gold,note);
  note.visible=false;
  const nib=group(root);
  nib.name='Brass fountain pen';nib.visible=false;
  cylinder(0,.013,0,.006,.026,gold,nib,.00065,12);
  cylinder(0,.087,0,.0068,.123,'#26756a',nib,.0078,16);
  for(const yy of [.029,.096,.101,.145])cylinder(0,yy,0,.008,.004,gold,nib);
  oval(0,.151,0,.007,.007,.007,gold,nib);
  w.batch(nib);
  return {closedBook,openBook,note,nib};
}
