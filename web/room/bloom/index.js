import * as T from '../../vendor/three/three.module.min.js';
import {release} from '../craft.js';
import {wish} from './wish.js';
import {reeds} from './pond.js';
import {pondMirror} from './water.js';
import {garland} from './garland.js';
import {joinery} from './joinery.js';
import {petticoat} from './hem.js';
import {meadow} from './meadow.js';
import {bay} from './bay.js';
export function makeOrchard(garden,world,layout,renderer,sun,ambient){
 const root=new T.Group();garden.root.add(root);
 const canvas=bay(root),flowers=meadow(root,layout);
 const creek=pondMirror(garden,world,renderer);
 const strings=new T.Group();root.add(strings);
 const carp=reeds(root),lamps=garland(strings);
 garden.meet={amount:0};
 const surprise=wish(root,garden.meet);
 const walls=new T.Group();root.add(walls);
 const windows=joinery(walls,garden.benchYaw);
 const pleats=petticoat(root,garden.benchYaw);garden.pleats=pleats;
 const soft={beam:{value:new T.Vector3()},direction:{value:new T.Vector2()}};
 const at=new T.Vector3(7,0,11);let inside=false,green=false;
 let state={season:'spring'},period='day',last;
 function update(active,cam,time,mix,bucket,deck,pavilionView,up,glass){
   green=glass;
   inside=pavilionView;at.set(green?13.03:inside?13.7:7,0,green?8.51:inside?12.5:11);
   creek.update(active,time,mix,bucket);
   root.visible=active;if(!active)return;
   surprise(time,mix,bucket,state);
   canvas.update(cam,bucket,.726*mix.cloudy+mix.rain+.459*mix.snow,deck,pavilionView,up,green);flowers(mix,bucket);windows(bucket,garden.orbiting);lamps(time,bucket);carp(time,mix,bucket);
 }
 let mirrorFrame=0;
 function render(lens,cam,orbit=false){
    const day=period==='day',night=period==='night';
    const old=[sun.position.clone(),sun.target.position.clone(),sun.color.clone(),sun.intensity,ambient.color.clone(),ambient.groundColor.clone(),ambient.intensity];
    sun.position.copy(at).add(new T.Vector3(...(green?day?[6,8,3]:night?[-4,5,2]:[6,3,-1]:inside?day?[-5,7,3]:night?[-4,5,2]:[-5,3,-4]:day?[5,8,4]:night?[4,7,3]:[7,3.3,4])));
    sun.target.position.copy(at);
    sun.color.set(day?'#fff2cb':night?'#a0c6ff':'#ffb965');sun.intensity=day?1.966:night?.644:2.282;
    ambient.color.set(day?'#fffcfb':night?'#97bbff':'#ffdde6');
    ambient.groundColor.set(day?'#ccd6eb':night?'#a297e1':'#dbb8ef');
    ambient.intensity=day?1.263:night?.469:1.047;
    if(state.weather!=='clear')sun.intensity*=.534;
    if(last!==period){renderer.shadowMap.needsUpdate=true;last=period}
    try{
      // At altitude the pond occupies a few percent of the frame. Reuse its
      // last planar reflection between updates. Keep close-ups at full rate.
      if(!orbit||cam.position.y<2||mirrorFrame++%5===0)creek.draw(cam);
      lens.render(world,cam,soft)
    }
    finally{
     sun.position.copy(old[0]);sun.target.position.copy(old[1]);sun.color.copy(old[2]);sun.intensity=old[3];
     ambient.color.copy(old[4]);ambient.groundColor.copy(old[5]);ambient.intensity=old[6];
    }
 }
 return {render,update,set(s,b){if(s.season!==state.season||s.weather!==state.weather)last='';state=s;period=b},dispose(){creek.dispose();canvas.dispose();release(root)}};
}
