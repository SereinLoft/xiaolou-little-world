import {atelier} from '../parlor/workshop.js';
import {shell} from './room.js';
import {library} from './library.js';
import {writingTable} from './desk.js';
import {illuminate} from './light.js';
import {mementos} from './pieces.js';

export function buildStudy(kit,spots,loadTexture){
  const w=atelier(kit);
  w.root.name='潮汐来信';
  w.oak=w.mat('#c18a59',{roughness:.72});w.walnut=w.mat('#805036');
  w.teal=w.mat('#446d66');w.gold=w.mat('#d8a351',{metalness:.21,roughness:.43});
  const house=shell(w,loadTexture);
  const table=writingTable(w,spots);
  library(w,house,loadTexture);
  const accents=mementos(w,house,table.desk);
  w.batch();
  const light=illuminate(w,table.deskLamp,house);
  const studyArt={light(bucket,decor,weather){
    light.set(bucket,decor,weather);accents(bucket,decor);
  },sunlight:light.sunlight,update(view,cam,t){
    house.update(view,cam,t);light.tick(t);
  }};
  return {...table,studyArt};
}
