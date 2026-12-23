import {atelier} from './workshop.js';
import {buildHouse} from './house.js';
import {sitting,curtains} from './cloth.js';
import {furnishings} from './tea.js';
import {lighting} from './light.js';
import {plants} from './green.js';
import {nightlights} from './stars.js';

export function buildLiving(kit,shell,loadTexture){
  const w=atelier(kit);
  w.oak=w.mat('#c18a55');w.oak.userData.oak=true;
  w.walnut=w.mat('#80513b');w.walnut.userData.oak=true;
  w.gold=w.mat('#ce9247',{roughness:.39,metalness:.26});
  const house=buildHouse(w,shell,loadTexture);
  const props=furnishings(w,shell);
  const sofa=sitting(w,loadTexture);
  curtains(w,shell);
  plants(w,house.rear);
  const sparkle=nightlights(w);
  w.batch();
  const sun=lighting(w,props.floorLamp,props.tea,shell.apartmentView);
  const parlor={
    sunlight:sun.shared,
    light(bucket,decor,weather,hour){
      sun.light(bucket,decor,weather);
      sparkle(bucket,decor);
      house.setTime(Number.isFinite(hour)?hour:({day:11,dawn:6,dusk:17,night:23})[bucket]);
    },
    update(view,camera,t,spot){
      house.walls(view,camera);
      sun.tick(t,spot==='sofa'||spot==='tv');
    }
  };
  return {...house,...props,...sofa,parlor};
}
