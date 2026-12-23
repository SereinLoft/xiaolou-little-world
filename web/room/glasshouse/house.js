import * as T from '../../vendor/three/three.module.min.js';
import {craft} from '../craft.js';
import {seed} from '../pigment/paper.js';
const {PI,sin,cos}=Math;
const pine='#215252',sea='#499288',ink='#203743',brass='#e7ab5d',honey='#ffda8a',jade='#8ac6a9',bone='#ffddac';
const eave=1.546,span=1.19,rise=.652;
function arc(b,c,x,y,z,rx,ry,r,start=0,end=PI){
 const a=[];
 for(let j=0;j<=36;j++){
   const t=start+j*(end-start)/36;
   a.push(new T.Vector3(x+rx*cos(t),y+ry*sin(t),z));
 }
 b.add(new T.TubeGeometry(new T.CatmullRomCurve3(a),38,r,7,false),c,[0,0,0]);
}
export function house(root,w){
 const b=craft(root,'Verdigris • curved glass and fanlights'),sun=craft(root,'Gilding'),p=craft(root,'Panes'),r=seed(165);
 const post=(x,z,h=1.546,s=1)=>{
   b.rod(pine,[x,0,z],[x,h,z],.041*s,.034*s,12);
   b.rod(sea,[x,0,z+.015*s],[x,h,z+.014*s],.029*s,.023*s,12);
   for(const y of [.035,.264,h-.228,h-.075,h-.023]){
     b.rod(ink,[x,y-.015*s,z],[x,y+.018*s,z],.06*s,.064*s,12);
     b.ring(brass,[x,y+.015*s,z],.063*s,.006*s);
   }
   for(const y of [.28,h-.219])b.rod(brass,[x,y,z],[x,y+.061*s,z],.055*s,.036*s,12);
   b.rod(pine,[x,h-.194*s,z],[x,h-.059*s,z],.041*s,.075*s,12);
 };
 // Half-elliptical ribs. The central bay stays open to the path.
 for(const z of [-.693,.035,.744]){
   arc(b,pine,0,eave,z,span,rise,.033);
   arc(b,brass,0,eave,z+.024,span-.01,rise-.012,.010);
   for(const x of [-span,span])if(x<0||z!==.035)post(x,z,eave,z>.5?1.12:.79);
 }
 for(const z of [-.693,.744]){
   const front=z>0;
   arc(b,sea,0,eave-.009,z,span-.079,rise-.098,.016);
   for(let i=1;i<24;i++){
     const t=PI*i/24;
     const point=[(span-.044)*cos(t),eave-.01+(rise-.047)*sin(t),z];
     b.ball(i%2?brass:honey,point,.019);
     if(i%2===0)b.rod(pine,[(span-.079)*cos(t),eave-.009+(rise-.098)*sin(t),z],[span*cos(t),eave+rise*sin(t),z],.01);
   }
   for(const d of [-1,1]){
     const x=d*span;
     b.rod(pine,[x,1.236,z],[x-d*.329,1.995,z],.012);
     b.ring(brass,[x-d*.147,1.62,z],.128,.008,[0,0,0]);
     sun.add(w.star,honey,[x-d*.147,1.62,z+.01],[.072,.072,.018],[0,0,.19*d]);
     if(front){
       b.rod(ink,[x,1.348,z],[x-d*.43,1.922,z],.013);
       b.ring(sea,[x-d*.292,1.786,z],.066,.012,[0,0,0]);
     }
   }
 }
 for(let i=0;i<=12;i++){
   const t=i*PI/12,x=span*cos(t),y=eave+rise*sin(t);
   b.rod(i%2?sea:pine,[x,y,-.733],[x,y,.81],i===6?.038:i%2?.009:.02);
   if(i<12){
     const a=t+PI/12,u=span*cos(a),v=eave+rise*sin(a);
     p.block(i%3?'#b4ede5':'#a3d9fd',[(x+u)*.5,(y+v)*.5,.032],[Math.hypot(x-u,y-v),.005,1.439],[0,0,Math.atan2(v-y,u-x)]);
   }
 }
 for(const d of [-1,1]){
   const x=d*span;
   p.block('#9fe1dd',[x,.942,.025],[.006,1.19,1.43]);
   for(const y of [.144,.29,d>0?.644:.91,1.514])b.block(pine,[x,y,.022],[.046,.037,1.54]);
   b.block(sea,[x,.174,.02],[.042,.23,1.441]);
   if(d>0){
     // A clear arched light looks east between the two corner posts.
     for(const u of [-.479,.572])post(x,u,1.546,.68);
     for(const radius of [.523,.505]){
       for(let i=0;i<32;i++){
         const at=k=>[x-.022,1.065+.415*sin(k*PI/32),.046+radius*cos(k*PI/32)];
         b.rod(radius>.51?pine:brass,at(i),at(i+1),radius>.51?.017:.006);
       }
     }
     for(const s of [-1,1]){
       for(let j=0;j<3;j++)b.ring(brass,[x,1.395-j*.203,.046+s*.617],.071,.006,[0,PI/2,0]);
       b.rod(brass,[x-.022,.653,.046+s*.495],[x-.022,1.113,.046+s*.495],.006);
     }
     b.block('#aa7146',[x-.049,.661,.036],[.14,.037,1.397]);
     b.block(brass,[x-.121,.654,.036],[.012,.009,1.402]);
     continue;
   }
   for(const z of [-.348,.382])b.block(pine,[x,.907,z],[.022,1.212,.025]);
   for(const z of [-.506,-.151,.199,.56])b.ring(brass,[x,1.356,z],.144,.006,[0,PI/2,0]);
 }
 // Low dado and a fanlight, brass leading around the large sea-facing window.
 const back=-.683;
 for(let j=0;j<22;j++)b.block(j%2?pine:'#326763',[(j-10.5)*.107,.336,back],[.103,.653,.035]);
 for(const y of [.116,.583,.676,1.566])b.block(pine,[0,y,back],[2.38,.042,.068]);
 b.block(brass,[0,.669,back+.034],[2.38,.01,.009]);
 b.block('#ba7944',[0,.703,back+.05],[2.41,.048,.182]);
 p.block('#ade0ec',[0,1.135,back],[2.38,.873,.008]);
 for(const x of [-.861,-.472,.472,.861]){
   b.block(pine,[x,1.133,back],[.027,.884,.04]);
   b.block(brass,[x,1.133,back+.022],[.006,.884,.006]);
 }
 for(const x of [-.665,.665,0]){
   const r=x?.187:.46;
   arc(b,sea,x,1.213,back,r,.338,.012);
   arc(b,brass,x,1.213,back,r-.026,.303,.004);
 }
 arc(b,brass,0,1.573,back,.491,.387,.014);
 for(let j=1;j<12;j++){
   const a=j*PI/12;
   b.rod(sea,[.49*cos(a),1.569+.39*sin(a),back],[1.106*cos(a),1.565+.545*sin(a),back],.01);
 }
 // Finial in the shape of a sprouting sun.
 for(const d of [-1,1])b.ball(jade,[d*.076,2.273,.736],[.106,.037,.032],[0,0,d*.647]);
 b.ring(brass,[0,2.306,.741],.146,.012,[0,0,0]);
 sun.add(w.star,honey,[0,2.319,.741],[.114,.114,.035]);
 const bronze=b.finish({metalness:.237,roughness:.459,emissive:'#216a61',emissiveIntensity:0});
 const glass=p.finish({transparent:true,opacity:.097,depthWrite:false,roughness:.24,emissive:'#50aeb7',emissiveIntensity:0});
 glass.castShadow=false;
 // Glazed terracotta base, patinated rails and paired side lights.
 const apron=craft(root,'Enamel under glass');
 for(const s of [-1,1]){
   for(let i=0;i<9;i++){
     const z=-.627+.165*i;
     apron.block(i%2?'#267273':'#326361',[s*1.209,.168,z],[.029,.216,.155]);
     apron.block(brass,[s*1.226,.17,z],[.012,.046,.046],[.785,0,0]);
   }
   for(const y of [.064,.281])apron.block(brass,[s*1.224,y,.036],[.035,.016,1.495]);
   for(const z of [-.361,.397]){
     sun.ball('#ffd579',[s*1.237,1.362,z],[.045,.083,.045]);
     for(const y of [1.285,1.445])apron.block(brass,[s*1.237,y,z],[.087,.023,.087]);
   }
   for(let i=0;i<=16;i++)sun.ball(i%2?'#ffb059':'#ffe6ad',[s*1.191,1.546-.055*sin(i*PI/4),-.69+i*.089],.011);
 }
 const tiles=apron.finish({emissive:'#266560',emissiveIntensity:0});
 const lights=sun.finish({emissive:'#ffab36',emissiveIntensity:.54});
 // Hand-laid clay tiles, little constellations in the grout.
 b.block(ink,[0,.012,.021],[2.48,.047,1.587]);
 for(let i=-6;i<6;i++)for(let j=-4;j<=4;j++){
   const x=(i+.5)*.201,z=.02+j*.175;
   b.block(['#c27952','#b66347','#ce865b','#bb6f53'][Math.floor(r()*4)],[x,.033,z],[.196,.026,.17]);
   if(i>=-3&&i<3&&j>=0&&j<4){
     b.block(bone,[x,.047,z],[.109,.002,.109],[0,.7854,0]);
     for(let k=0;k<4;k++){
       const a=k*PI/2;
       b.ball(k%2?pine:sea,[x+.03*cos(a),.049,z+.03*sin(a)],[.028,.002,.012],[0,-a,0]);
     }
     b.ball(brass,[x,.05,z],[.011,.002,.011]);
   }
 }
 b.block('#87432f',[0,.025,.841],[2.484,.102,.07]);
 for(const y of [.014,.068])b.block(brass,[0,y,.878],[2.46,.008,.006]);
 b.finish();
 return k=>{
   bronze.material.emissiveIntensity=.032+.343*k;
   glass.material.emissiveIntensity=.085+.466*k;
   glass.material.opacity=.096+.046*k;
   lights.material.emissiveIntensity=.266+1.749*k;
   tiles.material.emissiveIntensity=.034+.284*k;
 };
}
