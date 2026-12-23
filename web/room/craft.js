import * as T from '../vendor/three/three.module.min.js';

// Bake small static, hand-modelled parts into a single coloured mesh per finish.
// The parts never become draw calls or acquire individual GPU resources.
const up = new T.Vector3(0,1,0);
export function craft(parent, name) {
  const group = new T.Group();
  group.name = name;
  parent.add(group);
  let vertices = [], normals = [], colors = [], indices = [];
  const box = new T.BoxGeometry(), marble = new T.SphereGeometry(1,12,8);
  const model = new T.Matrix4(), normal = new T.Matrix3(), v = new T.Vector3();
  const scale = new T.Vector3(), q = new T.Quaternion(), rgb = new T.Color();
  const point = new T.Vector3(), angles = new T.Euler();
  function add(geo, color, xyz, size = [1,1,1], rot = [0,0,0]) {
    const {position, normal: n} = geo.attributes;
    const start = vertices.length/3;
    const quat = rot.isQuaternion ? rot : q.setFromEuler(angles.set(...rot,'YXZ'));
    model.compose(point.fromArray(xyz), quat, scale.fromArray(size));
    normal.getNormalMatrix(model);
    rgb.set(color);
    for(let i=0;i<position.count;i++) {
      v.fromBufferAttribute(position,i).applyMatrix4(model);
      vertices.push(v.x,v.y,v.z);
      v.fromBufferAttribute(n,i).applyNormalMatrix(normal);
      normals.push(v.x,v.y,v.z);
      colors.push(rgb.r,rgb.g,rgb.b);
    }
    if(geo.index) for(const i of geo.index.array)indices.push(i+start);
    else for(let i=0;i<position.count;i++)indices.push(i+start);
  }
  function rod(color,a,b,r,t=r,sides=8) {
    const d = new T.Vector3(...b).sub(new T.Vector3(...a)), len = d.length();
    const orient = new T.Quaternion().setFromUnitVectors(up,d.normalize());
    add(new T.CylinderGeometry(t,r,len,sides),color,a.map((x,i)=>(x+b[i])*.5),[1,1,1],orient);
  }
  function block(color,xyz,size,rot){add(box,color,xyz,size,rot);}
  function ball(color,xyz,size,rot){add(marble,color,xyz,Array.isArray(size)?size:[size,size,size],rot);}
  function ring(color,xyz,r,wire,rot=[Math.PI/2,0,0],arc=Math.PI*2) {
    add(new T.TorusGeometry(r,wire,6,28,arc),color,xyz,[1,1,1],rot);
  }
  function finish(options={}) {
    if(!vertices.length)return;
    const geo=new T.BufferGeometry();
    for(const [k,a] of [['position',vertices],['normal',normals],['color',colors]])
      geo.setAttribute(k,new T.Float32BufferAttribute(a,3));
    geo.setIndex(indices);
    const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({roughness:.8,vertexColors:true,...options}));
    mesh.receiveShadow=true;
    mesh.castShadow=!options.transparent;
    group.add(mesh);
    vertices=[];normals=[];colors=[];indices=[];
    return mesh;
  }
  return {group,add,rod,ball,block,ring,finish};
}

export function surface(parent, canvas, xyz, width, height, rot=[0,0,0], options={}) {
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  const face=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,toneMapped:false,...options}));
  face.position.fromArray(xyz);
  face.rotation.set(...rot,'YXZ');
  parent.add(face);
  return face;
}

export function release(group) {
  group.removeFromParent();
  group.traverse(o=>{
    o.geometry?.dispose();
    o.material?.map?.dispose();
    o.material?.dispose();
  });
}
