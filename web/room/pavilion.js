import * as T from '../vendor/three/three.module.min.js';
import {gardenArt} from '../garden.js';
import {DECK} from './observing.js';
import {craft,release,surface} from './craft.js';

import {notes} from './zenith/slate.js';
import {terrace} from './zenith/garden.js';
import {voyage} from './zenith/home.js';
import {crown} from './zenith/crown.js';
import {instrument} from './zenith/brass.js';
import {tools} from './breeze/tools.js';
import {quilt} from './zenith/quilt.js';
const tau=Math.PI*2;
const copper='#b5774d', aged='#163c4b', gold='#edb452', oak='#804733';
export const ROOF='glass'; // 'wood' or 'glass'
const polar=(angle,r,y)=>[Math.sin(angle)*r,y,Math.cos(angle)*r];
const offset=(a,b)=>a.map((x,i)=>x+b[i]);
function panel(a,b,c,d){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3));
  g.setIndex([0,1,2,0,2,3]);
  g.computeVertexNormals();return g;
}

// Eight open bays and a central skylight. In the copper version the roof
// consists of thin shells with a much wider clear aperture over the chair.
export function structure(root,style=ROOF){
  const b=craft(root,'Lookout'),[cx,cz]=gardenArt.path.pad;
  b.group.position.set(cx,0,cz);
  b.group.rotation.y=-Math.PI/2;
  const wood=style==='wood', radius=1.389, count=8;
  const h=2.06;
  b.rod('#976b50',[0,.023,0],[0,DECK-.03,0],1.417,1.417,wood?8:48);
  b.rod('#c5986c',[0,DECK-.029,0],[0,DECK,0],1.4,1.4,wood?8:48);
  const panes=[];
  for(let i=0;i<count;i++){
    const a=(i+.5)*tau/count+(i===0?.264:i===7?-.264:i===4?.227:0), next=a+tau/count;
    const foot=polar(a,radius-.067,DECK),top=polar(a,radius-.067,h);
    if(wood){
      b.block(oak,polar(a,radius-.067,(h+DECK)/2),[.118,h-DECK,.118],[0,a,0]);
      b.block('#d99e62',polar(a,radius-.067,h-.11),[.196,.197,.196],[0,a,0]);
      b.rod('#84563b',top,polar(next,radius-.067,h),.089,.089,8);
      for(const sign of [-1,1])b.rod(oak,polar(a,radius-.067,h-.45),polar(a+sign*.28,radius-.14,h),.047,.047,6);
      const eaves=polar(a,1.581,h),ridge=polar(a,.67,h+.59);
      b.add(panel(eaves,polar(next,1.581,h),polar(next,.67,h+.59),ridge),'#548177',[0,0,0]);
      b.rod('#38655f',eaves,ridge,.039,.039,8);
      b.rod('#d3ab77',ridge,polar(next,.67,h+.59),.037);
      b.rod('#4d6658',eaves,polar(next,1.581,h),.036);
    }else{
      b.rod(aged,foot,top,.034,.022,8);
      b.rod(copper,foot,polar(a,radius-.067,.43),.058,.038,10);
      b.rod(gold,polar(a,radius-.067,h-.17),top,.033,.04,10);
      let prev=top;
      for(let j=1;j<=5;j++){
        const t=j/5,r=radius-.067-.46*t*t,y=h+.60*t-.14*t*t;
        const p=polar(a,r,y);
        b.rod(copper,prev,p,.017,.017,6);prev=p;
      }
    }
  }
  if(!wood){
    for(const [y,r,t] of [[h,1.322,.025],[h+.46,.862,.018]])b.ring(copper,[0,y,0],r,t);
    for(let i=0;i<32;i++){
      const a=tau*i/32,n=tau*(i+1)/32;
      let last=polar(a,1.322,h),other=polar(n,1.322,h);
      for(let j=1;j<=5;j++){
        const t=j/5,r=1.322-.46*t*t,y=h+.60*t-.14*t*t;
        const p=polar(a,r,y),q=polar(n,r,y);
        panes.push(panel(last,other,q,p));last=p;other=q;
      }
      panes.push(panel(last,other,polar(n,.0001,h+.53),polar(a,.0001,h+.53)));
    }
  }
  b.finish({side:T.DoubleSide,roughness:.64});
  for(const pane of panes)b.add(pane,'#a3d1db',[0,0,0]);
  b.finish({side:T.DoubleSide,transparent:true,opacity:.13,depthWrite:false,roughness:.24});
  return b.group;
}

