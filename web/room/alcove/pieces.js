import * as T from '../../vendor/three/three.module.min.js';
import {grid,paper,rng,tau} from '../parlor/workshop.js';
import {tableTop as Y} from './plan.js';

export function mementos(w,house,desk){
  const {group,mesh,box,root,small,ring,curve,oval,lathe,rod,cylinder,oak,walnut,gold,teal}=w;
  const ivory='#fff2ce',brass='#b6803c',blue='#45889a',random=rng(9743);
  const keepsake=group(desk,.211,Y+.001,.702);
  keepsake.rotation.y=.13;
  // A little porcelain whale curled up on two clothbound books.
  for(const [i,col] of ['#276767','#b35942'].entries()){
    const book=group(keepsake,0,.028+i*.056,0);
    book.rotation.y=i*.086;
    const a=.291-.031*i,b=.333-.022*i;
    box(a,.053,b,0,0,0,col,.007,book);
    box(a-.005,.036,b-.012,.007,0,-.005,'#f0d398',.004,book);
    box(a,.054,.021,0,0,b/2,col,.007,book);
    for(const s of [-1,1])for(const v of [.82,.889])box(.004,.052,.003,a/2*s*v,0,b/2+.011,gold,0,book);
    box(a*.44,.023,.004,0,0,b/2+.01,gold,.0009,book);
    box(a*.39,.014,.004,0,0,b/2+.012,'#684631',.001,book);
  }
  const whale=group(keepsake,-.021,.153,.012);
  whale.rotation.y=.242;
  oval(-.01,.024,0,.103,.065,.069,blue,whale);
  oval(-.02,.001,.002,.093,.043,.067,ivory,whale);
  curve([[.058,.02,0],[.094,.038,0],[.117,.087,0]],.022,blue,whale);
  for(const s of [-1,1]){
    oval(.125,.10,s*.032,.026,.016,.048,blue,whale).rotation.x=-s*.49;
    oval(.011,.015,s*.061,.043,.013,.021,blue,whale).rotation.z=-.52;
    curve([[-.084,.039,s*.046],[-.073,.034,s*.053],[-.064,.039,s*.058]],.0023,'#213843',whale);
    oval(-.057,.024,s*.06,.01,.004,.004,'#f4a17c',whale);
    for(let i=0;i<3;i++)oval(.007+i*.014,.071-i*.004,s*.041,.004,.004,.004,ivory,whale);
  }
  w.batch(keepsake);
  // Daisies in a ribbed blue bud vase. Leave the centre of the vista open.
  const vase=group(house.north,9.816,.773,.637);
  lathe(0,0,0,[[0,0],[.061,0],[.086,.055],[.092,.097],[.073,.147],[.035,.173],[.03,.218],[.04,.224],[.036,.235],[.024,.235]],'#448887',vase);
  for(const [yy,r] of [[.025,.072],[.144,.076],[.228,.039]])ring(0,yy,0,r,.004,gold,vase);
  for(let j=0;j<15;j++){
    const a=j*2.399,h=.291+random()*.218,r=.044+random()*.124;
    const tip=[r*Math.cos(a),h,r*Math.sin(a)];
    curve([[0,.208,0],[tip[0]*.28,h*.77,tip[2]*.31],tip],.0025,'#627949',vase);
    const blad=oval(tip[0]*.5,h*.75,tip[2]*.47,.021,.056,.006,j%2?'#749343':'#516e51',vase);
    blad.rotation.set(.34,.73*a,Math.cos(a)*-.73);
    const floret=group(vase,...tip);
    floret.rotation.set(-.69+random()*.51,-.76+random()*1.15,a);
    const colour=j%4===1?'#ef9548':j%4===0?'#e27851':ivory;
    for(let k=0;k<9;k++){
      const b=k*tau/9;
      oval(.017*Math.cos(b),.017*Math.sin(b),0,.021,.007,.006,colour,floret).rotation.z=b;
    }
    oval(0,0,.004,.011,.011,.01,'#e8a638',floret);
  }
  w.batch(vase);
  const pot=group(house.north,8.45,.772,.637);
  lathe(0,0,0,[[0,0],[.097,0],[.112,.126],[.119,.131],[.119,.15],[0,.15]],'#bc694c',pot);
  ring(0,.074,0,.109,.005,ivory,pot);
  const leaf=grid(5,8,(u,v)=>[(u-.5)*Math.sin(v*Math.PI)**.77*.49,v,.31*v*v+.083*Math.abs(u-.5)]);
  const greens=['#628348','#93ac56','#426d56','#a4bb73'].map(color=>new T.MeshStandardMaterial({color,side:T.DoubleSide}));
  for(let i=0;i<46;i++){
    const item=mesh(leaf,greens[i%4],0,.127,0,pot);
    item.rotation.set(random()*1.59,tau*i/2.39,.2,'YXZ');
    item.scale.setScalar(.125+random()*.141);
  }
  w.batch(pot);
  // Amber beads, a brass compass and stars cut from metal, above the shelves.
  const bulbs=new T.MeshStandardMaterial({color:'#ffd183',emissive:'#ffb341',emissiveIntensity:.08});
  const star=new T.Shape();
  for(let j=0;j<8;j++){
    const a=j*tau/8,r=j%2?.013:.039;
    star[j?'lineTo':'moveTo'](.84*r*Math.cos(a),1.12*r*Math.sin(a));
  }
  star.closePath();
  const cut=new T.ExtrudeGeometry(star,{depth:.005,bevelSize:.002,bevelThickness:.002,bevelSegments:2});
  const beads=group(house.west),glints=[];
  const arc=t=>[8.221+.039*Math.sin(t*Math.PI),2.187-.186*Math.sin(t*Math.PI),.655+1.54*t];
  curve(Array.from({length:24},(_,i)=>arc(i/23)),.0045,brass,beads);
  for(let j=0;j<=18;j++){
    const [x,y,z]=arc(j/18);
    if(j%4===1){
      const h=j===9?.231:j===5||j===13?.136:.084;
      rod([x,y,z],[x,y-h,z],.0026,brass,beads);
      const obj=mesh(cut,bulbs,x,y-h,z,beads);obj.rotation.y=.911;
      if(j===9)ring(x,y-h,z,.058,.004,brass,beads).rotation.set(0,.911,0);
      glints.push(x+.02,y-h,z+.012);
    }else{
      oval(x,y-.012,z,.013,.014,.013,bulbs,beads);
      glints.push(x+.013,y-.012,z+.01);
    }
  }
  w.batch(beads);
  const glimmer=paper(c=>{
    const g=c.createRadialGradient(256,256,0,256,256,256);
    for(const [f,a] of [[0,1],[.09,.77],[.32,.21],[.64,.048],[1,0]])g.addColorStop(f,'rgba(255,196,101,'+a+')');
    c.fillStyle=g;c.fillRect(0,0,512,512);
  },128);
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(glints,3));
  const pin=new T.PointsMaterial({map:glimmer,transparent:true,size:.39,blending:T.AdditiveBlending,depthWrite:false});
  house.west.add(new T.Points(geom,pin));
  const ledge=group(small);
  // A shaded picture light for the little ship.
  for(const x of [10.546,10.806])rod([x,1.627,.899],[x,1.596,.976],.007,brass,ledge);
  rod([10.501,1.592,.967],[10.851,1.592,.967],.023,gold,ledge);
  rod([10.511,1.576,.963],[10.841,1.576,.963],.008,bulbs,ledge);
  return (bucket,decor)=>{
    const v=decor.asleep?0:bucket==='night'?1:bucket==='dusk'?.74:0;
    bulbs.emissiveIntensity=2.117*v;pin.opacity=.89*v;
  };
}
