import {clearance} from './clearance.js';

// Shared by the input controller, flights and the offline geometric checks.
// An orbit's azimuth is measured from +Z. Heights are absolute world metres.
const {hypot,max,min,sin,cos,atan2}=Math;
export const clamp=(x,a,b)=>max(a,min(x,b));
const inside={
 living:[3.87,1.067,2.684,2.89,2.38],
 study:[9.482,1.047,2.054,1.92,2.316],
 bedroom:[9.937,.927,5.492,1.935,2.207],
 studio:[13.49,1.014,3.95,2.821,2.36],
 balcony:[3.395,1.102,6.608,2.59,1.771]
};
export const stops={
 // The wide view stays low enough to keep the painted horizon in frame.
 garden:[8.6,.25,10.2,2.4,3.79,17.63],
 greenhouse:[13.033,.369,8.724,12.715,.954,10.833],
 observatory:[13.55,.451,12.455,10.919,1.232,13.325],
 balcony:[3.741,1.094,6.678,3.793,1.74,9.741],
 bridge:[8.605,.148,11.628,10.398,1.565,13.584],
 pond:[3.14,-.283,12.363,2.195,1.58,14.776],
 slate:[14.232,.54,11.447,11.596,.622,12.587],
 tomato:[12.336,.005,8.669,12.683,.733,10.361]
};
export function fromEye([x,y,z,X,Y,Z]){
 const r=hypot(X-x,Y-y,Z-z);
 return {x,y,z,a:atan2(X-x,Z-z),b:Math.asin((Y-y)/r),r};
}
export function initial(room,local=false){
 if(!local&&room in stops)return fromEye(stops[room]);
 const [x,y,z,r]=inside[room];
 return {x,y,z,a:room==='living'?2.36:room==='balcony'?-1.63:.258,b:.34,r};
}
function box(x,z,l,t,r,b){return hypot(max(l-x,0,x-r),max(t-z,0,z-b))}
export function yardLimit(x,z){
 // A continuous upper envelope keeps the camera above each obstacle on
 // approach. All the exterior glass, the canopy and all posts lie inside it.
 const rise=(d,h,t,w)=>h*clamp(1-(d-t)/w,0,1);
 return max(.38,
    rise(box(x,z,.02,-.1,15.85,7.922),4.23,.366,1.26),
    rise(box(x,z,11.767,7.829,14.28,9.658),2.101,.36,.641),
    rise(hypot(x-13.70,z-12.5),2.868,1.692,.653),
    rise(hypot(x-7.1,z-9.62),3.665,1.223,1.068),
    rise(hypot(x-6.8,z-10.4),1.151,1.024,.51),
    rise(hypot(x-8.6,z-11.6),.965,1.035,.42),
    rise(hypot(x-2.821,z-10.085),2.242,1.197,.624),
    rise(max(0,min(x-.268,15.524-x,14.264-z)),.658,.17,.41),
    .62+min(3,max(0,max(.264-x,x-15.538,z-14.288,7.726-z))*.84));
}
export function distanceToScene(room,x,y,z){
 if(room==='yard')return min(y+.68,hypot(box(x,z,.02,-.1,15.85,7.922),max(0,y-3.8)),
    hypot(box(x,z,11.767,7.829,14.28,9.658),max(0,y-1.717)),
    hypot(max(0,hypot(x-13.70,z-12.50)-1.33),max(0,y-2.476)));
 return min(clearance(room,x,z,y),y,inside[room][4]+.361-y);
}
export function guardYard(x,y,z){
 x=clamp(x,-1.96,17.76);z=clamp(z,2.88,17.135);
 return [x,clamp(y,yardLimit(x,z),5.4),z];
}
export function solve(room,p){
 const outdoor=room==='yard';
 // Outdoors the farther the eye, the flatter it looks, so the horizon and the
 // distant hills always close the top of the frame.
 p.r=clamp(p.r,outdoor?.576:.398,outdoor?10.5:6.56);
 const hi=outdoor?1.2-.76*clamp((p.r-3)/6,0,1):1.208;
 p.b=clamp(p.b,outdoor?-.24:-.539,hi);
 const dx=sin(p.a)*cos(p.b),dz=cos(p.a)*cos(p.b),dy=sin(p.b);
 if(outdoor){
   p.x=clamp(p.x,.872,14.942);p.z=clamp(p.z,6.257,13.525);p.y=clamp(p.y,-.37,1.607);
   const eye=guardYard(p.x+dx*p.r,p.y+dy*p.r,p.z+dz*p.r);
   return {eye,aim:[p.x,p.y,p.z]};
 }
 const [u,,v,,ceil]=inside[room];
 const pan=({living:[1.81,1.094],bedroom:[.52,.776],balcony:[1.61,.222],study:[.652,.479],studio:[.858,1.516]})[room];
 p.x=clamp(p.x,u-pan[0],u+pan[0]);p.z=clamp(p.z,v-pan[1],v+pan[1]);p.y=clamp(p.y,.517,1.655);
 // Stop at the first blocked interval. The pivot may be over a low table,
 // but the viewer can neither exit through a door nor cross a tall prop.
 const aim=[p.x,p.y,p.z],low=room==='balcony'?1.346:1.268;
 let eye;
 for(let r=.084;;r+=.048){
   const s=min(r,p.r),x=p.x+dx*s,z=p.z+dz*s;
   let y=clamp(p.y+dy*s,low,ceil);
   while(distanceToScene(room,x,y,z)<.358&&y<ceil)y=min(ceil,y+.045);
   if(distanceToScene(room,x,y,z)<.358)break;
   eye=[x,y,z];if(r>=p.r)break;
 }
 return eye&&hypot(...eye.map((v,i)=>v-aim[i]))>=.219?{eye,aim}:null;
}
