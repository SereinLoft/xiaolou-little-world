'use strict';
;(()=>{
 const {PI,max,min,abs,atan2,hypot,sin,cos,sqrt}=Math;
 const T=THREE,V=(...p)=>new T.Vector3(...p),Q=()=>new T.Quaternion();
 const Y=V(0,1,0),X=V(1,0,0),Z=V(0,0,1),world=o=>o.getWorldPosition(V());
 const clamp=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u,smooth=x=>clamp(x)**2*(3-2*clamp(x));
 const ramp=(a,b,x)=>smooth((x-a)/(b-a)),blend=(a,b,u)=>a.map((c,i)=>mix(c,b[i],u)),yaw=(a,b)=>atan2(b[0]-a[0],b[2]-a[2]);
 const turn=(a,b,u)=>a+atan2(sin(b-a),cos(b-a))*u;
 const fallback={url:new URL('../shrine/model/xiaolou-winter.glb',document.baseURI).href,height:1.1,facing:0,sitOffset:-.20188,
   rig:'glb',clips:{idle:'idle',walk:'little-walk',sit:'sit-pose',wave:'wave',look:'look-around',nod:'nod',curious:'curious'}};
 const seatFront={shelter:.098,glasshouse:.096,bench:.073,boat:.043,meadow:0};
 function adoptFigure(object,description={}){
   const actor=object.scene||object;
   if(!actor?.isObject3D)throw new TypeError('Expected a Three.js Object3D or glTF asset');
   const descriptor={...fallback,...description,clips:{...fallback.clips,...description.clips}};
   actor.traverse(o=>{
     if(!o.isMesh)return;
     const convert=m=>{
       const a=new T.MeshLambertMaterial({color:m.color??0xffffff,map:m.map||null});
       for(const key of ['opacity','transparent','alphaTest','depthWrite','side','vertexColors','alphaMap','flatShading'])if(m[key]!==undefined)a[key]=m[key];
       if(m.map){a.emissiveMap=m.map;a.emissive.set(0x817483);a.emissiveIntensity=.21}
       return a;
     };
     if(!o.userData.islandPainted)o.material=Array.isArray(o.material)?o.material.map(convert):convert(o.material);
     o.userData.islandPainted=true;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;
   });
   actor.userData.figure={height:descriptor.height,facing:descriptor.facing,clips:descriptor.clips,sitOffset:descriptor.sitOffset};
   return actor;
 }
 // Resolve all joint adjustments in the actor's own frame, even while the
 // deck is rolling. Restoring the clip pose before each evaluation keeps a
 // seek independent of the previously rendered frame.
 function walkSurface(I){
   if(!I.groups.ground)return (x,z,y)=>y;
   // Only index mesh faces close to the route. Canopies, grass and translucent
   // effects do not support feet. Each tile stores the actual sloped triangles.
   const cells=new Map(),bin=v=>Math.floor(v*2.5),key=(i,j)=>i*4096+j;
   for(const [a,b] of I.nav.edges){
     const u=I.spots[a],v=I.spots[b],n=Math.ceil(I.pathLength([u,v])/.193);
     for(let i=0;i<=n;i++){
       const [x,y,z]=blend(u,v,i/n);
       for(let r=bin(x-.51);r<=bin(x+.51);r++)for(let c=bin(z-.51);c<=bin(z+.51);c++){
         const k=key(r,c),t=cells.get(k)||{lo:Infinity,hi:-Infinity,faces:[]};
         t.lo=min(t.lo,y-.242);t.hi=max(t.hi,y+.242);cells.set(k,t);
       }
     }
   }
   const a=V(),b=V(),c=V();
   I.groups.ground.updateWorldMatrix(true,true);
   I.groups.ground.traverseVisible(m=>{
     if(!m.isMesh||m.material.transparent||m.material.blending===T.AdditiveBlending||m===I.groups.water)return;
     if(m.parent===I.groups.summit&&m.material.vertexColors&&m.material.side===T.DoubleSide)return;
     const points=m.geometry.getAttribute('position'),indices=m.geometry.index?.array,count=indices?indices.length:points.count;
     for(let i=0;i<count;i+=3){
       a.fromBufferAttribute(points,indices?indices[i]:i).applyMatrix4(m.matrixWorld);
       if(a.y<-.1||a.y>9.84||a.x<-27||a.x>26||a.z<-21||a.z>33)continue;
       b.fromBufferAttribute(points,indices?indices[i+1]:i+1).applyMatrix4(m.matrixWorld);
       c.fromBufferAttribute(points,indices?indices[i+2]:i+2).applyMatrix4(m.matrixWorld);
       const ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z,vx=c.x-a.x,vy=c.y-a.y,vz=c.z-a.z,det=ux*vz-uz*vx;
       if(abs(det)<1e-9||det*det<(ux*vy-uy*vx)**2+(uz*vy-uy*vz)**2)continue;
       const y0=min(a.y,b.y,c.y),y1=max(a.y,b.y,c.y);
       const x1=bin(max(a.x,b.x,c.x)),z1=bin(max(a.z,b.z,c.z));
       for(let x=bin(min(a.x,b.x,c.x));x<=x1;x++)for(let z=bin(min(a.z,b.z,c.z));z<=z1;z++){
         const t=cells.get(key(x,z));if(!t||y0>t.hi||y1<t.lo)continue;
         t.faces.push({x:a.x,y:a.y,z:a.z,ux:ux/det,uz:uz/det,uy,vx:vx/det,vz:vz/det,vy});
       }
     }
   });
   return (x,z,base)=>{
     const t=cells.get(key(bin(x),bin(z)));if(!t)return base;
     let y=-Infinity;
     for(const f of t.faces){
       const dx=x-f.x,dz=z-f.z,u=dx*f.vz-dz*f.vx,v=dz*f.ux-dx*f.uz;
       if(u<-.000001||v<-.000001||u+v>1.000001)continue;
       const h=f.y+u*f.uy+v*f.vy;
       if(h<base+((x>5.7&&z<-4.45&&z>-11.6)?.34:.209)&&h>base-.237&&h>y)y=h;
     }
     return Number.isFinite(y)?y:base;
   };
 }
 function rig(I,asset,description){
   const root=new T.Group(),actor=adoptFigure(asset,description),mixer=new T.AnimationMixer(actor);
   const clips=description.clips,actions={},shapes=[],saved=[],legs=[],hands=[],lit=[];
   const height=description.sourceHeight||new T.Box3().setFromObject(actor,true).getSize(V()).y;
   actor.scale.multiplyScalar(description.height/height);
   root.name='旅人';root.add(actor);root.visible=false;I.scene.add(root);
   (I.groups??={}).traveller=root;
   for(const clip of description.animations||asset.animations||[]){
     const a=actions[clip.name]=mixer.clipAction(clip);
     a.play();a.paused=true;a.weight=0;
   }
   const bone=name=>actor.getObjectByName('mixamorig'+name)||actor.getObjectByName(name);
   const chibi=description.rig==='chibi'&&!!bone('WhaleTail');
   const seatY=Array.isArray(description.sitOffset)?description.sitOffset[1]:description.sitOffset;
   function orient(o,delta,w=1){
     if(!o||w<.0001)return;
     const b=o.parent.getWorldQuaternion(Q());
     const local=b.clone().invert().multiply(root.quaternion).multiply(delta)
       .multiply(root.quaternion.clone().invert()).multiply(b);
     o.quaternion.premultiply(w===1?local:Q().slerp(local,w));
   }
   function rotate(o,axis,a){if(o&&abs(a)>.00001)orient(o,Q().setFromAxisAngle(axis,a))}
   function aim(a,b,d,w=1){
     const v=world(b).sub(world(a)).normalize().applyQuaternion(root.quaternion.clone().invert());
     orient(a,Q().setFromUnitVectors(v,d.normalize()),w);
   }
   actor.traverse(o=>{
     if(o.isMesh)for(const m of [o.material].flat())if(m.emissiveMap)lit.push(m);
     if(o.isBone)saved.push([o,o.quaternion.clone()]);
     if(o.morphTargetDictionary)shapes.push(o);
   });
   if(chibi){
     const tipGeometry=new T.SphereGeometry(1,10,7),tipPaint=new T.MeshLambertMaterial({color:0xffdec1,emissive:0x442617});
     for(const s of [-1,1]){
       const side=s>0?'Left':'Right',p=new T.Group();root.add(p);
       for(const [x,y,z,w,h,d] of [[0,0,.006,.026,.019,.043],[0,.003,-.024,.022,.018,.031],[-s*.019,.009,.005,.011,.01,.018]]){
         const o=new T.Mesh(tipGeometry,tipPaint);o.scale.set(w,h,d);o.position.set(x,y,z);p.add(o);o.castShadow=true;
       }
       hands.push({s,p,upper:bone(side+'Arm'),lower:bone(side+'ForeArm'),wrist:bone(side+'Hand')});
       legs.push({s,hip:bone(side+'UpLeg'),knee:bone(side+'Leg'),foot:bone(side+'Foot'),rest:bone(side+'Foot').getWorldQuaternion(Q()),samples:[]});
     }
     // Choose vertices on the convex outline of each sole, including toe
     // and heel. Keep only one low vertex per cell on the outline.
     const soles=[new Map(),new Map()];
     actor.traverse(o=>{
       if(!o.isSkinnedMesh)return;
       const {skinIndex,position}=o.geometry.attributes;
       for(let i=0;i<position.count;i++){
         const y=position.getY(i);if(y>.046)continue;
         const b=o.skeleton.bones[skinIndex.getX(i)].name;
         if(!/Foot|Toe/.test(b))continue;
         const j=+(b.includes('Left')),x=position.getX(i),z=position.getZ(i);
         const key=Math.round(z*93)*64+Math.round(x*53),best=soles[j].get(key);
         if(!best||y<best.y)soles[j].set(key,{o,i,y});
       }
     });
     legs.forEach((leg,i)=>leg.samples=[...soles[i].values()]);
   }
   function contactHands(w){
     for(const {p,upper,lower,wrist,s} of hands){
       p.visible=true;
       aim(upper,lower,V(.046*s,-.11,.077),w);aim(lower,wrist,V(-.046*s,-.046,.108),w);
       const a=root.worldToLocal(world(lower)),b=root.worldToLocal(world(wrist)),d=b.clone().sub(a).normalize();
       p.scale.setScalar(mix(.817,1,w));p.position.copy(b).addScaledVector(d,mix(s===1?.022:.034,s===1?.011:.013,w));
       p.quaternion.setFromUnitVectors(Z,d);
     }
   }
   function pose(clip,time,opts={}){
     const {sit=0,id='',tilt=0,turnHead=0,walk=0,stride=0,distance=0,lie=false}=opts;
     const light=I.getState?.()||{};for(const m of lit)m.emissiveIntensity=.21+1.15*(light.night||0)+.32*(light.dusk||0);
     for(const [o,q] of saved)o.quaternion.copy(q);
     const active=actions[clips[clip]]||actions[clips.idle],seated=actions[clips.sit]||active,steps=actions[clips.walk]||active;
     for(const a of Object.values(actions)){
       const dur=a.getClip().duration;
       a.weight=(a===active?(1-sit)*(1-walk):0)+(a===steps?walk*(1-sit):0)+(a===seated?sit:0);
       a.time=a===steps&&walk>0?((distance/(stride||.26547))%1)*dur:((a===seated&&sit>0?0:time)%dur+dur)%dur;
     }
     mixer.update(0);
     for(const [o,q] of saved)q.copy(o.quaternion);
     for(const o of shapes){
       const m=o.morphTargetDictionary;
       if(m.SeatedFit!==undefined)o.morphTargetInfluences[m.SeatedFit]=sit*(o.name==='Hair'?.365+max(0,-tilt)*.52:1);
       if(m.LyingFit!==undefined)o.morphTargetInfluences[m.LyingFit]=lie?1:0;
     }
     actor.position.set(0,seatY*sit,0);
     if(Array.isArray(description.sitOffset)){actor.position.x=description.sitOffset[0]*sit;actor.position.z=description.sitOffset[2]*sit}
     if(chibi)actor.position.z+=(seatFront[id]||0)*sit;
     actor.rotation.set(lie?-PI*.5:0,description.facing,0,'YXZ');
     if(lie){actor.position.y=.064;actor.position.z=.55}
     if(chibi){
       const ground=id==='meadow';
       for(const leg of legs){
         if(sit>0){
           rotate(leg.knee,X,-sit*(ground?1.893:.54));
           rotate(leg.foot,X,sit*(ground?.927:.51));
         }
         if(walk>0&&stride>.33){
           const swing=-cos(2*PI*(distance/stride-.043))*leg.s*walk*min(.279,(stride-.265)*.81);
           rotate(leg.hip,X,swing);
           rotate(leg.knee,X,max(0,swing)*.76);
           rotate(leg.foot,X,-swing*.74);
         }
       }
       rotate(bone('WhaleTail'),Z,.72*sit+.45*walk);
       rotate(bone('Head'),X,tilt);
       rotate(bone('Head'),Y,turnHead);
       contactHands(sit);
     }
     root.updateMatrixWorld(true);
   }
   const stairs=IslandMap.pathTo('climb','top');
   function project(p,path){
     let d=Infinity,k=0;
     for(let i=1;i<path.length;i++){
       const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[2]-a[2];
       const u=clamp(((p.x-a[0])*dx+(p.z-a[2])*dz)/(dx*dx+dz*dz));
       const ex=p.x-a[0]-u*dx,ez=p.z-a[2]-u*dz,dist=ex*ex+ez*ez;
       if(dist<d){d=dist;k=i-1+u}
     }
     return k;
   }
   function pathPosition(path,k){
     if(k<=0)return path[0];if(k>=path.length-1)return path.at(-1);
     const i=Math.floor(k);return blend(path[i],path[i+1],k-i);
   }
   function placeFoot(leg,target,weight,keep=false){
     const {hip,knee,foot}=leg;
     const a=world(hip),b=world(knee),c=world(foot),thigh=a.distanceTo(b),shin=b.distanceTo(c);
     const preserve=foot.getWorldQuaternion(Q()).slerp(root.quaternion.clone().multiply(leg.rest),keep?0:weight);
     c.lerp(target,weight);
     const d=c.clone().sub(a),len=d.length();if(len<.004)return;
     const reach=(thigh*thigh+len*len-shin*shin)/(2*len),axis=d.normalize(),pole=Z.clone().applyQuaternion(root.quaternion);
     pole.addScaledVector(axis,-pole.dot(axis)).normalize();
     const bend=axis.multiplyScalar(reach).addScaledVector(pole,sqrt(max(0,thigh*thigh-reach*reach)));
     const inv=root.quaternion.clone().invert();aim(hip,knee,bend.applyQuaternion(inv));aim(knee,foot,c.sub(world(knee)).applyQuaternion(inv));
     foot.quaternion.copy(knee.getWorldQuaternion(Q()).invert().multiply(preserve));
   }
   // Parameterise each foot by alternating tread indices. The sole lifts
   // before moving across a riser; an analytic two-link solve bends the knee.
   // This works in both directions and also when the timeline is sampled backwards.
   function stepOnStairs(k,weight){
     const fluke=bone('WhaleTail');
     rotate(fluke,Z,.471*weight);
     for(const o of shapes)if(o.name==='Hair'||o.name==='Tail'){
       o.morphTargetInfluences[o.morphTargetDictionary.LyingFit]=(o.name==='Hair'?.69:.973)*weight;
       o.morphTargetInfluences[o.morphTargetDictionary.SeatedFit]=(o.name==='Hair'?.27:.12)*weight;
     }
     const prev=pathPosition(stairs,k-.02),next=pathPosition(stairs,k+.02);
     const up=cos(yaw(prev,next)-root.rotation.y)>0;
     actor.position.z-=(up?.085:.056)*weight;actor.position.y-=weight*((up?.062:.081)+.009*cos(2*PI*k));
     root.updateMatrixWorld(true);
     for(let i=0;i<2;i++){
       const j=2*Math.floor((k-i)*.5)+i,u=k-j;
       const h=ramp(.22,1.62,u),advance=ramp(.644,1.536,u);
       const p=pathPosition(stairs,j+advance*2);
       const target=V(...p).add(V(legs[i].s*.051,0,-.051).applyQuaternion(root.quaternion));
       target.y=mix(pathPosition(stairs,j)[1],pathPosition(stairs,j+2)[1],h)+.0823+.106*sin(PI*h);
       placeFoot(legs[i],target,weight);
     }
   }
   let floorAt;
   function plant(){
     if(!chibi||!legs.length)return;
     floorAt??=walkSurface(I);
     const {x,y,z}=root.position;
     const climbing=x>6.125&&z<-4.735&&z>-11.143&&y>3.23;
     const k=climbing?project(root.position,stairs):0;
     const amount=ramp(0,.972,k)*ramp(35,34.028,k);
     if(amount>0)stepOnStairs(k,amount);
     root.updateMatrixWorld(true);
     const point=V(),lifts=legs.map(({samples})=>{
       let offset=-Infinity;
       for(const {o,i} of samples){
         o.getVertexPosition(i,point).applyMatrix4(o.matrixWorld);
         const h=max(floorAt(point.x,point.z,y),floorAt(point.x+.012,point.z+.012,y),floorAt(point.x-.012,point.z-.012,y));
         offset=max(offset,h+.0024-point.y);
       }
       return offset;
     });
     const rise=min(...lifts);
     if(!Number.isFinite(rise))return;
     const bodyLift=max(-.034,min(.028,rise))*(1-amount);
     actor.position.y+=bodyLift;root.updateMatrixWorld(true);
     for(let i=0;i<legs.length;i++){
       const up=min(.217,lifts[i]-bodyLift);if(up<.0001)continue;
       const p=world(legs[i].foot);p.y+=up;
       placeFoot(legs[i],p,1,true);
     }
     root.updateMatrixWorld(true);
   }
   function onGrass(y,w){
     if(w<.0001||w>.99999||!chibi)return;
     let low=Infinity;const p=V();
     for(const leg of legs)for(const {o,i} of leg.samples){
       o.getVertexPosition(i,p).applyMatrix4(o.matrixWorld);low=min(low,p.y);
     }
     actor.position.y+=max(0,y+.0019-low);root.updateMatrixWorld(true);
   }
   function incline(){
     if(!chibi)return;
     const d=I.layout,a=d.r,q=Q().setFromAxisAngle(V(cos(a),0,-sin(a)),Math.atan(d.height(-1)-d.height(0)));
     actor.position.y-=.017;root.updateMatrixWorld(true);
     for(const leg of legs){
       const p=world(leg.foot),z=d.local([p.x,p.z])[1];p.y=d.height(z)+.04669+.08211;
       placeFoot(leg,p,1);const desired=q.clone().multiply(root.quaternion).multiply(leg.rest);
       leg.foot.quaternion.copy(leg.knee.getWorldQuaternion(Q()).invert().multiply(desired));
     }
     root.updateMatrixWorld(true);
   }
   // Soft, local contact shade. The cast sun shadow still follows the GLB.
   const pixels=new Uint8Array(64*64*4);
   for(let y=0;y<64;y++)for(let x=0;x<64;x++){
     const d2=((x-31.5)**2+(y-31.5)**2)/1024;
     pixels.set([255,255,255,Math.round(255*max(0,1-d2)**2.41)],4*(64*y+x));
   }
   const map=new T.DataTexture(pixels,64,64);map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
   const contact=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x282239,map,transparent:true,depthWrite:false,opacity:.36}));
   contact.name='contact shade';contact.renderOrder=1;root.add(contact);
   function shadow(row){
     const floorY=row.action==='walkTo'||row.action==='disembark';
     const seated=row.sit>.999,lie=row.action==='lie';
     const id=row.loc==='boat'?'boat':row.loc;
     const steep=floorY&&root.position.y>3.21&&root.position.y<9.184&&root.position.z<2;
     contact.visible=!steep&&(!row.sit||seated)&&row.action!=='standBoat';
     if(!contact.visible)return;
     const ground=id==='meadow'&&seated;
     contact.position.set(0,floorY?.008:.004,lie?0:seated?(ground?.173:.105):.082);
     contact.scale.set(lie?.86:ground?.711:seated?.581:.529,lie?1.21:ground?.985:seated?.234:.4,1);
     contact.material.opacity=seated?.49:.389;
     contact.rotation.set(-PI*.5,0,0);
     if(!floorY&&['street','shop','postbox'].includes(id)){
       const a=I.layout.r-root.rotation.y;
       contact.quaternion.premultiply(Q().setFromAxisAngle(V(cos(a),0,-sin(a)),Math.atan(I.layout.height(-1)-I.layout.height(0))));
       contact.position.y-=.082*cos(a)*.093;
     }
   }
   return {root,actor,actions,mixer,pose,plant,bone,description,incline,shadow,onGrass};
 }

 function schedule(I,start=0,{realtime=false}={}){
   const {spots,pathTo,pathLength}=IslandMap,f=I.ferry;
   const origin=f.pose(realtime?0:.435),from=V(...f.seat.pos).applyEuler(new T.Euler(origin.pitch,origin.yaw,origin.roll,'YXZ')).add(V(...origin.pos)).toArray();
   const dock=f.pose(1).pos,boatSeat=dock.map((v,i)=>v+[-f.seat.pos[0],f.seat.pos[1],-f.seat.pos[2]][i]);
   const stood=[boatSeat[0],f.deck,dock[2]+.073];
   let cur=from,loc='boat',at=start;
   const timeline=[];
   function add(action,duration,to=loc,toPos=cur,route=null){
     const length=route?pathLength(route):0;
     if(realtime){
       if(action==='rideBoat')duration=f.TRIP_SECONDS;
       else if(action==='walkTo'||action==='disembark')duration=length/.75+.15;
     }
     const row={at,seconds:duration,action,loc,to,fromPos:cur,toPos,route,length};
     timeline.push(row);cur=toPos;loc=to;at+=duration;return row;
   }
   function walk(to,duration){add('walkTo',duration,to,spots[to],pathTo(loc,to))}
   add('rideBoat',15,'boat',boatSeat);
   add('standBoat',1.25,'boat',stood);
   add('disembark',2.75,'disembark',spots.disembark,[stood,[dock[0]-.843,f.deck,dock[2]],spots.disembark]);
   walk('street',5.7);walk('shop',2.3);
   add('curious',3);walk('beach',12);add('lookAround',2);
   walk('tidepool',4.5);add('lookDown',2.5);walk('meadow',27);
   add('sit',1.5,'meadow',I.anchors.meadow.pos);
   const gaze=add('stargaze',6.5);
   add('stand',1.5,'meadow',spots.meadow);walk('telescope',3.5);
   add('openRoof',1.5);add('moon',3.75);add('closeRoof',1);
   walk('pier',21.75);add('wave',1);
   return {timeline,start,seconds:at-start,realtime,meteorAt:gaze.at+3.8};
 }
 function installFigure(I){
   if(I.xiaolou)return I.xiaolou;
   const {anchors,spots,pathLength,pointAt}=IslandMap;
   let hero,request,run=null,fixed=null,ticket=0,meteor=false,lens=false,stars=false,lastTime=0;
   I.adoptFigure=adoptFigure;
   function load(options){
     if(options===undefined&&request)return request;
     const order=++ticket,source=options||{};
     const begin=async()=>{
     if(!options)Object.assign(source,await (await import('../room/slots.js')).outingSlot());
     const description={...fallback,...source,clips:{...fallback.clips,...source.clips}};
     if(source.url&&source.url!==fallback.url||source.object3D||source.asset)description.sourceHeight=source.sourceHeight||null;
     const fetching=source.asset||source.object3D||new ShrineGLTFLoader().loadAsync(description.url);
     const asset=await fetching;
       if(order!==ticket)return api.root;
       if(hero){hero.mixer.stopAllAction();hero.root.removeFromParent()}
       hero=rig(I,asset,description);
       api.body=hero;api.root=hero.root;I.figure=hero;
       if(api.live)update(lastTime);
       return hero.root;
     };
     request=begin().catch(err=>{if(order===ticket)request=null;throw err});
     return request;
   }
   function clearStage(){
     if(meteor){I.sky?.clearMeteor();meteor=false}
     if(stars){I.sky?.setLines(false);stars=false}
     if(lens){I.telescope?.(null,0,true);lens=false}
     if(run&&!run.external)I.glasshouse?.setRoof(0);
   }
   function stop(){
     clearStage();
     if(run&&!run.external)I.ferry.reset();
     fixed=run=api.schedule=null;api.live=api.sitting=api.onBoat=false;
     api.location=api.current=null;
     if(hero)hero.root.visible=false;
     return api;
   }
   function pose(id,angle,opts={}){
     if(id==='ferry')id='boat';
     if(id!=='boat'&&!anchors[id])throw new RangeError('Unknown figure location '+id);
     stop();fixed={id,angle,lie:!!opts.lie,seat2:!!opts.seat2};api.live=true;
     if(!hero)return load().then(()=>update(lastTime));
     return update(lastTime);
   }
   function lie(id='meadow'){
     if(!['glasshouse','meadow'].includes(id))throw new RangeError('A reclining place is required');
     return pose(id,undefined,{lie:true});
   }
   // An external schedule controls the traveller alone. The caller remains
   // responsible for the time of day, stage, camera and all sky effects.
   const itinerary=[['walkTo','shelter'],['sit'],['lookAround',null,4],['stand'],['walkTo','pier']];
   function follow(plan){
     const rows=plan.timeline||plan;
     if(!Array.isArray(rows)||!rows.length)throw new TypeError('Expected a nonempty timeline');
     const start=plan.start??rows[0].at??I.getState?.().t??0;
     let at=start,here='pier',seated=false;
     const timeline=rows.map(row=>{
       const action=row.action||'idle',loc=row.loc??row.from??here,to=action==='walkTo'?row.to:loc;
       if(!Object.hasOwn(anchors,loc)||!Object.hasOwn(anchors,to))throw new RangeError('Invalid island anchor '+loc+' / '+to);
       if(row.at!=null){
         if(row.at<at-1e-6)throw new RangeError('Overlapping island actions');
         at=row.at;
       }
       const moving=action==='walkTo'||row.gangway,sitting=row.sitting??(action==='stand'||seated&&loc===here);
       if(!row.aboard&&(sitting||action==='sit')&&anchors[loc].pose!=='sit')throw new RangeError('No seat at '+loc);
       const route=moving?row.route||IslandMap.pathTo(loc,to):null,length=route?pathLength(route):0;
       const seconds=row.seconds??row.durationSec??row.duration??(moving?length/(row.speed??.75):1.2);
       if(!Number.isFinite(at)||!Number.isFinite(seconds)||seconds<=0||moving&&!length)throw new RangeError('Invalid island timing or route');
       const r={...row,at,seconds,action,loc,to,sitting,fromPos:spots[loc],toPos:spots[to],route,length};
       if(moving)r.speed=length/seconds;
       here=to;seated=!moving&&action!=='stand'&&(action==='sit'||sitting);at+=seconds;
       return r;
     });
     const seconds=plan.seconds??at-start;
     if(!Number.isFinite(seconds)||seconds<at-start-1e-6)throw new RangeError('Incomplete timeline');
     stop();run=api.schedule={start,timeline,seconds,realtime:true,external:true,loop:!!plan.loop,source:plan.source};
     api.live=true;lastTime=I.getState?.().t??start;
     if(!hero)load();else update(lastTime);
     return run;
   }
   function play(script=itinerary,t0=I.getState?.().t||0,loop=false){
     const timeline=[];
     let loc='pier',sitting=false;
     function add(action,seconds,to=loc,extra={}){
       timeline.push({...extra,action,seconds,loc,to,sitting});
       if(action==='sit'||action==='stand')sitting=action==='sit';
       loc=to;
     }
     function rise(len){if(sitting)add('stand',len??1.24)}
     function walkTo(id,speed=.75,len){
       rise();
       if(id===loc)return;
       const route=IslandMap.pathTo(loc,id);
       add('walkTo',len??pathLength(route)/(speed??.75),id,{route});
     }
     for(const item of script){
       const [act,id,len,speed]=Array.isArray(item)?item:typeof item==='string'?[item]:
         [item.action??item.type,item.anchorId??item.anchor??item.to??item.loc,item.seconds??item.durationSec??item.duration,item.speed];
       if(act==='walkTo'||act==='shelter')walkTo(id,speed,len);
       else if(act==='stand')rise(len);
       else{
         if(id&&loc!==id)walkTo(id,speed);
         if(act==='sit'){if(!sitting)add('sit',len??1.32)}
         else add(act,len??2.6);
       }
     }
     add('idle',1);
     return follow({start:t0,timeline,loop,source:script});
   }
   function demo(start=I.getState?.().t||0,options={}){
     if(!arguments.length&&I.videoExport&&I.play)return I.play('journey');
     if(start&&typeof start==='object'){options=start;start=I.getState?.().t||0}
     stop();run=api.schedule=schedule(I,start,options);api.live=true;lastTime=start;
     if(!hero)load();else update(start);
     return run;
   }
   function sample(t){
     if(!run)return null;
     const dt=run.loop?Math.floor(max(0,t-run.start)/run.seconds)*run.seconds:0;
     const row=run.timeline.findLast(a=>a.at<=t-dt)||run.timeline[0];
     const u=min(row.seconds,max(0,t-row.at-dt));
     return {...row,u,p:clamp(u/row.seconds),at:row.at+dt,dt};
   }
   function show(state){
     const {root}=hero;
     const current={...state,pos:root.position.toArray(),yaw:root.rotation.y,sitting:(state.sit||0)>.5};
     hero.shadow(state);root.visible=true;root.updateMatrixWorld(true);
     api.current=current;api.location=current.loc;api.onBoat=current.loc==='boat';api.sitting=current.sitting;
     return current;
   }
   function place(p,yaw){
     hero.root.position.set(...p);hero.root.rotation.set(0,yaw,0,'YXZ');
   }
   function chair(secondary=false){
     const f=I.ferry;
     hero.root.position.set(...f.chair(secondary).pos);
     hero.root.quaternion.copy(f.group.quaternion);
   }
   function posed({id,angle,lie,seat2}){
     const a=anchors[id],sit=lie?0:id==='boat'||a.pose==='sit'?1:0;
     if(id==='boat')chair(seat2);
     else place(seat2&&a.seat2?a.seat2:a.pos,angle??a.yaw);
     if(lie&&id==='glasshouse')place(IslandMap.room(1.224,-.863,.574),IslandMap.glassYaw+PI/2);
     if(id==='meadow')hero.root.position.y=I.layout?.h??9.18;
     const tilt=lie?0:sit?(id==='meadow'?-.193:-.108):-.047;
     hero.pose('idle',0,{id,sit,lie,tilt});
     if(['street','shop','postbox'].includes(id))hero.incline();
     return show({loc:id,action:lie?'lie':sit?'sit':'idle',sit});
   }
   function stage(a,t){
     const {action,u,p}=a;
     if(action==='rideBoat')I.ferry.seek(mix(run.realtime?0:.435,1,p));
     else if(I.ferry.progress!==1||I.ferry.returning)I.ferry.reset();
     const lines=action==='stargaze'&&u>=1;
     if(stars!==lines){I.sky?.setLines(lines);stars=lines}
     const age=t-run.meteorAt;
     if(age>=0&&age<1.59){I.sky?.meteor(V(-.33,.71,.64).normalize(),age);meteor=true}
     else if(meteor){I.sky?.clearMeteor();meteor=false}
     if(action==='moon'){
       I.telescope?.('moon',ramp(0,.126,p)*ramp(1,.874,p));lens=true;
     }else if(lens){I.telescope?.(null,0,true);lens=false}
     const roof=action==='moon'?1:action==='openRoof'?smooth(p):action==='closeRoof'?1-smooth(p):0;
     I.glasshouse?.setRoof(roof);
   }
   function walk(a){
     const {u,seconds,length,route,action,loc,to}=a;
     const ease=min(.135,seconds*.175);
     // Integrate a symmetric speed ramp instead of jumping to cruise speed.
     const dist=u<ease?u*u/(2*ease):u>seconds-ease?seconds-ease-(seconds-u)**2/(2*ease):u-ease*.5;
     const d=run.external?u*a.speed:clamp(dist/(seconds-ease))*length;
     const value=pointAt(route,d),behind=pointAt(route,max(0,d-.109)),ahead=pointAt(route,min(length,d+.131));
     let facing=yaw(behind.pos,ahead.pos);
     const facingStart=action==='disembark'?-PI/2:loc==='disembark'?PI:anchors[loc].yaw;
     const facingEnd=action==='board'?PI/2:to==='disembark'?PI:anchors[to].yaw;
     facing=turn(facingStart,facing,ramp(0,.185,u));
     facing=turn(facing,facingEnd,ramp(seconds-.185,seconds,u));
     place(value.pos,facing);
     const stride=run.realtime?.293:mix(.383,.648,clamp((length/seconds-1)/1.42));
     const weight=ramp(0,.096,u)*ramp(seconds,seconds-.102,u);
     hero.pose('idle',a.u,{walk:weight,stride,distance:d});hero.plant();
   }
   function performExternal(a){
     const {action,loc,p,u}=a,d=anchors[loc];
     if(action==='rideBoat'){
       I.ferry.seek(p,a.returning);chair()
       hero.pose('idle',u,{sit:1,id:'boat',turnHead:.23*sin(u*.69)})
       return show({...a,loc:'boat',sit:1})
     }
     if(a.aboard){
       I.ferry.seek(1)
       const sit=a.returning?smooth(p):1-smooth(p)
       const chairPos=I.ferry.chair().pos,deck=I.ferry.pose(1).pos
       place(blend([chairPos[0],I.ferry.deck,deck[2]+.073],chairPos,sit),turn(a.returning?PI/2:-PI/2,PI,sit))
       hero.root.position.y+=.073*sin(PI*sit);hero.pose('idle',u,{sit,id:'boat'})
       return show({...a,loc:'boat',sit})
     }
     if(a.gangway)I.ferry.seek(1)
     if(action==='walkTo'||a.gangway){walk(a);return show({...a,sit:0})}
     const sit=action==='sit'?smooth(p):action==='stand'?1-smooth(p):a.sitting?1:0;
     place(blend(spots[loc],d.pos,sit),d.yaw);
     const lift=sin(PI*sit);
     hero.root.position.y+=(loc==='meadow'?.082:.116)*lift;
     if(loc==='glasshouse')hero.root.translateX(-.185*lift);
     const look=action==='lookAround'||action==='look',clip=look?'look':['lookDown','buy','mail','observe'].includes(action)?'curious':['wave','nod','curious'].includes(action)?action:'idle';
     const tilt=action==='stargaze'?-.291:action==='lookDown'?.18*sin(PI*p):-.108*sit;
     hero.pose(clip,u,{sit,id:loc,tilt,turnHead:look&&sit?.155*sin(u*1.22):0});
     if(loc==='meadow')hero.onGrass(d.pos[1],sit);
     if(['street','shop','postbox'].includes(loc))hero.incline();
     return show({...a,sit});
   }
   function perform(a,t){
     if(run.external)return performExternal(a);
     const {action,loc,p,u}=a;
     stage(a,t);
     let sit=0;
     if(action==='rideBoat'){
       sit=1;chair();hero.pose('idle',u,{sit,id:'boat',turnHead:.318*sin(u*.742)*ramp(1,.834,p)});
     }else if(action==='standBoat'){
       sit=1-smooth(p);
       place(blend(a.fromPos,a.toPos,1-sit),turn(PI,-PI/2,ramp(.43,1,p)));
       hero.root.position.y+=.073*sin(PI*sit);
       hero.pose('idle',u,{sit,id:'boat'});
     }else if(action==='walkTo'||action==='disembark')walk(a);
     else if(action==='sit'||action==='stand'||action==='stargaze'){
       sit=action==='sit'?smooth(p):action==='stand'?1-smooth(p):1;
       place(blend(spots.meadow,anchors.meadow.pos,sit),anchors.meadow.yaw);
       hero.root.position.y+=.082*sin(PI*sit);
       hero.pose('idle',u,{sit,id:'meadow',tilt:-.341*sit,turnHead:action==='stargaze'?.18*sin(u*.606):0});
       hero.onGrass(anchors.meadow.pos[1],sit);
     }else{
       place(a.fromPos,anchors[loc].yaw);
       const clip=({lookAround:'look',wave:'wave',curious:'curious',lookDown:'curious'})[action]||'idle';
       hero.pose(clip,u,{tilt:action==='lookDown'?.216*sin(PI*p):action==='openRoof'?-.319*sin(PI*p):0});
       if(['street','shop','postbox'].includes(loc))hero.incline();
     }
     return show({...a,sit});
   }
   function update(t){
     lastTime=t;
     if(!api.live||!hero)return null;
     if(fixed)return posed(fixed);
     return run?perform(sample(t),t):null;
   }
   function seek(t){
     if(!run)demo(0);
     if(!hero)return load().then(()=>update(t));
     return update(t);
   }
   const api=I.xiaolou={load,pose,demo,stop,lie,play,follow,itinerary,update,seek,sample,description:fallback,live:false,root:null,schedule:null,current:null,location:null};
   return api;
 }
 globalThis.installFigure=installFigure;
})();
