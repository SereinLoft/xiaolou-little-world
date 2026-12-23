import * as T from '../../vendor/three/three.module.min.js';
import {grid,paper,tau,rng} from '../parlor/workshop.js';
import {shore} from './shore.js';
import {seascape,drawers,books,vase} from '../inlay.js';
export function bay(w,shell){
 const {root,group,box,mesh,rod,curve,oval,cylinder,ring,pad,gold,blue,sea,pale,walnut,oak,ink}=w;
 const left=group(root),back=group(root),right=group(root),end=group(root),ceiling=group(root);
 const wallpaper=paper(c=>{
   const r=rng(178);
   c.fillStyle='#f5dec3';c.fillRect(0,0,512,512);
   for(let i=0;i<15000;i++){c.fillStyle=r()<.5?'#81444b16':'#fff9e349';c.fillRect(r()*512,r()*512,r()*6,1.5)}
   for(let y=0;y<4;y++)for(let x=0;x<4;x++){
     c.save();c.translate(x*128+32+64*(y%2),y*128+64);
     c.strokeStyle='#c399827f';c.lineWidth=2.4;c.fillStyle='#e4b99b';
     for(let j=0;j<4;j++){c.rotate(Math.PI*.5);c.beginPath();c.ellipse(0,9,3,9,0,0,tau);c.fill()}
     c.beginPath();c.moveTo(-5,30);c.quadraticCurveTo(0,40,5,30);c.stroke();c.restore();
   }
 },512,512,true);
 const wall=new T.MeshStandardMaterial({map:wallpaper});
 function pan(parent,width,x,z,angle){
   const face=group(parent,x,0,z);face.rotation.y=angle;
   const g=new T.PlaneGeometry(width,2.84),uv=g.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*width/1.17,uv.getY(i)*2.42);
   mesh(g,wall,0,1.42,0,face);
   box(width,.698,.065,0,.36,.024,'#477676',0,face);
   const count=Math.max(1,Math.round(width/.47));
   for(let i=0;i<count;i++){
     const dx=(i+.5)*width/count-width/2;
     box(width/count-.064,.496,.022,dx,.367,.063,blue,.008,face);
     box(width/count-.090,.467,.021,dx,.367,.079,'#548681',.009,face);
   }
   for(const [y,a,d,m] of [[.064,.119,.14,walnut],[.679,.05,.103,sea],[.726,.043,.141,oak],[.704,.008,.149,gold],[2.452,.076,.09,walnut],[2.504,.066,.171,oak],[2.557,.09,.227,walnut]])box(width,a,d,0,y,d*.37,m,.007,face);
 }
 pan(back,5.11,.512,-.289,0);pan(right,3.801,1.901,1.514,-Math.PI/2);pan(end,4.06,-.01,3.453,Math.PI);
 // A low linen chest under the print and a shallow fitted wardrobe opposite the bed.
 const shelf=group(right,1.901,0,1.514);shelf.rotation.y=-Math.PI/2;
 seascape(w,shelf,-.46,1.628,.056,1.259,.921,0);
 drawers(w,shelf,-.152,.217,1.094,3,'#706177',.682);
 books(w,shelf,-.583,.698,.245,6);vase(w,shelf,.054,.697,.235,.954);
 const armoire=group(end,-.01,0,3.453);armoire.rotation.y=Math.PI;
 box(1.312,2.159,.272,-.424,1.102,.157,walnut,.011,armoire);
 for(const y of [.154,2.174])box(1.372,.089,.336,-.424,y,.189,oak,.009,armoire);
 for(const k of [-1,1]){
   const u=-.424+.316*k;
   box(.618,1.902,.055,u,1.164,.308,'#46616c',.009,armoire);
   for(const [h,y] of [[1.182,1.441],[.45,.504]]){
     box(.546,h,.028,u,y,.344,gold,.006,armoire);
     box(.526,h-.02,.024,u,y,.362,'#557781',.007,armoire);
   }
   for(let i=-2;i<3;i++)box(.073,.073,.014,u,1.571+i*.142,.381,i===0?gold:pale,.005,armoire).rotation.z=.785;
   oval(u-.196*k,1.077,.397,.033,.033,.034,gold,armoire);
 }
 w.batch(shelf);w.batch(armoire);
 pan(left,.622,-1.985,.017,Math.PI/2);pan(left,.711,-1.985,3.135,Math.PI/2);
 box(.057,.66,2.61,-1.975,.33,1.549,sea,.008,left);
 box(.059,.53,2.57,-1.975,2.62,1.553,'#efceb0',0,left);
 box(4,.064,3.81,0,2.616,1.542,pale,0,ceiling);
 for(const z of [-.047,1.52,3.21])box(4,.146,.19,0,2.532,z,walnut,.012,ceiling);
 // Finish the top of the low cutaway when the lens is just outside the doorway.
 const cap=group(root);
 box(.153,.049,3.746,1.998,.592,1.535,walnut,.011,cap);
 box(.158,.009,3.746,1.998,.566,1.535,gold,0,cap);
 box(.025,.557,3.748,2.067,.279,1.535,sea,0,cap);
 box(1.294,.017,3.68,2.604,.009,1.523,oak,0,cap);
 // The garden-facing bay. Leave the middle two panes free for a clean horizon.
 const sky=shore(w,left);
 for(const z of [.304,2.816]){
   box(.158,1.796,.128,-1.936,1.507,z,oak,.024,left);
   box(.165,1.8,.019,-1.920,1.50,z,gold,.004,left);
 }
 for(const z of [.818,2.299])box(.063,1.756,.037,-1.963,1.516,z,oak,.006,left);
 for(const y of [.632,2.035,2.383])box(.11,y===2.035?.038:.093,2.536,-1.958,y,1.56,oak,.009,left);
 for(const z of [1.29,1.557,1.824])rod([-1.934,2.043,z-.172],[-1.934,2.356,z+.14],.011,gold,left);
 box(.46,.076,2.888,-1.826,.666,1.56,oak,.016,left);
 box(.37,.056,2.847,-1.866,.605,1.56,walnut,.01,left);
 for(let j=0;j<8;j++)box(.095,.5,.017,-1.888,.308,.304+.354*j,'#5d918a',.003,left);
 const soft=new T.MeshStandardMaterial({color:'#ffead0',side:T.DoubleSide});
 const trim=new T.MeshStandardMaterial({color:'#529e9b',side:T.DoubleSide});
 rod([-1.692,2.423,.012],[-1.692,2.423,3.142],.021,walnut,left);
 for(const s of [-1,1]){
   const center=1.56+s*1.38;
   oval(-1.692,2.423,center+.137*s,.042,.042,.057,gold,left);
   for(let i=0;i<8;i++)ring(-1.7,2.417,center+s*(.064-.084*i),.036,.006,gold,left).rotation.x=0;
   function fall(u,v){
     const bunch=Math.exp(-(((v-.387)/.211)**2));
     const width=.647-.444*bunch+.097*Math.exp(-v*7);
     return [-1.648+.061*Math.sin(31*u+v*.9)+.035*Math.cos(v*9)-.06*bunch,.071+v*2.334+.032*Math.cos(u*32)*(1-v),center-s*(u-.132)*width+s*.127*bunch];
   }
   mesh(grid(72,48,fall),soft,0,0,0,left);
   mesh(grid(10,41,(u,v)=>{const a=fall(.912+.076*u,v);a[0]+=.002;return a}),trim,0,0,0,left);
   for(const u of [.90,.99])curve(Array.from({length:39},(_,j)=>fall(u,j/38)),.005,gold,left);
   const z=center+s*.063;
   for(const y of [.941,.969,.991])curve([[-1.78,y+.077,z-.12],[-1.586,y,z-.123],[-1.557,y,z],[-1.591,y,z+.128],[-1.79,y+.031,z+.129]],.012,sea,left);
   curve([[-1.565,.969,z],[-1.538,.886,z-.033],[-1.54,.793,z-.04]],.006,gold,left);
   oval(-1.54,.793,z-.04,.022,.023,.022,gold,left);
   cylinder(-1.54,.73,z-.04,.011,.095,gold,left,.046);
 }
 // Honey-coloured floorboards and a woven oval rug.
 const rand=rng(7819);
 for(let i=0;i<18;i++){
   const x=-1.943+i*.227;
   const s=.37+rand()*2.6;
   for(const [a,b] of [[-.35,s],[s,3.51]])box(.226,.01,b-a-.003,x,.01,(b+a)*.5,i%3===0?'#b87655':i%5===0?'#d89b69':'#c48a5c',.001);
 }
 const rug=group(w.small,.29,.018,1.822);rug.scale.set(1.204,1,1);
 cylinder(0,.005,0,1.251,.012,'#aa4f42',rug);
 for(const [r,t,col] of [[1.21,.017,'#fdd89c'],[1.139,.021,ink],[1.106,.007,pale],[.995,.015,gold],[.963,.006,pale],[.794,.015,'#dc9462']])ring(0,.01,0,r,t,col,rug);
 for(let i=0;i<112;i++){
   const a=tau*i/112,s=Math.sin(a),c=Math.cos(a);
   oval(1.047*c,.012,1.047*s,.029,.004,.014,i%2?gold:pale,rug).rotation.y=-a-.46;
   for(let j=0;j<3;j++)rod([1.24*c,.004,1.24*s],[1.302*c+.022*s*(j-1),.005,1.302*s-.022*c*(j-1)],.006,pale,rug);
 }
 const rain=mesh(new T.PlaneGeometry(2.45,1.68),shell.glassWeather,-1.999,1.527,1.56,left);
 rain.rotation.y=Math.PI/2;rain.userData.sky=true;rain.visible=false;rain.renderOrder=2;shell.weatherPanes.push(rain);
 return {left,back,right,end,ceiling,set:sky.set,update(inside,camera,t,closeup){
   const {x,y,z}=camera.position;
   const near=inside&&y<2.67;
   // The jar lens sits inside the shallow niche. Cut it away for the card only.
   shelf.visible=!closeup;
   cap.visible=near&&z<3.776;
   left.visible=near&&z<7.54;back.visible=near&&x>7.888;right.visible=near&&z>3.776;
   end.visible=near&&x<11.455;ceiling.visible=near&&z>3.823&&x<11.471;
   if(inside)sky.tick(t);
 }};
}
