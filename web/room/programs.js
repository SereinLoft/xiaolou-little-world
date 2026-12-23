import * as T from '../vendor/three/three.module.min.js';
// The first time a browser opens this home, the graphics driver has to build every shading program. Building each
// one at the moment it is first drawn holds up the page, for more than a minute on Windows. Here everything a
// picture needs is requested before it is drawn: the driver builds the programs side by side, the page stays
// awake, and the previous picture stays up until the new one is ready.
export function programs(renderer,world){
 // Object → true once it can be drawn, or the programs it may still be waiting for. A picture drawn straight to
 // the screen and one that goes through the lens first use different programs.
 const lens=new WeakMap(),screen=new WeakMap(),offscreen=new T.WebGLRenderTarget(1,1);
 const batch=new T.Object3D(),frustum=new T.Frustum(),view=new T.Matrix4();
 let list=[],timer;
 batch.traverse=fn=>list.forEach(fn);batch.traverseVisible=()=>{};
 const drawable=o=>(o.isMesh||o.isPoints||o.isLine||o.isSprite)&&o.material;
 function request(objects,camera,status){
   const target=renderer.getRenderTarget();
   list=objects;renderer.setRenderTarget(status===screen?null:offscreen);
   try{renderer.compile(batch,camera,world)}finally{renderer.setRenderTarget(target);list=[]}
   const building=renderer.info.programs.filter(p=>!p.isReady());
   for(const o of objects)status.set(o,building.length?building:true);
   return !building.length;
 }
 return {
   // Can this view be drawn without stopping the page?
   ready(camera,direct){
     const status=direct?screen:lens,open=[];
     world.traverseVisible(o=>{if(drawable(o)&&status.get(o)!==true&&o.layers.test(camera.layers))open.push(o)});
     if(!open.length)return true;
     world.updateMatrixWorld();camera.updateMatrixWorld();
     frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
     const fresh=[];let ready=true;
     for(const o of open){
       if(o.frustumCulled&&!(o.isSprite?frustum.intersectsSprite(o):frustum.intersectsObject(o)))continue;
       const waiting=status.get(o);
       if(!waiting)fresh.push(o);
       else if(waiting.every(p=>p.isReady()))status.set(o,true);
       else ready=false;
     }
     return (!fresh.length||request(fresh,camera,status))&&ready;
   },
   // The other rooms follow a little at a time, so that opening a door does not mean waiting.
   rest(camera){
     clearTimeout(timer);
     const left=[];
     world.traverse(o=>{if(drawable(o)&&!lens.has(o))left.push(o)});
     (function next(){
       if(renderer.info.programs.every(p=>p.isReady())){
         const some=left.splice(0,40).filter(o=>!lens.has(o));
         if(some.length)request(some,camera(),lens);
       }
       if(left.length)timer=setTimeout(next,60);
     })();
   },
   dispose(){clearTimeout(timer);offscreen.dispose()}
 };
}
