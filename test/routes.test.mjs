import assert from 'node:assert/strict';
import {walkRooms,nearest,footRoute,accessible,clearance} from '../web/room/roam/clearance.js';
import {distance} from '../web/room/roam/plan.js';
let stats={};
for(const [id,data] of Object.entries(walkRooms)){
 const [x,,z]=data.eye,[l,t,r,b]=data.bounds;
 const corners=[[l,t],[r,t],[r,b],[l,b]].map(([x,z])=>nearest(id,x,z));
 const points=[{x,z},...corners,...data.doors];
 let paths=0,min=Infinity,count=0;
 for(const p of points)for(const door of data.doors){
   assert(accessible(id,p.x,p.z));
   assert(accessible(door.to,door.u,door.v));
   const other=walkRooms[door.to].doors.find(q=>q.to===id);
   assert.equal(other.x,door.u);assert.equal(other.z,door.v);
   if(distance(p,door)<.001)continue;
   const path=footRoute(id,p,door);
   assert(path.length,id+' to '+door.to+' from '+JSON.stringify(p));
   let a=p;
   for(const v of path){
      const n=Math.ceil(distance(a,v)/.01);
      for(let k=0;k<=n;k++){
        const x=a.x+(v.x-a.x)*k/n,z=a.z+(v.z-a.z)*k/n;
        const d=clearance(id,x,z);
        assert(d>=.35,id+' too close at '+x+','+z);
        min=Math.min(min,d);count++;
      }
      a=v;
   }
   paths++;
 }
 stats[id]={paths,min,count,doors:data.doors,eye:data.eye,corners};
 console.log(id,paths+' routes',min.toFixed(4)+' m');
}
