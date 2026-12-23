import * as T from '../vendor/three/three.module.min.js';
import {gardenArt,gardenLayout} from '../garden.js';
import {plantsAt} from '../garden-state.js';
import {craft,release,surface} from './craft.js';

// Set to zero to keep the fruit completely unlit at night.
export const RIPE_GLOW = .085;
const tau = 2 * Math.PI;
const add = (a,b) => a.map((x,i)=>x+b[i]);
const shift = (origin,yaw,r,h=0) => add(origin,[Math.sin(yaw)*r,h,Math.cos(yaw)*r]);
const hedge = ['#52855b','#47794a','#659347','#93b859','#84ab54','#557f4c'];
const herb = ['#3c8962','#469872','#72b478','#97ca83','#81bd63'];
const dry = ['#545b39','#495538','#5b6839','#737c47'];

// Ridged lamina with a toothed outline, folded lobes and a drooping tip.
// +Z points from petiole to tip. Three differently cut silhouettes share this frame.
function blade(serration,curl,roundness) {
  const pos=[],ix=[],rows=16;
  for(let i=0;i<=rows;i++) {
    const t=i/rows, rim=Math.pow(Math.sin(Math.PI*t),roundness)*(1.12-.36*t);
    const w=rim*(i%2 ? 1-serration : 1);
    for(let j=-1;j<2;j++){
      pos.push(j*w, .16*Math.sin(Math.PI*t)-curl*t*t + (j===0 ? -.025 : .055)*rim, t);
      const k=i*3+j+1;
      if(i<rows&&j<1)ix.push(k,k+3,k+1,k+1,k+3,k+4);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setIndex(ix);g.computeVertexNormals();return g;
}
const tomatoLeaf=blade(.30,.19,.83), mintLeaf=blade(.13,.11,.64), petal=blade(0,.05,.9);

function label(b,base,title,fruit) {
  const a=.416, center=add(base,[0,.142,0]);
  b.rod('#b98557',base,add(base,[0,.131,0]),.0048);
  b.block('#bd8559',center,[.156,.076,.011],[0,a,0]);
  const canvas=document.createElement('canvas');
  canvas.width=448;canvas.height=208;
  const p=canvas.getContext('2d');
  p.fillStyle='#fae9bd';p.fillRect(0,0,448,208);
  p.fillStyle='#795239';p.font='600 90px "KaiTi","Microsoft YaHei",sans-serif';
  p.textAlign='center';p.textBaseline='middle';p.fillText(title,274,110);
  if(fruit) {
    p.fillStyle='#ce5842';p.beginPath();p.arc(87,115,49,0,tau);p.fill();
    p.fillStyle='#ffb988';p.beginPath();p.arc(68,103,10,0,tau);p.fill();
  }
  p.fillStyle='#557957';
  for(const sign of [-1,1]){
    p.beginPath();p.ellipse(85+23*sign,fruit?64:93,fruit?27:40,fruit?10:21,-sign*.49,0,tau);p.fill();
  }
  if(!fruit)p.fillRect(79,104,12,53);
  surface(b.group,canvas,shift(center,a,.0065),.149,.069,[0,a,0]);
}

function growTomato(b,o,state) {
  const {stage,wilt}=state;
  const green=wilt ? dry:hedge;
  const stem=wilt?'#697044':'#779049';
  const h=[0,.145,.384,.75,.81,.88][stage];
  const soil='#735747';
  b.ball(soil,o,[.139,.025,.142]);
  for(let i=0;i<17;i++){
    const angle=2.4*i;
    b.ball(i%2?'#946e53':'#b78c68',shift(o,angle,.058+.009*(i%9),.017),[.013,.006,.009],[0,angle,0]);
  }
  if(stage<0)return;
  if(stage===0){
    for(let i=0;i<3;i++)b.ball('#fce5ad',shift(o,i*2.1,.033,.026),[.009,.005,.015],[0,i,0]);
    return;
  }
  const at=t=>add(o,[.031*Math.sin(5.7*t)*h,t*h,-.033*t]);
  let prev=o;
  for(let i=1;i<=9;i++){
    const v=at(i/9);
    b.rod(stem,prev,v,.0105-.00059*i,.010-.00059*i);prev=v;
  }
  if(stage===1) {
    for(let i=0;i<4;i++)b.add(i<2?mintLeaf:tomatoLeaf,green[i+2],at(i<2?.7:1),[.033,.084,i<2?.091:.063],[-.32-.15*i,i*Math.PI+.08+Math.floor(i/2)*1.57,0]);
    return;
  }
  const n=stage===2?6:13;
  for(let i=0;i<n;i++){
    const f=i/(n-1),v=at(.23+f*.77),yaw=2.38*i+1.48, amount=(1.12-f*.46)*(stage===2?.84:1.075);
    const out=fraction=>shift(v,yaw,.151*amount*fraction,(.09*fraction-.021*fraction*fraction-(wilt?.165*fraction:0))*amount);
    b.rod(stem,v,out(1),.0055,.0027);
    for(let j=0;j<5;j++){
      const middle=j===4, a=yaw+(middle?0:(j%2?1:-1)*(1.27-.15*j));
      const len=(middle?.154:.084+.008*j)*amount;
      const start=out(middle?1:.26+Math.floor(j/2)*.37);
      const rake=wilt?1.20+.08*(j%3):-.23+.165*(j%4);
      b.add(tomatoLeaf,green[(i+j*2)%green.length],start,[len*.39,len,len],[rake,a,.17*Math.sin(j+i)]);
      if(!wilt)b.rod('#a1b865',start,shift(start,a,len*.55,len*(.071-rake*.52)),.0016,.0006,4);
    }
  }
  if(stage<3)return;
  for(const sign of [-1,1]){
    const angle=sign>0?.65:3.24;
    const side=shift(at(.57),angle,.159,.164);
    b.rod(stem,at(.57),side,.005,.004);
    for(let i=0;i<8;i++){
      const pos=shift(side,angle,-.017*i,-.017*i);
      b.add(tomatoLeaf,green[i%green.length],pos,[.051,.116,.127],[wilt?1.23:-.2+i*.07,i*2.4,.5*Math.sin(i)]);
    }
  }
  // Forked trusses are deliberately staggered. Each berry has its own calyx.
  const fruit=[];
  for(const [k,side,level] of [[0,1.92,.63],[1,-.45,.85],[2,.45,.46]]) {
    const start=at(level), point=shift(start,side,.132,.044);
    b.rod(stem,start,point,.006,.004);
    const end=shift(point,side,.079,-.154);
    b.rod(stem,point,end,.004,.002);
    for(let j=0;j<5;j++){
      const a=side+(j%2?1:-1)*1.04;
      const base=shift(point,side,j*.018,-j*.037);
      const sepals=shift(base,a,.061+.019*(j%2),-.018);
      b.rod(stem,base,sepals,.003,.002);
      const flower=stage===3||j===4&&k===1;
      if(flower) {
        const face=new T.Vector3(.64,.25,.72).normalize();
        const orient=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),face);
        for(let i=0;i<5;i++){
          const rot=orient.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),i*tau/5+j));
          b.add(petal,i%2?'#ffcb34':'#ffe774',sepals,[.018,.026,.049],rot);
        }
        b.ball('#f6901d',add(sepals,[.005,.002,.006]),.013);
      } else {
        const radius=(.040-.0017*j)*(stage===4?.92:1);
        for(let i=0;i<5;i++)b.add(petal,'#537638',sepals,[.009,.021,radius*.83],[.32,i*tau/5,0]);
        fruit.push({pos:add(sepals,[0,-radius*.96,0]),r:radius,c:(stage===4 ?
          ['#9fbe52','#77ab50','#c2d86d']:['#dc3c2d','#ec5930','#ce3021','#f26135'])[(k+j)% (stage===4?3:4)]});
      }
    }
  }
  b.finish({side:T.DoubleSide});
  for(const {pos,r,c} of fruit){
    b.ball(c,pos,[r,r*.99,r]);
    b.ball(stage===4?'#d9eda9':'#ffc2a2',add(pos,[.63*r,.55*r,.54*r]),[.11*r,.155*r,.075*r],[-.65,.74,.3]);
  }
  const berry=b.finish({roughness:.32,emissive:'#ff541e',emissiveIntensity:0});
  if(berry)berry.name='Cherry tomatoes';
}

