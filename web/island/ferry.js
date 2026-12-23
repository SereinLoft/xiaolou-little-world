'use strict';
;(()=>{
 const {sin,cos,atan2,PI,min,max,abs}=Math;
 const clamp=p=>min(1,max(0,p)),smooth=p=>clamp(p)**2*(3-2*clamp(p));
 const D=1.1325;
 // +Z is the bow. On her return trip the launch first backs clear
 // of the pier before turning; the berth transform is identical both ways.
 function pose(p=1,returning=false){
   const u=clamp(Number(p)||0),a=returning?1-u:u;
   const t=a<.88?a/.94:1-(1-a)**2/(.24*.94);
   const x=-5+2.68*smooth(t)+2.85*sin(PI*t)**2,z=68-40.65*t;
   const turn=returning?smooth((u-.239)/.256):0;
   const dx=16.08*t*(1-t)+2.85*PI*sin(2*PI*t);
   const yaw=PI-atan2(dx,40.65)+turn*PI;
   const envelope=smooth((1-a)/.125)*smooth(a/.071);
   return {pos:[x,.045*envelope*sin(141*a),z],yaw,
     roll:envelope*(.018*sin(138*a)-.011*cos(97*a)+.032*sin(PI*turn)),
     pitch:envelope*(.011*sin(106*a)+.005*cos(52*a))};
 }
 function installFerry(I){
   if(I.ferry)return I.ferry;
   const T=THREE,{V,group,rod,ring,box,mesh,cyl,oval,triangles,texture,plate,rope,flatten}=IslandKit;
   const body=group(I.scene),h=group(body),lamps=[];
   body.name='星島丸';(I.groups??={}).ferry=body;
   const ink=0x244457,navy=0x1d5060,blue=0x247f88,sea=0x59a69e,cream=0xfff4dc,white=0xf7fcf6,
     wood=0xb27042,copper=0xdc8d4e,red=0xdc482e,brass=0xf3b851,silver=0xabc4c4;
   const stations=[[-4.62,1.223,0],[-4.23,1.464,.016],[-3.62,1.612,.02],[-2.18,1.668,0],[0,1.67,0],[1.76,1.649,.001],[2.72,1.519,.025],[3.55,1.18,.064],[4.23,.689,.122],[4.867,.03,.221]];
   const cross=[[-.51,.571],[-.136,.886],[.068,.925],[.242,.962],[.308,.969],[.792,1],[.874,1.017],[1.071,1.004],[1.127,.998]];
   const paint=[0x23464c,0x256777,0xcc563e,cream,blue,ink,cream,wood];
   function vertex(i,j,s){
     const [z,r,k]=stations[i],[y,u]=cross[j];return [s*r*u,y+k,z];
   }
   const panel=(a,b,c,d,color)=>triangles(h,[...a,...b,...c,...d],null,[0,1,2,0,2,3],new T.MeshLambertMaterial({color,side:T.DoubleSide}));
   for(let i=1;i<stations.length;i++){
     for(let j=0;j<cross.length-1;j++)for(const s of [-1,1])
       panel(vertex(i-1,j,s),vertex(i,j,s),vertex(i,j+1,s),vertex(i-1,j+1,s),paint[j]);
     panel(vertex(i-1,8,-1),vertex(i-1,8,1),vertex(i,8,1),vertex(i,8,-1),0xc68e61);
     for(const s of [-1,1])rod(h,ink,vertex(i-1,6,s),vertex(i,6,s),.058,9);
   }
   for(let i of [0,stations.length-1])for(let j=0;j<8;j++)panel(vertex(i,j,-1),vertex(i,j,1),vertex(i,j+1,1),vertex(i,j+1,-1),paint[j]);
   // The passage from the wooden bench to the gangway stays level.
   box(h,0x815f4a,0,D-.056,-.424,3.112,.076,5.72);
   for(let i=-8;i<=8;i++)box(h,[0xc59568,0xc99567,0xd19e6d][(i+9)%3],i*.178,D-.0145,-.39,.174,.029,5.92);
   const paneMaterial=new T.MeshLambertMaterial({color:0x65a9b9,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false});
   paneMaterial.forceSinglePass=true;
   function glass(x,y,z,w,b,t){
     const p=box(h,paneMaterial,x,y,z,w,b,t);p.castShadow=false;
   }
   function light(x,y,z,r,c=0xffc363){
     const m=new T.MeshLambertMaterial({color:0xffefce,emissive:c,emissiveIntensity:0});
     lamps.push(m);oval(h,m,x,y,z,r,r*.926,r);
   }
   // White wheelhouse with an open boarding bay and glazed transoms.
   for(const s of [-1,1]){
     const x=s*1.215;
     box(h,cream,x,1.495,-2.069,.104,.728,2.868);
     box(h,blue,x+s*.058,1.499,-2.069,.02,.183,2.88);
     box(h,wood,x,1.854,-2.069,.138,.088,2.91);
     for(const z of [-3.481,-2.456,-1.535,-.622,.744]){
       box(h,cream,x,2.112,z,.106,2.004,.097);
       box(h,silver,x+s*.062,2.417,z,.031,1.07,.044);
     }
     glass(x,2.411,-2.053,.013,1.087,2.795);
     box(h,cream,x,2.956,-1.364,.124,.188,4.35);
     box(h,brass,s*1.175,2.74,.055,.048,.12,1.334);
     rod(h,silver,[s*1.303,1.387,-.636],[s*1.303,2.328,-.636],.023);
     box(h,navy,s*1.08,1.542,-3.385,.269,.831,.162);
     for(let z of [-3.33,-1.819,1.013,2.424]){
       let x0=1.704-(z>2?.063:0);
       ring(h,ink,s*x0,.62,z,.192,.069,0,PI/2);
       rope(h,0xf7d5a0,[[s*(x0+.062),.776,z],[s*(x0+.082),1.136,z+.035],[s*(x0-.111),1.204,z+.076]],.018);
     }
   }
   for(const [z,w] of [[.738,2.385],[-3.465,2.409]]){
     box(h,cream,0,1.498,z,w,.734,.087);
     box(h,wood,0,1.873,z,w,.075,.128);
     box(h,cream,0,2.947,z,w,.173,.108);
     for(const x of [-.662,.662])box(h,cream,x,2.414,z,.057,1.074,.081);
     glass(0,2.395,z,w,1.04,.013);
   }
   box(h,ink,0,3.096,-1.283,2.889,.127,4.911);
   box(h,red,0,3.167,-1.283,2.931,.056,4.941);
   box(h,cream,0,3.242,-1.283,2.856,.112,4.864);
   for(let z of [-2.67,-1.136,.292]){
     box(h,wood,0,2.992,z,2.36,.055,.076);
     cyl(h,brass,0,2.93,z,.098,.082);
     light(0,2.872,z,.093);
   }
   // Chart desk on the left. The middle pane gives an unobstructed view.
   box(h,navy,-.865,1.469,.445,.528,.71,.487);
   box(h,copper,-.865,1.84,.425,.567,.053,.533);
   rod(h,ink,[-.854,1.793,.465],[-.854,2.036,.079],.031);
   ring(h,wood,-.854,2.05,.077,.158,.019);
   for(let j=0;j<8;j++){
     const a=j*PI/4;
     rod(h,brass,[-.854,2.05,.077],[-.854+.202*cos(a),2.05+.202*sin(a),.077],.012);
   }
   oval(h,brass,-.854,2.05,.059,.048);
   for(let j=0;j<2;j++){
     const z=-.937-j*1.474;
     for(const x of [-.724,.724]){
       box(h,ink,x,D+.173,z,.072,.347,.386);
       box(h,navy,x,D+.486,z-.256,.065,.868,.064,0,-.168);
     }
     for(let k=0;k<4;k++){
       box(h,[0xc0854e,0xce9058][k%2],0,D+.389,z+.181-k*.119,1.958,.062,.113);
       box(h,0xb77846,0,D+.504+k*.102,z-.271-k*.017,1.963,.091,.048,0,-.168);
     }
     box(h,0x257483,0,D+.701,z-.23,1.918,.332,.079,0,-.168);
     box(h,brass,0,D+.895,z-.327,1.959,.027,.038);
   }
   // Rails, hand-painted bulwark stripe, life rings and a rack on deck.
   for(const s of [-1,1]){
     for(const line of [[1,2,3],[5,6,7,8,9]]){
       const points=line.map(i=>vertex(i,8,s)).map(([x,y,z])=>[x*.935,y,z]);
       if(line[0]===1)points.push([s*1.551,D,-.697]);
       else points.unshift([s*1.551,D,.769]);
       for(const p of points)rod(h,silver,p,[p[0],p[1]+.702,p[2]],.026);
       for(const dy of [.326,.709])rope(h,dy>.4?cream:silver,points.map(([x,y,z])=>[x,y+dy,z]),dy>.4?.031:.019);
     }
     for(let z of [-4.072,2.868]){
       const x=s*1.051;
       cyl(h,ink,x,D+.113,z,.051,.213);rod(h,ink,[x-.106,D+.224,z],[x+.106,D+.224,z],.035);
     }
     const x=s*1.328;
     ring(h,red,x,1.877,-2.086,.291,.083,0,PI/2);
     for(let j=0;j<4;j++){
       const o=mesh(h,cream,new T.TorusGeometry(.291,.086,7,6,.36),x,1.877,-2.086);
       o.rotation.set(0,PI/2,j*PI/2+.56,'YXZ');
     }
     ring(h,0xffeec9,x,1.877,-2.086,.411,.018,0,PI/2);
     for(let j=0;j<4;j++){
       const x0=s*(1.346+j*.012);
       oval(h,navy,x0,3.264-j*.046,1.116,.053,.029,.067);
     }
     light(1.312*s,3.292,.704,.098,s>0?0x47db8d:0xff5738);
   }
   for(const y of [D+.342,D+.716])rod(h,silver,[-1.369,y,-4.23],[1.369,y,-4.23],.031);
   box(h,blue,0,D+.151,-4.043,1.777,.298,.428);box(h,cream,0,D+.323,-4.043,1.808,.058,.476);
   cyl(h,navy,0,1.357,3.47,.206,.372);
   for(let i=0;i<3;i++)ring(h,0xe2b579,0,1.516+i*.036,3.47,.211,.023,PI/2);
   // Signal mast, stack, horn and a small whale pennant.
   cyl(h,ink,-.551,4.203,-.463,.043,1.857,.036);
   rod(h,white,[-1.135,4.536,-.463],[.27,4.536,-.463],.033);
   for(const s of [-1,1])rod(h,silver,[-.551,4.931,-.463],[s*1.196,3.3,-2.16],.009);
   cyl(h,brass,-.551,5.118,-.463,.071,.178);
   light(-.551,5.254,-.463,.083);
   cyl(h,blue,.241,3.726,-2.208,.264,.926,.231);
   cyl(h,cream,.241,3.933,-2.208,.25,.143);
   cyl(h,ink,.241,4.221,-2.208,.256,.117);
   cyl(h,brass,.611,3.48,.437,.13,.427,.066).rotation.x=-PI/2;
   cyl(h,white,-.781,3.532,-1.831,.23,.435,.19);oval(h,white,-.781,3.755,-1.831,.204,.116,.204);
   if(typeof document!=='undefined'){
     const nameMat=texture(1024,256,(ctx,w,b)=>{
       ctx.fillStyle='#1e5365';ctx.fillRect(0,0,w,b);
       ctx.strokeStyle='#f5c668';ctx.lineWidth=8;ctx.strokeRect(11,11,w-22,b-22);
       IslandVillage.stampWhale(ctx,150,144,106,'#fff5d8');
       ctx.textAlign='center';ctx.font='bold 126px "Yu Mincho",serif';ctx.fillStyle='#fff5d8';ctx.fillText('星 島 丸',622,144);
       ctx.font='bold 38px Georgia';ctx.fillText('H O S H I J I M A    •    0 7',620,214);
     });
     for(const s of [-1,1]){
       const sign=mesh(h,new T.MeshLambertMaterial({map:nameMat}),new T.PlaneGeometry(1.51,.378),s*1.683,.549,-.184,s*PI/2);
       sign.castShadow=false;
     }
     const sign=mesh(h,new T.MeshLambertMaterial({map:nameMat}),new T.PlaneGeometry(1.404,.351),0,2.966,.863);
     sign.castShadow=false;
     const cloth=texture(392,244,(ctx,w,b)=>{ctx.fillStyle='#de4a34';ctx.fillRect(0,0,w,b);IslandVillage.stampWhale(ctx,201,142,164,'#fff7d9')});
     const fg=new T.PlaneGeometry(.79,.456,12,4),position=fg.getAttribute('position');
     for(let i=0;i<position.count;i++){
       const u=position.getX(i)+.395;
       position.setXYZ(i,.083*sin(u*10),position.getY(i)-u*.098,-u);
     }
     fg.computeVertexNormals();
     mesh(h,new T.MeshLambertMaterial({map:cloth,side:T.DoubleSide}),fg,-.551,4.882,-.483);
   }
   // Merge all opaque parts, including both sides of the lofted hull.
   const coords=[],rgb=[],index=[],point=V();
   h.updateMatrixWorld(true);
   const opaque=[];
   h.traverse(o=>{
     if(!o.isMesh||o.material.transparent||o.material.map||o.material.emissive.getHex()!==0)return;
     const g=o.geometry,c=o.material.color,offset=coords.length/3;
     for(let i=0;i<g.attributes.position.count;i++){
       point.fromBufferAttribute(g.attributes.position,i).applyMatrix4(o.matrixWorld).toArray(coords,coords.length);rgb.push(c.r,c.g,c.b);
     }
     if(g.index)for(const j of g.index.array)index.push(j+offset);else for(let i=0;i<g.attributes.position.count;i++)index.push(i+offset);
     opaque.push(o);
   });
   for(const o of opaque)h.remove(o);
   const hull=new T.BufferGeometry();
   for(const [name,a] of [['position',coords],['color',rgb]])hull.setAttribute(name,new T.Float32BufferAttribute(a,3));
   hull.setIndex(index);hull.computeVertexNormals();
   const hullMesh=mesh(h,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),hull,0,0,0);hullMesh.name='hull and passenger cabin';
   const ramp=group(body,1.641,D-.009,0);
   box(ramp,0x926749,.378,-.048,0,.821,.088,1.194);
   for(let i=0;i<5;i++)box(ramp,i%2?0xd79d5d:0xd39a65,.084+i*.15,-.014,0,.14,.035,1.157);
   for(const s of [-1,1])box(ramp,brass,.38,.017,s*.576,.833,.029,.039);
   const wake=group(I.scene);wake.name='ferry wake';
   const foamMat=new T.MeshBasicMaterial({color:0xd8fbf3,transparent:true,opacity:0,depthWrite:false});
   // Wash is broken up into separate foam curls and fades into the open sea.
   const texels=new Uint8Array(64*384*4);
   for(let j=0;j<384;j++)for(let i=0;i<64;i++){
     const u=i/63,t=j/383,k=4*(64*j+i);
     const foam=sin(27*t+5*u)+.51*sin(123*t-3*u)+.4*sin(234*t+23*u)+.22*sin(641*t-17*u);
     const edge=.21*(.81+.32*foam),core=smooth((u-.083*foam)/edge)*smooth((1-u-.08*foam)/edge);
     texels[k]=texels[k+1]=texels[k+2]=255;
     texels[k+3]=Math.round(255*core*smooth(t/.39)*smooth((1-t)/.16)*smooth((.54+.34*foam+.217*cos(u*26+foam*4))));
   }
   const wash=new T.DataTexture(texels,64,384,T.RGBAFormat);
   wash.magFilter=wash.minFilter=T.LinearFilter;wash.wrapT=T.ClampToEdgeWrapping;wash.needsUpdate=true;foamMat.map=wash;
   for(const side of [-1,1]){
     const strip=new T.PlaneGeometry(1,1,5,48),points=strip.attributes.position;
     for(let i=0;i<points.count;i++){
       const u=points.getX(i)+.5,t=.5-points.getY(i);
       points.setXYZ(i,side*(1.47+2.16*t+(.11+.485*t)*u+.084*sin(27*t+3*u)),.022+u*.008,1.4-12.621*t);
     }
     strip.computeVertexNormals();
     const foam=new T.Mesh(strip,foamMat);wake.add(foam);
   }
   foamMat.side=T.DoubleSide;
   const seat=IslandMap.ferrySeat;
   let trip=null,progress=1,reversed=false,night=0;
   const api=I.ferry={name:'星島丸',TRIP_SECONDS:IslandMap.tripSeconds,seat,group:body,gangway:ramp,deck:D,wake,pose,
     get progress(){return progress},get returning(){return reversed},get trip(){return trip},
     setTrip(start,returning=false){trip=Number.isFinite(start)?{start,returning:!!returning}:null;return api},
     seek(p,returning=false){trip=null;place(p,returning);return api},
     stop(){trip=null;return api},
     reset(){return api.seek(1)},
     update(t,light=night){
       night=clamp(typeof light==='object'?light.night||0:+light||0);
       for(const lamp of lamps)lamp.emissiveIntensity=night*1.74+.047;
       if(trip)place((t-trip.start)/api.TRIP_SECONDS,trip.returning);
       else shade();
       return api;
     },
     local(x,y,z){return body.localToWorld(V(x,y,z)).toArray()},
     chair(second=false){return {pos:api.local(...(second?seat.seat2:seat.pos)),yaw:body.rotation.y+seat.yaw,pose:'sit'}}
   };
   function shade(){
     const level=smooth(progress/.125)*smooth((1-progress)/.14);
     foamMat.opacity=(.61-.36*night)*level;wake.visible=foamMat.opacity>.01;
   }
   function place(p,back=false){
     progress=clamp(Number(p)||0);reversed=!!back;
     const {pos,yaw,roll,pitch}=pose(progress,reversed);
     body.position.set(...pos);body.rotation.set(pitch,yaw,roll,'YXZ');
     const r=reversed?progress:1-progress;
     ramp.rotation.z=PI*.5*smooth(r/.046);
     body.updateMatrixWorld(true);wake.position.set(pos[0],0,pos[2]);
     wake.rotation.y=yaw+(reversed?PI*(1-smooth((progress-.239)/.256)):0);
     shade();
   }
   api.seek(1);return api;
 }
 // Share the berth and the moving seat with the clock-driven route.
 function seatPosition(progress,back){
   const {pos,yaw,pitch,roll}=pose(progress,back);
   const [x,y,z]=globalThis.IslandMap.ferrySeat.pos;
   const a=cos(roll)*x-sin(roll)*y, b=sin(roll)*x+cos(roll)*y;
   const h=cos(pitch)*b-sin(pitch)*z, r=sin(pitch)*b+cos(pitch)*z;
   return [pos[0]+cos(yaw)*a+sin(yaw)*r,pos[1]+h,pos[2]-sin(yaw)*a+cos(yaw)*r];
 }
 globalThis.IslandVoyage=Object.freeze({pose,seatPosition,deck:D});
 globalThis.installFerry=installFerry;
})();
