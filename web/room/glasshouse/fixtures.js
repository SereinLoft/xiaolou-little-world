import * as T from '../../vendor/three/three.module.min.js';
import {craft} from '../craft.js';
import {florist} from './botanical.js';
const {PI,cos,sin}=Math,ta=PI*2;
const teak='#a75235',oak='#d5874d',bark='#653432',honey='#ecaa5f',milk='#ffebae',sea='#368989',bay='#234c57',gold='#e8a748';
export function pottery(b,x,y,z,r,c=teak,height=1.298){
 const h=r*height;
 b.rod(c,[x,y,z],[x,y+h,z],r*.72,r,22);
 b.rod('#53302a',[x,y+h,z],[x,y+h+.005,z],r*.904,r*.919,20);
 for(const [v,k,w] of [[.132,.759,.043],[.725,.931,.038],[.831,.962,.026],[.987,1,.081]])b.ring(v===.987?c:milk,[x,y+h*v,z],k*r,w*r);
 for(let j=0;j<13;j++){
   const a=ta*j/13;
   b.ball(milk,[x+r*.859*cos(a),y+h*.495,z+r*.859*sin(a)],[r*.05,r*.092,r*.05],[0,-a,.29]);
 }
 return y+h;
}
export function fixtures(root,w){
 const b=craft(root,'Apothecary and the potting bench'),shine=craft(root,'Porcelain lamps');
 const f=florist(root),{r,spray,vine}=f;
 function table(x,y,z,w,d){
   for(const i of [-1,1])for(const j of [-1,1]){
     const u=x+i*(w*.5-.052),v=z+j*(d*.5-.043);
     b.block(bark,[u,y*.5,v],[.055,y,.055]);
     for(const h of [.115,y-.155])b.block(oak,[u,h,v],[.064,.033,.064]);
   }
   for(const h of [.158,y-.04]){
     b.block(teak,[x,h,z],[w,.056,d]);
     for(let j=-2;j<=2;j++)b.block(j%2?oak:'#d98c57',[x,h+.033,z+j*d*.2],[w,.014,d*.2-.003]);
   }
   b.block(bark,[x,y-.117,z],[w-.061,.108,d-.045]);
   for(const k of [-1,1]){
     b.block(teak,[x+k*(w-.074)*.25,y-.112,z+d*.5-.017],[(w-.084)*.5,.084,.02]);
     const p=[x+k*(w-.074)*.25,y-.112,z+d*.5+.004];
     b.ball(gold,p,[.026,.025,.024]);
   }
 }
 function pot(x,y,z,radius,col,kind,n,k=1,h=1.26){
   const top=pottery(b,x,y,z,radius,col,h);
   spray(x,top,z,radius*1.223,radius*1.92*k,n,kind);
 }
 function lantern(x,y,z,s){
   const at=v=>[x,y+v*s,z];
   b.rod(bay,at(0),at(.046),.107*s,.093*s,16);
   b.rod(gold,at(.041),at(.069),.107*s,.091*s,16);
   shine.rod('#ffefa3',at(.067),at(.277),.081*s,.071*s,16);
   for(let i=0;i<6;i++){
     const a=i*PI/3,side=[s*cos(a),s*sin(a)];
     b.rod(bay,[x+side[0]*.091,y+.044*s,z+side[1]*.091],[x+side[0]*.086,y+.277*s,z+side[1]*.086],.006*s);
   }
   b.rod(bay,at(.257),at(.34),.132*s,.046*s,12);
   b.ring(gold,at(.258),.126*s,.009*s);
   b.ring(gold,at(.381),.051*s,.009*s,[0,0,0]);
   w.glow(root,at(.158),.776*s,'#ffb13d',.92);
   w.point(root,at(.186),'#ffab4e',.218*s,1.187);
 }
 // Fruit crates, brass nail heads and the original soil box.
 for(let j=0;j<3;j++){
   for(let i=0;i<3;i++){
     const x=-.72+(i-1)*.162;
     b.block(j%2?teak:oak,[x,.068+j*.056,.491],[.161,.052,.042]);
     for(const k of [-1,1])b.ball(gold,[x+k*.065,.068+j*.056,.516],.005);
   }
   b.block(j%2?teak:oak,[-.479,.068+j*.056,.04],[.017,.051,.887]);
 }
 b.block(honey,[-.72,.206,.488],[.51,.022,.046]);
 for(const i of [-1,1])b.block(honey,[-.72+i*.226,.206,.04],[.042,.022,.922]);
 // The two empty nursery pots beside the mint on the old shelf.
 spray(.61,.979,-.335,.114,.196,12,2);spray(.86,.956,-.395,.098,.189,14,0);
 table(.701,.633,.527,.806,.495);
 pot(.604,.2,.537,.083,sea,0,9);pot(.908,.2,.536,.086,oak,1,8);
 pot(.42,.2,.534,.076,teak,2,13);
 lantern(.969,.633,.481,.797);
 lantern(-.887,.732,-.545,.91);
 b.block(oak,[-.873,.696,-.534],[.474,.056,.298]);
 pot(-.551,.731,-.531,.099,bay,1,15);
 pot(1.026,.045,.882,.119,sea,1,22);
 pot(1.167,.045,.766,.097,teak,2,17);
 pot(-.937,.045,.734,.183,bay,0,21);
 pot(-1.15,.045,.757,.136,oak,1,15);
 for(const d of [-1,1]){
   for(let i=0;i<5;i++)pot(1.372*d,.046,.665-i*.32,.138+r()*.043,i%2?sea:teak,(i+(d===1?2:0))%3,18,1.1+.9*r());
 }
 w.point(root,[-.942,.746,.813],'#ffc07b',.369,1.775);
 w.point(root,[.656,.806,-.113],'#ffbc6f',.214,1.561);
 b.finish({side:T.DoubleSide});const glow=shine.finish({emissive:'#ffb833'});
 f.finish();
 return (t,k)=>{glow.material.emissiveIntensity=.156+k*2.1};
}