function growMint(b,o,p,scale) {
  const n=[4,6,9][p.mint];
  for(let i=0;i<n;i++){
    const a=2.39*i, tall=scale*([.066,.143,.247][p.mint])*(.8+.25*Math.cos(i*1.3));
    const radius=(i===0?.009:([.042,.069,.142][p.mint]))*scale;
    let prev=o;
    for(let j=1;j<=4;j++){
      const v=shift(o,a,radius*j/4,tall*j/4*(i%3===2?.64:1));
      b.rod('#498e55',prev,v,.0035*scale,.0024*scale,6);prev=v;
      if(j===1)continue;
      for(let s=0;s<=1;s++){
        const angle=a+j*1.57+s*Math.PI, len=(.098-j*.009)*scale*(p.mint===0?.75:1);
        const bend=-.07*j+.21*Math.cos(i+j);
        b.add(mintLeaf,herb[(i+j+s)%herb.length],v,[len*.47,len,len],[bend,angle,.12]);
        b.rod('#b3d47f',v,shift(v,angle,len*.61,len*(.11-.59*bend)),.001*scale,.0006*scale,4);
        if(p.dewy&&j>=3&&s===0)b.ball('#dbf8fa',shift(v,angle,len*.54,len*(.16-.54*bend)),.005*scale);
      }
    }
  }
}

