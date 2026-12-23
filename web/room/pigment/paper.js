// Pigment studies for the window, the wet canvas, and the six salon prints.
// Painting coordinates are 1000 units across with an independent paper height.
export function seed(n){return ()=>((n=Math.imul(1664525,n)+1013904223|0)>>>0)/4294967296}
export const tau=Math.PI*2;
export function sheet(width,height,h=1000,number=772){
 const image=document.createElement('canvas');image.width=width;image.height=height;
 const c=image.getContext('2d');c.scale(width/1000,height/h);
 const r=seed(number);c.lineJoin=c.lineCap='round';
 function oval(x,y,a,b,col,t=1,angle=0){
  c.globalAlpha=t;c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);c.fill();c.globalAlpha=1;
 }
 function polygon(ps,col){
  c.beginPath();for(const v of ps)c.lineTo(...v);c.closePath();c.fillStyle=col;c.fill();
 }
 function line(ps,col,w=1){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(const v of ps)c.lineTo(...v);c.stroke();
 }
 function path(p,col,border,size=1){
  const a=new Path2D(p);
  if(col){c.fillStyle=col;c.fill(a)}
  if(border){c.strokeStyle=border;c.lineWidth=size;c.stroke(a)}
  return a;
 }
 function shade(y1,y2,stops){
  const g=c.createLinearGradient(0,y1,0,y2);
  for(const [k,s] of stops.entries())Array.isArray(s)?g.addColorStop(...s):g.addColorStop(k/(stops.length-1),s);
  return g;
 }
 function glow(x,y,radius,col){
  const g=c.createRadialGradient(x,y,0,x,y,radius);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-radius,y-radius,radius*2,radius*2);
 }
 function star(x,y,s,col='#fff7cf',angle=0,blur=true){
  if(blur)glow(x,y,s*4,col.slice(0,7)+'9a');
  polygon(Array.from({length:8},(_,i)=>{
   const a=angle+i*tau/8,k=i%2?s*.228:s;
   return [x+.83*k*Math.cos(a),y+k*Math.sin(a)];
  }),col);
 }
 function texture(n=36000){
  for(let i=0;i<n;i++){
   const x=r()*1000,y=r()*h;
   oval(x,y,1+r()*8,.15+r()*1.45,r()>.484?'#361d47':'#fff6c3',.016+r()*.062,-.22+r()*.3);
  }
 }
 return {c,image,r,h,oval,line,path,shade,glow,polygon,star,texture};
}