function details(p) {
  const b=craft(p,'Inlaid compass');
  // Narrow floorboards, a compass rose in brass, and a rounded step in the path.
  for(let i=-8;i<=8;i++){
    const x=.157*i,width=Math.sqrt(1.39**2-(Math.abs(x)+.077)**2);
    b.block(['#c49770','#d4aa80','#cda57c','#c59971'][(i+8)%4],[x,DECK+.003,0],[.154,.006,2*width]);
  }
  for(const r of [1.18,1.21,1.384])b.ring(r===1.21?'#895f43':gold,[0,DECK+.005,0],r,.007);
  b.block('#b0835c',[0,.054,1.42],[.86,.065,.282]);
  b.block('#ddbb8b',[0,.091,1.42],[.864,.026,.282]);
  b.block('#986948',[0,.092,1.55],[.866,.026,.024]);
  const y=DECK+.011;
  for(let i=0;i<16;i++){
    const a=i*tau/16, tip=polar(a,i%2?.398:i%4?.734:1.096,y);
    const left=polar(a-.24,.256,y),right=polar(a+.24,.256,y);
    const c=polar(a,.12,y);
    b.add(panel(left,c,tip,tip),'#916448',[0,0,0]);
    b.add(panel(c,right,tip,tip),'#edd19c',[0,0,0]);
    b.rod('#e6ba82',polar(a,1.15,y),polar(a,1.195,y),.005);
  }
  b.ring('#dcab6d',[0,y+.003,0],.262,.009);
  for(let i=0;i<8;i++){
    const a=(i+.5)*tau/8+(i===0?.264:i===7?-.264:i===4?.227:0),q=polar(a,1.322,0);
    for(const h of [.283,.45,1.84,1.918])b.ring(gold,[q[0],h,q[2]],h<1?.048:.034,.008);
    if(ROOF==='glass'){
      const u=polar(a+.1,1.317,2.055),v=polar(a-.1,1.317,2.055);
      b.rod(copper,polar(a,1.322,1.76),u,.009,.009,6);
      b.rod(copper,polar(a,1.322,1.76),v,.009,.009,6);
    }
    if(i>=1&&i<=5){
      // Half rail, open toward the entrance and the telescope.
      const edge=i===3?a+tau/8+.227:i===4?a+tau/8-.227:a+tau/8;
      b.rod(aged,polar(a,1.322,.599),polar(edge,1.322,.599),.021);
      b.rod('#bd8a59',polar(a,1.322,.254),polar(edge,1.322,.254),.018);
      for(let k=1;k<4;k++){
        const u=k/4,from=polar(a,1.322,.254),to=polar(edge,1.322,.254);
        const v=from.map((x,j)=>x+u*(to[j]-x));
        b.rod('#74918a',v,offset(v,[0,.345,0]),.012);
      }
    }
  }
  b.finish({side:T.DoubleSide,roughness:.64});
}