function greenhouse(root,layout,p) {
  const b=craft(root,'Potager'),h=gardenArt.greenhouse;
  const [x,z]=gardenLayout(layout).house;
  const bed=[x+h.bedOffset[0],h.bed[1]+h.bar/2,z+h.bedOffset[1]];
  const o=add(bed,[0,0,-.10]), m=add(bed,[.015,0,.248]);
  const [dx,dz,r]=h.pots[0];
  const shelf=[x+dx,h.shelfY+h.bar/2+h.potHeight-.01,z-h.d/2+h.shelfD+dz];

  // The original clay pot and a smaller glazed cutting pot by the tomato.
  b.ball('#674835',shelf,[r*.94,.016,r*.94]);
  b.rod('#66a29a',m,add(m,[0,.156,0]),.081,.112,24);
  for(const [y,rad,wire] of [[.155,.114,.011],[.12,.106,.004],[.016,.084,.005]])
    b.ring('#dfe6c7',add(m,[0,y,0]),rad,wire);
  b.ball('#604437',add(m,[0,.156,0]),[.102,.009,.102]);
  growMint(b,add(m,[0,.161,0]),p,.95);
  growMint(b,shelf,p,.87);
  label(b,add(m,[.039,0,.159]),'薄荷',false);
  label(b,add(o,[.207,0,.051]),'番茄',true);
  const stake=add(o,[-.047,0,-.045]);
  b.rod('#bb8954',stake,add(stake,[0,.97,0]),.012,.011,10);
  for(const y of [.162,.415,.693,.915]){
    b.ring('#865637',add(stake,[0,y,0]),.012,.0026);
    if(p.stage>=3&&y<.75)b.ring('#c69257',add(stake,[.025,y,.014]),.043,.0034);
  }
  b.finish({side:T.DoubleSide});
  growTomato(b,o,p);
  b.finish({side:T.DoubleSide});
  return b.group;
}

