import * as T from '../../vendor/three/three.module.min.js';
import {craft,surface} from '../craft.js';
import {sheet,tau} from '../pigment/paper.js';
import {starGeo} from '../bloom/garland.js';

function compass(){
 const p=sheet(512,512),{c,oval,line,star}=p;
 for(const [r,col] of [[500,'#996142'],[487,'#ffe399'],[451,'#253550'],[325,'#ffdb8b'],[314,'#1e4355']])oval(500,500,r,r,col);
 c.translate(500,500);
 for(let j=0;j<60;j++){
   c.rotate(tau/60);
   line([[0,-430],[0,j%5?-378:-341]],'#ffdc87',j%5?9:25);
 }
 star(0,0,244,'#ffe1a1',0,false);star(0,0,172,'#d99a46',Math.PI/4,false);oval(0,0,47,47,'#fff8ba');
 return p.image;
}
export function instrument(parent){
 const b=craft(parent,'Brass setting circles'),s=starGeo();
 const gold='#e4a855',pearl='#ffdf92',dark='#15334b',red='#b45c37';
 const ring=(r,t,z,col=gold)=>b.ring(col,[0,0,z],r,t,[0,0,0]);
 const dial=craft(parent,'Right ascension');
 dial.group.position.set(-.046,1.124,.116);
 dial.group.rotation.y=-.148;
 dial.rod(dark,[0,0,-.119],[0,0,.028],.087,.106,36);
 dial.ring(gold,[0,0,.032],.101,.009,[0,0,0]);
 dial.ball(pearl,[0,0,.043],[.02,.02,.013]);
 dial.finish({metalness:.34,roughness:.3});
 const disk=surface(dial.group,compass(),[0,0,.04],.194,.194);
 disk.material.alphaTest=.23;
 const axis=new T.Vector3(.715,.588,.377).normalize(),zAxis=new T.Vector3(0,0,1);
 b.group.position.set(0,1.111,0);
 b.group.quaternion.setFromUnitVectors(zAxis,axis);
 const xy=(a,r,z)=>[Math.cos(a)*r,Math.sin(a)*r,z];
 for(const [z,r,tint] of [[-.341,.096,gold],[-.319,.081,pearl],[-.177,.082,gold],[-.128,.097,pearl],[.129,.098,pearl],[.144,.087,gold],[.358,.093,pearl],[.391,.093,pearl],[.421,.099,gold],[.48,.104,gold],[.53,.109,pearl],[.549,.109,gold]]){
   ring(r,.0047,z,tint);
 }
 for(let i=0;i<36;i++){
   const a=i*tau/36;
   if(i%2===0)b.ball(pearl,xy(a,.098,.477),.0053);
   b.rod(i%3?gold:pearl,xy(a,.096,.362),xy(a,.096,i%3?.373:.386),.00169);
   if(i%3===0){
    const normal=zAxis.clone().applyAxisAngle(new T.Vector3(0,1,0),Math.PI/2).applyAxisAngle(zAxis,a);
    b.add(s,i%2?gold:pearl,xy(a,.091,.232),[.028,.028,.006],new T.Quaternion().setFromUnitVectors(zAxis,normal));
   }
 }
 b.rod(dark,[0,0,.533],[0,0,.57],.105,.112,48);
 ring(.109,.006,.573);ring(.09,.005,.575,pearl);
 b.rod('#4884a7',[0,0,.5701],[0,0,.571],.088,.088,40);
 b.ball('#90ccf9',[.018,.041,.572],[.034,.016,.003],[0,0,-.53]);
 for(const z of [-.131,.074])b.rod(gold,[-.014,.068,z],[-.027,.153,z],.009);
 b.rod(red,[-.027,.153,-.226],[-.027,.153,.155],.019,.027,16);
 b.rod(pearl,[-.027,.153,.141],[-.027,.153,.165],.031,.032,16);
 b.rod(dark,[-.027,.153,-.275],[-.027,.153,-.219],.016,.018,16);
 b.finish({metalness:.26,roughness:.35});
 const mount=craft(parent,'Guide knobs');
 for(const [y,r] of [[.32,.14],[.351,.14],[.924,.11],[.951,.11],[1.006,.053],[1.049,.05]])mount.ring(gold,[0,y,0],r,.006);
 for(let i=0;i<3;i++){
    const a=.42+i*tau/3;
    for(const [y,r,u] of [[.167,.35,.029],[.36,.28,.045],[.416,.262,.042],[.808,.11,.043]])mount.ring(gold,[r*Math.sin(a),y,r*Math.cos(a)],u,.005);
 }
 mount.finish({metalness:.29});
 return time=>disk.rotation.z=-time*.000079;
}
