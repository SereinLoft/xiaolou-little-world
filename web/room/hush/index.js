import * as T from '../../vendor/three/three.module.min.js';
import {atelier} from '../parlor/workshop.js';
import {bay} from './bay.js';
import {linen} from './linen.js';
import {cabinet} from './keepsake.js';
import {lighting} from './light.js';
import {furnish} from './details.js';

// Local +z is along the bed from the headboard towards the studio.
// The south window stays on the garden side and remains part of the weather pass.
export function buildBedroom(kit,shell){
  const w=atelier(kit),{root}=w;
  root.name='晚霞收藏家';
  root.position.set(8.13,0,5.60);
  root.rotation.y=Math.PI/2;
  const hue={oak:'#c58b61',walnut:'#8c5142',gold:'#e7b566',pale:'#f8e6c4',ink:'#194057',blue:'#347483',sea:'#548e88',rose:'#d57662'};
  for(const [k,v] of Object.entries(hue))w[k]=w.mat(v);
  const room=bay(w,shell);
  const quilts=linen(w);
  const jar=cabinet(w);
  const details=furnish(w,room);
  w.batch();
  const lights=lighting(w,jar);
  const bedroomArt={
    sunlight:lights.sunlight,
    light(bucket,decor,weather){
      const level=lights.set(bucket,decor,weather);
      jar.set(bucket,level,decor);
      room.set(bucket);
      details.set(bucket,level,decor);
    },
    update(view,camera,t){
      const inside=view==='bedroom'||view==='bedroom-jar';
      room.update(inside,camera,t,view==='bedroom-jar');
      if(inside){jar.tick(t);lights.tick(t);details.tick(t)}
    }
  };
  return {quilts,bedLamp:jar.lamp,bedroomArt};
}