function cup(desk) {
  const b=craft(desk,'Mint tea');
  b.group.position.set(.02,.641,-.692);
  b.rod('#c4dfcc',[0,0,0],[0,.015,0],.101,.122,28);
  b.rod('#6fa99c',[0,.016,0],[0,.136,0],.057,.086,24);
  b.ring('#ffeeca',[0,.136,0],.084,.005);
  b.ring('#92c4ad',[-.081,.078,0],.04,.009,[0,0,0]);
  b.ball('#aaab4c',[0,.137,0],[.077,.005,.077]);
  for(let i=0;i<3;i++)b.add(mintLeaf,herb[i],[0,.143,.005],[.016,.021,.053],[0,i*2.1,0]);
  b.finish({side:T.DoubleSide,roughness:.4});
  return b.group;
}

function winterFriend(root) {
  const b=craft(root,'Snow friend');
  b.group.position.set(13.13,0,10.35);
  b.group.rotation.y=-1.46;
  b.ball('#ecf5ff',[0,.282,0],[.365,.367,.354]);
  b.ball('#fffaf3',[0,.827,0],.269);
  for(const sign of [-1,1]){
    b.ball('#392d40',[.101*sign,.88,.245],.021);
    b.ball('#ffab93',[.146*sign,.802,.22],[.042,.022,.012],[0,.57*sign,0]);
    b.rod('#775440',[.26*sign,.414,0],[.57*sign,.66,.04],.024,.012);
    b.rod('#775440',[.473*sign,.585,.03],[.486*sign,.68,.04],.014,.007);
  }
  b.rod('#ff8940',[0,.829,.253],[0,.811,.402],.04,.006);
  b.ring('#b53536',[0,.604,0],.227,.062);
  b.block('#b73538',[-.134,.471,.291],[.114,.375,.051],[.35,0,-.21]);
  b.block('#f4c48f',[-.165,.353,.356],[.118,.034,.058],[.35,0,-.21]);
  b.ball('#224562',[0,1.037,0],[.207,.182,.207]);
  b.ring('#366684',[0,1.016,0],.194,.036);
  b.ball('#ffecd4',[0,1.232,0],.065);
  for(let i=0;i<2;i++)b.ball('#664532',[.027,.239+.131*i,.343],.029);
  b.finish();return b.group;
}

function leaves(root) {
  const b=craft(root,'Raked leaves');
  b.group.position.set(13.13,0,10.35);
  for(let i=0;i<78;i++){
    const t=i/78,r=.385*Math.sqrt(t),a=2.4*i;
    const v=[Math.sin(a)*r,.03+.154*(1-t),Math.cos(a)*r*.76];
    const c=['#ec752c','#e0a02f','#bb4531','#e39238','#c05428'][i%5];
    for(let j=-1;j<=1;j++)b.add(tomatoLeaf,c,v,[.032,.061,.089],[.11+.31*Math.sin(i),a+j*.64,.24]);
  }
  b.finish({side:T.DoubleSide});return b.group;
}

export function createPlants(garden,desk,layout) {
  const lamp=new T.PointLight('#ffdfa7',.45,1.74,1.45);
  const [x,z]=gardenLayout(layout).house;
  lamp.position.set(x-.013,1.245,z+.369);
  garden.root.add(lamp);
  const tea=cup(desk), snow=winterFriend(garden.root), pile=leaves(garden.root);
  tea.visible=snow.visible=pile.visible=false;
  let plants, key, berries, last;
  return {
    set(state,bucket,now) {
      lamp.intensity=bucket==='night'?.196:.123;
      const p=plantsAt(state,now), id=[p.stage,p.wilt,p.mint,p.dewy].join('/');
      garden.plantStage=p.stage;
      if(key!==id){
        key=id;
        if(plants)release(plants);
        plants=greenhouse(garden.root,layout,p);
        berries=plants.getObjectByName('Cherry tomatoes');
      }
      if(berries)berries.material.emissiveIntensity=p.stage===5&&bucket==='night'?RIPE_GLOW:0;
      tea.visible=p.tea; snow.visible=p.snowman; pile.visible=p.raked;
      const next=[id,p.tea,p.snowman,p.raked].join('/');
      if(last===next)return false;
      last=next;return true;
    },
    dispose(){lamp.removeFromParent();lamp.dispose();for(const o of [tea,snow,pile,plants])if(o)release(o);}
  };
}
