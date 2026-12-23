// Framed gouache, cabinet fronts and small props for the return walls.
import * as T from '../vendor/three/three.module.min.js';
import {sheet,driftingWhale,balloon,cloud} from './pigment/paper.js';
const colors=['#567c78','#d77e66','#f5c372','#658da4','#f7dbba','#884343'];
export function seascape(w,p,x,y,z,a,b,theme=0){
 const h=1000*b/a,q=sheet(896,Math.round(h*.896),h,432+theme);
 const {c,r,shade,star,oval,glow,path}=q;
 c.fillStyle=shade(0,h*.76,[['#293568','#ac6da1','#ffd295'],['#135675','#54b9ca','#ffe0ac'],['#254368','#546fab','#ffb584']][theme%3]);c.fillRect(0,0,1000,h);
 const sun=theme%2?722:247;
 glow(sun,h*.47,257,'#ffce8299');oval(sun,h*.47,73,73,'#ffe4a5');
 for(let j=0;j<100;j++)star(1000*r(),h*.6*r(),1+4*r(),'#fff0bd',.2,false);
 for(const [i,u] of [0,688,212].entries())cloud(q,u,h*(.5+.09*i),287,h*.13,'#ffe4ba','#ed9394','#a9619b');
 c.fillStyle=shade(h*.72,h,['#3989a6','#225581','#122754']);c.fillRect(0,.72*h,1000,h);
 for(let i=0;i<370;i++){
  const u=r()*1000,k=.72+.29*r();
  oval(u,h*k,r()*47+1,.5+r()*2.3,Math.abs(u-sun)<125?'#ffdb93':'#bbeeea',.15+.49*r());
 }
 if(theme===1)balloon(q,364,h*.43,1.34);else driftingWhale(q,506,h*.4,.66,-.165);
 c.save();c.translate(theme%2?856:121,h*.74);
 path('M-179 21 Q-45 -52 152 12 L165 45 L-188 48Z','#354662');
 path('M-19 -3 L-13 -92 L14 -92 L22 4Z','#ffeacc');
 path('M-18 -34 L-16 -57 L17 -57 L19 -34Z M-22 -92 L0 -120 L22 -92Z','#be5350');
 c.fillStyle='#ffc46d';c.fillRect(-11,-91,23,16);glow(0,-83,63,'#fffab897');c.restore();
 q.texture(21000);
 const tex=new T.CanvasTexture(q.image);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 w.box(a+.158,b+.158,.045,x,y,z,'#754237',.009,p);
 w.box(a+.103,b+.103,.022,x,y,z+.024,'#ffe6bf',0,p);
 w.box(a+.022,b+.022,.012,x,y,z+.038,'#c59954',0,p);
 w.mesh(new T.PlaneGeometry(a,b),new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:'#ffffff',emissiveIntensity:.36}),x,y,z+.046,p);
}
export function drawers(w,p,x,z,span,n,color='#326564',top=.72){
 const {box,oval}=w;
 box(span,top-.06,.30,x,top*.5,z,'#774635',.012,p);
 box(span+.064,.046,.343,x,top-.014,z,'#cc8d5a',.009,p);
 for(let k=0;k<n;k++)for(let m=0;m<3;m++){
   const u=x+(k+.5-n/2)*span/n,v=.059+(m+.5)*(top-.115)/3;
   box(span/n-.027,(top-.115)/3-.016,.035,u,v,z+.161,color,.008,p);
   box(.084,.023,.018,u,v,z+.188,'#ffcd7b',.005,p);
 }
 for(const k of [-1,1])box(.068,.112,.23,x+k*(span*.5-.076),.056,z,'#734137',.008,p);
}
export function books(w,p,x,y,z,n){
 for(let k=0;k<n;k++){
  const h=.156+.078*(.5+.5*Math.sin(23*k+12)),u=x+.047*k;
  w.box(.046,h,.126,u,y+h/2,z,colors[k%6],.004,p);
  for(const v of [.03,h-.026])w.box(.044,.006,.006,u,y+v,z+.064,'#ffda95',0,p);
 }
}
export function vase(w,p,x,y,z,k=1){
 const v=w.group(p,x,y,z);v.scale.setScalar(k);
 w.lathe(0,0,0,[[.067,0],[.106,.091],[.109,.144],[.052,.216],[.056,.234]],'#71aba6',v);
 w.ring(0,.231,0,.053,.007,'#efb466',v);
 for(let j=0;j<11;j++){
  const t=j*2.4,u=Math.cos(t)*(.06+j*.012),z=.08*Math.sin(t),h=.32+.143*(1-Math.abs(u)*4)+.11*Math.sin(7*j);
  w.rod([0,.161,0],[u,h,z],.0038,'#49736b',v);
  w.oval(.83*u,h-.057,z,.054,.02,.024,j%2?'#608658':'#91ac66',v).rotation.z=Math.cos(t);
  for(let m=0;m<5;m++){
   const b=m*1.2566;
   w.oval(u+.029*Math.cos(b),h+.027*Math.sin(b),z,.026,.021,.016,j%3?'#ffdec1':'#e68d75',v);
  }
  w.oval(u,h,z+.011,.022,.023,.012,'#edac4c',v);
 }
}
