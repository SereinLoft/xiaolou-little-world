'use strict'
;(()=>{
function create(I){
 const {camera:cam,layout:d,anchors}=I,room=(x,y,z)=>I.room(x,z,y),vec=(...p)=>new THREE.Vector3(...p),as=p=>p.isVector3?p:vec(...p);
 const v=(a,h)=>[a[0],h,a[1]],lane=(x,y,z)=>v(d.lane(x,z),d.height(z)+y),top=(x,y,z)=>v(d.high(x,z),d.h+y);
 const plus=(p,q)=>p.map((c,i)=>c+q[i]),shift=(p,x,y,z)=>plus(p,[x,y,z]);
 function aim(p,target,fov=54){
  cam.position.copy(as(p));cam.fov=fov;
  cam.lookAt(as(target));cam.updateMatrixWorld();cam.updateProjectionMatrix();
  I.focus=as(target).clone()
 }
 function along(p,yaw,tilt=0,dist=3){
  return shift(p,sin(yaw)*cos(tilt)*dist,sin(tilt)*dist,cos(yaw)*cos(tilt)*dist)
 }
 const views={
  overview:[[50,48,46],[4.7,1.7,3.8],38.5],
  island:[[-14,22,63],[.1,2.9,1.94],35.5],
  arrival:[[-7.47,3.02,30.97],[-10.71,4.83,5],58],
  pier:[[-7.47,3.02,30.97],[-10.71,4.83,5],58],
  shelter:[[-7.94,2.59,23.63],[-10.32,2.53,18.57],53],
  street:[lane(.697,1.521,5.96),lane(-.46,1.577,-.23),61],
  shop:[lane(.9,1.48,2.3),lane(-2.82,1.86,.45),59],
  postbox:[lane(-.35,1.15,4.88),lane(-2,.96,3.08),51],
  beach:[[15.1,1.53,18.2],[8.21,1.47,12.5],62],
  tidepool:[[20.91,2.44,14.83],[23.51,.41,12.81],45],
  lighthouse:[[-20.8,5.12,26],[-23,7.22,12],58],
  stairs:[[5.71,8.22,-4.76],[9.4,5.96,-6.16],61],
  bridge:[[6.43,5.27,4.81],[2.12,3.75,-1.6],63],
  meadow:[top(1.09,1.196,7.15),top(.297,3.42,-4.3),54],
  summit:[top(1.09,1.196,7.15),top(.297,3.42,-4.3),54],
  bench:[top(-1.42,1.35,1.98),top(-3.12,1.48,-2.2),58],
  glasshouse:[top(-.63,1.33,4.91),top(3.81,1.69,-.7),49],
  telescope:[room(.37,1.14,1.52),room(-.883,1.33,.44),54],
  crossing:[[-.72,4.65,2.59],[7.56,6.52,-6.83],64],
  coast:[[12,5.31,28.4],[9.45,1.92,11.73],45],
  harbor:[top(-.58,2.28,-4.72),[-7.1,4.88,76],19],
  sweep:[[-6.14,6.07,27],[-18,7.14,13.83],59]
 };
 function view(id){aim(...(views[id]||views.overview));return id}
 function eye(id){
  const a=anchors[id];if(!a)throw RangeError(id);
  const p=shift(a.pos,0,a.pose==='sit'?.75:1,0);
  const look={
    pier:[-9.72,3.46,12.16],shelter:[-7.29,2.12,23.94],street:lane(-1.82,1.64,-.206),shop:lane(-2.65,1.47,.58),
    postbox:lane(-2,1.03,3.18),beach:[17.71,.9,20.93],tidepool:[23.26,.565,12.82],lighthouse:[-13.34,2.41,30.91],
    stairs:[-1.5,3.31,6.42],meadow:along(p,-.50,.45),bench:along(p,-.55,.274),
    glasshouse:room(-.93,1.78,.03),telescope:room(-.883,1.33,.44)
  };
  aim(p,look[id]||along(p,a.yaw),({shop:72,street:70,tidepool:62,glasshouse:78,telescope:72,postbox:74,meadow:71,stairs:66})[id]||62)
 }
 function shop(x,y,z){
  const [u,t]=tr(d.lane(-4.72,.05),.91,[x,z]);return [u,d.height(.05)+.114+y,t]
 }
 function detail(key){
  const shots={
   starfish:[[22.54,1.075,12.86],[22.824,.592,12.47],51],
   crab:[[23.268,.908,13.333],[23.787,.689,12.996],54],
   glass:[[22.823,1.089,13.504],[23.198,.57,13.32],42],
   candy:[shop(.088,1.28,2.768),shop(-.273,1.165,2.033),44],
   postcard:[shop(-1.932,1.286,3.008),shop(-1.632,1.21,2.114),42],
   postbox:[lane(-.99,1.201,4.76),lane(-1.96,.87,3.18),52],
   lighthouse:[[-19.6,3.019,22.363],[-23,6.725,12],66],
   glasshouse:views.glasshouse,
   telescope:views.telescope,
   rabbit:[top(-.69,.44,-.31),top(-1.32,.317,-1.222),44]
  };
  if(!shots[key])throw RangeError(key);aim(...shots[key])
 }
 const portraits={
  pier:[.174,2.82,1.13],shelter:[-.625,2.312,.867],street:[.021,2.55,1.13],shop:[1.05,2.11,1.17],
  postbox:[.502,2.17,1.13,-.169],beach:[-.96,2.67,.91],tidepool:[1.84,2.79,1.46],lighthouse:[.32,2.63,1.13],
  stairs:[-1.043,1.684,1.21],meadow:[-.52,2.313,.94],bench:[-.53,2.24,.94],
  glasshouse:[1.78,1.54,.57],telescope:[-2.034,1.389,.946,.114]
 };
 function portrait(id,override){
   const a=anchors[id],[yaw,dist,h,pan=0]=override||portraits[id],sit=a.pose==='sit';
   const p=shift(a.pos,sin(yaw)*dist,h,cos(yaw)*dist),target=shift(a.pos,cos(yaw)*pan,sit?.237:.57,-sin(yaw)*pan)
   aim(p,target,2*Math.atan((sit?.832:.91)/dist)*180/PI);
   I.xiaolou.pose(id,sit?undefined:yaw)
 }
 function boat(id){
  const group=I.ferry.group;group.updateMatrixWorld(true);
  const pos=(x,y,z)=>group.localToWorld(vec(x,y,z)).toArray();
  if(id==='seat')return aim(pos(-.456,2.152,.47),pos(.334,1.77,-.919),55);
  if(id==='riding')return aim(pos(.042,2.408,1.43),pos(.12,2.51,9.6),56);
  const target=id==='far'?[.16,3.21,.83]:id==='sea'?[-1.89,4.22,.67]:[-8.93,4.73,12.8];
  aim(pos(.046,2.395,2.62),target,id==='far'?40:id==='sea'?51:65)
 }
 function stars(key){
   let p=shift(anchors.meadow.pos,0,5.18,0),direction,fov;
   if(key==='meteor'){
    direction=as(along([0,0,0],-.41,.79,1));I.sky.meteor(direction.clone(),.61);fov=56
   }else if(key==='moon'){direction=I.sky.direction('moon');fov=11}
   else if(key==='milkyway'){direction=I.sky.direction('milkyway');if(direction.y<.31)direction=direction.clone().setY(.79).normalize();fov=69}
   else{let shot=I.sky.frame(key);direction=shot.direction;fov=shot.fov}
   aim(p,as(p).addScaledVector(direction,55),fov)
   if(key==='milkyway'){cam.rotateZ(-.51);cam.updateMatrixWorld()}
 }
 return {aim,views,view,eye,detail,portrait,portraits,boat,stars,along,lane,top,shift,shop}
}
globalThis.IslandCameras={create}
})()
