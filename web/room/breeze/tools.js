import * as T from '../../vendor/three/three.module.min.js';
import {atelier} from '../parlor/workshop.js';
import {primitives} from '../materials.js';
import {haloMap,starGeo} from '../bloom/garland.js';
export const tau=Math.PI*2;
export const palette={ink:'#27334f',bay:'#184b55',sea:'#398487',foam:'#96d7cc',gold:'#e5aa54',honey:'#f5ba63',cream:'#fff0d3',rose:'#e85f69',wood:'#b05e39',nut:'#763e35',umber:'#59303c'};
export function tools(root){
 const kit=primitives(root),w=atelier(kit),halo=haloMap(),star=starGeo();
 const lights=[],halos=[];
 function glow(parent,p,size,c='#ffb250',dim=.7){
    const m=new T.SpriteMaterial({map:halo,color:c,depthWrite:false,transparent:true,blending:T.AdditiveBlending});
    const f=new T.Sprite(m);f.renderOrder=16;f.scale.set(size,size,1);f.position.fromArray(p);parent.add(f);
    halos.push([m,dim]);return f;
 }
 function point(parent,p,c,strength,reach){
    const l=new T.PointLight(c,0,reach,1.74);l.position.fromArray(p);parent.add(l);lights.push([l,strength]);return l;
 }
 function update(amount){
    for(const [l,k] of lights)l.intensity=k*amount;
    for(const [m,k] of halos)m.opacity=k*amount;
 }
 const c={};for(const [name,colour] of Object.entries(palette))c[name]=w.mat(colour);
 return {...w,c,glow,point,update,star,halo};
}
