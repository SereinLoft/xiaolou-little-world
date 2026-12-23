import assert from 'node:assert/strict';
import {stops,routine,passages,trail} from '../web/room/life/routine.js';
import {rooms,free,distance} from '../web/room/roam/plan.js';

let pairs=0,bridges=0;
for(const [from,a] of Object.entries(stops)){
  assert(free(a.place,...a.near),from);
  for(const [to,b] of Object.entries(stops)){
    if(from===to)continue;
    const steps=trail(from,to);
    const [x,z]=b.stand||b.near;
    assert(distance(steps.at(-1).b,{x,z})<1e-6,from+' to '+to);
    assert.equal(steps[0].place,a.place);assert.equal(steps.at(-1).place,b.place);
    for(const [i,s] of steps.entries()){
      if(i)assert(distance(steps[i-1].b,s.a)<.0001);
      if(s.kind!=='walk')continue;
      const n=Math.ceil(s.length/.047);
      for(let k=0;k<=n;k++){
        const x=s.a.x+(s.b.x-s.a.x)*k/n,z=s.a.z+(s.b.z-s.a.z)*k/n;
        assert(free(s.place,x,z),from+' to '+to+' blocked '+x+','+z);
        if(s.place==='garden'&&Math.hypot(x-8.6,z-11.6)<.45)bridges++;
      }
    }
    let place=a.place;
    for(const d of passages(place,b.place)){
      assert(rooms[place].doors.includes(d));place=d.to;
    }
    assert.equal(place,b.place);pairs++;
  }
}
assert.equal(pairs,90);assert(bridges);
for(const from of ['railing','bench'])for(const to of ['greenhouse','observatory']){
  for(const dir of [[from,to],[to,from]]){
    assert(trail(...dir).some(s=>s.b.x===8.6&&s.b.z===11.6),'missed bridge centre');
  }
}
function seeded(n){return ()=>((n=Math.imul(n,1664525)+1013904223)>>>0)/4294967296}
function day(bucket,weather){
  const life=routine(seeded(103));let count=0,time=0,seen=0,asleep=0;
  const {her}=life,visits={};
  while(count<160){
    const id=her.location,was=life.resting,[x,z]=her.pos;
    life.tick(.05,bucket,weather);
    time+=.05;
    assert(Number.isFinite(her.yaw));
    if(id!==her.location)assert(rooms[id].doors.some(d=>d.to===her.location));
    if(!her.passing&&Math.hypot(her.pos[0]-x,her.pos[1]-z)>.14)
      assert(id!==her.location||her.moving,'jumped while seated');
    if(her.asleep){assert.equal(her.spot,'bed');asleep++}
    if(her.moving){assert(!life.wish);assert.equal(her.spot,'path');assert.equal(life.greet(),'')}
    if(!was&&life.resting){
      assert.equal(her.location,life.goal);
      assert.equal(stops[her.spot].place,life.goal);
      assert(life.clue().length>0);count++;
      visits[her.location]=(visits[her.location]||0)+1;
      if(!life.met.has(her.location))assert(life.greet());
      if(life.met.size===8&&!seen)seen=count;
    }
    assert(time<14000);
  }
  assert.equal(life.met.size,8);assert.equal(!!asleep,bucket==='night');
  console.log(bucket,weather,count,'stops, all rooms by',seen);
  return visits;
}
const noon=day('day','clear'),night=day('night','clear'),dusk=day('dusk','clear'),rain=day('dusk','rain');
assert(noon.greenhouse>night.greenhouse);
assert(night.bedroom>noon.bedroom);
assert(dusk.balcony>rain.balcony);
const guest=routine(seeded(286));
guest.greet();guest.greet();assert.equal(guest.met.size,1);
for(let k=0;k<480;k++)guest.tick(.05,'night','rain');
assert.equal(guest.her.spot,'sofa');
for(let k=0;k<120;k++)guest.tick(.05,'day','clear');
assert(guest.her.moving);
console.log(pairs,'trails OK. Choices, greetings, sleeping and path continuity checked.');
