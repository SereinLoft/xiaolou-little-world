import * as T from '../../vendor/three/three.module.min.js';
import {craft} from '../craft.js';
import {tau,seed} from '../pigment/paper.js';
import {nursery} from './botany.js';
const teal='#285455',dark='#303844',copper='#b87339',gold='#f6bc69',pale='#f4dfb2',wood='#a95e3f';
const sin=Math.sin,cos=Math.cos;
export function joinery(root,yaw){
 const b=craft(root,'The terrace'),lit=craft(root,'Window light'),r=seed(884),ivy=nursery(root);
 // Bevel the base of the balcony with staggered stone courses.
 for(let j=0;j<4;j++)for(let i=0;i<29;i++){
   b.block(['#927368','#75636c','#aa8e78','#bfa687'][Math.floor(r()*4)],[.45+i*.55+j%2*.24,.09+.167*j,7.703],[.543,.163,.343]);
 }
 b.block('#725947',[7.93,.631,7.711],[15.36,.117,.235]);
 b.block('#ffdbae',[11.64,1.798,7.689],[7.80,2.39,.139]);
 b.block(wood,[11.64,2.973,7.719],[7.96,.246,.225]);
 for(let i=0;i<46;i++)b.block(i%2?'#44707b':'#36636b',[7.75+i*.172,3.467,6.988],[.176,.109,2.16],[.459,0,0]);
 b.block(teal,[11.64,2.925,7.979],[7.99,.163,.129]);
 for(let i=0;i<=4;i++)b.block(wood,[7.791+i*1.906,1.821,7.788],[.115,2.36,.118]);
 for(let i=0;i<4;i++){
    const cx=8.74+i*1.906;
    b.block(teal,[cx,1.962,7.779],[1.271,1.577,.084]);
    for(let j=-1;j<2;j++)for(let k=-1;k<2;k++)lit.block('#ffd897',[cx+j*.396,1.96+k*.486,7.84],[.362,.456,.032]);
    b.block(wood,[cx,1.186,7.899],[1.414,.088,.223]);
    for(const dir of [-1,1]){
       b.block('#467370',[cx+dir*.742,1.941,7.795],[.191,1.381,.09]);
       for(let k=0;k<14;k++)b.block('#719781',[cx+dir*.742,1.309+k*.096,7.854],[.169,.049,.039]);
    }
    b.block(wood,[cx,1.19,7.994],[1.026,.221,.19]);
    for(let j=0;j<23;j++){
       const x=cx+.927*(r()-.5),y=1.3+r()*.19;
       ivy.plant('leaf',[x,1.284,8],.13+r()*.18,'#46855b',[r(),r()*tau,.249]);
       ivy.plant('ball',[x,y,8.021],.028+r()*.041,j%2?'#f95d80':'#ffaf5c',[0,0,0],'window');
    }
 }
 // Painted boards under the planters, visible between the wisteria and the steps.
 for(let j=0;j<4;j++){
   const u=8.74+1.906*j;
   for(let i=0;i<13;i++)b.block(i%2?'#50756f':'#426864',[u+(i-6)*.138,.892,7.815],[.134,.471,.059]);
   for(const y of [.659,1.109])b.block(wood,[u,y,7.853],[1.79,.047,.076]);
 }
 // Trellis and long strands of ivy, underneath the eaves.
 for(let i=0;i<=10;i++)if(Math.abs(.43+i*.701-3.6)>.57)b.block(wood,[.43+i*.701,1.037,7.638],[.047,.7,.046]);
 for(let j=0;j<4;j++)b.block(teal,[5.836,.66+j*.208,7.719],[3.326,.038,.047]);
 function vine(x,h,z,len){
    const a=r()*tau;
    let prev=[x,h,z];
    for(let j=1;j<=Math.ceil(len/.086);j++){
       const y=h-.085*j,u=x+.073*sin(a+.46*j),v=z+.059*cos(.597*j);
       b.rod('#496732',prev,[u,y,v],.007,.006,5);prev=[u,y,v];
       const col=['#347a58','#234c4d','#668839','#549473','#9bb94c'][j%5];
       ivy.plant('leaf',prev,[.147,.132,.208],col,[.14,(j%2?-.82:-2.41)+r()*.492,-.95+r()*.5]);
       if(r()<.24)ivy.plant('ball',[u,y,v+.029],.031,j%2?'#ffd681':'#f394a3',[0,0,0],'window');
    }
 }
 for(let j=0;j<51;j++){
   const x=4.432+r()*3.25;vine(x,1.533,7.876,.385+r()*1.036);
 }
 for(let j=0;j<24;j++)vine(7.859+r()*3.1,2.923,8.034,.28+r()*.868);
 // The west wing steps back from the deck. A covered entrance faces the steps.
 b.block('#f9d19b',[3.992,1.904,5.426],[7.654,2.47,.191]);
 b.block('#bb7445',[3.969,3.114,5.608],[7.926,.186,.292]);
 for(let i=0;i<48;i++)b.block(i%2?'#436776':'#395867',[.064+i*.171,3.738,4.592],[.171,.147,2.63],[.489,0,0]);
 for(const u of [.236,1.008,2.437,3.843,7.64])b.block(wood,[u,1.861,5.581],[.126,2.408,.138]);
 for(const q of [-1,1]){
   b.block(teal,[3.60+q*2.262,1.916,7.574],[.115,2.47,.113]);
   b.rod(wood,[3.60+q*.961,2.951,7.526],[3.6,3.602,7.526],.084);
   b.block('#458584',[3.6+q*.554,3.274,6.445],[1.33,.112,2.431],[0,0,-q*.569]);
   b.block(wood,[3.6+q*.554,3.28,7.683],[1.37,.135,.118],[0,0,-q*.569]);
 }
 b.block(pale,[3.6,2.929,7.508],[2.161,.117,.136]);
 for(let i=0;i<8;i++)vine(2.71+r()*1.81,2.973,7.658,.087+.112*r());
 // Rubble, sea grass and the cliff underneath the white pickets.
 b.block('#554751',[7.9,-1.208,10.292],[15.408,2.103,8.189]);
 b.block('#346267',[11.639,3.703,5.45],[8.016,.172,1.457],[-.48,0,0]);
 b.block(teal,[11.638,3.967,6.13],[8.015,.184,.182]);
 b.block('#854c44',[13.658,3.9,5.837],[.586,1.033,.457]);
 b.block('#4d4350',[13.658,4.424,5.837],[.703,.125,.625]);
 const rock=new T.IcosahedronGeometry(1,1);
 for(let i=0;i<104;i++){
   const x=i<62?.15+.253*i:i<83?.188:15.572,z=i<62?14.353:6.35+.393*((i-62)%21);
   const u=r()*.316+.273;
   b.add(rock,['#526063','#615467','#826a65','#555569'][i%4],[x,-.54-r()*.41,z],[u,.781+r()*.281,u],[.01,r()*4,.108]);
   b.add(rock,i%3?'#478358':'#779341',[x,-.168-r()*.161,z],[u*1.1,.211,u*1.1],[.03,r(),.09]);
 }
 // Footbridge with a bowed surface and handrails. Retain the original stone abutments.
 const bridge=craft(root,'Copper creek bridge');
 bridge.group.position.set(8.6,0,11.6);bridge.group.rotation.y=.2;
 const height=z=>.073+.153*(1-z*z/.81);
 for(let i=-8;i<=8;i++){
   const z=i*.11;
   bridge.block(i%2?'#b8754c':'#c78752',[0,height(z),z],[1.17,.054,.108],[.37*z,0,0]);
   for(const dir of [-1,1])bridge.ball(gold,[dir*.516,height(z)+.028,z],[.012,.004,.012]);
 }
 for(const dir of [-1,1]){
   const x=.543*dir;
   for(let i=-3;i<=3;i++){
     const z=i*.275,h=height(z);
     bridge.block(i%3?teal:'#834332',[x,h+.164,z],[.058,.365,.054]);
     if(!(i%3)){
       bridge.block(gold,[x,h+.36,z],[.09,.041,.092]);
       bridge.ball(copper,[x,h+.423,z],.047);
     }
   }
   for(let i=0;i<16;i++){
     const z=-.907+i*.113;
     for(const h of [.129,.334])bridge.rod(h>.2?'#c1693e':teal,[x,height(z)+h,z],[x,height(z+.113)+h,z+.113],h>.2?.033:.018);
   }
 }
 bridge.finish();
 // Warm wood, curved brass armrests and a little basket for the seat.
 const seat=craft(root,'Bench');seat.group.position.set(6.8,0,10.4);seat.group.rotation.y=yaw;
 for(const sign of [-1,1]){
   const x=.627*sign;
   for(let j=0;j<16;j++){
    const at=a=>[x,.454+.219*Math.sin(a),.196*Math.cos(a)];
    seat.rod(teal,at(j*Math.PI/16),at((j+1)*Math.PI/16),.016);
   }
   seat.rod(gold,[x,.445,.156],[x,.614,.156],.009);
   seat.ball(gold,[x,.624,.156],.019);
   seat.rod(teal,[x,.2,.145],[x,.424,-.157],.019);
   seat.rod(teal,[x,.42,.147],[x,.176,-.152],.019);
   for(const y of [.61,.76])seat.ball(gold,[sign*.546,y,-.211],.014);
   seat.ball(gold,[sign*.548,.775,-.177],[.034,.018,.034]);
 }
 seat.block('#a56243',[0,.845,-.238],[1.434,.059,.059]);
 seat.block(gold,[0,.85,-.206],[1.399,.009,.004]);
 // Little woven flower basket.
 const x=-.446,z=.009;
 seat.rod(wood,[x,.452,z],[x,.588,z],.083,.125,20);
 for(let i=0;i<10;i++)seat.ring(i%2?'#efa95e':'#d79751',[x,.465+i*.014,z],.087+i*.0043,.008);
 for(let j=0;j<17;j++){
    const a=tau*j/17;
    seat.rod('#ffce82',[x+.09*sin(a),.461,z+.09*cos(a)],[x+.125*sin(a),.591,z+.125*cos(a)],.005);
 }
 seat.ring('#c08445',[x,.581,z],.118,.009,[0,.28,0],Math.PI);
 for(let j=0;j<21;j++){
   const a=tau*j/21,h=.6+r()*.061,rad=.06+r()*.071;
   const p=[x+rad*cos(a),h,z+rad*sin(a)];
   seat.rod('#689744',[x,.529,z],p,.005,.003,5);
   for(let k=0;k<5;k++){
     const t=tau*k/5;
     seat.ball(['#ffac58','#ff8592','#fff2cc','#cd98ff'][j%4],[p[0]+cos(t)*.019,p[1],p[2]+sin(t)*.019],[.022,.011,.015],[.21,-t,.25]);
   }
   seat.ball('#ffab1c',[p[0],h+.009,p[2]],.014);
 }
 seat.finish();
 // Return slopes and end walls of the two wings, for elevated rear views.
 const outside=craft(root,'Back of the courtyard');
 for(const [x,z,l,h,peak] of [[3.986,3.63,7.652,3.18,4.365],[11.669,5.045,7.883,2.971,3.974]]){
   const lo=z-.42,hi=x<6?5.394:7.671,d=hi-lo;
   outside.block('#b67951',[x,1.358,(hi+lo)/2],[l,2.937,d]);
   for(let j=0;j<12;j++)outside.block(j%2?'#efbe89':'#e7b484',[x,.31+j*.224,lo-.02],[l,.217,.06]);
   for(let j=0;j<=5;j++){
     const u=x+(j/5-.5)*l;
     outside.block(wood,[u,h*.5,lo-.066],[.124,h,.14]);
     if(j===5)continue;
     outside.block(teal,[u+l*.1,1.69,lo-.054],[1.12,1.408,.062]);
     for(const a of [-1,1])for(const v of [-1,1])outside.block('#f6bf7a',[u+l*.1+a*.245,1.69+.326*v,lo-.096],[.444,.582,.046]);
   }
   for(const s of [-1,1]){
     const u=x+s*l*.5;
     for(let i=0;i<10;i++)outside.block(i%2?teal:'#447476',[u,h+.065+i*.095,(hi+lo)/2],[.082,.109,d*(1-.086*i)]);
     for(const v of [lo,hi])outside.block(wood,[u,h/2,v],[.144,h,.164]);
   }
 }
 for(let i=0;i<48;i++)outside.block(i%2?'#436776':'#395867',[.064+i*.171,4.078,3.032],[.171,.132,1.271],[-.459,0,0]);
 outside.block('#b96744',[4.043,4.415,3.517],[8.265,.157,.186]);
 outside.block(teal,[4.041,3.775,2.472],[8.231,.132,.141]);
 for(let i=0;i<46;i++)outside.block(i%2?'#42737c':'#36666e',[7.75+i*.172,3.702,5.45],[.17,.19,1.473],[-.48,0,0]);
 outside.block('#b3764b',[11.65,4.084,6.131],[8.014,.099,.196]);
 outside.block('#694737',[7.908,-.739,6.114],[15.773,1.243,6.849]);
 // Stone walk and an herb border, under the northern eave.
 outside.block('#697c51',[11.64,-.073,3.621],[7.547,.175,2.063]);
 for(let j=0;j<16;j++){
   outside.block(j%2?'#e3bb87':'#d89e65',[7.94+j*.477,.054,4.038],[.463,.119,.891]);
   outside.block(wood,[7.94+j*.477,.293,2.907],[.069,.642,.071]);
 }
 for(const y of [.218,.494])outside.block(wood,[11.557,y,2.912],[7.38,.052,.052]);
 for(let j=0;j<62;j++){
   const x=7.912+.119*j,h=.127+.076*sin(j*8.26);
   outside.ball(j%2?'#49866a':'#779459',[x,h,3.229],[.163,h,.231]);
   outside.ball(['#eb9b56','#d27868','#ffdf91'][j%3],[x,h*2,3.262],.054);
 }
 for(const x of [.094,7.814,15.588]){
   const z=x<7?4.21:6.13;
   outside.block(teal,[x,1.66,z],[.115,1.573,1.416]);
   for(const u of [-1,1])for(const v of [-1,1])outside.block('#e8ac71',[x,1.653+u*.362,z+v*.324],[.148,.673,.597]);
 }
 outside.finish();outside.group.visible=false;
 b.finish();const window=lit.finish();ivy.finish();
 return (bucket,raised)=>{outside.group.visible=raised;window.material.emissive.set('#ffa443');window.material.emissiveIntensity=bucket==='night'?1.21:bucket==='dusk'?.56:.018};
}
