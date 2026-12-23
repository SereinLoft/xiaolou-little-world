'use strict';
;(()=>{
 if(globalThis.IslandMap)return;
 if(!globalThis.IslandLayout && typeof require==='function')require('./layout.js');
 const d=globalThis.IslandLayout;
 const {PI,atan2,hypot,cos,sin,min,max,abs,sqrt}=Math;
 const clamp=x=>min(1,max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),lerp=(a,b,t)=>a+(b-a)*t;
 const length=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 const blend=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
 const angle=(p,q)=>atan2(q[0]-p[0],q[2]-p[2]);
 const point=([x,z],y)=>[x,y,z],flat=p=>[p[0],p[2]];
 const at=(p,t,x,y,z)=>[p[0]+cos(t)*x+sin(t)*z,p[1]+y,p[2]-sin(t)*x+cos(t)*z];
 const east=point(d.high(3.92,-.72),d.h),glassYaw=d.az-.59;
 const high=(x,z,y=0)=>point(d.high(x,z),d.h+y),room=(x,z,y=.154)=>at(east,glassYaw,x,y,z);
 const shopYaw=d.r+1.22,shopCenter=point(d.lane(-4.72,.05),d.height(.05)+.114);
 const shop=(x,z)=>{let p=at(shopCenter,shopYaw,x,0,z);p[1]=d.height(d.local(flat(p))[1])+.047;return p};
 const lane=(x,z)=>point(d.lane(x,z),d.height(z)+.047);
 const awning=(x,z,y=.013)=>at(point(d.shelter,1.18),-.14,x,y,z);
 const benchYaw=d.az+PI-.23,bench=(x,z,y=0)=>at(high(-2.9,-1.25),benchYaw,x,y,z);
 const anchors={},nav={points:{},edges:[]},spots=nav.points,neighbor={};
 const closeups={starfish:'tidepool',crab:'tidepool',glass:'tidepool',candy:'shop',postcard:'shop',postbox:'postbox',lighthouse:'lighthouse',telescope:'telescope',glasshouse:'glasshouse',rabbit:'meadow'};
 function stop(id,label,pos,yaw,approach,seat2){
   let indoor=['glasshouse','telescope'].includes(id);
   anchors[id]={pos,yaw:atan2(sin(yaw),cos(yaw)),pose:approach?'sit':'stand',label,indoor,shelter:indoor||['shelter','shop','lighthouse'].includes(id),...(seat2?{seat2}:{})};
   spots[id]=approach||pos;
 }
 function route(...ids){
   for(let i=1;i<ids.length;i++){
     const a=ids[i-1],b=ids[i],len=length(spots[a],spots[b]);
     nav.edges.push([a,b]);(neighbor[a]??=[]).push([b,len]);(neighbor[b]??=[]).push([a,len]);
   }
 }
 function chain(start,points,end,key){
   const ids=points.map((p,i)=>{const id=key+i;spots[id]=p;return id});
   route(start,...ids,end);
 }
 function closestPoint(p){
   let name=null,best=Infinity;
   for(const id in spots){let ds=length(p,spots[id]);if(ds<best){best=ds;name=id}}
   return name;
 }
 function pointAt(path,t){
   if(!path.length)throw Error('Empty path');
   let p=path[0],yaw=0;
   for(let i=1;i<path.length;i++){
     const q=path[i],len=length(p,q);yaw=angle(p,q);
     if(t<len)return {pos:blend(p,q,clamp(t/len)),yaw};
     p=q;t-=len;
   }
   return {pos:p.slice(),yaw};
 }
 function pathLength(path){let l=0;for(let i=1;i<path.length;i++)l+=length(path[i],path[i-1]);return l}
 function pathTo(from,to){
   if(Array.isArray(from))from=closestPoint(from);
   if(Array.isArray(to))to=closestPoint(to);
   if(!spots[from]||!spots[to])throw new RangeError('Unknown island waypoint: '+from+' / '+to);
   const best={[from]:0},prev={},open=new Set([from]);
   while(open.size){
     let a=null;
     for(let id of open)if(a==null||best[id]<best[a])a=id;
     if(a===to)break;
     open.delete(a);
     for(const [b,w] of neighbor[a])if((best[b]??Infinity)>best[a]+w){best[b]=best[a]+w;prev[b]=a;open.add(b)}
   }
   if(!Number.isFinite(best[to]))throw Error('Disconnected path');
   const path=[];for(let id=to;id;id=prev[id])path.push(spots[id]);return path.reverse();
 }

 stop('pier','星岛码头',[-6.60,1.1325,28.40],PI-.028);
 stop('shelter','码头候船亭',awning(-.31,-.50,.4195),-.14,awning(-.31,.442),awning(.61,-.50,.4195));
 stop('street','坂道小街',lane(0,3.7),PI+d.r);
 stop('shop','星砂商店',shop(-.15,3.224),shopYaw+PI);
 stop('postbox','红邮筒',lane(-.929,3.814),angle(lane(-.929,3.814),lane(-1.96,3.18)));
 stop('beach','白沙滩',[11.5,.213,16.4],.314);
 stop('tidepool','礁石潮池',[22.12,.69,13.5],atan2(1.28,-.7));
 stop('lighthouse','岛灯塔',[-23,2.245,15.023],.26);
 stop('meadow','山顶草地',high(.20,-.68),d.az+PI-.146,high(.291,-1.213),high(-.645,-.862));
 stop('bench','观星长椅',bench(.146,.008,.42),benchYaw,bench(.146,.909),bench(-.496,.008,.42));
 stop('glasshouse','玻璃观星屋',room(1.25,-.995,.574),glassYaw,room(1.25,-.167),room(.523,-.887,.574));
 stop('telescope','天文望远镜',room(-.023,.195),angle(room(-.023,.195),room(-1.071,.325)));

 Object.assign(spots,{
   disembark:[-6.6,1.1325,27.35],fork:[-6.6,1.1325,21.35],town:lane(0,8.75),market:lane(0,d.local(flat(spots.shop))[1]),
   crest:high(-.617,-2.526),court:high(.22,.325),walk:high(.49,1.596),gate:high(1.438,1.972),
   porch:room(0,2.704,0),first:room(0,2.139,.087),threshold:room(0,1.804,.169),inside:room(0,1.159),aisle:room(.055,.473),
   reading:room(1.247,.527),waiting:[-10.952,1.193,21.35],
   embankment:[-23,1.82,16.142],beacon1:[-23,1.958,15.808],beacon2:[-23,2.102,15.477],
   bridge:point(d.bridge[0],3.28),climb:point(d.bridge[1],3.28),top:point(d.stair[3],9.18)
 });
 const ramps=[[spots.fork,spots.town],[lane(0,-7.63),spots.bridge]];
 spots.alley=ramps[1][0];
 route('pier','disembark','fork','town','street','market','alley','bridge');
 route('street','postbox');route('market','shop');
 const west=[spots.fork,[-8.977,1.193,21.35],spots.waiting,[-13.986,1.221,20.559],[-16.664,1.259,17.948],[-19.863,1.596,16.568],[-21.85,1.82,16.142],spots.embankment];
 const eastWalk=[spots.fork,[-4.206,1.158,21.35],[-1.095,1.206,21.024],[.831,1.122,20.16],[3.163,.765,18.357],[5.21,.53,17.21],[7.76,.316,16.932],spots.beach];
 const sands=[spots.beach,[13.27,.224,16.373],[15.955,.205,15.96],[18.224,.275,14.834],[20.111,.344,14.173],[21.542,.69,13.756],spots.tidepool];
 chain('fork',[west[1]],'waiting','land');
 chain('waiting',west.slice(3,-1),'embankment','west');
 chain('waiting',[awning(-.31,1.292)],'shelter','waitingBay');
 route('embankment','beacon1','beacon2','lighthouse');
 chain('fork',eastWalk.slice(1,-1),'beach','coast');
 chain('beach',sands.slice(1,-1),'tidepool','strand');
 const bridge=Array.from({length:41},(_,i)=>{
   const p=blend(spots.bridge,spots.climb,i/40);p[1]+=.66*sin(i*PI/40);return p;
 });
 chain('bridge',bridge.slice(1,-1),'climb','plank');
 // Fillet the two hairpins so that the inner stair edge and rail never
 // cut the walking line. Tread tops and route share the same cross-sections.
 function flight(){
   const raw=d.stair.map(p=>point(p,0)),curve=[raw[0]];
   for(let i=1;i<3;i++){
     const a=raw[i-1],b=raw[i],c=raw[i+1],t0=angle(a,b),t1=angle(b,c);
     const turn=atan2(sin(t1-t0),cos(t1-t0)),r=1.064,run=r*Math.tan(abs(turn)*.5);
     const enter=at(b,t0,0,0,-run),center=at(enter,t0,Math.sign(turn)*r,0,0);
     for(let j=0;j<=32;j++)curve.push(at(center,t0+turn*j/32,-Math.sign(turn)*r,0,0));
   }
   curve.push(raw[3]);const n=35,l=pathLength(curve);
   return Array.from({length:n+1},(_,i)=>{
     const p=pointAt(curve,l*i/n).pos;p[1]=lerp(3.28,9.18,i/n);return p;
   });
 }
 const climb=flight();
 let lookout=1;
 for(let j=2;j<climb.length/2;j++)if(climb[j][0]>climb[lookout][0])lookout=j;
 stop('stairs','上山石阶',climb[lookout],-.686);
 chain('climb',climb.slice(1,lookout),'stairs','up');
 chain('stairs',climb.slice(lookout+1,-1),'top','rise');
 route('top','crest','meadow','court','walk','gate','porch','first','threshold','inside','aisle','telescope');
 route('crest','bench');route('aisle','reading','glasshouse');
 
 const paths=[...ramps,west,eastWalk,sands,[spots.waiting,spots.waitingBay0],[spots.embankment,spots.lighthouse],bridge,climb];
 const reducePath=points=>points.slice(1).map((v,i)=>edge(points[i],v));
 function edge(a,b){
   const dx=b[0]-a[0],dz=b[2]-a[2],den=dx*dx+dz*dz;
   return {a,b,dx,dz,den,loX:min(a[0],b[0]),hiX:max(a[0],b[0]),loZ:min(a[2],b[2]),hiZ:max(a[2],b[2])};
 }
 function foot(e,x,z){return clamp(((x-e.a[0])*e.dx+(z-e.a[2])*e.dz)/(e.den||1))}
 function distance2(e,x,z){
   const t=foot(e,x,z),u=x-e.a[0]-t*e.dx,v=z-e.a[2]-t*e.dz;return u*u+v*v;
 }
 const every=nav.edges.map(([a,b])=>edge(spots[a],spots[b]));
 for(let k in anchors)if(anchors[k].pose==='sit')every.push(edge(spots[k],anchors[k].pos));
 function roadDistance(x,z){
   let ds=Infinity;
   for(const e of every){
     if((x<e.loX-3||x>e.hiX+3||z<e.loZ-3||z>e.hiZ+3)&&ds<=9)continue;
     ds=min(ds,distance2(e,x,z));
   }
   return sqrt(ds);
 }
 const grading=paths.flatMap((path,i)=>reducePath(path).map(e=>({...e,kind:i})));
 function bank(x,z){
   let y=d.bank(x,z),best=99,y0=Infinity,kind=-1;
   for(const e of grading){
     if(x<e.loX-2||x>e.hiX+2||z<e.loZ-2||z>e.hiZ+2)continue;
     const ds=distance2(e,x,z);if(ds>=best)continue;
     best=ds;kind=e.kind;y0=lerp(e.a[1],e.b[1],foot(e,x,z));
   }
   const distance=sqrt(best);
   if(kind===4)y=lerp(y,y0-.003,smooth((1.31-distance)/.59));
   else if(kind===8)y=lerp(y,min(y,y0-.263),smooth((1.64-distance)/.68)*smooth((distance2(topEdge,x,z)**.5-.014)/.458)*smooth((d.h-y0)/.109));
   else if(kind>=0){
     const width=kind<2?1.63:.911,depth=kind===7?.38:kind===6?.445:.095;
     y=lerp(y,min(y,y0-depth),smooth((width+.47-distance)/.47));
   }
   if(abs(x+6.6)<2.664&&z>19.56)y=lerp(y,min(y,1.053),smooth((z-19.56)/.444)*smooth((2.664-abs(x+6.6))/.444));
   const beachDist=hypot(x-d.beach[0],z-d.beach[1]);
   if(beachDist<1.367)y=lerp(y,spots.beach[1],smooth((1.367-beachDist)/.507));
   const pool=hypot(x-d.pool[0],z-d.pool[1]);
   return lerp(y,.43,smooth((2.13-pool)/.45));
 }
 const topEdge=edge(spots.top,spots.crest);

 // Colliders are footprints at the traveler's height, not decorative leaves or roof trim.
 const colliders=[];
 function block(label,p,w,depth=w,yaw=0){colliders.push({label,x:p[0],z:p[2],w,d:depth,yaw,c:cos(yaw),s:sin(yaw)})}
 function disc(label,p,r){colliders.push({label,x:p[0],z:p[2],r})}
 function wall(label,a,b,r){
   const yaw=angle(a,b);
   block(label,blend(a,b,.5),r*2,hypot(b[0]-a[0],b[2]-a[2])+r*2,yaw);
 }
 function clearance(x,z,detail=false){
   let nearest=null,dist=Infinity;
   for(const o of colliders){
     const dx=x-o.x,dz=z-o.z;
     let ds;
     if('r' in o)ds=sqrt(dx*dx+dz*dz)-o.r;
     else{
       const u=abs(dx*o.c-dz*o.s)-o.w/2,v=abs(dx*o.s+dz*o.c)-o.d/2;
       ds=u<0||v<0?max(u,v):sqrt(u*u+v*v);
     }
     if(ds<dist){dist=ds;nearest=o}
   }
   return detail?{distance:dist,nearest}:dist;
 }
 const pierLen=d.pier[1]+2.50-d.lane(0,8.75)[1],pierCentre=d.pier[1]+.85-pierLen/2;
 block('observatory handle',room(.59,1.935),.055,.061,glassYaw);
 for(const s of [-1,1]){
   for(let j=0;j<5;j++){
     let p=[d.pier[0]+2.12*s,0,pierCentre+(j-2)*pierLen*.239];
     disc('pier posts',p,.17);
     if(j!==0&&j!==2&&!(s===1&&j===4))wall('pier rope',p,[p[0],0,p[2]-pierLen*.239],.096);
   }
   for(const j of [-1,1])block('shelter post',awning(s*2.02,j*1.06),.18,.18,-.14);
   block('observatory side',room(2.412*s,0),.134,3.716,glassYaw);
   block('observatory facade',room(1.46*s,1.81),1.89,.169,glassYaw);
   block('observatory door',room(.57,1.905),.073,.107,glassYaw);
   disc('planter',room(s*2.095,2.063),.222);
 }
 block('shelter',awning(0,-1.07),4.15,.123,-.14);
 block('shelter seat',awning(0,-.517),3.80,.61,-.14);
 disc('shelter lamp',awning(-1.84,1.41),.147);
 disc('beacon',point(d.lh,0),2.04);block('beacon door',[-23,0,14.366],1.27,.258);
 for(const [x,z,yaw,w,b,i] of d.homes)block(i?'house '+i:'shop',lane(x,z),w+.084,b+.081,d.r+yaw);
 block('shop counter',shop(-.646,1.942),3.397,.696,shopYaw);
 block('shop stairs',shop(1.522,2.18),1.576,.621,shopYaw);
 for(const q of d.others)disc('coastal cottage',point(q,0),3.122);
 for(const [x,z] of [[-2.14,-3.5],[2.08,7.77],[-2.07,8.55],[1.93,-5.95],[2.12,8.61],[2.12,-7.1],[-1.59,-7.389]])disc('pole',lane(x,z),.161);
 for(const [x,z] of [[-2.22,2.71],[-2.23,2.45],[-2.2,-2.1],[-2.06,-2.75],[2.01,-4.41],[2.03,-3.85],[-2,4.69],[-2,5.08],[2,1.65],[2.01,1.17]])disc('flower pot',lane(x,z),.342);
 disc('post box',lane(-1.96,3.18),.37);
 for(const [x,z,a] of [[8.62,14.29,.142],[14.82,13.76,.298]])block('strand chairs',[x,0,z],1.673,1.431,a);
 for(const [x,z] of [[-4.37,-.36],[1.74,.83],[4.27,2.29],[-1.6,.05],[-4.67,-2.1]])disc('lamp',high(x,z),.163);
 block('star bench',bench(0,-.083),2,.735,benchYaw);
 block('observatory back',room(0,-1.8),4.91,.135,glassYaw);
 block('reading couch',room(1.23,-1.127),1.881,.876,glassYaw);
 disc('reading table',room(-1.612,-1.091),.412);
 for(let j=0;j<3;j++){
   const a=.632+2*PI*j/3;disc('tripod',room(-1.071+.519*cos(a),.325+.519*sin(a)),.046);
 }
 disc('refractor',room(-1.071,.325),.32);
 const align=(path,i)=>angle(path[max(0,i-1)],path[min(path.length-1,i+1)]);
 const railSets=[];
 for(const side of [-1,1]){
   for(const [path,w,skip] of [[bridge,1,5],[climb,.793,3]]){
     let points=[];
     for(let i=0;i<path.length;i+=skip){
       const q=at(path[i],align(path,i),side*w,0,0);
       if(path===climb&&i>path.length-3)break;
       if(points.length)wall(path===climb?'stone rail':'bridge rail',points.at(-1),q,.066);
       disc('baluster',q,.095);points.push(q);
     }
     railSets.push({points,bridge:path===bridge,side});
   }
 }

 const signPost=at([d.pier[0]+2.097,0,pierCentre-.164*pierLen],-.147,0,0,-.124);
 block('ticket sign',signPost,.139,.16,-.147);
 disc('windsock',[d.pier[0]+2.12,0,d.pier[1]-pierLen*.634],.069);
 disc('lifebuoy',[d.pier[0]-1.78,0,pierCentre+.105*pierLen],.524);
 const ropes=[];
   for(const side of [-1,1]){
     const sections=side===1?[[eastWalk,2,5,-1],[eastWalk,1,5,1],[west,2,7,-1]]:[[west,4,6,1]];
     for(const [path,start,end,s] of sections){
       let prev;
       for(let i=start+1;i<=end;i++){
         const a=at(path[i-1],align(path,i-1),s*.783,0,0),b=at(path[i],align(path,i),s*.783,0,0);
         const count=Math.ceil(length(a,b)/2.09);
         for(let j=0;j<=count;j++){
           if(i!==start+1&&!j)continue;
           const base=blend(a,b,j/count),top=at(base,0,0,.748,0);
           // No rope across an escape route or the turn at the tower.
           if(roadDistance(...flat(base))<.625){prev=null;continue}
           const midpoint=prev?blend(prev,top,.5):null;
           if(midpoint&&roadDistance(...flat(midpoint))<.585)prev=null;
           disc('seawall post',base,.076);
           if(prev)wall('promenade rope',prev,top,.021);
           ropes.push({base,t:angle(a,b),prev,top});
           prev=top;
         }
       }
     }
   }
 function buildPaths(parent){
   const T=globalThis.THREE,V=(...args)=>new T.Vector3(...args),geo=new T.BufferGeometry();
   const vertices=[],colors=[],prefix='island-',root=new T.Group();root.name=prefix+'paths';parent.add(root);
   const C=c=>new T.Color(c),box=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,9),ball=new T.SphereGeometry(1,9,6);
   const palette=new Map();
   function vertex(p,c){
     vertices.push(p[0],p[1],p[2]);
     if(!palette.has(c))palette.set(c,C(c));const t=palette.get(c);colors.push(t.r,t.g,t.b);
   }
   function quad(a,b,c,d,color){for(const p of [a,d,c,a,c,b])vertex(p,color)}
   function stamp(shape,p,size,c,q){
     const m=new T.Matrix4().compose(V(...p),q,V(...size)),v=V();
     for(const i of shape.index.array){v.fromBufferAttribute(shape.getAttribute('position'),i).applyMatrix4(m);vertex(v.toArray(),c)}
   }
   function beam(a,b,w,c,rect=0){
     const s=V(...b).sub(V(...a)),l=s.length();
     const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),s.normalize());
     stamp(rect?box:cylinder,blend(a,b,.5),[w,l,rect||w],c,q);
   }
   function pillar(p,w,y,a,b,c,t=0){stamp(box,[p[0],lerp(a,b,.5),p[2]],[w,b-a,y],c,new T.Quaternion().setFromAxisAngle(V(0,1,0),t))}
   const shift=(p,y)=>[p[0],p[1]+y,p[2]];
   function slab(l0,r0,l1,r1,h,c,lip=0x846751){
     quad(l0,r0,r1,l1,c);
     const p=[l0,r0,r1,l1];
     for(let i=0;i<4;i++){
       const a=p[i],b=p[(i+1)%4];quad(a,shift(a,-h),shift(b,-h),b,lip);
     }
   }
   const wood=[0xc28551,0xd19a61,0xdaaa74,0xc78a53,0xd8995c];
   const stone=[0xc4afa0,0xb8b09e,0xc0b7a2,0xc8bfa8,0xb9af9c];
   const red=0xc5422b,brass=0xe6b552,iron=0x364857;
   function walkway(path,width,kind){
     const side=(i,s)=>at(path[i],align(path,i),s*width,.005,0);
     for(let j=1;j<path.length;j++){
       let left=side(j-1,-1),right=side(j-1,1),left1=side(j,-1),right1=side(j,1);
       const a=path[j-1],b=path[j],n=max(1,Math.round(length(a,b)/(kind==='stone'?.368:.252)));
       slab(shift(left,-.018),shift(right,-.018),shift(left1,-.018),shift(right1,-.018),.146,0x785747,0x776553);
       for(let i=0;i<n;i++){
         const u=i/n,v=(i+(i===n-1?1:.98))/n;
         slab(blend(left,left1,u),blend(right,right1,u),blend(left,left1,v),blend(right,right1,v),.063,(kind==='stone'?stone:wood)[(j+13*i)%5],kind==='stone'?0x908a78:0x935f40);
       }
       for(const s of [-1,1]){
         if(kind==='stone')continue;
         let u=s===-1?left:right,v=s===-1?left1:right1;
         beam(shift(u,-.117),shift(v,-.117),.08,0x6c493a);
         const count=max(1,Math.ceil(length(u,v)/1.81));
         for(let m=0;m<count;m++){
           const p=blend(u,v,(m+.45)/count);
           const floor=min(p[1]-.21,bank(...flat(p))-.217);
           pillar(p,.127,.138,floor,p[1]-.054,0x704c3f,angle(a,b));
         }
       }
     }
   }
   // The two entrances line up with the paved street; onshore wooden walks
   // meet the sand flush so a child can step right onto the beach.
   walkway(ramps[0],1.79,'stone');
   walkway(ramps[1],1.21,'stone');
   walkway(west,.798,'wood');
   const strandRamp=[...eastWalk.slice(0,-1),[10.805,.213,16.482]];
   walkway(strandRamp,.824,'wood');
   walkway([spots.waiting,spots.waitingBay0],.686,'stone');
   for(const {base,t,prev,top} of ropes){
     pillar(base,.096,.096,base[1]-.186,base[1]+.849,0x8f634a,t);
     pillar(base,.106,.106,base[1]+.765,base[1]+.851,0xf1e5c7,t);
     if(prev){
       const knot=shift(blend(prev,top,.5),-.105);beam(prev,knot,.021,0xe8cc99);beam(knot,top,.021,0xe8cc99);
     }
   }
   // A small paved landing and two limestone treads below the tower door.
   pillar([-22.77,0,16.213],1.86,1.51,1.189,1.819,0x928e82);
   pillar(spots.beacon1,1.696,.372,1.621,1.958,0xd2c7ad);
   pillar([-23,0,15.452],1.651,.437,1.762,2.102,0xe0d6bd);
   // Build individual slats across the cambered red bridge.
   const yaw=angle(bridge[0],bridge.at(-1));
   const ll=length(bridge[0],bridge.at(-1))/40;
   for(let j=0;j<bridge.length;j++){
     const p=bridge[j];
     const corner=(x,k)=>{
       const neighbor=bridge[j+k]||p;
       return at(p,yaw,x,(neighbor[1]-p[1])*.5,k*ll*.5);
     };
     slab(corner(-1.08,-1),corner(1.08,-1),corner(-1.08,1),corner(1.08,1),.168,j%4?0xb97849:0xdbac75,0x955638);
   }
   for(const s of [-1,1]){
     for(let i=0;i<8;i++){
       const a=at(bridge[i*5],yaw,.964*s,-.199,0),b=at(bridge[i*5+5],yaw,.964*s,-.199,0);
       beam(a,b,.154,0xb43323);
       // A clear span. Deeper laminated ribs spring off the banks, so the
       // opening frames the sea and the original tread heights stay intact.
       const depth=k=>.154+.492*((k-4)/4)**2;
       const rim=(p,k)=>at(p,yaw,-.084*s,-depth(k),0);
       const a0=rim(a,i),b0=rim(b,i+1);
       beam(a0,b0,.106,0xa23124);
       for(const face of [-1,1]){
         const f=p=>at(p,yaw,(-.084+.088*face)*s,0,0);
         quad(f(a),f(b),f(b0),f(a0),face>0?0xc3472e:0x8c3725);
       }
       if(i===0||i===7){
         const p=i===0?a:b;
         pillar(at(p,yaw,-.112*s,0,0),.54,.62,p[1]-1.06,p[1]-.12,0xc7b59a,yaw);
       }
     }
   }
   // Curved stair treads, cut to meet along the bisectors between successive
   // tangents. A flat landing closes the upper end under the grass verge.
   for(let j=0;j<climb.length;j++){
     const p=climb[j],q=climb[max(0,j-1)],r=climb[min(climb.length-1,j+1)];
     const a=blend(p,q,.5),b=blend(p,r,.5);a[1]=b[1]=p[1];
     const u=j?angle(q,p):angle(p,r),v=j===climb.length-1?u:angle(p,r);
     if(j===0){a[0]-=.15*sin(u);a[2]-=.15*cos(u)}
     if(j===climb.length-1){b[0]+=.23*sin(u);b[2]+=.23*cos(u)}
     slab(at(a,u,-.91,0,0),at(a,u,.91,0,0),at(b,v,-.91,0,0),at(b,v,.91,0,0),.968,stone[(j*13)%5],0x988f81);
   }
   pillar(at(spots.top,align(climb,climb.length-1),0,0,.304),1.514,.856,8.47,9.175,0xb7a995,align(climb,climb.length-1));
   for(const rail of railSets){
     const {points,bridge:isBridge}=rail;
     for(let i=0;i<points.length;i++){
       const p=points[i],c=isBridge?red:0x73513e,h=isBridge?.917:.789;
       const a=align(points,i);
       pillar(p,isBridge?.133:.102,isBridge?.138:.112,p[1]-.214,p[1]+h+.114,c,a);
       pillar(p,.128,.128,p[1]+h+.067,p[1]+h+.114,brass,a);
       if(isBridge)stamp(ball,shift(p,h+.151),[.089,.101,.089],brass,new T.Quaternion());
       if(i){
         const q=points[i-1];
         beam(shift(q,h),shift(p,h),isBridge?.069:.046,isBridge?red:0x8b5e46);
         if(isBridge)beam(shift(q,.48),shift(p,.48),.041,red);
       }
     }
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   geo.computeVertexNormals();geo.computeBoundingSphere();
   const body=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
   body.name='promenade';body.castShadow=body.receiveShadow=true;root.add(body);return root;
 }
 globalThis.IslandMap={anchors,nav,spots,pathTo,pointAt,pathLength,closestPoint,tripSeconds:150,closeups,colliders,clearance,bank,roadDistance,buildPaths,
   ferrySeat:{pos:[.334,1.5525,-.919],seat2:[-.438,1.5525,-.919],yaw:0},glassYaw,room};
 if(typeof module!=='undefined'&&module.exports)module.exports=globalThis.IslandMap;
})();