// Canvas sling, wooden scissor legs, quilt and a little neck roll.
function recliner(p) {
  const b=craft(p,'Deck chair');
  b.group.position.set(-.31,DECK+.009,-.213);
  const cream='#264b64',teal='#204559',blue='#415674';
  const slope=.486;
  for(const side of [-1,1]){
    const x=side*.31;
    b.rod(oak,[x,0,.31],[x,.628,-.307],.031,.031,8);
    b.rod('#996640',[x,0,-.311],[x,.517,.33],.031,.031,8);
    b.block('#d8a764',[x,.61,-.02],[.07,.048,.731],[.035,0,0]);
    b.rod('#c08954',[x,.293,-.159],[x,1.135,-.614],.028);
    for(const [y,z] of [[.287,.034],[.51,.32],[.56,-.27],[1.02,-.55]])b.ball(gold,[x+side*.02,y,z],.028);
    b.rod('#9c693c',[x,.37,.148],[x,.26,.659],.022);
    b.rod('#9c693c',[x,.26,.659],[x,.013,.587],.022);
  }
  b.block(teal,[0,.362,.031],[.594,.08,.545]);
  b.block(teal,[0,.708,-.40],[.601,.81,.076],[-slope,0,0]);
  b.block(teal,[0,.321,.461],[.57,.059,.401],[.204,0,0]);
  for(let i=-5;i<=5;i++){
    const c=i%2?cream:'#296071',x=i*.0525;
    b.block(c,[x,.405,.026],[.052,.014,.539]);
    b.block(c,[x,.731,-.361],[.052,.82,.014],[-slope,0,0]);
    b.block(c,[x,.351,.456],[.052,.01,.396],[.204,0,0]);
  }
  b.ball('#d68b50',[0,1.042,-.464],[.264,.095,.082],[-slope,0,0]);
  for(const s of [-1,1])b.ring('#f0a964',[s*.14,1.045,-.464],.078,.007,[0,Math.PI/2,0]);
  // Wool throw hangs over the left arm, leaving the seat free.
  for(let i=0;i<9;i++){
    const z=-.122+.041*i,c=[blue,blue,'#c78867',cream,blue,'#70869c',blue,'#ca9063',blue][i];
    b.block(c,[-.323,.651,z],[.149,.032,.041]);
    b.block(c,[-.402,.437,z],[.03,.431,.041],[0,0,-.048]);
    b.rod(cream,[-.413,.225,z],[-.416,.173+.018*Math.sin(i),z],.004);
  }
  b.finish();
}

function telescope(p) {
  const b=craft(p,'Refractor');
  b.group.position.set(.688,DECK+.009,-.058);
  const hub=[0,.957,0], dark='#243644',ivory='#28606f';
  for(let i=0;i<3;i++){
    const a=.42+tau*i/3;
    const foot=polar(a,.415,0), upper=polar(a,.055,.961);
    const joint=polar(a,.273,.377);
    b.rod('#753d34',foot,upper,.018,.032,8);
    const side=polar(a+Math.PI/2,.022,0);
    for(const sign of [1,-1])b.rod('#bc8045',offset(joint,side.map(x=>x*sign)),offset(upper,side.map(x=>x*sign)),.016,.019,8);
    b.rod(gold,polar(a,.278,.361),polar(a,.26,.428),.042);
    b.rod(dark,foot,polar(a,.386,.075),.024);
    b.rod(aged,[0,.335,0],joint,.012);
  }
  b.rod(aged,[0,.32,0],[0,.35,0],.138,.14,12);
  b.rod(copper,[0,.908,0],hub,.109,.109,16);
  b.rod(aged,hub,[0,1.12,0],.045,.038);
  b.rod('#204650',[-.109,1.113,0],[.109,1.113,0],.065);
  b.ball(gold,[-.12,1.113,0],.043);
  const pos=t=>[.715*t,1.111+.588*t,.377*t];
  const tube=(i,j,r,c,r2=r)=>b.rod(c,pos(i),pos(j),r,r2,20);
  tube(-.335,.496,.078,ivory,.093);
  for(const t of [-.341,-.149,.117,.41,.48])tube(t,t+.025,.098,t<0?aged:gold);
  tube(.48,.535,.105,aged);tube(.535,.551,.108,gold);
  tube(.551,.553,.093,'#284f64');tube(.553,.555,.078,'#56879b');
  tube(-.455,-.335,.041,gold,.068);tube(-.49,-.455,.039,dark);
  tube(-.51,-.489,.049,aged);
  const finder=u=>offset(pos(u),[.103,.047,-.05]);
  b.rod(aged,pos(-.221),finder(-.221),.016);
  b.rod(copper,finder(-.31),finder(-.02),.024,.03,12);
  b.rod(dark,finder(-.02),finder(.017),.041);
  b.rod(copper,[0,1.1,0],[.227,.946,-.169],.014);
  b.ball(dark,[.227,.946,-.169],.033);
  b.finish({roughness:.44,metalness:.19});return instrument(b.group);
}