export function driftingWhale(p,x,y,s,a=0){
 const {c,r,oval,path,line,glow,star,shade}=p;
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
 const skin=shade(-160,143,['#282563','#305cb9','#308dbd','#65e5d7']);
 glow(-45,4,442,'#82e7ff69');
 path('M-44 -73 Q59 -203 106 -151 Q69 -145 57 -91 Z','#28367d');
 path('M-34 45 Q-91 128 -254 143 Q-174 117 -158 36','#264780','#8dbccf',3);
 const outline='M-394 1 C-384 -127 -225 -172 -57 -118 C56 -87 128 11 266 -21 Q332 -41 351 -94 C314 -87 241 -114 229 -181 Q325 -194 376 -123 C414 -182 471 -202 533 -185 Q511 -108 407 -97 C354 52 201 85 86 103 C-111 151 -322 141 -391 47 Q-399 29 -394 1 Z';
 const body=path(outline,skin,'#ffe9a3',4);
 c.save();c.clip(body);
 const g=shade(-162,136,['#493492','#2668a8','#2da8c3','#67edd2']);
 for(let i=0;i<1800;i++){
  const xx=r()*965-418,yy=r()*340-191;
  oval(xx,yy,2+r()*17,.46+r()*2.8,r()>.4?'#b2fff8':'#392357',.03+.18*r(),.44*Math.sin(.008*xx));
 }
 for(let i=0;i<240;i++)star(r()*870-360,r()*240-146,.74+r()**5*5.5,'#fbe494',0,false);
 path('M-411 21 C-273 128 88 106 338 -22 Q252 177 -314 187Z',shade(21,133,['#85c5d7','#ffe4bb','#fcc2a2']));
 for(let j=0;j<16;j++){
  const k=-382+j*17;
  path('M'+k+' '+(48+2.2*j)+' q34 41 86 68',null,'#666aa784',2.5);
 }
 path('M-394 26 C-294 95 -104 100 -18 82',null,'#132951',4.6);
 path('M-396 18 C-326 79 -256 82 -187 84',null,'#ffddab',3.2);
 path('M-381 -27 Q-260 -211 25 -73 M138 -21 Q302 62 373 -118',null,'#8bf3fa90',10);
 const constellation=[[-294,-76],[-188,-49],[-128,-89],[-84,-19],[6,-29],[112,8],[191,34],[266,18],[343,-37],[363,-108]];
 line(constellation,'#d4f9ed93',2.4);for(const [u,v] of constellation)star(u,v,5+r()*6,'#fff8bc');
 c.restore();
 path('M-81 49 Q-62 151 132 197 Q82 119 35 66',g,'#adebff',3);
 path('M-65 64 Q-13 143 117 186 M-39 64 Q9 123 92 161',null,'#81e6ed8c',4);
 path('M-259 14 Q-238 33 -216 9',null,'#102548',9);
 oval(-248,18,3,2,'#fffbdc');oval(-201,39,19,6,'#f58c8c',.78,-.21);
 for(let i=0;i<4;i++){
  const z=-164+i*41;
  path('M-150 -134 Q-141 '+(-251-i*17)+' '+z+' '+(-218-i*13),null,'#eefdf7ae',2);
  star(z,-217-i*13,6+r()*7);
 }
 c.restore();
}

export function cloud(p,x,y,w,h,bright,shadow,under){
 const {oval,r}=p;
 const lobes=[];
 for(let j=0;j<67;j++){
   const t=r()*2-1,rx=(.1+r()*.29)*h*Math.pow(1.05-Math.abs(t),.5);
   lobes.push([x+w*t,y-h*(1-t*t)*(.13+.58*r()),rx]);
 }
 for(const [x,y,s] of lobes)oval(x,y,s*1.64,s,bright,.86);
 for(const [x,y,s] of lobes){
   oval(x+s*.05,y+s*.317,s*1.84,s*.85,shadow,.44);
   oval(x+.17*s,y+.536*s,1.46*s,s*.55,under,.34);
   for(let i=0;i<7;i++)oval(x+s*(r()-.5)*3,y+r()*s,s*r(),r()*1.9+.2,i%3?bright:under,r()*.29);
 }
 for(let i=0;i<45;i++)oval(x+(r()*2-1)*w,y+(r()-.46)*h*.24,r()*w*.15,r()*2.2,bright,r()*.45);
}

export function balloon(p,x,y,scale,hue='#de5545',tint='#ffe3a1'){
 const {c,path,oval,line}=p;c.save();c.translate(x,y);c.scale(scale,scale);
 path('M-11 54 C-33 29 -62 8 -52 -31 C-37 -84 37 -84 52 -31 C62 8 33 29 11 54 Z',hue,'#ffe8b4',2);
 path('M-8 54 C-60 -23 -23 -65 -9 -65 Q-29 -36 -3 54 Z M8 54 C60 -23 23 -65 9 -65 Q29 -36 3 54 Z',tint);
 path('M-52 -11 Q0 1 52 -11 L50 1 Q0 11 -50 1Z','#59194643');
 path('M-31 29 Q0 35 31 29 L26 36 Q0 41 -26 36Z',tint);
 line([[-10,53],[-7,68],[7,68],[10,53]],'#5a3859',2.3);
 c.fillStyle='#6c3b43';c.fillRect(-9,65,18,12);c.fillStyle='#ffca6b';c.fillRect(-10,65,20,3);
 oval(-25,-34,7,14,'#fff9d9',.5,.5);c.restore();
}
