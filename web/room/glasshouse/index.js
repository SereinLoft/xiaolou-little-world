import * as T from '../../vendor/three/three.module.min.js';
import {gardenLayout} from '../../garden.js';
import {release} from '../craft.js';
import {tools} from '../breeze/tools.js';
import {house} from './house.js';
import {fixtures} from './fixtures.js';
import {canopy} from './canopy.js';
import {ritual} from './water.js';
import {seedling} from './seed.js';
import {ledger} from './journal.js';
import {air} from './light.js';
export function conservatory(garden,layout){
 const root=new T.Group(),[x,z]=gardenLayout(layout).house;
 garden.root.add(root);root.position.set(x,0,z);
 const w=tools(root);
 const enamel=house(root,w);
 const lamps=fixtures(root,w),roof=canopy(root,w),can=ritual(root,w,garden),germinate=seedling(root,w),notes=ledger(root,w),sun=air(root,w);
 return {
   tick(glass,time,bucket,view){
      root.visible=glass;if(!glass)return;
      can.show(garden.holdingCan);
      const k=bucket==='day'?.088:bucket==='night'?1:.532;
      enamel(k);sun(time,bucket,view);notes(bucket,Math.max(0,garden.plantStage||0));w.update(k);lamps(time,k);roof(time,k);germinate(time,can.tick(time),k);
   },
   set(state,bucket){can.set(!!state.sprinkle)},
   after:can.after,
   dispose(){release(root)}
 };
}
