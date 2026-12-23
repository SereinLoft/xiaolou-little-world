// Coordinates use the same metres and axes as layout.json. Walk boxes stop short
// of the walls. The little gaps between them are crossed at paired thresholds.
export const rooms={
 living:{name:'客厅',icon:'sofa',home:'living',eye:[5.556,1.44,1.357],look:[2.83,1.03,3.85],bounds:[.93,1.09,7.32,5.01],
   boxes:[[1.95,3.49,4.83,4.61],[4.687,3.577,5.346,4.335],[2.41,2.09,4.26,2.99],[5.79,1.37,7.02,2.48],[5.54,2.855,6.805,3.994],[6.4,2.852,7.127,3.58],[.65,3.61,1.75,4.97],[6.071,4.668,7.414,5.221]]},
 study:{name:'书房',icon:'book',home:'study',eye:[10.39,1.39,3.143],look:[9.24,1.067,1.75],bounds:[8.07,.92,11.19,3.257],
   boxes:[[8.34,1.335,9.954,2.584],[10.77,.82,11.49,2.413],[8.02,.8,8.48,1.44]]},
 bedroom:{name:'卧室',icon:'moon',home:'bedroom',eye:[11.067,1.416,4.14],look:[9.354,.913,5.42],bounds:[8.154,4.025,11.26,7.194],
   boxes:[[8.29,4.657,10.656,6.21],[7.87,3.93,8.707,4.369],[7.94,6.21,8.815,7.13]]},
 studio:{name:'画室',icon:'palette',home:'studio-easel',eye:[14.747,1.5,3.965],look:[13.387,1.121,2.069],bounds:[12.238,1.151,15.016,7.242],
   boxes:[[12.32,1.137,14.349,2.868],[12.01,5.309,12.443,6.87]]},
 balcony:{name:'阳台',icon:'mail',home:'balcony',eye:[1.524,1.308,6.03],look:[3.71,1.01,7.348],bounds:[1.06,5.95,7.058,7.338],
   boxes:[[2.074,6.763,2.737,7.58],[3.283,6.48,3.922,7.14],[4.472,5.83,6.224,6.865],[3.974,5.75,4.287,6.047]]},
 garden:{name:'花园',icon:'flower',home:'garden',eye:[4.582,.621,11.382],look:[7.054,.163,10.654],bounds:[1.326,8.742,14.841,13.84],
   boxes:[[6.05,9.887,7.516,10.816],[11.839,8.2,14.375,9.378],[12.04,11.196,15.5,14.2]],
   circles:[[3,12.8,1.146],[4.419,13.146,.423],[7.1,9.62,.41]]},
 greenhouse:{name:'暖房',icon:'sprout',home:'greenhouse',eye:[13.012,.565,9.928],look:[14.654,.458,10.54],bounds:[12.177,8.047,13.997,10.086],
   boxes:[[12.025,7.83,12.692,9.068],[12.37,8.974,12.89,9.412],[13.258,8.734,14.22,9.437],[12.6,7.76,14.18,8.36],[12.846,8.337,13.39,8.936]],
   circles:[[12.077,9.334,.289]]},
 observatory:{name:'观星亭',icon:'star',home:'observatory-deck',eye:[12.126,.603,12.67],look:[13.795,.294,12.559],bounds:[11.672,11.32,14.844,13.713],
   boxes:[[13.339,11.763,14.665,12.514],[13.817,11.296,14.575,11.858]],circles:[[13.492,13.167,.325]]}
};
export const paths=[
 ['living',7.305,1.121,'study',8.08,2.954],
 ['living',7.197,4.302,'bedroom',8.229,4.511],
 ['living',5.509,4.952,'balcony',4.411,6.227],
 ['study',10.528,3.247,'bedroom',10.861,4.056],
 ['study',11.175,2.802,'studio',12.264,3.142],
 ['bedroom',11.228,6.622,'studio',12.267,6.971],
 ['balcony',4.112,7.282,'garden',3.612,8.764],
 ['garden',13.047,9.59,'greenhouse',13.048,10.059],
 ['garden',11.927,12.677,'observatory',11.691,12.685]
];
for(const room of Object.values(rooms))room.doors=[];
for(const [a,x,z,b,u,v] of paths){
 rooms[a].doors.push({to:b,x,z,u,v});
 rooms[b].doors.push({to:a,x:u,z:v,u:x,v:z});
}
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const stream=[[11.41,8.24],[11.4,9.25],[11.77,9.81],[11.61,10.16],[11.12,10.5],[10.21,10.58],[9.59,10.96],[9.18,11.41],[8.6,11.6],[7.78,11.59],[6.91,11.96],[6.19,12.48],[5.43,12.7],[4.68,12.54],[3.6,12.8]];
function river(x,z){
 const dx=x-8.6,dz=z-11.6;
 if(Math.abs(dx-.198*dz)<.381&&Math.abs(dz)<.813)return false;
 for(let i=1;i<stream.length;i++){
   const [a,b]=stream[i-1],u=stream[i][0]-a,v=stream[i][1]-b;
   const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
   if((a+t*u-x)**2+(b+t*v-z)**2<.114)return true;
 }
 return false;
}
export function free(room,x,z){
 const {bounds:[a,b,c,d],boxes,circles}=rooms[room];
 if(x<a||z<b||x>c||z>d)return false;
 if(boxes.some(([l,t,r,b])=>x>l&&x<r&&z>t&&z<b))return false;
 if(circles?.some(([u,v,r])=>(u-x)**2+(v-z)**2<r*r))return false;
 return room!=='garden'||!river(x,z);
}
export function height(id,x,z){
 if(id==='garden'){
   const bridge=Math.abs(x-8.6-.198*(z-11.6))<.381;
   return .664+(bridge?.176*Math.max(0,1-Math.abs(z-11.6)/.923):0);
 }
 if(id==='observatory')return .602+.099*Math.min(1,Math.max(0,(x-12)*3));
 return rooms[id].eye[1];
}
// Visibility checks also smooth the path across the bridge and around furniture.
function clear(id,a,b,can){
 // A short chord at a corner can pass between equally spaced samples.
 const box=rooms[id].boxes;
 if(can===free){
   for(const [l,t,r,d] of box){
     let lo=0,hi=1;
     for(const [u,v,m,n] of [[a.x,b.x,l,r],[a.z,b.z,t,d]]){
       if(v===u){if(u<=m||u>=n){hi=-1;break}continue}
       const p=(m-u)/(v-u),q=(n-u)/(v-u);
       lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));
     }
     if(lo<hi)return false;
   }
 }
 const n=Math.ceil(distance(a,b)/.047);
 for(let j=1;j<=n;j++)if(!can(id,a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n))return false;
 return true;
}
export function route(id,start,goal,can=free){
 if(!can(id,goal.x,goal.z))return [];
 if(clear(id,start,goal,can))return [goal];
 const [l,t,r,b]=rooms[id].bounds,step=can===free?.108:.065,w=Math.ceil((r-l)/step)+1;
 const seen=new Set(),queue=[{x:start.x,z:start.z,prev:null}];
 for(let i=0;i<queue.length;i++){
   const cur=queue[i];
   if(distance(cur,goal)<.23&&clear(id,cur,goal,can)){
     const a=[goal];let p=cur;
     while(p){if(p.prev&&!clear(id,p.prev,a[0],can))a.unshift(p);p=p.prev}
     return a;
   }
   for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
     const x=cur.x+u*step,z=cur.z+v*step;
     if(x<l||z<t||x>r||z>b)continue;
     const key=Math.round((z-t)/step)*w+Math.round((x-l)/step);
     if(!seen.has(key)&&can(id,x,z)&&clear(id,cur,{x,z},can)){
       seen.add(key);queue.push({x,z,prev:cur});
     }
   }
 }
 return [];
}
