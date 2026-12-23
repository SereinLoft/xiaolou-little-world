// A succession of quiet, stationary vantage points. Pan only while she's
// going somewhere. The original close-ups take over when she settles.
const eyes={
 living:[4.284,1.564,1.929],study:[10.51,1.646,1.037],bedroom:[10.691,1.643,6.956],
 studio:[14.88,1.59,4.68],balcony:[2.153,1.421,6.287],
 garden:[6.28,1.18,13.864],greenhouse:[12.216,.951,9.652],observatory:[13.61,1.029,11.34]
};
export function companion(her){
 let last=0,tx,tz;
 return (camera,t)=>{
   const id=her.location,[x,z]=her.pos;
   const dt=last?Math.min(.06,(t-last)/1000):1;last=t;
   tx=tx==null?x:tx+(x-tx)*Math.min(1,dt*6);
   tz=tz==null?z:tz+(z-tz)*Math.min(1,dt*6);
   const [u,y,v]=eyes[id];
   camera.position.set(id==='garden'?Math.max(6.36,Math.min(10.7,tx-.82)):u,y,v);
   const low=['garden','greenhouse','observatory'].includes(id);
   const fov=Math.min(89,(id==='greenhouse'||id==='observatory'?77:59)+Math.max(0,1.4-camera.aspect)*19);
   if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
   camera.lookAt(tx,low?.281:.918,tz);
 };
}
