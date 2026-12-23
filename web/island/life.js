'use strict'
;(()=>{
 const {T,V,C,group,rod,ring,box,mesh,cyl,oval,small,rock,lit,triangles,glow,texture,plate,put,rope,live,flatten,paint,heat,clockU,avoid}=IslandKit,pi=PI;
 function bunny(parent){
  let b=live(group(parent,-1.33,0,-1.23,.44)),chest=group(b),ivory=0xfff3dc,cream=0xf6dcc2,coal=0x402f37;
  oval(chest,ivory,0,.18,-.022,.162,.182,.201)
  oval(chest,milk(),0,.183,-.213,.071,.076,.071)
  let h=group(chest,0,.306,.125),ears=[]
  oval(h,ivory,0,0,0,.158,.141,.145)
  for(let s of [-1,1]){
   let e=group(h,s*.068,.083,-.033);ears.push(e);
   e.rotation.set(-.144,s*.1,-s*.218);
   oval(e,ivory,0,.113,0,.048,.149,.031)
   oval(e,0xf4ae9e,0,.123,.017,.031,.117,.021)
   oval(e,0xea987e,0,.115,.03,.014,.085,.009)
   oval(h,ivory,s*.051,-.04,.112,.066,.064,.048)
   oval(h,0xf7bcab,s*.104,-.027,.101,.027,.012,.009).rotation.y=s*.58
   const eye=group(h,s*.083,.016,.113,s*.52)
   oval(eye,coal,0,0,0,.018,.024,.015)
   oval(eye,0xfffdf5,-.0045,.008,.013,.0065)
   oval(eye,0xb88967,.004,-.011,.012,.004)
   rope(h,0x805658,[[0,-.046,.159],[s*.011,-.055,.159],[s*.025,-.051,.156]],.0025)
   oval(b,cream,s*.12,.113,-.079,.088,.116,.133)
   oval(b,ivory,s*.133,.052,.015,.072,.052,.133)
   oval(chest,ivory,s*.066,.091,.105,.047,.096,.052)
   oval(b,milk(),s*.064,.036,.147,.052,.034,.076)
  }
  oval(h,0xc87972,0,-.03,.16,.017,.011,.01)
  function milk(){return 0xfff8eb}
  return {b,update(t,s){
   b.visible=s.period!=='night'&&s.rain<.18
   const cycle=(t%13)/13,peak=sin(pi*clamp((cycle-.62)*6));
   b.position.y=peak*.104;b.position.x=-1.33+.12*cos(t*.483);
   chest.scale.y=1+.023*cos(t*3);h.rotation.set(.013+S(.14,.27,cycle)*(1-S(.37,.47,cycle))*.48,.23*sin(t*.716),.091*cos(t*.754));
   ears[0].rotation.z=.24+.09*sin(3*t)+.28*Math.pow(max(0,cos(t*4.2)),12);ears[1].rotation.x=-.14+.19*cos(t*1.32)
  }}
 }
 function seaStar(p){
  const b=group(p,-.576,.014,-.33,.31);
  const shell=new T.MeshLambertMaterial({color:0xf37643,side:T.DoubleSide});
  const v=[0,.064,0],idx=[];
  for(let i=0;i<10;i++){
   const a=i*.2*pi,r=i%2?.108:.261;
   v.push(cos(a)*r,i%2?.021:.006,sin(a)*r,cos(a)*r,-.016,sin(a)*r)
   let z=1+i*2,f=(i*2+2)%20+1;idx.push(0,f,z,z,f,f+1,z,f+1,z+1)
  }
  triangles(b,v,null,idx,shell)
  for(let i=0;i<5;i++){
   const a=.4*pi*i;
   for(let j=0;j<7;j++){
    let r=.035+j*.033,y=.065-.223*r;
    oval(b,0xffcf82,r*cos(a),y+.004,r*sin(a),.011-j*.00083)
    if(j<4)for(let s of [-1,1])oval(b,0xfba665,r*cos(a)+s*.023*sin(a),y-.001,r*sin(a)-s*.023*cos(a),.006)
   }
  }
 }
 function hermit(p){
   let b=live(group(p,.39,.018,.174,-.844)),h=group(b,0,.026,.067)
   oval(h,0xef7037,0,.064,0,.089,.066,.087)
   const eyes=[]
   for(let s of [-1,1]){
    for(let j=0;j<3;j++){
     let z=-.011-j*.046,x=.133+j*.009
     rod(h,0xc64b27,[s*.059,.062,z],[s*x,.078,z+.012],.015,10)
     rod(h,0xff9f49,[s*x,.078,z+.012],[s*(x+.031),-.031,z+.044],.012,9)
     oval(h,0xffad65,s*x,.078,z+.012,.016)
    }
    let eye=group(h,s*.034,.092,.061);eyes.push(eye);
    rod(eye,0xf99c48,[0,0,0],[s*.014,.059,.025],.009);
    oval(eye,0x362b2f,s*.014,.057,.026,.015,.021,.016)
    oval(eye,0xffefd9,s*.014-.005,.065,.038,.005)
    let hand=group(h,s*.078,.03,.073,.224*s);hand.scale.setScalar(s===1?1.14:.88)
    oval(hand,0xef6132,0,0,0,.049,.038,.065)
    oval(hand,0xf5923c,-s*.018,.021,.044,.029,.012,.046).rotation.x=-.44;
    oval(hand,0xffb465,s*.01,-.001,.062,.013,.013,.042)
    rope(h,0xda692b,[[s*.03,.075,.067],[s*.074,.086,.152],[s*.114,.071,.19]],.0035)
   }
   let shell=group(b,0,.137,-.038,.331)
   shell.rotation.x=-.345
   oval(shell,0xefa973,0,.001,0,.132,.128,.151)
   for(let j=0;j<3;j++){
    oval(shell,j%2?0xb96346:0xd78548,0,.081+j*.035,-.055-j*.038,.104-j*.029,.08-j*.019,.106-j*.023)
   }
   ring(shell,0xffd79c,0,-.008,.092,.108,.023,.243,0)
   let spiral=[]
   for(let i=0;i<=65;i++){
    let a=i*.25,r=.005+i*.00168
    spiral.push([-.052-.085*Math.sqrt(max(.05,1-(r/.143)**2)),r*sin(a),r*cos(a)])
   }
   rope(shell,0x9e5536,spiral,.006)
   return t=>{h.rotation.y=.21*sin(2.18*t);b.position.x=.39+.047*sin(1.4*t);eyes.forEach((e,i)=>e.rotation.z=.149*sin(i+t*3.1))}
 }
 function pool(I,parent){
  let g=group(parent,23.4,.56,12.8)
  I.groups.tidepool=g
  const bottom=0x87b4a4
  cyl(g,bottom,0,-.067,0,1.39,.077,1.39,48)
  for(let i=0;i<160;i++){
    let a=rand(-pi,pi),r=Math.sqrt(rand())*1.31;
    oval(g,pick([0x638d85,0xe8c699,0x76a999,0xc4bd99,0x8d9c8d,0xa6d3c5]),r*cos(a),-.041,r*sin(a),rand(.021,.155),rand(.017,.043),rand(.035,.167),rock)
  }
  for(let i=0;i<29;i++){
    let a=i*2*pi/29,r=rand(1.39,1.64),x=cos(a)*r,z=sin(a)*r;
    if(avoidEdge(x,z))continue;
    let stone=oval(g,pick([0x666f6b,0x9d9686,0x829291,0x525d64]),x,-.083,z,rand(.33,.62),rand(.21,.419),rand(.35,.57),rock);
    stone.rotation.y=a;
    for(let j=0;j<6;j++)oval(g,0xe2d6b1,x*.83+rand(-.14,.14),.134+rand(-.09,.081),z*.85+rand(-.05,.05),rand(.02,.05),.044,.029,small)
  }
  function avoidEdge(x,z){return IslandMap.roadDistance(x+23.4,z+12.8)<.93}
  cyl(g,0x73797b,-1.28,-.123,.7,.693,.506,.626,11)
  let m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:clockU,dark:heat},
    vertexShader:`varying vec2 q; void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float t,dark;varying vec2 q;
     void main(){
      float r=length(q);float caustic=.5+.5*sin(21.*q.x+sin(24.*q.y+t)+sin(t-q.x*8.)+sin(17.*q.y-t*.5));
      float u=pow(caustic,19.);float v=smoothstep(1.217,1.37,r+sin(q.y*21.+t)*.014);
      gl_FragColor=vec4((vec3(.026,.54,.526)+u*.177+v*.29)*(1.-dark*.68),.27+v*.31+u*.14);
     }`});
  mesh(g,m,new T.CircleGeometry(1.385,72)).rotation.x=-pi/2
  seaStar(g);
  const crab=hermit(g)
  for(let [x,z,c] of [[-.24,.56,0x148b9b],[-.052,.46,0xa4d98b],[-.36,.398,0x5fdadd],[.027,.677,0x3b8aa6]]){
   let g1=group(g,x,.018,z,rand(0,3));
   let mat=new T.MeshPhongMaterial({color:c,emissive:new T.Color(c).multiplyScalar(.166),transparent:true,opacity:.81,shininess:85,specular:0xdfffee})
   oval(g1,mat,0,0,0,.091,.047,.072,rock)
   oval(g1,0xdef7e9,-.017,.043,.004,.021,.006,.009)
  }
  return crab
 }
 function create(I,p){
  rs=56674+I.seed;
  const crab=pool(I,p),rabbit=bunny(I.groups.summit)
  I.groups.rabbit=rabbit.b
  return {update(t,s){rabbit.update(t,s);crab(t)}}
 }
 window.IslandLife={create}
})()
