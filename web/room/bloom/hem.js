import * as T from '../../vendor/three/three.module.min.js';
// The seated VRMA was authored for the front view. Continue the side pleats
// around both knees in the seat's local coordinates, under the apron.
export function petticoat(parent,yaw){
 const group=new T.Group();group.position.set(6.8,0,10.4);group.rotation.y=yaw;parent.add(group);
 const curve=new T.CatmullRomCurve3([
  [-.125,.565,.135,0],[-.041,.608,.162,0],[.044,.613,.184,.005],
  [.148,.602,.198,.023],[.254,.568,.215,.033],[.311,.538,.228,.067],[.353,.478,.226,.08],
  [.365,.397,.228,.071],[.377,.352,.239,.085]
 ].map(([z,y,w])=>new T.Vector3(z,y,w)));
 const pos=[],col=[],indices=[],steps=96,along=56;
 for(let i=0;i<=along;i++)for(let j=0;j<=steps;j++){
   const v=i/along, u=2*j/steps-1,a=1.52*u;
   const tuck=1-T.MathUtils.smoothstep(Math.abs(u),.28,.87);
   const {x:z,y,z:w}=curve.getPoint(v);
   const fold=.009*Math.cos(a*20+v*1.5)+.004*Math.cos(a*36);
   const edge=Math.pow(Math.abs(u),1.6),len=.033*Math.sin(Math.PI*v);
   pos.push((w+fold)*Math.sin(a),y-.031*tuck+fold*.39-(y-.451+len)*(1-Math.cos(a))*(1-.7*v*v)+.011*v*Math.cos(a*21),
      z+fold*v-.1*edge*v-.049*tuck*v);
   const thread=(i===along-4||i===along-2);
   const c=new T.Color(thread?'#ffc076':i>along-2?'#ffebdb':'#14142f').multiplyScalar(.95+11*fold);
   col.push(c.r,c.g,c.b);
   if(i* j){const k=pos.length/3-1;indices.push(k-steps-2,k-1,k,k-steps-2,k,k-steps-1)}
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
 g.setIndex(indices);g.computeVertexNormals();
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1}));
 group.add(m);
 return group;
}
