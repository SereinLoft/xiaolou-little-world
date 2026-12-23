import * as T from '../../vendor/three/three.module.min.js';
import {paper,tau,rng} from './workshop.js';

function plaster(){
  const map=paper(c=>{
    c.fillStyle='#fae3bc';c.fillRect(0,0,512,512);
    const random=rng(2693);
    for(let i=0;i<16970;i++){
      c.fillStyle=i%2?'#8b522d0a':'#fffce828';
      c.fillRect(random()*512,random()*512,random()*6+1,random()*3);
    }
    for(let x=0;x<4;x++)for(let y=0;y<4;y++){
      c.save();c.translate(32+x*128+(y%2)*56,52+y*128);
      c.fillStyle='#b9804729';c.rotate(.5);
      for(let i=0;i<4;i++){
        c.rotate(tau/4);c.beginPath();c.ellipse(0,9,2.45,8,0,0,tau);c.fill();
      }
      c.restore();
    }
  },512,512,true);
  return new T.MeshStandardMaterial({map,roughness:.91});
}
import {seascape,drawers,books,vase} from '../inlay.js';
export function buildHouse(w,shell,loadTexture){
  const {root,small,group,box,mesh,oak,walnut,gold,rod,oval}=w;
  const east=group(root),rear=group(root),west=group(root),north=group(root),roof=group(root);
  const walls=plaster(),wood='#51786f',edge='#86a398',shadow='#395a56',cream='#ffe8bf';
  function wall(parent,length,height,x,y,z,turn=false){
    const g=new T.PlaneGeometry(length,height),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*length/1.38,uv.getY(i)*height/1.38);
    mesh(g,walls,x,y,z,parent).rotation.y=turn?Math.PI/2:Math.PI;
  }
  // The former open edge of the cutaway comes into view during a walk.
  const facing=group(east,7.607,0,2.846);facing.rotation.y=-Math.PI/2;
  mesh(new T.PlaneGeometry(5.055,3),walls,0,1.501,0,facing);
  for(const [y,h,d,m] of [[.47,.93,.044,wood],[.112,.21,.081,shadow],[.204,.024,.10,oak],[.908,.098,.085,edge],[.975,.048,.143,oak],[2.79,.151,.087,oak],[2.71,.034,.123,walnut]])
    box(5.055,h,d,0,y,.022,m,.006,facing);
  for(let i=0;i<10;i++)box(.047,.691,.029,-2.5+i*.555,.543,.04,edge,.004,facing);
  for(const x of [-2.43,-.73,.771,2.415])box(.114,2.78,.11,x,1.4,.068,oak,.011,facing);
  // The bedroom door is on the east wall. A bureau separates the south entrance.
  const bureau=group(rear,6.738,0,5.203);bureau.rotation.y=Math.PI;
  drawers(w,bureau,0,.22,1.104,3,wood,.859);
  vase(w,bureau,-.263,.876,.219,1.23);
  books(w,bureau,.055,.873,.208,6);
  seascape(w,bureau,0,1.836,.06,.785,.688,0);
  w.batch(bureau);
  seascape(w,facing,.02,1.783,.147,1.432,.944,1);
  for(const x of [-.82,.871])box(.046,1.52,.072,x,1.8,.101,oak,.007,facing);
  w.batch(east);
  wall(rear,7.35,3,3.99,1.50,5.317);
  wall(west,.92,3,.38,1.5,.77,true);wall(west,1.82,3,.38,1.5,4.48,true);
  wall(west,2.36,1.06,.38,2.461,2.4,true);
  wall(west,2.36,.52,.38,.26,2.4,true);
  box(7.42,1.91,.046,4,2.07,.3,walls,0,north);
  box(7.47,.09,5.14,4,3.008,2.85,'#efdcc0',0,roof);
  for(let x=.54;x<=7.55;x+=1.62)box(.118,.169,5.14,x,2.91,2.84,walnut,.016,roof);
  for(const [y,h,d,m] of [[.47,.93,.044,wood],[.112,.21,.081,shadow],[.204,.024,.10,oak],[.908,.098,.085,edge],[.975,.048,.143,oak],[2.79,.151,.087,oak],[2.71,.034,.123,walnut]]){
    box(7.33,h,d,4,y,5.295,m,.007,rear);
    if(y>2.5)box(d,h,4.98,.402,y,2.84,m,.007,west);
    else for(const z of [.737,4.54])box(d,h,z<1?.748:1.60,.4,y,z,m,.008,west);
  }
  for(let i=0;i<14;i++)box(.041,.691,.035,.428+i*.555,.543,5.258,edge,.007,rear);
  for(const z of [.56,.966,3.87,4.32,4.77,5.205])box(.04,.697,.04,.437,.546,z,edge,.008,west);
  for(const x of [.461,1.966,4.93,6.077,7.615]){
    box(.11,2.78,.135,x,1.4,5.213,oak,.014,rear);
    box(.16,.14,.165,x,2.635,5.206,walnut,.014,rear);
  }
  for(const z of [1.187,3.613])box(.139,1.599,.122,.408,1.239,z,oak,.009,west);
  box(.148,.104,2.62,.415,1.996,2.4,walnut,.013,west);
  box(.14,.041,2.64,.43,2.043,2.4,oak,.007,west);
  // Keep the source print and its photographic paper border inside a real rebated frame.
  const art=new T.MeshStandardMaterial({map:loadTexture('poster-whale.png'),roughness:1,alphaTest:.24});
  mesh(new T.PlaneGeometry(1.428,1.428),art,3.48,1.696,5.207,rear).rotation.y=Math.PI;
  box(1.371,1.18,.077,3.48,1.696,5.251,walnut,.014,rear);
  for(const side of [-1,1]){
    box(.023,1.19,.046,3.48+.676*side,1.696,5.205,oak,.006,rear);
    box(1.358,.026,.048,3.48,1.696+.584*side,5.206,oak,.006,rear);
  }
  // Small brass picture rail and the old clock adjacent to the window.
  box(2.73,.057,.177,3.52,2.442,5.153,oak,.009,rear);
  for(const x of [2.4,4.64])rod([x,2.31,5.285],[x,2.426,5.084],.013,walnut,rear);
  const clock=paper(c=>{
    c.fillStyle='#ffedca';c.fillRect(0,0,512,512);c.translate(256,256);
    c.fillStyle='#604636';c.font='bold 47px Georgia';c.textAlign='center';c.textBaseline='middle';
    for(let j=0;j<60;j++){
      const a=j*tau/60;
      if(j%5===0)c.fillText(j/5||12,190*Math.sin(a),-190*Math.cos(a));
      c.save();c.rotate(a);c.fillRect(-2,-240,4,j%5?8:16);c.restore();
    }
    c.fillStyle='#b78953';c.font='italic 24px Georgia';c.fillText('Hoshijima',0,66);
  });
  const time=group(rear,1.257,1.876,5.186);
  time.rotation.y=Math.PI;
  w.cylinder(0,0,0,.268,.083,walnut,time,.266,52).rotation.x=Math.PI/2;
  mesh(new T.CircleGeometry(.241,48),new T.MeshStandardMaterial({map:clock}),0,0,.044,time);
  w.ring(0,0,.046,.244,.009,gold,time).rotation.x=0;
  const hands=[.111,.168].map((l,i)=>{
    const hand=group(time,0,0,.051+i*.004);
    box(.012,l+.034,.004,0,l*.5-.017,0,'#453532',.002,hand);return hand;
  });
  oval(0,0,.056,.021,.021,.014,gold,time);
  // Local floor surface, with continuous metre UVs and a soft window shadow.
  const floor=w.mat('#e0b489',{map:loadTexture('floor-wood.jpg'),roughness:.96});
  floor.map.wrapS=floor.map.wrapT=T.RepeatWrapping;floor.map.repeat.set(4.46,3.13);
  const planks=mesh(new T.PlaneGeometry(7.257,4.969),floor,4,.0045,2.85,root);
  planks.rotation.x=-Math.PI/2;
  // Solid sill and recessed book bins.
  box(.606,.414,2.08,.675,.259,2.4,wood,.018);
  box(.689,.084,2.18,.698,.51,2.4,oak,.018);
  box(.504,.319,1.965,.807,.246,2.4,shadow,.007);
  for(let i=0;i<3;i++){
    const z=1.747+.652*i;
    box(.064,.267,.607,1.051,.254,z,oak,.015);
    box(.031,.214,.543,1.088,.254,z,walnut,.009);
    box(.029,.193,.52,1.09,.254,z,oak,.005);
    oval(1.138,.254,z,.033,.028,.028,gold);
  }
  for(const z of [1.49,3.31])box(.455,.112,.104,.79,.062,z,walnut,.008);
  // The TV remains live and sits on a low oak cabinet.
  box(2.29,.317,.442,3.4,.249,.69,walnut,.028);
  box(2.343,.048,.49,3.4,.407,.69,oak,.013);
  for(const x of [2.45,4.35])for(const z of [.55,.84])w.cylinder(x,.061,z,.046,.119,oak);
  for(const x of [2.69,4.11]){
    box(.73,.274,.029,x,.235,.923,oak,.006);
    for(let j=0;j<17;j++)box(.023,.239,.018,x-.328+j*.041,.236,.944,walnut,.005);
    oval(x,.243,.969,.032,.02,.02,gold);
  }
  box(.652,.246,.032,3.4,.237,.923,'#493234',.008);
  box(.644,.016,.04,3.4,.237,.941,oak,.003);
  box(1.65,.939,.097,3.4,.97,.65,'#454544',.021);
  box(.47,.08,.21,3.4,.47,.65,'#514b43',.018);
  const screenOff=new T.MeshStandardMaterial({map:loadTexture('tv-off.jpg'),roughness:.23,metalness:.19});
  screenOff.userData.skipPaint=true;
  const screen=mesh(new T.PlaneGeometry(1.53,.81),screenOff,3.4,.98,.705,root);
  // TV wall, including the base formerly hidden by the old miniature.
  box(7.21,1.13,.034,4,.559,.377,wood,0,north);
  for(const [y,h] of [[.12,.18],[1.119,.072],[2.714,.108]])box(7.213,h,.114,4,y,.419,oak,.009,north);
  for(const x of [.67,2.18,4.641,7.29])box(.09,2.632,.094,x,1.343,.412,walnut,.008,north);
  seascape(w,north,5.985,1.83,.467,1.683,.936,2);
  seascape(w,north,1.427,1.746,.47,.914,.887);
  for(const [x,a] of [[5.959,2.219],[1.442,1.107]]){
    drawers(w,north,x,.615,a,a>2?4:2,wood,.748);
    books(w,north,x-a*.4,.76,.645,7);
    vase(w,north,x+a*.311,.76,.607,.892);
  }
  box(2.011,.054,.207,3.415,1.736,.474,oak,.005,north);
  books(w,north,2.564,1.768,.478,10);books(w,north,3.716,1.768,.469,5);
  vase(w,north,4.15,1.77,.49,1.173);
  w.batch(west);w.batch(roof);w.batch(north);
  return {screen,screenOff,rear,setTime(hour){
    hands[0].rotation.z=-tau*hour/12;hands[1].rotation.z=-tau*(hour%1);
  },walls(view,camera){
    const {x,y,z}=camera.position;
    const inside=view==='living'&&y<3;
    east.visible=inside&&x<7.564;
    rear.visible=inside&&z<5.26;west.visible=inside&&x>.39;north.visible=inside&&z>.38;
    roof.visible=inside&&y<2.91&&z<5.32&&z>.37&&x>.38&&x<7.67;
  }};
}
