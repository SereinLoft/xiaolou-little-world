'use strict'
;(()=>{
const heat={value:0},clockU={value:0},waves=[],beams=[],lights=[],lamps=new Map();let world;
const T=THREE, V=(...p)=>new T.Vector3(...p), C=c=>new T.Color(c),pi=PI,
  ink=0x294858,oak=0xa4613c,birch=0xdf9c56,milk=0xfff2d5,tile=0xbe4130,clay=0xe2603b,brass=0xffc451,pine=0x287369,iron=0x33586a,red=0xde3c29;
const materials=new Map(),cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,8),small=new T.IcosahedronGeometry(1,0),rock=new T.DodecahedronGeometry(1,0);
function paint(c){if(c?.isMaterial)return c;if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));return materials.get(c)}
function lit(color){
 if(color===0xc8ffef)return paint(color);
 if(!lamps.has(color)){
  let lamp=[0xffda8c,0xffc387,0xffed99].includes(color)
  let m=new T.MeshLambertMaterial({color:lamp?0xffe6ab:0x447489,emissive:color,emissiveIntensity:0})
  lamps.set(color,m)
 }
 return lamps.get(color)
}
function put(p,o,x=0,y=0,z=0,ry=0){p.add(o);o.position.set(x,y,z);o.rotation.y=ry;return o}
const group=(p,...a)=>put(p,new T.Group(),...a)
function mesh(p,c,g,...a){let o=put(p,new T.Mesh(g,paint(c)),...a);o.castShadow=!o.material.transparent;o.receiveShadow=true;return o}
function box(p,c,x,y,z,w,h,d,ry=0,rx=0,rz=0){const o=mesh(p,c,cube,x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz,'YXZ');return o}
function oval(p,c,x,y,z,w,h=w,d=w,geo=sphere){let o=mesh(p,c,geo,x,y,z);o.scale.set(w,h,d);return o}
function cyl(p,c,x,y,z,r,h,rt=r,n=16){return mesh(p,c,new T.CylinderGeometry(rt,r,h,n),x,y,z)}
function ring(p,c,x,y,z,r,t,rx=0,ry=0,n=32){let o=mesh(p,c,new T.TorusGeometry(r,t,7,n),x,y,z);o.rotation.set(rx,ry,0,'YXZ');return o}
function rod(p,c,a,b,r=.024,n=7){
 let v=V(...b).sub(V(...a)),o=cyl(p,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,v.length(),r,n)
 o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
function rope(p,c,points,r=.02){let curve=new T.CatmullRomCurve3(points.map(x=>V(...x)));return mesh(p,c,new T.TubeGeometry(curve,points.length*5,r,6))}
function texture(w,h,render){
 let e=document.createElement('canvas');e.width=w;e.height=h;render(e.getContext('2d',{willReadFrequently:true}),w,h);
 let t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
function plate(p,words,x,y,z,w,h,bg='#235665',fg='#fff4cf',angle=0){
 let t=texture(960,Math.round(960*h/w),(a,b,d)=>{
 a.fillStyle=bg;a.fillRect(0,0,b,d);a.strokeStyle=fg;a.lineWidth=4;a.strokeRect(11,11,b-22,d-22);
 a.fillStyle=fg;a.textAlign='center';a.textBaseline='middle';
 let rows=words.split('|');rows.forEach((s,i)=>{a.font='bold '+min((d-22)/rows.length*.7,830/s.length)+'px "Yu Mincho","Noto Serif SC","Microsoft Yahei",serif';a.fillText(s,b/2,(i+.51)*d/rows.length,b-54)})
 })
 return mesh(p,new T.MeshLambertMaterial({map:t}),new T.PlaneGeometry(w,h),x,y,z,angle)
}
function triangles(p,verts,cols,idx,m){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 if(cols)g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 g.setIndex(idx);g.computeVertexNormals();return mesh(p,m||new T.MeshLambertMaterial({vertexColors:!!cols,side:T.DoubleSide}),g)
}
function glow(p,x,y,z,size,tint,opacity){
 const tex=texture(128,128,a=>{let g=a.createRadialGradient(64,64,0,64,64,64);for(let [f,v] of [[0,1],[.1,.7],[.3,.31],[.62,.085],[1,0]])g.addColorStop(f,'rgba(255,255,255,'+v+')');a.fillStyle=g;a.fillRect(0,0,128,128)})
 const m=new T.SpriteMaterial({map:tex,color:tint,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false});
 const s=put(p,new T.Sprite(m),x,y,z);s.scale.set(size,size,1)
}
function windowSet(p,x,y,z,w,h,color,night,slats=false){
 let gl=lit(pick([0xffd484,0xffb966,0xffe6a8]));
 box(p,color,x,y,z,w+.18,h+.17,.09);box(p,gl,x,y,z+.052,w,h,.03)
 for(let i=-1;i<=1;i++)box(p,color,x+i*w/2,y,z+.09,.049,h+.075,.065)
 box(p,color,x,y+.1*h,z+.091,w,.046,.062)
 box(p,color,x,y-h/2-.06,z+.105,w+.28,.106,.23)
 if(slats){
   for(let s of [-1,1]){
    box(p,pine,x+s*(w/2+.24),y,z+.017,.32,h+.08,.12);
    for(let i=0;i<8;i++)box(p,0x3b8c7b,x+s*(w/2+.24),y-h*.41+i*h*.12,z+.085,.31,.043,.04)
   }
 }
}
function house(p,x,y,z,ry,w,d,i,night,detail=false,k=0){
 let b=group(p,x,y,z,ry),h=[4.4,3.18,4.9,3.44,4.9,3.7,3.1][i%7],roofH=w*(.245+(i%3)*.048);
 let wall=pick([0xffe9bf,0xfff3d8,0xffdbaf,0xffefe1,0xf4cd93,0xe3e8d7]),
  rim=pick([0x365762,0x6d493a,0x405a60,0x644836]),rc=pick([0xc2422b,0xd35539,0xcd4935,0xb9412f,0xdf6441]),edge=0x863c31;
 if(k===2&&i%2!==0)wall=0xbc7950;
 box(b,0x8f998b,0,-1.37,0,w+.12,2.84,d+.12);
 if(!detail&&k===1&&x>0){
  for(let i=0;i<8;i++)box(b,i%2?0xb5ac96:0xa4a698,0,-.086-i*.282,0,w+.148,.256,d+.15);
  for(let i=0;i<7;i++)box(b,0xd0b693,-w*.254,-.14*i,d*.5+.47+i*.238,1.47,.184,.303)
  for(let q=0;q<4;q++)tree(b,w*.46-q*.495,-1.06,d*.56,.72,false,true)
 }
 box(b,wall,0,h/2,0,w,h,d);
 box(b,rim,0,.155,0,w+.07,.18,d+.07);
 for(let side of [-1,1]){
   const sect=group(b,0,0,d*side/2,side===1?0:pi)
   triangles(sect,[-w/2,h-.005,0,w/2,h-.005,0,0,h+roofH,0],null,[0,1,2],paint(wall));
   for(let s of [-1,1])box(sect,rim,s*(w/2-.035),h/2,.02,.125,h,.13);
   box(sect,rim,0,h,.03,w,.115,.14)
   let rr=w*.087;
   if(detail||i%2){cyl(sect,ink,0,h+roofH*.31,.04,rr,.07,rr,18).rotation.x=pi/2;ring(sect,milk,0,h+roofH*.31,.1,rr,.04);box(sect,milk,0,h+roofH*.31,.12,rr*2,.046,.035);box(sect,milk,0,h+roofH*.31,.12,.044,rr*2,.035)}
   const g=group(b,w*side/2,0,0,side*pi/2);
   for(let c of [-1,1]){
    windowSet(g,c*d*.23,1.46,0,min(1.03,d*.34),1.08,rim,night);
    if(h>4)windowSet(g,c*d*.23,h-.84,0,min(1.14,d*.34),.94,rim,night);
   }
   if(h>4){box(sect,rim,0,h-1.56,.03,w,.13,.18);for(let s of [-1,1])windowSet(sect,s*w*.219,h-.79,.02,w*.251,.88,rim,night)}
   windowSet(sect,w*.18,1.41,.028,w*.29,1.14,rim,night,detail)
   box(sect,rim,-w*.254,1.12,.03,1.17,2.24,.2)
   box(sect,i%2?pine:oak,-w*.254,1.04,.163,.967,2.08,.095)
   box(sect,lit(0xffde95),-w*.254,1.41,.236,.76,1.03,.049);
   for(let f of [-1,0,1])box(sect,rim,-w*.254+.249*f,1.41,.275,.036,1.07,.045)
   box(sect,rc,-w*.25,2.374,.38,1.8,.112,.97,0,.163)
   box(sect,0xe0d1ab,-w*.254,.048,.3,1.58,.12,.72)
   if(detail){
    for(let f of [-1,1])box(sect,rim,-w*.25+.68*f,2.19,.289,.07,.08,.7,0,-.59);
    let a=group(sect,w*.18,.765,.28);
    box(a,oak,0,0,0,w*.35,.26,.34);
    for(let j=-3;j<=3;j++)box(a,birch,j*w*.05,0,.19,.031,.27,.029)
    for(let j=0;j<18;j++){
      const v=rand(-w*.17,w*.17);oval(a,pick([0x448541,0x739f32,0x387442]),v,rand(.08,.29),rand(-.07,.13),rand(.1,.19),.15,.15,small)
      oval(a,pick([0xfa9273,0xf35548,0xfff7e2,0xffdc61]),v,rand(.28,.38),rand(.02,.23),rand(.052,.092),.072,.073,small)
    }
   }
 }
 let theta=Math.atan(roofH/(w/2)),run=w/2+.415,len=run/cos(theta);
 for(let s of [-1,1]){
   let e=group(b,0,h+roofH+.063,0);e.rotation.z=-s*theta;
   box(e,rc,s*len*.5,0,0,len,.169,d+.88)
   box(e,edge,s*len,-.045,0,.112,.165,d+1)
   for(let e2 of [-1,1]){box(e,milk,s*len*.5,-.07,e2*(d*.5+.44),len+.08,.17,.08);box(e,edge,s*len*.5,.04,e2*(d*.5+.45),len+.12,.104,.14)}
   if(detail){
     for(let z2=-d/2-.34;z2<d/2+.42;z2+=.24)rod(e,rc,[0,.08,z2],[s*(len+.018),.083,z2],.058,8)
     for(let a=.26;a<len;a+=.38)box(e,rc,s*a,.087,0,.077,.047,d+.87)
   }
 }
 rod(b,edge,[0,h+roofH+.17,-d/2-.54],[0,h+roofH+.17,d/2+.54],.13,12);
 if(i%3===2){
   box(b,0xc99980,w*.29,h+roofH*.69,-.85,.55,roofH+.93,.55)
   box(b,edge,w*.29,h+roofH*1.19+.47,-.85,.68,.161,.68)
 }
 return b
}
function tower(p,pos,y,night,scale=1){
 let g=group(p,pos[0],y,pos[1],0);g.scale.setScalar(scale)
 cyl(g,0x838a83,0,-1.39,0,2.43,3.3,2.04,20);cyl(g,milk,0,3.84,0,1.637,7.68,1.017,24)
 cyl(g,tile,0,5.5,0,1.263,1.458,1.149,24);
 for(let h of [3.2,5.34,7.13]){
  const a=group(g,0,h,0,h*.29-1),r=1.64-h*.081
  box(a,milk,0,0,r,.56,.9,.13);box(a,ink,0,0,r+.07,.4,.707,.12)
 }
 box(g,milk,0,1.15,1.64,1.93,2.48,1.3);box(g,pine,0,1.08,2.34,1.13,2.16,.15);ring(g,brass,0,1.443,2.427,.233,.025);oval(g,brass,.381,.952,2.427,.062);box(g,milk,0,.29,2.66,1.574,.27,1.17);box(g,tile,0,2.52,2.12,2.23,.213,2.64,0,.12)
 cyl(g,ink,0,7.91,0,1.11,.53,1.56,24);cyl(g,milk,0,8.24,0,1.64,.24,1.64,32)
 cyl(g,iron,0,8.71,0,.884,1,.9,16);cyl(g,lit(0xffedaf),0,9.7,0,.89,1.39,.9,16)
 for(let i=0;i<16;i++){
  let a=i*pi/8;rod(g,ink,[1.52*cos(a),8.31,1.52*sin(a)],[1.52*cos(a),9.12,1.52*sin(a)],.039)
  if(i%2===0)rod(g,ink,[.903*cos(a),9,.903*sin(a)],[.903*cos(a),10.42,.903*sin(a)],.058)
 }
 for(let h of [8.65,9.10])ring(g,ink,0,h,0,1.53,.049,pi/2)
 cyl(g,tile,0,10.76,0,1.24,.97,.22,24);cyl(g,ink,0,11.69,0,.048,1.28);oval(g,brass,0,11.3,0,.18);
 glow(g,0,9.7,0,6,0xffe4a3,.9);sweep(g,scale)
}
function postbox(p,x,y,z,ry){
 let g=group(p,x,y,z,ry);cyl(g,iron,0,.078,0,.307,.156);cyl(g,0x9b312a,0,.34,0,.122,.62);
 cyl(g,red,0,.899,0,.284,.975,.284,32);
 for(let a of [.44,1.356])cyl(g,0xb03222,0,a,0,.312,.072,.312,32)
 oval(g,red,0,1.4,0,.329,.126,.329);cyl(g,red,0,1.42,0,.334,.062,.334,32)
 box(g,0x702525,0,1.197,.281,.391,.107,.059);box(g,red,0,1.271,.296,.446,.066,.12);
 box(g,ink,0,1.212,.318,.351,.058,.036);
 plate(g,'〒',0,.984,.313,.295,.245,'#da3927','#fff7d4')
 plate(g,'取 集 時 刻| 9:30  16:20 ',0,.69,.289,.33,.189,'#f7edd4','#284756')
}
function bouquet(p,x,y,z,r){
 let b=group(p,x,y,z)
 cyl(b,pick([0xcc6c44,0x7baca2,0xf5d1a2,0xc37956]),0,r*.68,0,r*.72,r*1.36,r);
 cyl(b,0xe9ae74,0,r*1.36,0,r*1.075,.072);
 let c=pick([0x7aa8fc,0xff8272,0xffc951,0xffe4a0,0xd3a6ed])
 for(let i=0;i<11;i++){
   let a=i*2.4,u=r*rand(.18,1.14),j=rand(.39,.91)*r;
   let l=oval(b,pick([0x377754,0x709236,0x74bf68]),cos(a)*u*.87,r*1.42+j*.55,sin(a)*u*.87,r*.49,j,r*.411,rock);l.rotation.z=-cos(a)
   if(i%2){let v=group(b,cos(a)*u*.85,r*1.32+j*1.46,sin(a)*u*.86);oval(v,c,0,0,0,r*.44,r*.445,r*.465,rock)
    for(let t=0;t<7;t++)oval(v,i%3?c:milk,rand(-r*.39,r*.39),rand(-.1*r,.41*r),rand(-r*.33,r*.33),r*.153,r*.141,r*.159,small)}
 }
}
function tree(p,x,y,z,r,night,low=false){
 if(p===world.groups.ground&&avoid(x,z,r*(low?1.11:1.07)))return;
 let b=group(p,x,y,z),sl=rand(-.28,.28);
 b.scale.setScalar(r);
 if(!low){
  rod(b,0x73533e,[0,-.25,0],[sl,1.45,0],.10,8);
  for(let i=0;i<4;i++){let a=i*2.4;rod(b,0x715139,[sl*.5,.69,0],[sl+cos(a)*.584,1.47,sin(a)*.64],.046)}
 }
 const scheme=pick([[0x216651,0x31865b,0x639d46,0x92b84a],[0x225e54,0x307953,0x539646,0x83b74a],[0x236c58,0x458d48,0x7cab48,0xa8ca4a],[0x235955,0x307363,0x49935a,0x77ad55]])
 const num=low?8:15,yy=low?.18:1.41;
 for(let j=0;j<num;j++){
   let a=2.4*j,h=j/num,d=rand(.48,.81)*Math.sqrt(1-h),q=rand(.376,.62);
   let u=cos(a)*d+sl,v=sin(a)*d,y0=yy+h*.784+rand(-.08,.09),l=min(3,floor(h*2.45+rand(0,.98)))
   let leaf=oval(b,scheme[l],u,y0,v,q,q*rand(.74,1.2),q,rock);
   leaf.rotation.set(a,rand(-2,2),a*1.32)
   if(j%2===1)for(let s=0;s<3;s++)oval(b,scheme[min(3,l+1)],u+rand(-q*.72,q*.72),y0+q*.697,v+rand(-q*.62,q*.63),q*.47,q*.41,q*.49,small);
 }
}
function lamp(p,x,y,z,a,night,short=false){
 let g=group(p,x,y,z,a),h=short?.651:2.97;
 cyl(g,ink,0,h/2,0,.067,h,.051);cyl(g,iron,0,.136,0,.128,.27,.101);
 if(!short){
  rope(g,ink,[[0,h-.455,0],[0,h+.1,0],[.15,h+.36,0],[.46,h+.32,0],[.532,h+.06,0]],.044)
  rod(g,ink,[0,h-.22,0],[.321,h+.287,0],.025)
 }
 let l=group(g,short?0:.53,h,0),a1=short?.82:1;l.scale.setScalar(a1);
 cyl(l,ink,0,0,0,.304,.18,.083,8);cyl(l,lit(0xffda8c),0,-.27,0,.136,.386,.21,8);cyl(l,ink,0,-.492,0,.113,.085,.176,8)
 glow(l,0,-.24,.06,2.7,0xffa64b,.68)
}
function avoid(x,z,r=.7){return IslandMap.roadDistance(x,z)<.5+r||hypot(x-23.4,z-12.8)<2+r}
function live(o){o.userData.live=true;return o}
function sweep(g,scale){
 let m=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,uniforms:{power:heat},
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float power;void main(){float a=.08*power*pow(1.-v.y,2.);gl_FragColor=vec4(1.,.83,.49,a);}`});
 let axis=live(group(g,0,9.69,0)),beam=mesh(axis,m,new T.CylinderGeometry(2.5,.31,33,24,1,true),0,0,16.5);beam.rotation.x=pi/2;
 beams.push({axis,scale});
}
function flatten(root){
 // Static paint is grouped by region and surface. Parts with moving joints stay separate.
 root.updateWorldMatrix(true,true);
 let inv=root.matrixWorld.clone().invert(),cache=new Map(),discard=[],v=V()
 function add(o){
   if(o.userData.live||o.isSprite||o.isLight)return
   let m=o.material,g=o.geometry
   if(!o.isMesh||!m.isMeshLambertMaterial||m.map||m.transparent||m.vertexColors||m.side!==T.FrontSide||o.children.length){
     o.children.forEach(add);return
   }
   const x=o.matrixWorld.elements[12],z=o.matrixWorld.elements[14];
   let id=m.emissive.getHex()?('lamp'+m.id):Math.floor(x/14)+':'+Math.floor(z/14);
   if(!cache.has(id))cache.set(id,{pos:[],norm:[],rgb:[],ind:[],mat:m.emissive.getHex()?m:null})
   const {pos,norm,rgb,ind,mat}=cache.get(id),index=pos.length/3,A=inv.clone().multiply(o.matrixWorld),B=new T.Matrix3().getNormalMatrix(A)
   let vertices=g.attributes.position.count;
   for(let j=0;j<vertices;j++){
     v.fromBufferAttribute(g.attributes.position,j).applyMatrix4(A).toArray(pos,pos.length)
     v.fromBufferAttribute(g.attributes.normal,j).applyNormalMatrix(B).toArray(norm,norm.length)
     if(!mat)rgb.push(m.color.r,m.color.g,m.color.b)
   }
   if(g.index)for(let k of g.index.array)ind.push(k+index)
   else for(let i=0;i<vertices;i++)ind.push(i+index);
   discard.push(o)
 }
 root.children.forEach(add)
 for(let o of discard)o.removeFromParent();
 const surface=new T.MeshLambertMaterial({vertexColors:true});
 for(let {pos,norm,rgb,ind,mat} of cache.values()){
  let g=new T.BufferGeometry()
  for(let [key,a] of [['position',pos],['normal',norm],['color',rgb]])if(a.length)g.setAttribute(key,new T.Float32BufferAttribute(a,3))
  g.setIndex(ind);g.computeBoundingSphere();mesh(root,mat||surface,g)
 }
 root.updateMatrixWorld(true);root.traverse(o=>{o.matrixAutoUpdate=false;o.updateMatrix()})
 function revive(o,enabled=false){if(o.userData.live||o.isSprite||o.isLight)enabled=true;if(enabled)o.matrixAutoUpdate=true;o.children.forEach(c=>revive(c,enabled))}
 revive(root)
}
Object.assign(globalThis,{IslandKit:{T,V,C,group,rod,ring,box,mesh,cyl,oval,small,rock,lit,triangles,glow,texture,plate,put,rope,live,flatten,paint,heat,clockU,avoid}})
function stampWhale(a,x,y,r,c){
 a.save();a.translate(x,y);a.scale(r/100,r/100);a.fillStyle=c;
 a.beginPath();a.moveTo(-91,1);a.bezierCurveTo(-78,-42,-39,-47,10,-28);a.quadraticCurveTo(63,-8,68,-34);a.quadraticCurveTo(46,-38,47,-56);a.quadraticCurveTo(63,-54,71,-44);a.quadraticCurveTo(86,-60,100,-55);a.quadraticCurveTo(98,-37,80,-32);a.bezierCurveTo(59,52,-78,62,-91,1);a.fill()
 a.fillStyle='#f9f5df';a.beginPath();a.arc(-58,-9,4.5,0,pi*2);a.fill();
 a.strokeStyle=c;a.lineWidth=5;
 for(let s of [-1,1]){a.beginPath();a.moveTo(-20,-48);a.quadraticCurveTo(-17,-69,-20+17*s,-72);a.stroke()}
 a.restore()
}

globalThis.IslandVillage={init(I){world=I},lights,lamps,beams,waves,heat,clockU,flatten,stampWhale,house,tower,postbox,bouquet,tree,lamp,ink,oak,birch,milk,tile,brass,clay,pine,iron,red};
})();