function slate(p) {
  const b=craft(p,'Chalkboard');
  b.group.position.set(-1.053,DECK+.058,-.532);
  b.group.rotation.y=.641;
  for(const s of [-1,1]){
    b.block('#997051',[s*.343,.661,-.014],[.041,1.354,.048]);
    b.block('#c78b55',[s*.374,1.02,0],[.048,.639,.04]);
    b.ball(gold,[s*.362,1.29,.041],.018);
    b.block('#d0955a',[0,1.02+s*.295,.01],[.76,.052,.052]);
  }
  b.block('#244842',[0,1.02,0],[.719,.576,.036]);
  b.block('#986343',[0,.714,.061],[.788,.041,.1]);
  b.rod('#ffedce',[.14,.744,.084],[.238,.744,.084],.008);
  b.rod('#edbe8d',[.09,.744,.08],[.018,.744,.074],.008);
  b.finish();
  const c=document.createElement('canvas');c.width=896;c.height=672;
  const ctx=c.getContext('2d');
  const face=surface(b.group,c,[0,1.02,.022],.70,.529);
  face.name='Chalk';
  const art=notes(b.group);
  let last;
  return (value,period)=>{
    face.visible=!!value;art(value,period);if(!value)return;
    if(value===last)return;
    last=value;
    ctx.fillStyle='#24443e';ctx.fillRect(0,0,c.width,c.height);
    ctx.fillStyle='#d6e5c7';ctx.strokeStyle='#d7dcbc';ctx.lineWidth=3;
    const star=(x,y,r)=>{
      ctx.beginPath();
      for(let i=0;i<8;i++){
        const a=i*tau/8,s=i%2?r*.29:r;
        ctx.lineTo(x+Math.sin(a)*s,y+Math.cos(a)*s);
      }
      ctx.fill();
    };
    star(82,69,24);star(128,92,11);
    ctx.textBaseline='middle';ctx.textAlign='center';
    ctx.font='56px "KaiTi","Microsoft YaHei",sans-serif';ctx.fillText('观 星 手 记',448,76);
    ctx.beginPath();ctx.arc(786,76,34,0,tau);ctx.fill();
    ctx.fillStyle='#24443e';ctx.beginPath();ctx.arc(802,63,32,0,tau);ctx.fill();
    ctx.beginPath();ctx.moveTo(58,133);ctx.lineTo(838,133);ctx.stroke();
    ctx.fillStyle='#f2e7c8';
    if(value){
      // Balance short inscriptions and keep punctuation on the preceding line.
      const chars=typeof Intl.Segmenter==='function'
        ? [...new Intl.Segmenter('zh-Hans').segment(value)].map(s=>s.segment)
        : Array.from(value);
      const count=chars.length;
      let size=count>56?46:count>36?55:count>22?63:count>10?75:87;
      ctx.font=size+'px "KaiTi","Microsoft YaHei",sans-serif';
      if(count<=10&&ctx.measureText(value).width>730){
        size=730*size/ctx.measureText(value).width;
        ctx.font=size+'px "KaiTi","Microsoft YaHei",sans-serif';
      }
      const rows=Math.min(7,Math.max(1,Math.ceil(ctx.measureText(value).width/739)));
      const lines=[];
      for(let row=rows;row>1&&chars.length;row--){
        let take=Math.ceil(chars.length/row);
        const stop=/[，。、？！…：；”’）》】,.!?]/u;
        if(stop.test(chars[take]))take++;
        if(take>2&&stop.test(chars[take-2])&&!stop.test(chars[take-1]))take--;
        if(/[“‘（《【]/u.test(chars[take-1])&&take>1)take--;
        lines.push(chars.splice(0,take).join('').trim());
      }
      if(chars.length)lines.push(chars.join('').trim());
      const leading=Math.min(size*1.22,456/lines.length);
      lines.forEach((s,i)=>ctx.fillText(s,448,391+(i-(lines.length-1)/2)*leading,750));
    }else{
      ctx.beginPath();
      const stars=[[166,264],[245,435],[421,279],[581,482],[741,217]];
      for(const pt of stars)ctx.lineTo(...pt);
      ctx.stroke();
      for(const pt of stars)star(...pt,21);
      ctx.font='38px "KaiTi","Microsoft YaHei",sans-serif';ctx.fillText('仙 后 座',448,591);
    }
    face.material.map.needsUpdate=true;
  };
}

