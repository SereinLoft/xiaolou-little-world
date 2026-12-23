import * as T from '../../vendor/three/three.module.min.js';
import {paper,rng,tau} from '../parlor/workshop.js';

// Miniature coastal panorama painted in layers, in the arched casement.
// The sea and the stars have their own time-dependent glints.
const skies={
  day:['#4c92ce','#8cd2ed','#ffecc7','#f7ffff','#d6e7ec','#fffde4','#749db4','#597a89','#407889','#6ebfc9','#227a99','#dffff5','#215565','#5d8969'],
  dusk:['#454c9b','#e98885','#ffdc88','#ffcc95','#b86877','#fffee0','#997090','#6f567d','#514468','#ffae74','#675a93','#ffebb9','#303457','#614b63'],
  night:['#091239','#203b77','#7a83bd','#688ac0','#2c4273','#fff8db','#485993','#2e4277','#213258','#4576aa','#132753','#b1dbff','#131f40','#24315a']
};
function vista(period){
  const night=period==='night',dusk=period==='dusk';
  const [top,middle,haze,light,shade,sun,ridge,deep,headland,water,sea,foam,ink,grass]=skies[period];
  const random=rng(7245),horizon=306;
  return paper(c=>{
    function bands(y,stop,stops){
      const g=c.createLinearGradient(0,y,0,stop);
      for(const [t,v] of stops)g.addColorStop(t,v);
      c.fillStyle=g;c.fillRect(0,y,512,stop-y);
    }
    function ellipse(x,y,rx,ry,col,a=1){
      c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fill();c.globalAlpha=1;
    }
    function glow(x,y,r,color){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    }
    function line(points,col,size=1){
      c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
      c.strokeStyle=col;c.lineWidth=size;c.lineCap='round';c.stroke();
    }
    function shape(points,col){
      c.beginPath();for(const p of points)c.lineTo(...p);
      c.closePath();c.fillStyle=col;c.fill();
    }
    bands(0,horizon+1,[[0,top],[.56,middle],[.97,haze]]);
    if(night){
      for(let i=0;i<1700;i++){
        const x=random()*512,y=random()*278,s=random()**6;
        ellipse(x,y,s*.67+.13,s*.75+.12,i%4?foam:'#ffd89c',.22+random()*.76);
        if(s>.90)glow(x,y,4,'#bbcfff88');
      }
      for(const [x,y] of [[174,98],[211,142],[61,183],[437,130],[306,64],[375,167]]){
        glow(x,y,10,'#b5deffbd');
        shape([[x,y-5],[x+.8,y-1],[x+4,y],[x+.8,y+1],[x,y+5],[x-.8,y+1],[x-4,y],[x-.8,y-1]],sun);
      }
    }
    // Cumulus edges and flat scumbled lower strokes.
    const bank=(x,y,width,h,opacity)=>{
      const parts=[];
      for(let i=0;i<46;i++){
        const u=random()*2-1;
        const size=h*(.09+random()*.24)*(1-.54*Math.abs(u));
        parts.push([x+width*u,y-(1-u*u)*random()*h*.65,size]);
      }
      for(const [a,b,s] of parts)ellipse(a,b,s*1.58,s,light,opacity*.8);
      for(const [a,b,s] of parts){
        ellipse(a-1,b+s*.27,s*1.71,s*.86,shade,opacity*.65);
        for(let j=0;j<10;j++)ellipse(a+(random()-.5)*s*2,b+random()*s,s*(.4+random()),.22+random()*1.7,light,.16*opacity);
      }
    };
    for(const [x,y,r,h] of [[35,153,125,59],[469,167,121,57],[212,98,93,18],[70,234,116,39],[421,234,85,24],[260,269,129,13],[147,283,104,12]]){
      bank(x,y,r,h,night?.2:dusk?.70:.85);
    }
    const sx=341,sy=night?230:dusk?246:115;
    glow(sx,sy,night?69:dusk?120:82,night?'#91b9ffb0':dusk?'#ffcc56f9':'#fff9daac');
    glow(sx,sy,40,night?'#cffdff70':'#ffe592d9');
    if(night){
      c.save();c.translate(sx,sy);c.rotate(.73);c.scale(1,1.13);
      c.fillStyle=sun;c.beginPath();c.arc(0,0,18,-.47,Math.PI+.47);
      c.bezierCurveTo(-13,12,11,14,18*Math.cos(-.47),18*Math.sin(-.47));c.fill();c.restore();
    }else ellipse(sx,sy,dusk?17:13,dusk?20:15,sun);
    if(dusk)for(let i=0;i<18;i++)ellipse(sx+random()*128-64,sy+9+i*1.52,random()*43,.44,'#ffdf9e',.58);
    for(let j=0;j<3;j++){
      const hill=[[0,310]];
      for(let x=0;x<=514;x+=2){
        const a=x*.028+j*1.392;
        const v=9+Math.sin(a)*6+Math.cos(a*1.57)*5+Math.sin(a*5)*1.3+random()*1.7;
        hill.push([x,307-(Math.pow(Math.abs((x-301)/278),1.35)*46+v)*(1-j*.277)]);
      }
      hill.push([512,310]);shape(hill,[ridge,deep,headland][j]);
    }
    bands(306,512,[[0,water],[.58,sea],[1,ink]]);
    for(let i=0;i<6200;i++){
      const x=random()*512,u=random(),y=306+u*206;
      ellipse(x,y,(.4+random()*9)*(.44+u),random()*.58+.10,i%4===0?foam:ink,random()*.31);
    }
    for(let i=0;i<1000;i++){
      const u=random(),x=sx+(random()+random()-1)*(13+u*97),y=306+u*206;
      ellipse(x,y,random()*9+.4,.23+random()*.48,foam,.14+random()*.66);
    }
    for(let i=0;i<3;i++){
      const x=165+i*107,y=355+Math.sin(3*i)*18,s=[1,.49,.71][i];
      shape([[x-8*s,y],[x+8*s,y],[x+5*s,y+3*s],[x-5*s,y+3*s]],ink);
      shape([[x-6*s,y-2*s],[x,y-18*s],[x,y-2*s]],night?'#779ac0':'#ffedc9');
      shape([[x+1,y-14*s],[x+6*s,y-2*s],[x+1,y-2*s]],dusk?'#f1a259':light);
    }
    // White beacon and the cottage cluster on the promontory.
    shape([[0,265],[47,270],[69,280],[126,280],[148,295],[197,315],[227,341],[0,354]],ink);
    shape([[0,261],[44,261],[76,274],[124,272],[140,288],[173,304],[110,296],[51,282],[0,281]],grass);
    for(let i=0;i<50;i++){
      const x=random()*190,y=284+random()*47+x*.101;
      ellipse(x,y,random()*21+5,4+random()*7,i%3===1?grass:ink);
    }
    for(let i=0;i<94;i++)ellipse(random()*229,338+random()*21,random()*19,.3,foam,.48);
    function cottage(x,y,s){
      c.fillStyle=night?headland:'#ffdcac';c.fillRect(x-s,y-s,s*2,s);
      shape([[x-s-2,y-s],[x-.4*s,y-1.7*s],[x+s*.73,y-s*1.68],[x+s+2,y-s]],night?ink:'#a3483f');
      for(const dx of [-.54,.45]){
        c.fillStyle=night||dusk?'#ffe398':deep;c.fillRect(x+s*dx-1.3,y-s*.69,2.8,s*.38);
        if(night)glow(x+s*dx,y-s*.52,6,'#ffbb55cd');
      }
    }
    for(const p of [[50,266,9],[27,273,10],[74,278,8],[133,286,9],[151,296,6]])cottage(...p);
    c.save();c.translate(52,25);
    const tower=106;
    shape([[94,275],[99,202],[113,202],[118,275]],night?'#869abd':'#fff0d2');
    shape([[94,275],[99,202],[105,202],[104,275]],night?'#454d79':'#d99b7e');
    for(const y of [216,248]){c.fillStyle=night?'#552f53':'#ca5146';c.fillRect(98-(y-216)*.08,y,16+(y-216)*.16,9)}
    c.fillStyle=ink;c.fillRect(94,200,24,5);c.fillRect(99,185,14,16);c.fillRect(104,231,3,7);c.fillRect(103,265,6,10);
    c.fillStyle='#ffdc75';c.fillRect(101,187,10,12);
    shape([[94,185],[106,173],[118,185]],night?ink:'#a13f3f');
    line([[106,176],[106,166]],ink,1.5);
    if(night||dusk){glow(tower,193,34,'#ffb948c1');glow(tower,193,12,'#ffe397f8')}
    c.restore();
    if(!night)for(const [x,y,r] of [[191,176,6],[226,161,4],[248,185,3],[287,203,4]]){
      line([[x-r,y-3],[x-2,y-2],[x,y],[x+3,y-3],[x+r,y-4]],ink,1.15);
    }
  },1536,1152);
}
export function coast(w,wall){
  const scene=new T.ShaderMaterial({
    uniforms:{plate:{value:null},clock:{value:0},twilight:{value:0}},depthWrite:true,side:T.DoubleSide,
    vertexShader:`varying vec2 q;
      void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      uniform sampler2D plate;
      uniform float clock,twilight;
      varying vec2 q;
      void main(){
        vec2 uv=q;
        if(uv.y<.393){
          float wave=sin(uv.y*642.+clock*1.24+uv.x*42.)+cos(uv.y*327.-clock+uv.x*19.);
          uv.x+=.0024*wave*smoothstep(.0,.24,.393-uv.y);
        }
        vec3 rgb=texture2D(plate,uv).rgb;
        float water=1.-smoothstep(.37,.388,uv.y);
        float glitter=sin(uv.y*973.-clock*1.64+20.*uv.x);
        float lightPath=exp(-abs(uv.x-.666)*16.)*water;
        rgb+=vec3(.25,.17,.098)*lightPath*pow(abs(glitter),10.);
        float d=length((uv-vec2(.309,.574))*vec2(1.,.87));
        rgb+=vec3(1.,.612,.163)*exp(-d*41.)*twilight*(1.+.42*sin(clock*2.1));
        gl_FragColor=vec4(rgb*mix(1.36,.87,twilight),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const maps={};
  const arch=new T.Shape();
  arch.moveTo(-1.022,0);arch.lineTo(1.022,0);arch.lineTo(1.022,1.10);
  arch.bezierCurveTo(1.022,1.954,-1.022,1.954,-1.022,1.10);arch.closePath();
  const g=new T.ShapeGeometry(arch,48),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/2.045,uv.getY(i)/1.755);
  const o=w.mesh(g,scene,9.038,.738,.447,wall);o.userData.sky=true;
  return {set(bucket){
    const b=bucket==='dawn'?'dusk':bucket;
    scene.uniforms.plate.value=maps[b]??=vista(b);
    scene.uniforms.twilight.value=b==='night'?1:b==='dusk'?.48:0;
  },tick(t){scene.uniforms.clock.value=t/1000}};
}
