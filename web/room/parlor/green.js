import * as T from '../../vendor/three/three.module.min.js';
import {grid,rng,tau,V} from './workshop.js';

// Individual, folded leaves. Each branch bends towards the window.
export function plants(w,rear){
  const {box,group,root,small,rod,oval,curve,lathe,ring,cylinder,mesh,gold,walnut}=w;
  const random=rng(6378),cos=Math.cos,sin=Math.sin;
  const greens=['#39715a','#6d9b64','#92ae60','#577f4d','#416e55','#8eab78'].map(color=>
    new T.MeshStandardMaterial({color,roughness:.9,side:T.DoubleSide}));
  const blade=grid(4,7,(u,t)=>{
    const s=u*2-1;
    return [s*.307*Math.sin(t*Math.PI)**.75,.21*Math.sin(t*3.46)+.083*Math.abs(s)*Math.sin(t*Math.PI),t];
  });
  function leaf(p,a,e,size,parent=small,colour){
    const o=mesh(blade,colour||greens[Math.floor(random()*6)],...p,parent);
    o.scale.set(size*(.74+random()*.46),size,size);
    o.rotation.set(-e,a,.97*random()-.43,'YXZ');
  }
  function pot(x,y,z,s,p=small,colour='#bd6545'){
    const g=group(p,x,y,z);g.scale.setScalar(s);
    lathe(0,0,0,[[0,0],[.65,0],[.77,.17],[.94,1.04],[1,1.07],[1,1.24],[.85,1.24],[.82,1.1],[0,1.1]],colour,g);
    cylinder(0,1.134,0,.88,.03,'#644339',g);
    for(const yy of [.266,.334,.92,1.2])ring(0,yy,0,yy>.95?1:.728+yy*.23,.021,'#efd4a0',g);
    return g;
  }
  const x=1.15,z=4.11;
  pot(x,0,z,.318,small,'#af6743');
  cylinder(x,.029,z,.322,.047,walnut);
  const spine=[[x,.342,z],[x+.059,.844,z-.081],[x-.123,1.288,z],[x-.022,1.603,z-.051]];
  for(let i=0;i<3;i++)rod(spine[i],spine[i+1],.031-i*.008,walnut,small,.023-i*.008);
  for(let i=0;i<15;i++){
    const a=i*2.4+.54,h=.82+i*.064,r=.46-random()*.141-Math.max(0,i-10)*.037;
    const base=spine[i<6?1:2];
    const tip=new V(x+r*cos(a),h+.19,z+r*sin(a));
    const mid=new V().lerpVectors(new V(...base),tip,.58);mid.y-=.061;
    curve([base,mid.toArray(),tip.toArray()],.0088,'#6b5739');
    for(let j=0;j<11;j++){
      const from=tip.clone().lerp(mid,random()*.96);
      const dir=a+random()*4.8-2.4;
      const b=from.clone().add(new V(.105*cos(dir),random()*.145-.044,.105*sin(dir)));
      rod(from.toArray(),b.toArray(),.0035,'#607743');
      leaf(b.toArray(),Math.PI/2-dir,random()*1.62-.78,.129+random()*.106);
      if(j===5&&i%3!==1){
        const [bx,by,bz]=b.toArray();
        rod([bx,by,bz],[bx,by-.044,bz],.0026,'#586337');
        oval(bx,by-.079,bz,.055,.049,.055,i%2?'#f39325':'#ffba38');
        oval(bx,by-.031,bz,.014,.009,.014,'#789348');
      }
    }
  }
  // Pothos trailing from the small picture ledge. The whole ledge recedes
  // with the wall when the user switches to the overhead view.
  function pothos(x,y,z,s,g){
    pot(x,y,z,s,g,'#668d8a');
    for(let j=0;j<5;j++){
      const a=j*1.55,len=.21+.41*random(),offset=s*(1.05+random()*.48);
      const points=[[x,y+s*1.19,z],[x+cos(a)*s*.62,y+s*1.72,z-s*.64]];
      for(let i=0;i<10;i++){
        const t=i/9;
        const b=[x+cos(a)*offset+.045*sin(t*6+j),y+s*1.4-t*len,z-s*1.34-.05*t];
        points.push(b);
        leaf(b,(i%2?2.17:4.32)+random()*.46,-.68+random()*.93,s*(1.12-t*.41),g);
      }
      curve(points,.0038,'#6c8449',g);
    }
  }
  const ledge=group(rear);
  pothos(4.488,2.469,5.13,.106,ledge);
  pothos(2.551,2.469,5.128,.082,ledge);
  for(let j=0;j<6;j++){
    const h=.134+random()*.073,xx=3.83+j*.064;
    box(.059,h,.13,xx,2.47+h/2,5.14,['#577d73','#a95840','#d29b5c','#455a63','#cd905b','#486861'][j],.005,ledge);
    for(const f of [.25,.78])box(.053,.005,.007,xx,2.47+h*f,5.073,gold,.002,ledge);
  }
  w.batch(ledge);
  // A small blue bottle with camomile and a stack of well-thumbed books.
  for(const [i,m] of ['#ba7851','#538b81','#c09a57'].entries()){
    const g=group(small,.811,.556+i*.046,1.895);
    g.rotation.y=.155-i*.118;
    box(.257,.041,.327,0,.021,0,m,.005,g);
    box(.249,.027,.309,.009,.021,0,'#f5dca9',.003,g);
    box(.015,.048,.323,.131,.021,0,m,.004,g);
    for(const n of [-.123,.123])box(.004,.039,.012,.139,.021,n,gold,0,g);
  }
  function flowers(x,y,z,s){
    const g=group(small,x,y,z);g.scale.setScalar(s);
    lathe(0,0,0,[[0,0],[.07,0],[.081,.046],[.081,.148],[.041,.19],[.038,.243],[.046,.246],[.043,.254],[.027,.254]],'#408486',g);
    ring(0,.067,0,.081,.006,'#66a79c',g);ring(0,.229,0,.041,.006,gold,g);
    for(let j=0;j<9;j++){
      const a=j*2.4,r=.046+random()*.13;
      const p=[r*cos(a),.51+random()*.149-r*.65,r*sin(a)];
      curve([[0,.184,0],[p[0]*.2,.312,p[2]*.22],p],.003,'#658146',g);
      leaf([p[0]*.52,.357,p[2]*.57],Math.PI/2-a,.37,.097,g);
      const bloom=group(g,...p);
      bloom.rotation.set(-.64+random()*.94,-.92+a*.081,.78);
      for(let k=0;k<9;k++){
        const b=tau*k/9;
        oval(.032*sin(b),.032*cos(b),0,.012,.029,.009,j%4?'#fff1c5':'#e7924b',bloom).rotation.z=-b;
      }
      oval(0,0,-.008,.018,.018,.018,'#ecaa2c',bloom);
    }
  }
  flowers(.763,.694,1.867,.908);
  flowers(5.009,.535,4.075,.69);
  const pot1=pot(.747,.555,3.22,.108,small,'#f4ddb2');
  for(let i=0;i<26;i++)leaf([0,1.12,0],i*2.4,.12+i*.049,1.45+random()*.45,pot1);
}
