import * as T from '../../vendor/three/three.module.min.js';
import {craft} from '../craft.js';
import {paintedTexture} from '../materials.js';
import {palette as P,tau} from './tools.js';
import {seed} from '../pigment/paper.js';

function cloth(){
 return paintedTexture(768,768,c=>{
   const r=seed(303);
   c.fillStyle='#ffeac5';c.fillRect(0,0,768,768);
   for(let j=0;j<2;j++){
    for(let i=0;i<12;i++){
     c.fillStyle='#de714e43';c.fillRect(i*64,0,31,768);
     c.fillStyle='#be543d46';c.fillRect(i*64+6,0,2,768);c.fillRect(i*64+27,0,2,768);
    }
    c.translate(768,0);c.rotate(Math.PI/2);
   }
   c.translate(384,384);
   for(let j=0;j<64;j++){
     c.rotate(tau/64);c.beginPath();c.arc(353,0,14,0,tau);c.strokeStyle='#fff8de';c.lineWidth=5;c.stroke();
   }
   for(let i=0;i<28000;i++){
      c.fillStyle=r()<.49?'#f4f9ff4a':'#6e294724';c.fillRect(r()*768-384,r()*768-384,1,6);
   }
 });
}

export function tea(w){
 const {c,group,root,mesh,curve,lathe,rod,ring,oval,cylinder,batch}=w;
 // Table coordinates have +X to the right and +Z towards the guest.
 const table=group(root,2.39,0,7.151);table.rotation.y=-2.286;
 const b=craft(table,'Walnut tea table');
 for(let i=0;i<3;i++){
   const a=i*tau/3;
   let last=[0,.234,0];
   for(let j=1;j<=12;j++){
      const k=j/12,p=[.264*k*Math.cos(a),.052+.215*(1-k)**2+.035*Math.sin(k*4.12),.264*k*Math.sin(a)];
      b.rod(P.bay,last,p,.019);last=p;
   }
   b.ball(P.gold,last,.026);
 }
 for(const [a,h,r,top,col] of [[.146,.432,.042,.036,P.sea],[.164,.021,.068,.057,P.gold],[.54,.103,.056,.133,P.bay],[.626,.016,.315,.329,P.gold],[.642,.047,.371,.39,P.nut],[.689,.013,.391,.394,P.honey],[.702,.021,.404,.4,'#a35d38']]){
   b.rod(col,[0,a,0],[0,a+h,0],r,top,64);
 }
 b.finish();
 const fabric=mesh(new T.CircleGeometry(.357,96),new T.MeshStandardMaterial({map:cloth(),roughness:.91}),0,.724,0,table);fabric.rotation.x=-Math.PI/2;
 const china=group(table,0,.725,0),steam=[];
 const glaze=new T.MeshStandardMaterial({color:'#fdf6db',roughness:.36,side:T.DoubleSide});
 const cobalt=new T.MeshStandardMaterial({color:'#267479',roughness:.29});
 const tea=new T.MeshStandardMaterial({color:'#993b16',roughness:.17,emissive:'#642307',emissiveIntensity:.53});
 const gilt=new T.MeshStandardMaterial({color:'#ffbd52',roughness:.36,metalness:.28});
 const shadow=(x,z,s)=>{
   const m=new T.MeshBasicMaterial({color:'#764535',transparent:true,opacity:.54,depthWrite:false,map:w.halo});
   const face=mesh(new T.PlaneGeometry(s,s),m,x,.0009,z,china);face.rotation.x=-Math.PI/2;
 };
 function saucer(x,z,scale){
    const g=group(china,x,0,z);g.scale.setScalar(scale);
    lathe(0,0,0,[[0,.001],[.041,.001],[.083,.007],[.086,.013],[.079,.014],[.061,.009],[0,.007]],glaze,g);
    ring(0,.014,0,.081,.0016,gilt,g);
    shadow(x,z,.258*scale);
    return g;
 }
 for(const [x,z,turn,col] of [[-.197,.058,.4,cobalt],[.192,.075,2.95,c.rose]]){
    const g=saucer(x,z,1);g.rotation.y=turn;
    lathe(0,0,0,[[0,.01],[.034,.01],[.037,.015],[.055,.052],[.057,.083],[.054,.086],[.052,.082],[.045,.041],[.025,.019],[0,.018]],glaze,g);
    ring(0,.082,0,.056,.0021,gilt,g);
    ring(0,.076,0,.055,.0022,col,g);
    ring(0,.023,0,.042,.0039,col,g);
    curve([[-.053,.071,0],[-.082,.073,0],[-.084,.049,0],[-.065,.035,0],[-.049,.036,0]],.0064,col,g);
    cylinder(0,.069,0,.0517,.0017,tea,g);
    for(let i=0;i<9;i++){
      const a=i*tau/9;
      const star=mesh(w.star,i%3===1?gilt:col,.054*Math.sin(a),.05,.054*Math.cos(a),g);
      star.scale.setScalar(.011);star.rotation.y=a;star.rotation.x=-.16;
    }
    steam.push([x,z]);
 }
 const pot=group(china,.009,0,-.126);pot.rotation.y=.088;
 lathe(0,0,0,[[0,.001],[.064,.001],[.086,.017],[.099,.051],[.102,.088],[.09,.134],[.068,.161],[.061,.171],[0,.171]],cobalt,pot);
 lathe(0,0,0,[[.075,.164],[.067,.177],[.044,.187],[0,.189]],glaze,pot);
 ring(0,.166,0,.074,.0045,gilt,pot);ring(0,.024,0,.089,.004,gilt,pot);
 oval(0,.199,0,.021,.016,.021,gilt,pot);
 curve([[.072,.148,0],[.148,.171,0],[.173,.112,0],[.155,.062,0],[.096,.046,0]],.013,cobalt,pot);
 curve([[-.06,.062,0],[-.127,.08,0],[-.148,.132,0],[-.175,.154,0]],.022,cobalt,pot);
 rod([-.063,.058,0],[-.137,.098,0],.039,cobalt,pot,.023);
 const lip=ring(-.174,.155,0,.022,.004,gilt,pot);lip.rotation.z=.61;
 for(let j=0;j<13;j++){
   const a=j*tau/13;
   const star=mesh(w.star,gilt,.102*Math.sin(a),.086,.102*Math.cos(a),pot);
   star.rotation.y=a;star.scale.setScalar(j%2?.017:.009);
 }
 shadow(.009,-.126,.338);
 const cake=saucer(-.021,.169,1.29);
 cylinder(0,.037,0,.068,.057,c.cream,cake);
 for(const y of [.023,.046])cylinder(0,y,0,.0685,.012,y===.023?c.rose:c.honey,cake);
 for(let i=0;i<10;i++){
    const a=tau*i/10;oval(.054*Math.cos(a),.067,.054*Math.sin(a),.016,.014,.016,glaze,cake);
 }
 for(let j=0;j<3;j++){
   const a=tau*j/3;const x=.024*Math.cos(a),z=.024*Math.sin(a);
   oval(x,.085,z,.024,.028,.024,j?c.rose:'#c5323c',cake);
   for(let k=0;k<5;k++)oval(x+.011*Math.cos(k*1.257),.112,z+.011*Math.sin(k*1.257),.006,.004,.011,'#6c9751',cake).rotation.y=-k*1.257+.46;
 }
 rod([.116,.016,.122],[.147,.018,.271],.004,gilt,china);
 oval(.114,.016,.113,.012,.005,.022,gilt,china);
 batch(china);
 const curls=[];
 for(const [x,z] of steam)for(let i=0;i<12;i++){
   const mat=new T.SpriteMaterial({map:w.halo,color:'#fff7e2',transparent:true,opacity:0,depthWrite:false});
   const o=new T.Sprite(mat);table.add(o);curls.push({o,x,z,i});
 }
 return time=>{
  for(const {o,x,z,i} of curls){
   const k=(time*.000377+i/12)%1;
   o.position.set(x+.017*Math.sin(k*10.4+time*.00173)+.022*k,.797+.176*k,z-.011*Math.cos(i*.5+time*.0017));
   o.scale.set(.03+.046*k,.054+.046*k,1);
   o.material.opacity=.116*Math.sin(Math.PI*k);
  }
 };
}
