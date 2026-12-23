import * as T from '../../vendor/three/three.module.min.js';
import {paper,grid,tau} from '../parlor/workshop.js';
import {tableTop as Y,plan} from './plan.js';
import {notebook} from './paper.js';

export function writingTable(w,spots){
  const {root,group,box,mesh,oval,rod,ring,lathe,cylinder,curve,pad,walnut,oak,gold,teal,small}=w;
  const {deskX,deskZ,seatX,seatZ}=plan(spots);
  const desk=group(root,deskX,0,deskZ);
  desk.name='Writing desk';
  const fixed=group(desk);
  box(.95,.074,1.925,0,Y-.037,0,oak,.026,fixed);
  box(.923,.023,1.893,0,Y-.073,0,walnut,.008,fixed);
  box(.949,.005,1.921,0,Y-.044,0,gold,.002,fixed);
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      const x=s*.372,z=k*.854;
      lathe(x,.013,z,[[.001,0],[.04,0],[.047,.033],[.036,.06],[.034,.365],[.049,.419],[.057,.443],[.039,.468],[.045,.51],[.061,.522],[.053,.588],[0,.588]],walnut,fixed,20);
      for(const h of [.077,.451])ring(x,h,z,h>.4?.052:.039,.005,gold,fixed);
    }
    const z=s*.77;
    box(.831,.139,.313,0,.491,z,walnut,.021,fixed);
    box(.852,.105,.263,0,.494,z,oak,.012,fixed);
    for(const k of [-1,1])oval(.44*k,.494,z,.021,.021,.022,gold,fixed);
    box(.687,.041,.045,0,.151,.85*s,walnut,.008,fixed);
  }
  box(.065,.099,1.61,.381,.517,0,walnut,.01,fixed);
  box(.576,.006,.906,-.148,Y+.003,.074,'#3d6260',.003,fixed);
  for(const s of [-1,1]){
    box(.002,.002,.875,-.148+s*.27,Y+.006,.074,gold,0,fixed);
    box(.546,.002,.002,-.148,Y+.006,.074+s*.433,gold,0,fixed);
  }

  // Curved chair rail, velvet pad and tapered feet.
  const chair=group(root,seatX,0,seatZ);
  for(const side of [-1,1]){
    for(const k of [-1,1]){
      rod([.211*k,.016,side*.201],[.158*k,.361,side*.169],.019,walnut,chair,.032);
      cylinder(.204*k,.036,side*.197,.021,.021,gold,chair);
    }
    curve([[-.154,.29,side*.207],[-.204,.48,.224*side],[-.243,.672,.236*side],[-.27,.829,.249*side]],.021,walnut,chair);
    oval(-.269,.835,.249*side,.029,.037,.029,gold,chair);
  }
  box(.481,.053,.492,0,.332,0,walnut,.02,chair);
  pad(.478,.089,.497,.041,.014,0,.384,0,'#709c85',chair);
  const back=pad(.076,.265,.46,.038,.019,-.229,.655,0,'#679885',chair);back.rotation.z=.17;
  for(const s of [-1,1])oval(-.174,.665,.10*s,.013,.015,.015,'#365d51',chair);
  curve([[-.268,.803,-.249],[-.295,.844,0],[-.268,.803,.249]],.033,walnut,chair);
  w.batch(chair);
  // Ribbed blue-white china, tea and its rising steam.
  const cx=.255,cz=.319;
  const cream='#ffe6c1',blue='#28576c';
  cylinder(cx,Y+.009,cz,.109,.017,cream,fixed,.093);
  ring(cx,Y+.017,cz,.099,.003,blue,fixed);
  lathe(cx,Y+.015,cz,[[0,0],[.041,0],[.064,.031],[.074,.074],[.078,.106],[.07,.106],[.065,.075],[0,.05]],cream,fixed);
  ring(cx,Y+.12,cz,.076,.003,gold,fixed);
  cylinder(cx,Y+.111,cz,.072,.003,'#90472a',fixed);
  curve([[cx+.063,Y+.106,cz],[cx+.112,Y+.115,cz],[cx+.119,Y+.076,cz],[cx+.055,Y+.044,cz]],.008,cream,fixed);
  for(let i=0;i<22;i++){
    const a=tau*i/22;
    oval(cx+.069*Math.cos(a),Y+.075,cz+.069*Math.sin(a),.005,.026,.005,blue,fixed);
  }
  const vapor=paper(c=>{
    c.filter='blur(16px)';
    for(let i=0;i<3;i++){
      c.beginPath();c.moveTo(200+i*52,506);c.bezierCurveTo(24+i*43,301,450+i*37,240,129+i*61,31);
      c.strokeStyle='#fff5d789';c.lineWidth=16;c.stroke();
    }
  },128,256);
  const steam=new T.Sprite(new T.SpriteMaterial({map:vapor,transparent:true,depthWrite:false}));
  steam.position.set(cx,Y+.22,cz);steam.scale.set(.126,.25,1);steam.userData.ignoreRoomPick=true;desk.add(steam);
  // Glass inkwell and two folded envelopes near the front edge.
  const ox=-.004,oz=.734;
  lathe(ox,Y,oz,[[.002,0],[.052,0],[.057,.057],[.031,.078],[.031,.087],[0,.088]],'#214552',fixed,9);
  cylinder(ox,Y+.092,oz,.035,.023,gold,fixed);
  const letters=group(fixed,-.224,Y+.002,.694);letters.rotation.y=.125;
  for(let i=0;i<3;i++)box(.189,.006,.259,0,.003+.006*i,0,i===0?'#824932':'#e8c798',.002,letters).rotation.y=.062*i;
  box(.013,.004,.263,0,.019,0,'#9c4132',.001,letters);
  box(.193,.003,.015,0,.019,.01,'#9c4132',.001,letters);
  oval(0,.026,.012,.018,.007,.018,gold,letters);
  const notebookParts=notebook(w,desk);
  notebookParts.note.position.y+=.029;
  const deskLamp=lamp(w,desk,fixed);
  w.batch(fixed);
  return {desk,steam,deskLamp,...notebookParts};
}
function lamp(w,desk,fixed){
  const {mesh,root,lathe,rod,curve,ring,oval,gold,walnut}=w;
  const x=.323,z=-.356;
  lathe(x,Y,z,[[0,0],[.143,0],[.147,.021],[.128,.038],[.065,.053],[.042,.089],[0,.09]],'#355555',fixed);
  for(const h of [.021,.045])ring(x,Y+h,z,h<.03?.143:.091,.005,gold,fixed);
  rod([x,Y+.069,z],[x,Y+.361,z],.014,gold,fixed);
  curve([[x,Y+.33,z],[x,Y+.513,z],[x-.08,Y+.585,z],[x-.148,Y+.532,z]],.012,gold,fixed);
  for(const h of [.106,.32,.426])oval(x,Y+h,z,.025,.025,.025,gold,fixed);
  const shade=new T.MeshStandardMaterial({color:'#61a996',emissive:'#ffcb87',emissiveIntensity:0,side:T.DoubleSide,roughness:.4});
  const glass=new T.MeshStandardMaterial({color:'#ffe1a0',emissive:'#ffb954',emissiveIntensity:0,side:T.DoubleSide});
  const xx=x-.148,yy=Y+.364;
  const point=(u,v)=>{
    const a=u*tau,r=.028+.152*Math.sqrt(1-v*v);
    return [xx+r*Math.cos(a),yy+.145*v-.019*(1-Math.cos(a*12))*(1-v)*.5,z+r*Math.sin(a)];
  };
  mesh(grid(144,24,point),shade,0,0,0,desk);
  mesh(grid(144,3,(u,v)=>{const p=point(u,0);p[1]-=.031*v;return p}),glass,0,0,0,desk);
  for(let i=0;i<12;i++){
    curve(Array.from({length:13},(_,j)=>point(i/12,j/12)),.0038,'#865c36',fixed);
    const p=point(i/12,0);
    oval(p[0],p[1]-.031,p[2],.008,.013,.008,gold,fixed);
  }
  for(const h of [0,.031])curve(Array.from({length:144},(_,i)=>{const p=point(i/144,0);p[1]-=h;return p}),.004,gold,fixed,true);
  oval(xx,yy+.142,z,.041,.029,.041,gold,fixed);
  oval(xx,yy+.018,z,.082,.075,.082,glass,desk);
  rod([x-.012,Y+.369,z+.043],[x-.012,Y+.199,z+.043],.0025,gold,fixed);
  oval(x-.012,Y+.193,z+.043,.012,.019,.012,walnut,fixed);
  const light=new T.PointLight('#ffbc71',0,1.64,2);
  light.position.set(xx-.068,yy-.046,z);desk.add(light);
  return {shade,glass,light};
}
