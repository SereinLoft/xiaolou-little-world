'use strict'
;(()=>{
const {T,V,C,group,rod,ring,box,mesh,cyl,oval,small,rock,lit,triangles,glow,texture,plate,put,rope,live,flatten,paint,heat,clockU,avoid}=IslandKit;
const {lights,lamps,beams,waves,stampWhale,house,tower,postbox,bouquet,tree,lamp,ink,oak,birch,milk,tile,brass,clay,pine,iron,red}=IslandVillage;
const pi=PI;let I,waterU,fireflies=[],glassSprites=[],vanes=[];
function water(p,d,night){
 let shelf=new Uint8Array(512*512);
 for(let i=0;i<512;i++)for(let j=0;j<512;j++)shelf[i*512+j]=Math.round(255*clamp(.785+d.shore((j-256)/5.12,(i-256)/5.12)/24))
 let ct=new T.DataTexture(shelf,512,512,T.RedFormat);ct.magFilter=ct.minFilter=T.LinearFilter;ct.needsUpdate=true
 waterU={night:heat,shelf:{value:ct},t:clockU,dusk:{value:0},mist:{value:0},rain:{value:0},moon:{value:V(-.46,.5,.77)}};let sh=new T.ShaderMaterial({uniforms:waterU,
 vertexShader:`varying vec3 v;void main(){vec4 q=modelMatrix*vec4(position,1.);v=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:`varying vec3 v;uniform float night,t,dusk,mist,rain;uniform vec3 moon;uniform sampler2D shelf;
 float hash(vec2 p){vec3 t=fract(p.xyx*.1031);t+=dot(t,t.yzx+33.33);return fract((t.x+t.y)*t.z);}
 float noise(vec2 p){vec2 h=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(hash(h),hash(h+vec2(1,0)),q.x),mix(hash(h+vec2(0,1)),hash(h+vec2(1)),q.x),q.y);}
 void main(){
 float r=distance(cameraPosition,v);vec2 st=v.xz+vec2(.082*sin(t*1.93+v.z*.92),.171*sin(t*1.27+v.x*.65));
 float n=noise(st*vec2(.63,2.65)+t*.291)+.45*noise(st*vec2(1.02,7.2)-t*.41);
 float l=noise(st*vec2(.21,1.3)+t*.14);float s=noise(st*.14);
 vec3 c=mix(vec3(.07,.62,.695),vec3(.27,.87,.79),s*.9+.24*l);
 c=mix(c,vec3(.052,.54,.7),smoothstep(8.,40.,r));
 c=mix(c,vec3(.53,.802,.872),smoothstep(54.,163.,r));
 float glint=smoothstep(1.03,1.13,n+.07*l);float line=smoothstep(.82,.91,l+.08*n);
 float dist=(texture2D(shelf,st*.01+.50098).r-.785)*24.;
 float sand=smoothstep(-12.,.35,dist+1.54*s);
 c=mix(c,vec3(.145,.792,.755)+vec3(.245,.118,.066)*s,sand*.89);
 float spume=abs(dist+.42-.38*n-.19*sin(st.x*3.4+st.y));
 float wave=abs(dist+1.986-1.3*l-.34*n);
 float rim=1.-smoothstep(.075,.441,spume);
 rim+=.83*(1.-smoothstep(.044,.21,wave))*smoothstep(.18,.53,n);
 c=mix(c,vec3(.94,1.,.95),clamp(rim,0.,1.));
 c+=vec3(.45,.30,.19)*(glint*.684+line*.32+.066*n)*(1.-.78*smoothstep(35.,110.,r));
 float align=dot(normalize(v.xz-cameraPosition.xz),normalize(moon.xz));float m=exp(-sqrt(max(0.,1.-align))*(15.+4.*l));
 c=mix(c,vec3(.48,.49,.64)+s*vec3(.2,.1,.04)+vec3(.87,.5,.17)*(glint*.45+.56*m+line*.38),dusk);
 c=mix(c,vec3(.22,.54,.61)+n*.067,rain*.72);
 vec3 deep=mix(vec3(.065,.197,.315),vec3(.14,.37,.52),smoothstep(12.,152.,r));
 deep+=vec3(.48,.71,.86)*(m*(.27+l*.23+glint*.68+.72*line)+glint*.091+line*.063+.03*n);
 c=mix(c,deep,night);c=mix(c,vec3(.75,.826,.845),mist*smoothstep(1.,24.,r));
 gl_FragColor=vec4(pow(c,vec3(2.2)),1.);}`});
 let sea=I.groups.water=mesh(p,sh,new T.PlaneGeometry(700,700),0,0,0);sea.rotation.x=-pi/2;sea.castShadow=false;sea.renderOrder=-5
}
function terrain(p,d,night){
 const pos=[],col=[],idx=[],ts=237,sk=night?0x527954:0x8fc56a;
 for(let i=0;i<=ts;i++)for(let j=0;j<=ts;j++){
   let x=j*.3-35.4,z=i*.3-34.8,n=pos.length/3,e=d.shore(x,z),y=IslandMap.bank(x,z),t=gap([x,z],d.beach);
   let m=warp(.46*x,.56*z),a=smoothSlope(x,z);
   function smoothSlope(x,z){return abs(d.bank(x+.32,z)-y)+abs(d.bank(x,z+.32)-y)}
   let c=C(0x76ae53).lerp(C(sk),S(-1.57,1.56,m)).lerp(C(0x306c54),S(.19,.57,a)*.97);
   if(t<10)c.lerp(C(0xffe2a7),S(10.3,7,t)*S(6.6,3,e));
   if(d.k===1&&t<7.83)c.lerp(C(0xffe8b7),.86);if(t>8)c.lerp(C(0x7c8781),S(2.07,.4,e));
   c.multiplyScalar(.98+.04*sin(x*3.16+z*.8)+rand(-.018,.018));
   pos.push(x,y,z);col.push(c.r,c.g,c.b);
   if(i*j>0)idx.push(n-ts-2,n-1,n,n-ts-2,n,n-ts-1)
 }
 triangles(p,pos,col,idx);
 const stones=[0x698081,0x9b9c87,0x778b82,0x7d877c,0xb3a38a];
 for(let i=0;i<1980;i++){
  let x=rand(-32,32),z=rand(-27,24),s=d.shore(x,z);if(avoid(x,z,1.67)||s< -1.8||s>2.3||gap([x,z],d.beach)<8.5||abs(x-d.pier[0])<3.4&&z>specs[d.k].lane[1])continue;
  let l=rand(.59,1.8);let o=oval(p,pick(stones),x,-.236+max(0,s)*.42,z,l,rand(.6,1.43),rand(.55,1.61),rock);o.rotation.set(rand(-.32,.26),rand(-pi,pi),.21)
 }
 for(let i=0;i<2300;i++){
  let x=rand(-33,33),z=rand(-24,30),s=d.shore(x,z);
  if(avoid(x,z,.59)||s< -3.2||s>.8||abs(d.pier[0]-x)<3)continue;
  oval(p,lit(0xc8ffef),x,.017,z,rand(.13,.817),.016,rand(.038,.156),small).castShadow=false;
 }
}
function bannering(g,a,b,number,k){
 const at=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)-.47*4*t*(1-t),mix(a[2],b[2],t)];
 rope(g,0x534434,[0,.25,.5,.75,1].map(at),.012)
 const flags=[0xf26b45,0xffc244,0xfff5df,0x289b9b,0xffe9c1,0x4886a1];
 for(let i=1;i<=number;i++){
  let t=i/(number+1),q=at(t),l=at(t-.29/number),r=at(t+.29/number);
  let mat=new T.MeshLambertMaterial({color:flags[(i+k)%flags.length],side:T.DoubleSide})
  triangles(g,[...l,...r,q[0]+.13,q[1]-.354,q[2]+.08],null,[0,1,2],mat);
 }
}
function pier(p,d){
 let [x,z]=d.pier,far=d.lane(0,8.75)[1]-1.65,len=z-far+.85,center=z+.85-len/2;
 const g=group(p,x,0,center),h=1.11;
 box(g,0x725949,0,h-.201,0,4.29,.313,len+.12)
 for(let j=0;j<len;j+=.276)box(g,pick([0xc88655,0xca9061,0xc28754,0xd49d69]),0,h-.047,len/2-j,4.4,.139,.262)
 for(let side of [-1,1]){
  const pts=[];
  for(let j=0;j<5;j++){
   let v=(j-2)*len*.239;pts.push([2.08*side,1.98,v]);
   cyl(g,0x7d5140,2.12*side,.812,v,.16,2.65);
   cyl(g,milk,2.12*side,2.094,v,.17,.155);
   for(let k=0;k<3;k++)ring(g,0xe6c08d,2.12*side,1.81+k*.06,v,.169,.031,pi/2)
   if(j>0&&j!==2&&!(side===1&&j===4))rope(g,0xd5ad75,[pts[j-1],[2.12*side,1.69,v-len*.1195],pts[j]],.044)
  }
 }
 const bu=group(g,-1.78,1.637,len*.105,.688);
 ring(bu,0xf35a2d,0,0,0,.394,.104)
 for(let j=0;j<4;j++){let t=j*pi/2+.74;const o=mesh(bu,milk,new T.TorusGeometry(.394,.107,10,7,.46));o.rotation.z=t}
 const batten=group(g,2.097,1.13,-len*.164,-.147);
 box(batten,oak,0,1.24,-.124,.139,2.51,.16);
 box(batten,ink,0,2,0,2.127,.731,.132);
 plate(batten,' 星 島 | H O S H I J I M A ',0,2,.071,2.061,.679)
 box(batten,birch,0,1.483,0,1.4,.318,.155);
 plate(batten,'19:40   ·   No. 0007',0,1.483,.095,1.34,.285,'#f7e5bc','#274555')
 let sl=group(p,d.shelter[0],1.18,d.shelter[1],d.k===1?.46:-.14);
 box(sl,0xaaa993,0,-.65,0,4.55,1.326,2.8)
 box(sl,0xffebb8,0,1.22,-1.07,4.15,2.42,.123)
 for(let s of [-1,1]){
  for(let t of [-1,1])box(sl,0x26605c,s*2.02,1.324,t*1.06,.18,2.65,.18);
  box(sl,d.k===1?0x34978e:0xca4934,0,2.84,s*.785,4.96,.173,1.733,0,s*.352)
 }
 plate(sl,'星 島  →  汐 見 港|09:15     13:40     18:00|20:10     21:40     22:55',.83,1.43,-.998,1.62,1.05,'#fff5d4','#20535b')
 box(sl,oak,0,.356,-.517,3.8,.127,.61);
 for(let x of [-1.46,1.46])box(sl,ink,x,.18,-.542,.13,.37,.5);
 plate(sl,'待 合 所',-.85,1.65,-.992,1.231,.471,'#255557','#fff4bf');
 lamp(sl,-1.84,0,1.41,pi,false);
}
function street(p,d,close){
 let g=group(p,specs[d.k].lane[0],0,specs[d.k].lane[1],d.r),h=d.height,angle=Math.atan(h(-1)-h(0));
 const side=k=>k===1?1.84:2.31,jX=side(d.k);
 box(g,0xb2a38c,0,h(0)-.16,0,4.94,.36,18.4,0,angle);
 for(let j=-16;j<17;j++)for(let i=-2;i<3;i++){
  let z=j*.548,x=i*.97+(j%2)*.16;
  box(g,pick([0xe4cca7,0xe1c6a0,0xeed7ae,0xf0d9b3,0xe7cea7,0xe9d5b3]),x,h(z)+.023,z,.964,.047,.544,0,angle)
 }
 for(let s of [-1,1]){
  for(let j=-9;j<10;j++){
   let x=s===1?jX:-2.15,z=j*.982;
   box(g,0xd8c297,x,h(z)+.07,z,.249,.164,.971,0,angle);
   box(g,0xb5a493,x-s*.17,h(z)+.044,z,.094,.011,.953,0,angle)
  }
 }
 if(d.k===1){
  box(g,0x8b9286,2.06,h(0)-1.62,0,.41,3.57,18.44,0,angle)
  for(let j=-6;j<=6;j++)box(g,iron,1.99,h(j*1.482)+.553,j*1.482,.096,.921,.098)
  for(let a of [.469,.896])box(g,a>.8?oak:iron,1.981,h(0)+a,0,.097,.092,18.31,0,angle)
 }
 for(let [x,z,rot,w,dep,i] of d.homes){
  rs=5541+i*701+d.k*78;if(i>0)house(g,x,h(z)+.114,z,rot,w,dep,i,false,close,d.k)
  else {
   let u=group(g,x,h(z)+.114,z,rot);
   box(u,0x9c9585,0,-.607,0,w+.07,1.24,dep+.083);
   I.groups.shop=put(u,makeShop(d.k))
   put(u,new T.PointLight(0xffbb6a,3.75,4.21,1.38),-.538,2.091,2.82);
   put(u,new T.PointLight(0xffb767,2.67,4.03,1.52),2.13,1.71,2.44);
  }
 }
 postbox(g,-1.96,h(3.18)+.107,3.18,.573)
 for(let [x,z] of [[-2.14,-3.5],[2.08,7.77],[-2.07,8.55],[1.93,-5.95]])lamp(g,x,h(z),z,x>0?pi:0,false)
 if(close){
  for(let [x,z] of [[-2.22,2.71],[-2.23,2.45],[-2.2,-2.1],[-2.06,-2.75],[2.01,-4.41],[2.03,-3.85],[-2,4.69],[-2,5.08],[2,1.65],[2.01,1.17]])if(!(d.k===1&&x>0))bouquet(g,x,h(z)+.127,z,rand(.186,.328))
 }
 for(let z of [2.57,-4.76]){
  if(d.k!==1)bannering(g,[-2.91,h(z)+3.97,z+.42],[2.88,h(z)+4.28,z-1.29],10,d.k)
 }
 for(let i=0;i<3;i++){
   let x=1.9+.19*i,m=5.6+.25*i;
   let pts=[[x,h(8)+m,8.63],[x+.08,h(.4)+m-.46,.4],[x,h(-7)+m,-7.1]];
   rope(g,0x324a51,pts,.011)
 }
 for(let z of [8.61,-7.1]){
   cyl(g,0x786850,2.12,h(z)+3.05,z,.089,6.17,.076);
   box(g,ink,2.12,h(z)+5.825,z,1.26,.088,.084)
 }
}
function summit(p,d,night){
 let a=group(p,d.crest[0],d.h,d.crest[1],d.az)
 const u=I.glasshouse=live(put(a,makeGlasshouse(d.k,true),3.92,0,-.72,-.59))
 I.groups.summit=a
 box(a,0x586460,3.92,-.35,-.72,4.86,.692,3.8,u.rotation.y)
 put(a,makeStarBench(d.k,night),-2.9,0,-1.25,pi-.23)
 
 const amber=new T.PointLight(0xffb25a,5.4,5.6,1.75)
 put(a,amber,3.03,1.3,.25)
 const a1=new T.PointLight(0xffac4a,2.38,3.1,1.68);put(a,a1,-4.37,.643,-.36);
 const stonePos=[[-.86,4.91],[-.78,4.18],[-.54,3.53],[-.15,2.85],[.49,2.44],[1.29,2.13],[2.05,1.88],[2.47,1.426]];
 for(let [x,z] of stonePos){
   let o=oval(a,pick([0x8d9589,0xc4b792,0xb3b39b]),x,.003,z,.521,.017,.41,rock);o.rotation.y=rand(-1,1)
 }
 for(let [x,z] of [[-4.37,-.36],[1.74,.83],[4.27,2.29]])lamp(a,x,.04,z,0,true,true)
 let ln=group(a,-1.6,.068,.05);
 cyl(ln,iron,0,.06,0,.152,.1,.125);
 cyl(ln,lit(0xffda8b),0,.232,0,.103,.248,.097);
 cyl(ln,oak,0,.38,0,.153,.091,.08);
 ring(ln,brass,0,.478,0,.092,.014);
 glow(ln,0,.239,.14,1.6,0xffa13b,.69)
 const light=new T.PointLight(0xffb051,1.82,2.53,1.85);put(ln,light,0,.34,.083)
 const flowers=[],colors=[],ind=[],petals=[],pc=[],pii=[];
 let grassColor=[0x3e805e,0x61a581,0x438f6a,0x80b558,0x4e937a,0x8dc679].map(C);
 const blossoms=[[0xfff6d6,0xffdab9,0xf9ecbf],[0x92c7f9,0xb3c6ff,0xe7eeff],[0xffa7ab,0xffd1a9,0xfff5d2]][d.k].map(C);
 function blade(x,y,z,h,bend,r,c){
   const n=flowers.length/3;flowers.push(x-r,y,z,x+r,y,z,x+bend,y+h,z+.031);
   [c.clone().multiplyScalar(.43),c.clone().multiplyScalar(.42),c].forEach(k=>colors.push(k.r,k.g,k.b));ind.push(n,n+1,n+2)
 }
 function flower(x,y,z,r,c){
   const n=petals.length/3,v=rand(.37,1);
   petals.push(x,y,z);pc.push(.96,.59,.22)
   for(let i=0;i<12;i++){
    let t=i*pi/6,q=i%2===0?r*.37:r;
    petals.push(x+q*cos(t),y+q*sin(t)*v+.008,z-q*sin(t)*.83);
    pc.push(c.r,c.g,c.b);pii.push(n,n+i+1,n+(i+1)%12+1)
   }
 }
 for(let i=0;i<16300;i++){
   let x=rand(-7,6),z=rand(-5.36,5.21);
   if(hypot(x-3.92,z+.72)<2.81||hypot(x-.2,z+.68)<.81||stonePos.some(([a,b])=>hypot((x-a)*.75,z-b)<.34))continue;
   let [wx,wz]=d.high(x,z),y=IslandMap.bank(wx,wz)-d.h,patch=S(-1.5,1.26,warp(x*1.3,z*1.3));
   let h=rand(.06,.162)*(.76+patch*1.56);if(z>1.6)h*=1.16;
   const trimmed=IslandMap.roadDistance(wx,wz)<.721;
   if(trimmed)h*=.1;
   if(hypot(x-3.92,z+.72)<3.4&&x>1.2&&z<1.27)h*=.05;
   if(z<-.3&&z>-2.25&&abs(x+2.9)<1.3)h*=.27;
   let bend=rand(-.051,.121)+.052*cos(z*1.6+x*.72);
   let c=pick(grassColor),thickness=rand(.008,.029);
   if(!trimmed)blade(x,y-.05,z,h+.05,bend,thickness,c);
   if(rand()<.031+patch*.029){
    let size=rand(.022,.059);
    if(trimmed){pick(blossoms);rand();continue}
    blade(x,y-.026,z,h*1.21+.026,bend,.007,c);flower(x+bend,y+h*1.21,z+.03,size,pick(blossoms))
   }
 }
 triangles(a,flowers,colors,ind);triangles(a,petals,pc,pii,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x38394a}))
 for(let j=0;j<36;j++){
  let x=rand(-6.4,5),z=rand(-3.8,3.4);
  if(x>1&&z<1.6)continue;
  const y=rand(.27,1.18),r=rand(.009,.019);
  let b=live(group(a,x,y,z));fireflies.push({b,x,y,z,j});oval(b,lit(0xffed99),0,0,0,r,r,r,small);glow(b,0,0,0,r*17,0xffe58d,.61)
 }
 {
  for(let j=0;j<4;j++)tree(a,-6+j*.49,-.3,-3+.34*j,.67,true,true)
  tree(a,-6.76,-.23,.14,1.74,true);
  let l=group(a,-4.67,0,-2.1);
  cyl(l,0x873e30,0,1.29,0,.043,2.61);rod(l,0x994034,[-.31,2.45,0],[.762,2.45,0],.048)
  for(let i=0;i<3;i++){
   let x=i*.283,h=2.21-i*.13;rod(l,brass,[x,h-.147,0],[x,2.46,0],.009);
   oval(l,lit(0xffc387),x,h,0,.084,.086,.089);let bell=live(group(l,x,h-.065,0));vanes.push(bell);box(bell,0xf4d5a9,0,-.18,0,.082,.19,.019,.26,.14,-.21);glow(l,x,h,0,.619,0xff8846,.55)
  }
 }
 // Far shore beyond the moon path.
 let port=I.groups.harbor=group(p,-10.4,0,81.32,pi)
 for(let j=0;j<46;j++){
  let x=(j-22)*1.25,scale=1+4.8*S(33,0,abs(x+6))+.41*cos(x*.47)+.4*sin(x*.27);
  oval(port,0x25465b,x,.08,-5,4.47,scale,4.84,rock)
 }
 // The quay is read mostly in silhouette, with fish sheds stepping up the slope.
 let rr=rs;
 for(let j=0;j<24;j++){rand();rand();rand();rand()}
 const afterWindows=rs;rs=rr;
 for(let j=0;j<17;j++){
   let x=-21.62+j*2.586,h=rand(2.32,4.22),z=rand(1.92,3.26),w=rand(2.16,2.81);
   let shed=group(port,x,.13,z),roof=pick([0x365367,0x894840,0x725464,0x487080]);
   box(shed,pick([0x869087,0x879691,0x697f8a,0x567683]),0,h*.5,0,w,h,3.16);
   box(shed,ink,0,h-.784,1.592,w*.746,.712,.062);
   for(let s of [-1,1]){
    box(shed,roof,s*w*.254,h+.262,0,w*.67,.126,3.47,0,0,-s*.421);
    box(shed,lit(j%5?0xffd790:0xffdaaa),s*.386,h-.784,1.642,.633,.53,.066);
    box(shed,iron,s*.386,h-.784,1.684,.04,.546,.023);
   }
   box(shed,ink,w*.224,h+.677,-.473,.341,1.152,.314);
   if(h>3.1)box(shed,pine,-.23,.882,1.622,.965,1.746,.072);
   glow(shed,0,h-.781,1.729,2.384,0xffaf52,.51)
 }
 rs=afterWindows;
 tower(port,[-17.9,11],.25,true,.7);glow(port,-17.9,7.04,10,5.3,0xffdf8d,.9);
 box(port,0x8a948d,0,.15,6,46,1.4,2.86)
 for(let x=-20;x<21;x+=4)lamp(port,x,.86,5,0,true)
 // A moored fishing boat against the breakwater.
 let skiff=group(port,-9.65,0,9.01,1.51);oval(skiff,milk,0,.43,0,1.21,.77,3.56);box(skiff,0x257489,0,1.19,.41,1.92,1.32,2.07);box(skiff,milk,0,1.96,.41,2.24,.17,2.4);cyl(skiff,iron,.1,2.4,.1,.056,3.2)
 box(skiff,ink,0,1.676,.41,1.984,.465,2.137);
 box(skiff,milk,0,1.361,.41,1.981,.328,2.1);
 for(let s of [-1,1]){
  for(let r of [-.461,.148,.882])box(skiff,lit(0xffd790),s*1.002,1.669,r,.053,.312,.466);
  for(let r of [-1.49,.16,1.7])ring(skiff,ink,s*1.118,.727,r,.207,.074,0,pi/2);
  rod(skiff,ink,[s*.916,.96,1.4],[s*.545,1.387,2.61],.044);
 }
 box(skiff,tile,0,2.066,.443,2.33,.097,2.42);
 box(skiff,ink,.05,3.593,.14,1.71,.066,.068);oval(skiff,lit(0xffda8c),.1,4.037,.12,.077);
 for(let j=0;j<18;j++){let x=-21+j*2.47;box(port,ink,x,.307,7.442,.191,1.38,.178);box(port,milk,x,1.036,7.43,.237,.118,.225)}
 box(port,iron,-15.86,.44,9.14,4.63,.75,1.56)

}
function scenery(p,d,night,kind){
 rs=9116+23*d.k;terrain(p,d,night);water(p,d,night);
 
 tower(p,d.lh,d.bank(...d.lh),false)
 street(p,d,true);pier(p,d);summit(p,d,true)
 IslandMap.buildPaths(p)
 // Brass lanterns at both ends and the summit of the red arch.
 const yaw=atan2(7.6,-6.8);
 for(let s of [-1,1])for(let i of [0,.5,1]){
   const [x,z]=tr([mix(-1.4,6.2,i),mix(1.9,-4.9,i)],yaw,[s,0]),h=4.42+.66*sin(i*pi);
   let lantern=group(p,x,h,z,yaw);
   cyl(lantern,ink,0,.029,0,.15,.071,.144,8);
   cyl(lantern,lit(0xffda8c),0,.183,0,.124,.256,.135,8);
   for(let k=0;k<4;k++){let a=k*pi/2+pi/4;box(lantern,iron,.126*cos(a),.177,.126*sin(a),.016,.266,.016)}
   cyl(lantern,ink,0,.347,0,.184,.131,.04,8);oval(lantern,brass,0,.416,0,.039)
   glow(lantern,0,.17,0,1.69,0xffaf48,.71);
   if(s===-1)put(lantern,new T.PointLight(0xffa158,1.56,3.92,1.7),.197,.15,0)
 }
 rs=815+d.k*55;let sites=d.others;
 for(let i=0;i<sites.length;i++){
   const [x,z]=sites[i];house(p,x,d.bank(x,z)+.02,z,rand(-.51,.51),rand(3.26,4.28),rand(3.06,4.55),i%5,false,false,d.k)
 }
 details(p,d,kind);rs=1528+d.k*57+(I.seed-1)*131;for(let i=0;i<427;i++){
  let x=rand(-30,29),z=rand(-26,19),q=[x,z],[a,b]=d.local(q),e=d.shore(x,z),dist=gap(q,d.crest);
  if(e<2.42||dist<8.27||abs(a)<7.8&&abs(b)<11||gap(q,d.beach)<8.71||gap(q,d.lh)<3||gap(q,d.shelter)<3||sites.some(u=>gap(q,u)<2.65)||d.stair.some(u=>gap(q,u)<2.75))continue;
  if(z>specs[d.k].lane[1]&&abs(x-d.pier[0])<5.35)continue;
  if(d.k===1&&a>0&&a<14.1&&abs(b)<10)continue;
  if(d.k===2&&gap(q,[3,-2])<6)continue;
  if(d.upper(q)[1]<-2&&Math.abs(d.upper(q)[0])<6&&dist<15)continue;
  tree(p,x,d.bank(x,z)-.23,z,rand(.82,2.06),false,rand()<.215)
 }
 for(let i=0;i<64;i++){
  let x=rand(-24.5,28),z=rand(-12.75,18.75),q=[x,z],[a,b]=d.local(q);
  if(d.shore(x,z)<1.79||gap(q,d.crest)<6.32||abs(a)<6.41&&abs(b)<10||gap(q,d.beach)<6||gap(q,d.shelter)<2.45||gap(q,d.lh)<2.4)continue;
  if(z>specs[d.k].lane[1]&&abs(x-d.pier[0])<3.46)continue;
  tree(p,x,d.bank(x,z)-.12,z,rand(.45,1.11),false,true)
 }
}
function details(p,d,kind){
 const route=d.stair,k=d.k,n=kind==='street';
 let z1=d.lane(0,8.73)[1];
 // Hydrangeas on the hill, around the stonework and at the foot of the beacon.
 function shrub(x,z,sz){if(avoid(x,z,sz*1.11))return;
   let y=d.bank(x,z);
   tree(p,x,y-.19,z,sz,false,true);
   for(let i=0;i<8;i++){
    let a=rand(-pi,pi),r=rand(.3,.88)*sz;
    let c=pick([0x739ae6,0xa39aed,0x92caf1,0xeee6ff,0xe7b0d7]);
    let g=group(p,x+cos(a)*r,y+(.64+rand(-.11,.18))*sz,z+sin(a)*r);
    for(let j=0;j<6;j++)oval(g,j===2?milk:c,sz*.127*cos(j*2.42),sz*rand(-.07,.13),sz*.127*sin(j*2.42),sz*.118,sz*.12,sz*.14,small)
   }
 }
 for(let [u,v] of [[-2.12,-8.47],[1.97,-8.27],[-2.04,-9.66],[2.42,-9.91],[-2.62,8.35]]){
   if(k===2&&v<0&&u>0)continue;
   shrub(...d.lane(u,v),rand(.69,.94))
 }
 for(let [x,z] of [[[1.69,-2.53],[-8.1,-3.78],[-.48,-4],[-1.2,-3.2],[-17.7,9.2],[3.74,14.21]],[[1,-3.7],[-3,-3.78],[-21.62,14.04],[-23,13.62],[6,-1.83],[15,2.91]],[[1.92,4.2],[2.32,5.1],[12,-4.3],[11.53,-3.62],[-15.42,15.11],[-16.07,15.72]]][k])shrub(x,z,rand(.71,1.11));
 for(let i=0;i<8;i++){
   let [x,z]=tr(d.lh,0,[cos(i*.78)*3.31,sin(i*.78)*2.36]);if(z>d.lh[1]&&abs(x-d.lh[0])<1.55)continue;
   shrub(x,z,rand(.52,.81))
 }
 for(let j=0;j<3;j++)for(let s of [-1,1]){
  let [x,z]=d.stair[j], [u,v]=d.stair[j+1],ang=atan2(u-x,v-z)
  for(let f of [.153,.42,.75])shrub(...tr([mix(x,u,f),mix(z,v,f)],ang,[s*1.89,0]),.673)
 }
 // Low wooden planters and a handmade board at the top of the slope.
 let g=group(p,...[specs[k].lane[0],0,specs[k].lane[1],d.r]);
 let sign=group(g,k===2?-1.59:1.484,d.height(-7.31),-7.31,-.27);
 cyl(sign,0x6a4431,0,.948,-.079,.069,2.03)
 for(let [i,t,c] of [[0,'星 見 台  ↗',0x266661],[1,'白 砂 浜  →',0x926333]]){
  box(sign,c,0,1.69-i*.36,0,1.394,.306,.09);
  plate(sign,t,0,1.69-i*.36,.053,1.34,.26,i?'#bd6740':'#347b76','#ffedbf')
 }
 // Roof-side fibres, bell and a short wind sock over the landing.
 const [x,z]=d.pier;let pylon=group(p,x+2.12,1.17,z-(z-z1+2.5)*.634);
 cyl(pylon,0x6c4c35,0,1.89,0,.054,3.78);oval(pylon,brass,0,3.78,0,.083)
 const tex=texture(444,286,(a,w,h)=>{
  a.fillStyle=['#177a7e','#cc552d','#334e75'][k];a.fillRect(0,0,w,h);
  a.strokeStyle='#ffe2a5';a.lineWidth=6;a.strokeRect(14,12,w-28,h-24);
  stampWhale(a,226,163,137,'#fff7d8')
 })
 const vg=new T.PlaneGeometry(1.42,.895,14,4),pts=vg.attributes.position;
 for(let i=0;i<pts.count;i++){
  let x=pts.getX(i)+.71,y=pts.getY(i);
  pts.setXYZ(i,x,y-.174*x+.064*x*sin(6.2*x+y),.165*sin(5.5*x+y*.44)*x)
 }
 vg.computeVertexNormals();
 mesh(pylon,new T.MeshLambertMaterial({map:tex,side:T.DoubleSide}),vg,0,3.226,0,-.256);
 // Additional low walls and red tile ridges make the gable silhouettes less monolithic.
 for(let [u,v,ry,w,l,i] of d.homes){
  if(!i)continue;
  let e=group(g,u,d.height(v)+.114,v,ry),b=group(e,w*.5,0,0,pi*.5);
  if(u>0)b=group(e,-w*.5,0,0,-pi*.5)
  for(let s of [-1,1]){
   let xx=s*l*.23;
   box(b,0x956048,xx,.817,.174,1.25,.194,.294);
   for(let j=0;j<16;j++){
    let ax=xx+rand(-.6,.6);oval(b,pick([0x6ea148,0x2c8548]),ax,.966,.207,.148,.122,.146,small);
    if(j%2===0)oval(b,pick([0xf5573c,0xffbe4e,0xfff6c8]),ax,rand(1.04,1.151),.206,.086,.087,.098,small)
   }
  }
 }
 // Red-and-ivory canvas on the beach, with a path leading down from the pier.
 const beach=d.beach;
 for(let [j,q] of ([[[10.1,12.46],[16,11.87]],[[9.5,-.47],[13.68,.716]],[[8.62,14.29],[14.82,13.76]]][k]).entries()){
  const [x,z]=q,y=d.bank(x,z);
  let g=group(p,x,y,z,.142+j*.156);
  cyl(g,0xd7a56c,0,.857,0,.036,2.15)
  for(let m=0;m<12;m++){
   let l=m*pi/6,r=(m+1)*pi/6;
   let material=new T.MeshLambertMaterial({side:T.DoubleSide,color:m%2===1?milk:j===0?0xf36643:0x2c9ea1});
   triangles(g,[0,2.14,0,cos(l)*1.14,1.708,sin(l)*1.14,cos(r)*1.14,1.708,sin(r)*1.14,cos(l)*1.14,1.59,sin(l)*1.14,cos(r)*1.14,1.59,sin(r)*1.14],null,[0,1,2,1,2,3,3,2,4],material)
  }
  oval(g,brass,0,2.14,0,.079);
  for(let s of [-1,1]){
   box(g,0xb87047,s*.516,.219,.12,.568,.118,1.137)
   box(g,0xfff3df,s*.516,.43,-.384,.57,.777,.103,0,-.394)
   for(let t of [-1,1])box(g,oak,s*.516,.111,.098+t*.45,.45,.32,.074)
  }
 }
}

function build(i){
 I=i;IslandVillage.init(I)
 const p=I.groups.ground=group(I.scene);
 scenery(p,I.layout,false,'street');
 I.life=IslandLife.create(I,p)
 for(let l of p.children){if(l.isLight)l.matrixAutoUpdate=true}
 p.traverse(o=>{if(o.isPointLight)lights.push([o,o.intensity]);if(o.isSprite)glassSprites.push([o,o.material.opacity])})
 flatten(p)
 return function paintTime(t,s){
  let power=clamp(s.night+.52*s.dusk+s.rain*.23);
  I.glasshouse.setNight(power);heat.value=power;clockU.value=t;
  for(let k of ['rain','mist','dusk'])waterU[k].value=s[k]||0;
  waterU.moon.value.copy(I.sky.direction('moon'))
  for(let [k,m] of lamps)m.emissiveIntensity=power*(k===0xffedaf?2.14:1.38);
  for(let [l,v] of lights)l.intensity=v*power
  for(let [o,v] of glassSprites){o.material.opacity=v*power;o.visible=power>.012}
  for(let {axis,scale} of beams){axis.visible=power>.04;axis.rotation.y=t*(scale<1?.643:.81)+(scale<1?1.56:0)}
  for(let {b,x,y,z,j} of fireflies){b.visible=s.night>.3;b.position.set(x+.237*sin(j+t*.74),y+.119*sin(j*2.7+t*1.36),z+.19*cos(.56*t+j));b.scale.setScalar(s.night*(.76+.23*cos(j+t*2.71)))}
  vanes.forEach((o,j)=>{o.rotation.set(.28*sin(t*3.3+j),.3,-.24+.21*cos(2.1*t+j*.8))})
  I.life.update(t,s)
 }
}
globalThis.IslandBuild=build
})();