// Three pieces of folded brass hang from the skylight ring.
function chime(p) {
  const b=craft(p,'Star bell');
  const top=polar(.809,.86,2.52);
  const pendant=(top,length,r)=>{
    const base=offset(top,[0,-length,0]);
    b.rod('#c6a068',top,offset(base,[0,r,0]),.002,.002,4);
    b.ball('#ce9e58',offset(top,[0,-length*.32,0]),.008);
    for(let side of [-1,1]){
      const peak=offset(base,[0,side*r,0]);
      const shoulder=offset(base,[-.165*r,0,.18*r]);
      const other=offset(base,[.165*r,0,-.18*r]);
      b.add(panel(peak,shoulder,base,other),side>0?'#f9da87':'#cd824b',[0,0,0]);
      b.add(panel(offset(base,[r*.51*side,0,-r*.56*side]),offset(base,[0,.17*r,0]),base,
        offset(base,[0,-.17*r,0])),'#f9be55',[0,0,0]);
    }
    b.ball('#ffdd93',base,r*.16);
  };
  pendant(top,.247,.077);pendant(polar(.947,.86,2.52),.164,.038);
  pendant(polar(.669,.86,2.52),.338,.032);
  b.finish({emissive:'#d58b35',emissiveIntensity:.53,side:T.DoubleSide,metalness:.3});
}

function lamplight(p) {
  const b=craft(p,'Brass lamp');
  b.group.position.set(-.968,DECK+.012,.046);
  for(const sign of [-1,1])for(const z of [-.13,.13])
    b.rod('#a57d54',[sign*.149,0,z],[sign*.12,.375,z*.82],.019);
  b.rod('#996c49',[0,.366,0],[0,.408,0],.242,.242,24);
  b.ring('#e2bd75',[0,.402,0],.235,.011);
  for(let i=0;i<2;i++)b.block(i?'#607478':'#b65843',[.056,.432+.035*i,-.071],[.224,.035,.132],[0,-.18+i*.21,0]);
  b.rod(aged,[0,.411,.064],[0,.474,.064],.092,.074,18);
  b.rod(copper,[0,.663,.064],[0,.745,.064],.12,.032,18);
  b.ball(gold,[0,.75,.064],.018);
  for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5])b.rod('#92603b',offset(polar(a,.069,.467),[0,0,.064]),offset(polar(a,.076,.671),[0,0,.064]),.006);
  b.finish();
  b.ball('#ffdf9a',[0,.563,.064],[.069,.118,.069]);
  const warm=b.finish({emissive:'#ffab44'});
  const glow=new T.PointLight('#ffc379',0,3.9,1.53);
  glow.position.set(.058,.606,.081);b.group.add(glow);
  const c=document.createElement('canvas');c.width=c.height=160;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(80,80,0,80,80,80);
  g.addColorStop(0,'#fffddbff');g.addColorStop(.15,'#ffe4acaa');g.addColorStop(.44,'#ffaf530f');g.addColorStop(1,'#ff9c3700');
  ctx.fillStyle=g;ctx.fillRect(0,0,160,160);
  const map=new T.CanvasTexture(c);
  const haze=new T.Sprite(new T.SpriteMaterial({map,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
  haze.position.copy(glow.position);haze.scale.setScalar(1.04);haze.userData.ignoreRoomPick=true;b.group.add(haze);
  return fade=>{
    warm.material.emissiveIntensity=.21+fade*1.8;
    glow.intensity=.024+.394*fade;
    haze.material.opacity=fade*.65;haze.visible=fade>.02;
  };
}

export function pavilion(garden){
  const root=structure(garden.root);
  details(root);
  if(ROOF==='glass')chime(root);
  recliner(root);quilt(root);
  const w=tools(root),dial=telescope(root),arches=crown(root,w),flowers=terrace(root,w),wish=voyage(garden,root,w);
  const setChalk=slate(root),light=lamplight(root);
  setChalk('');light(0);
  return {
    root,after:wish.after,
    set(g,bucket){wish.set(!!g.star);setChalk(g?.observatoryNotes?.at(-1)?.text||'',bucket);},
    update(sun,t,up){const k=1-sun.daylight;light(k);dial(t);arches(t,k,up);flowers(t,k);w.update(.11+.89*k);wish.tick(t)},
    dispose(){release(root);}
  };
}
