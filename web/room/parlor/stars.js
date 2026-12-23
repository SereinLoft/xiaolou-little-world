import * as T from '../../vendor/three/three.module.min.js';
import {tau,paper} from './workshop.js';

export function nightlights(w){
  const {root,small,rod,box,mesh,curve,oval,gold,ring,cylinder}=w;
  const wire='#8d6c43';
  const bulbs=new T.MeshStandardMaterial({color:'#ffdb7c',emissive:'#ffb546',emissiveIntensity:0});
  const stars=new T.Shape();
  for(let i=0;i<10;i++){
    const a=tau*i/10+Math.PI/2,r=i%2?.026:.058;
    stars[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a));
  }
  stars.closePath();
  const star=new T.ExtrudeGeometry(stars,{depth:.007,bevelSize:.003,bevelThickness:.003,bevelSegments:2});
  const moon=new T.Shape();
  moon.absarc(0,0,.108,.79,5.63,false);
  moon.absarc(.045,.002,.082,5.32,1.18,true);moon.closePath();
  const crescent=new T.ExtrudeGeometry(moon,{depth:.009,bevelSize:.003,bevelThickness:.003,bevelSegments:2});
  const twine=t=>[.744+.027*Math.sin(t*Math.PI),2.232-.168*Math.abs(Math.sin(t*tau)),1.025+t*2.748];
  curve(Array.from({length:47},(_,i)=>twine(i/46)),.0046,wire);
  for(let j=0;j<3;j++)rod([.406,2.25,twine(j/2)[2]],twine(j/2),.009,gold);
  for(let i=0;i<=28;i++){
    let [x,y,z]=twine(i/28);
    if(i%4===2){
      const drop=i===14?.336:(i%8===2?.119:.245);
      rod([x,y,z],[x,y-drop,z],.003,gold);
      const o=mesh(i===14?crescent:star,bulbs,x,y-drop,z);
      o.rotation.y=1.98;o.rotation.z=i===14?.63:-.19+.37*Math.sin(i);
      if(i===14)ring(x,y-drop,z,.131,.003,gold).rotation.set(0,1.98,0);
    }else{
      oval(x,y-.022,z,.017,.021,.017,bulbs);
      cylinder(x,y-.005,z,.011,.016,wire);
    }
  }
  // A keepsake from the island: a white beacon on a painted wooden rock.
  const bx=.709,bz=2.323;
  cylinder(bx,.572,bz,.099,.037,'#527878');
  cylinder(bx,.684,bz,.041,.197,'#fff1d0',small,.069);
  cylinder(bx,.689,bz,.055,.039,'#b5553d',small,.062);
  cylinder(bx,.788,bz,.067,.018,'#3f5458');
  cylinder(bx,.826,bz,.037,.079,bulbs);
  for(let i=0;i<6;i++){
    const x=bx+.039*Math.sin(tau*i/6),z=bz+.039*Math.cos(tau*i/6);
    rod([x,.79,z],[x,.872,z],.003,'#553e32');
  }
  cylinder(bx,.887,bz,.007,.053,'#ad503c',small,.062);
  oval(bx,.929,bz,.011,.022,.011,gold);
  const spot=new T.PointLight('#ffad4e',0,1.24,2);
  spot.position.set(.928,.856,2.30);
  root.add(spot);
  const glow=paper(c=>{
    const g=c.createRadialGradient(256,256,0,256,256,256);
    for(const [f,opacity] of [[0,1],[.18,.49],[.59,.075],[1,0]])g.addColorStop(f,'rgba(255,205,127,'+opacity+')');
    c.fillStyle=g;c.fillRect(0,0,512,512);
  },128);
  const dots=new T.BufferGeometry(),p=[];
  for(let i=0;i<=28;i++){
    const [x,y,z]=twine(i/28);
    p.push(x+.055,y-(i%4===2?i===14?.34:i%8===2?.119:.245:.022),z-.018);
  }
  p.push(.78,.826,bz);
  dots.setAttribute('position',new T.Float32BufferAttribute(p,3));
  const sparkle=new T.PointsMaterial({map:glow,color:'#ffd18b',size:.468,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
  root.add(new T.Points(dots,sparkle));
  return (bucket,decor)=>{
    const v=decor.asleep||decor.lightsOn===false?0:bucket==='night'?1:bucket==='dusk'?.66:0;
    bulbs.emissiveIntensity=v*2.83;spot.intensity=v*.37;sparkle.opacity=v*.82;
  };
}
