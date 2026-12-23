import * as THREE from '../vendor/three/three.module.min.js';

// Each welded edge knows both adjacent faces. The GPU keeps only those pairs
// that straddle the current eye line. No scene colour, UV, texture or avatar is sampled.
const V=THREE.Vector3;
const key=p=>[p.x,p.y,p.z].map(x=>Math.round(x*1e5)).join('/');
function linesOf(geo,matrix,add){
  const position=geo.getAttribute('position'),index=geo.index;
  if(!position)return;
  const nodes=[],ids=new Map(),edges=new Map();
  function corner(i){
    const id=index?index.getX(i):i;
    const p=new V().fromBufferAttribute(position,id).applyMatrix4(matrix);
    const k=key(p);
    if(!ids.has(k)){ids.set(k,nodes.length);nodes.push(p)}
    return ids.get(k);
  }
  function edge(a,b,n){
    if(a>b)[a,b]=[b,a];
    const k=a*nodesMax+b;
    const previous=edges.get(k);
    if(!previous){edges.set(k,n);return}
    if(previous.dot(n)<.9997&&nodes[a].distanceToSquared(nodes[b])>.0025)
      add(nodes[a],nodes[b],previous,n);
    edges.delete(k);
  }
  const normal=new V(),delta=new V(),nodesMax=position.count;
  for(let i=0,count=index?.count??position.count;i<count;i+=3){
    const a=corner(i),b=corner(i+1),c=corner(i+2);
    normal.subVectors(nodes[b],nodes[a]).cross(delta.subVectors(nodes[c],nodes[a]));
    if(normal.lengthSq()<1e-17)continue;
    const n=normal.normalize().clone();
    edge(a,b,n);edge(b,c,n);edge(c,a,n);
  }
}

function collect({home,studio,garden,festive,chatSeat,throwBlanket,quilts,visitors,openBook,closedBook,note}){
  const data=[[],[],[],[]];
  const add=(a,b,p,q)=>{
    data[0].push(a.x,a.y,a.z);data[1].push(b.x,b.y,b.z);
    data[2].push(p.x,p.y,p.z);data[3].push(q.x,q.y,q.z);
  };
  const skip=new Set([festive.group,festive.windowDecor,throwBlanket,chatSeat,note,openBook,closedBook,
    ...quilts,...visitors.map(v=>v.cat),studio.brush,studio.sprig,studio.cork,...studio.slots.map(s=>s.mount)]);
  home.updateWorldMatrix(true,true);
  const size=new V();
  function walk(o){
    if(skip.has(o)||!o.visible||o.userData.handFinished)return;
    if(o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&o.material.isMeshStandardMaterial&&
       !o.material.transparent&&!o.userData.sky&&o.material.side===THREE.FrontSide){
      const geo=o.geometry;
      if(!geo.boundingBox)geo.computeBoundingBox();
      geo.boundingBox.getSize(size).multiply(o.scale);
      const [thin,mid,long]=size.toArray().map(Math.abs).sort((a,b)=>a-b);
      if(thin>.012&&mid>.028&&long>.34&&long<12.5)linesOf(geo,o.matrixWorld,add);
    }
    for(const c of o.children)walk(c);
  }
  walk(home);
  garden.root.updateWorldMatrix(true,false);
  const transform=new THREE.Matrix4();
  for(const [geometry,matrix] of garden.structure){
    linesOf(geometry,transform.multiplyMatrices(garden.root.matrixWorld,matrix),add);
  }
  const geo=new THREE.InstancedBufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));
  geo.setIndex([0,1,2,2,3,0]);
  for(const [i,name] of ['endA','endB','sideA','sideB'].entries())
    geo.setAttribute(name,new THREE.InstancedBufferAttribute(new Float32Array(data[i]),3));
  geo.instanceCount=data[0].length/3;
  return geo;
}

export const lookName=name=>name==='toon-soft'?'toon-soft':'classic';

export function createOutline(parts){
  const resolution=new THREE.Vector2();
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,side:THREE.DoubleSide,forceSinglePass:true,
    uniforms:{resolution:{value:resolution},dusk:{value:0}},
    vertexShader:`
      attribute vec3 endA,endB,sideA,sideB;
      uniform vec2 resolution;
      varying float dist,weight;
      void main(){
        vec3 eye=cameraPosition-endA;
        vec4 a=projectionMatrix*viewMatrix*vec4(endA,1.);
        vec4 b=projectionMatrix*viewMatrix*vec4(endB,1.);
        if(dot(sideA,eye)*dot(sideB,eye)>=0. || max(a.w,b.w)<.08){
          gl_Position=vec4(2.,2.,2.,1.);dist=0.;weight=0.;return;
        }
        if(a.w<.08)a=mix(a,b,(.08-a.w)/(b.w-a.w));
        if(b.w<.08)b=mix(b,a,(.08-b.w)/(a.w-b.w));
        vec2 delta=(b.xy/b.w-a.xy/a.w)*resolution;
        vec2 perp=vec2(-delta.y,delta.x)/max(length(delta),.0001);
        vec4 p=mix(a,b,position.x);
        weight=1.-smoothstep(1.7,23.,p.w)*.89;
        float extent=(.76+.75*weight)*clamp(resolution.y*.001,.84,1.6);
        dist=position.y;
        p.xy+=perp*dist*extent*(2./resolution)*p.w;
        p.z-=min(.00017,.00008*p.w);
        gl_Position=p;
      }`,
    fragmentShader:`
      varying float dist,weight;
      uniform float dusk;
      void main(){
        float feather=1.-smoothstep(.05,1.,abs(dist));
        gl_FragColor=vec4(mix(vec3(.175,.216,.261),vec3(.068,.097,.176),dusk),.43*feather*weight);
      }`,
  });
  const ink=new THREE.Mesh(collect(parts),material);
  ink.frustumCulled=false;
  ink.name='Furniture silhouettes';
  ink.userData.ignoreRoomPick=true;
  ink.onBeforeRender=renderer=>renderer.getDrawingBufferSize(resolution);
  ink.raycast=()=>{};
  ink.renderOrder=2;
  parts.home.add(ink);
  return {
    set(visible,bucket){
      ink.visible=visible;
      material.uniforms.dusk.value=bucket==='night'?1:bucket==='dusk' ? .36 : 0;
    },
    dispose(){ink.removeFromParent();ink.geometry.dispose();material.dispose()},
  };
}
