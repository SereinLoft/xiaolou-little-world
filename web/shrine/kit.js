'use strict'
const ink=0x31243a,wood=[0x71402c,2],bark=[0x553429,2],oak=[0xad6e43,2],cedar=[0xca8550,2],coal=0x292439,slate=[0x374558,7],tile=[0x526579,7],rice=0xfff3d6,verm=[0xe73d20,2],wine=0xa62325,red=0xda2530,metal=[0xb3c2cb,7],gold=[0xffbd52,6],brass=[0xc68b38,6],rock=[0xaaa39c,1],stone=[0x807986,1],moss=[0x8ba541,4],pine=[0x3f7951,3],aqua=[0x52c7df,5],blue=[0x7be8ff,9],peach=0xff8745,black=0x20192b,white=0xfffaf1,
 cache=new Map(),batches=new Map(),lamps=[],sides=[-1,1]
function group(parent,x=0,y=0,z=0,yaw=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=yaw;return g}
for(let id of 'studio interior shrine inari ginkgo garden pond stream terrain life fx'.split(' '))H.groups[id]=group(scene)
function geo(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key)}
// Merge immutable parts in their articulated parent's local space.
const mat4=new T.Matrix4(),quat=new T.Quaternion(),tmp=V(),pos=V(),scale=V(),normMat=new T.Matrix3(),euler=new T.Euler()
function add(g,geom,c,x=0,y=0,z=0,w=1,h=1,d=1,r=null,material=solid){
 let sub=batches.get(g);if(!sub)batches.set(g,sub=new Map())
 let b=sub.get(material)
 if(!b||b.p.length>210000){if(b)flush(g,material,b);sub.set(material,b={p:[],n:[],c:[],i:[]})}
 let col=Array.isArray(c)?c[0]:c,k=Array.isArray(c)?c[1]:0
 let rr=(col>>16)/255,gg=(col>>8&255)/255,bb=(col&255)/255
 if(r?.isQuaternion)quat.copy(r);else quat.setFromEuler(euler.set(...(r||[0,0,0])))
 mat4.compose(pos.set(x,y,z),quat,scale.set(w,h,d));normMat.getNormalMatrix(mat4)
 let a=geom.attributes.position,n=geom.attributes.normal,j=b.p.length/3
 for(let i=0;i<a.count;i++){
 tmp.fromBufferAttribute(a,i).applyMatrix4(mat4);b.p.push(tmp.x,tmp.y,tmp.z)
 tmp.fromBufferAttribute(n,i).applyMatrix3(normMat).normalize();b.n.push(tmp.x,tmp.y,tmp.z)
 b.c.push(rr,gg,bb,k)
 }
 if(geom.index){for(let t of geom.index.array)b.i.push(t+j)}else for(let i=0;i<a.count;i++)b.i.push(i+j)
}
function flush(g,m,b){
 let a=new T.BufferGeometry()
 for(let [key,data,size] of [['position',b.p,3],['normal',b.n,3],['paintData',b.c,4]])a.setAttribute(key,new T.Float32BufferAttribute(data,size))
 a.setIndex(b.i);let o=new T.Mesh(a,m);g.add(o)
 if(m.transparent||g.userData.unlit)o.layers.set(1)
}
function bake(){for(let [g,sub] of batches)for(let [m,b] of sub)flush(g,m,b);batches.clear()}
function box(g,c,x,y,z,w,h,d,r,m){add(g,geo('b',()=>new T.BoxGeometry()),c,x,y,z,w,h,d,r,m)}
function oval(g,c,x,y,z,w,h,d,r,n=12,m){add(g,geo('s'+n,()=>new T.SphereGeometry(1,n,max(4,floor(n*.65)))),c,x,y,z,w,h,d,r,m)}
function cyl(g,c,x,y,z,r,h,top=r,n=16,rot,m){let a=Math.round(top/r*100)/100;add(g,geo('c'+n+':'+a,()=>new T.CylinderGeometry(a,1,1,n)),c,x,y,z,r,h,r,rot,m)}
function line(g,c,a,b,r=.02,end=r,n=8,m){let v=V(...b).sub(V(...a));cyl(g,c,...blend(a,b,.5),r,v.length(),end,n,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()),m)}
function wire(g,c,pts,r=.02,n=16,segments=6,m){add(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,segments),c,0,0,0,1,1,1,null,m)}
function ring(g,c,x,y,z,r,t,rot=[P/2,0,0],n=32,m){let f=+(t/r).toFixed(4);add(g,geo('r'+n+':'+f,()=>new T.TorusGeometry(1,f,6,n)),c,x,y,z,r,r,r,rot,m)}
function meshGeo(p,i){let a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));a.setIndex(i);a.computeVertexNormals();return a}
function fan(points){let i=[];for(let j=1;j<=points.length;j++)i.push(0,j,1+j%points.length);return meshGeo([[0,0,0],...points],i)}
function slab(g,c,x,y,z,w,h,d,n=9,turn=0){
 let f=geo('block'+n,()=>{let v=[],i=[];for(let [yy,r] of [[-.5,.83],[-.32,1],[.28,1],[.5,.86]])for(let j=0;j<n;j++){
 let a=U*(j+.5)/n,b=v.length,t=r*(.95+.06*sin(j*93));v.push([Math.sign(cos(a))*abs(cos(a))**.52*t,yy,Math.sign(sin(a))*abs(sin(a))**.52*t])
 let next=j===n-1?b-n+1:b+1;if(b>=n)i.push(b,next,b-n,next,next-n,b-n);if(b>=3*n&&j>0&&j<n-1)i.push(3*n,b+1,b)}
 return meshGeo(v,i)})
 add(g,f,c,x,y,z,w/2,h,d/2,[0,turn,0])
}
function pot(g,c,x,y,z,r,h=r*1.6){
 cyl(g,c,x,y+h*.43,z,r*.68,h*.86,r,16);cyl(g,c,x,y+h*.9,z,r,h*.18,r*.93,16)
 ring(g,c,x,y+h,z,r*.93,r*.09);cyl(g,bark,x,y+h,z,r*.84,.01)
}
function canvasMap(fn,w=512,h=w){
 let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h)
 let t=new T.CanvasTexture(a);t.anisotropy=4;return t
}
function print(g,map,x,y,z,w,h,rot=[0,0,0],kind=0){
 let m=geo(map,()=>paint(map,1,0xffffff,kind)),o=new T.Mesh(new T.PlaneGeometry(w,h),m)
 m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-2
 o.position.set(x,y,z);o.rotation.set(...rot);o.layers.set(1);g.add(o);return o
}
function sign(g,text,x,y,z,w,h,color='#ffdf9b',bg=wood,vertical=false,rot=0){
 let p=group(g,x,y,z,rot)
 box(p,bg,0,0,0,w,h,.07)
 print(p,canvasMap((ctx,a,b)=>{
 ctx.fillStyle=color;ctx.strokeStyle=color;ctx.lineWidth=4;ctx.strokeRect(12,12,a-24,b-24)
 ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='bold '+floor(.81*(vertical?b:a)/text.length)+'px "Yu Mincho","SimSun",serif'
 if(vertical)Array.from(text).forEach((s,i)=>ctx.fillText(s,a/2,b*(.1+.8*(i+.5)/text.length)));else ctx.fillText(text,a/2,b*.53)
 },vertical?192:512,vertical?768:192),0,0,.038,w,h)
}
function obstacle(x,z,w,d,bottom=0,top=bottom+2,name='摆设'){H.colliders.push({x,z,w,d,bottom,top,name})}
function roofArea(x0,z0,x1,z1,eaveY){H.shelters.push({x0,z0,x1,z1,eaveY})}
function sway(g,amount=.05,axis='z',delay=0){let f=rnd(),a=g.rotation[axis];tick(t=>g.rotation[axis]=a+amount*sin(t*(1.22+f)+f*6)*(1+3*gustAt(t-delay)))}
function source(g,x,y,z,order=.6){
 let p=g.localToWorld(V(x,y,z)),i=lamps.length;lamps.push(p)
 if(i<48)uniforms.lights.value[i].set(p.x,p.y,p.z,order)
 return [0xffdf98,40+Math.round(order*32)]
}
function steam(g,x,y,z,h=.36){
 for(let i=0;i<4;i++){let puff=group(g);oval(puff,white,0,0,0,.045,.085,.044,null,7,glass)
 tick(t=>{let f=mod(t*.46+i*.25,1);puff.position.set(x+.05*sin(5*f+t)+f*S.wind*.34,y+h*f,z);puff.scale.setScalar(sin(f*P)*h*2.8)})}
}
function vessel(g,x,y,z,r=.095,c=rice){
 cyl(g,c,x,y+r*.43,z,r*.55,r*.86,r);ring(g,c,x,y+r*.86,z,r,r*.057)
 cyl(g,0x9c6227,x,y+r*.85,z,r*.91,.007)
}
function leaf(g,x,y,z,size,a=0,yellow=false,tilt=0,c=null){
 let f=geo(yellow?'fan':'maple',()=>fan(Array.from({length:yellow?13:22},(_,i)=>{
 let v=yellow?(i-6)*.17:(i-10)*.276,b=yellow?(i===6?.72:.95):(i%4===2?1:i%2?.52:.35)
 return [b*sin(v),.11*b+sin(i*4)*.08,b*cos(v)]})))
 add(g,f,[c||choose(yellow?[0xffc72c,0xf4a11d,0xffda48,0xf5bb22]:[0xad2032,0xeb4423,0xf27b2f,0xd82c14]),14],x,y,z,size,size,size,[tilt,a,0])
}
function fall(g,x,y,z,rx,rz,count,yellow=false){
 for(let i=0;i<count;i++)leaf(g,x+rnd(-rx,rx),y+rnd(.012,.031),z+rnd(-rz,rz),rnd(.055,.145),rnd(0,U),yellow)
}
function burst(g,c,x,y,z,r,petals=7,rows=1){
 for(let j=0;j<rows;j++)for(let k=0;k<petals;k++){
 let a=U*k/petals+j*.5,d=r*(.56-.15*j)
 oval(g,c,x+d*sin(a),y+.19*j*r,z+d*cos(a),r*.33,r*.17,r*.57,[0,a,0],6)}
 oval(g,0xffbf35,x,y+rows*.21*r,z,r*.26,r*.19,r*.26,null,6)
}

