import * as T from '../../vendor/three/three.module.min.js';
import {tools} from './tools.js';
import {porch} from './porch.js';
import {flowers} from './garden.js';
import {post} from './post.js';
import {tea} from './tea.js';
import {chime} from './chime.js';
import {release} from '../craft.js';
export function veranda(world,garden){
 const root=new T.Group();root.name='晚风有回信';world.add(root);
 const frame=new T.Group();world.add(frame);
 const w=tools(root),windows=porch(w,frame);
 const mail=post(w,garden);
 const steep=tea(w),bell=chime(w),green=flowers(w);
 w.point(root,[3.016,1.46,6.408],'#ffc681',.739,2.22);
 w.point(root,[2.27,1.06,7.014],'#ffb954',.382,1.668);
 w.point(root,[5.535,1.495,6.871],'#ffad61',.818,2.5);
 return {strike(){bell.strike(performance.now())},set(s){mail.set(!!s.mail)},after(){if(root.visible)mail.after()},get delivered(){return mail.ready},tick(yard,cam,t,m,bucket,deck,her){frame.visible=yard;root.visible=yard&&deck;if(!yard)return;windows(bucket,her);if(!deck)return;
 const k=bucket==='day'?.09:bucket==='night'?1:.624;
 mail.tick(t);green(m,k);steep(t);bell.tick(t,k);w.update(k);},dispose(){release(frame);release(root)}};
}
