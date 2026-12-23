import * as T from '../../vendor/three/three.module.min.js';
import {rng,paper,tau} from '../parlor/workshop.js';

// A second view of the island. Looking down from the bedroom over a tiled roof,
// the inlet, and the windmill at the edge of the sleeping village.
const hues={
 day:['#458fd1','#94dcf1','#fff5ca','#fffef4','#d4e0ed','#92bfca','#6394af','#45b1c1','#23768f','#4e827a','#356369','#9eb560','#bc6051','#ffe3b5'],
 dusk:['#6456ae','#fa8b83','#ffdf83','#ffdfaa','#d4708a','#ab7891','#775c86','#f69372','#655181','#544569','#39365a','#af666c','#933f50','#fda86e'],
 night:['#090e40','#243687','#9a8ac9','#5882c8','#333e87','#645489','#353575','#465da0','#162b6a','#24204c','#110f35','#392957','#2c1d4e','#403979']
};
function draw(bucket){
  const [top,mid,low,cream,grey,far,near,shore,blue,hill,pine,leaf,red,pink]=hues[bucket];
  const n=bucket==='night',d=bucket==='dusk',r=rng(76543);
  return paper(c=>{
    const oval=(x,y,a,b,col,alpha=1)=>{
      c.fillStyle=col;c.globalAlpha=alpha;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill();c.globalAlpha=1;
    };
    const shape=(ps,col)=>{c.beginPath();for(const [x,y] of ps)c.lineTo(x,y);c.closePath();c.fillStyle=col;c.fill()};
    function grad(y,end,cols){
      const g=c.createLinearGradient(0,y,0,end);
      cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));c.fillStyle=g;c.fillRect(0,y,512,end-y);
    }
    function glow(x,y,r,col){
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
      c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
    }
    grad(0,302,[top,mid,low]);
    if(n){
      const s=rng(232);
      for(let j=0;j<1830;j++){
        const x=s()*512,y=s()*283,a=.17+s()**8*.87;
        oval(x,y,a,a*1.4,'#fff8d5',s()*.7+.26);
        if(a>.96)glow(x,y,6,'#89c3ff99');
      }
      c.save();c.translate(171,124);c.rotate(-.65);c.scale(1.55,.64);glow(0,0,162,'#bc8df65a');c.restore();
    }
    function cloud(x,y,w,h){
      const blobs=[];
      for(let i=0;i<82;i++){
        const a=2*r()-1;
        const f=h*(.03+.35*r())*(1-.76*Math.abs(a));
        blobs.push([x+w*a,y-.64*h*(1-a*a)*r(),f]);
      }
      for(const [u,v,b] of blobs)oval(u,v,b*1.44,b,cream,n?.21:.77);
      for(const [u,v,b] of blobs){
        oval(u-b*.14,v+b*.36,1.55*b,b,grey,n?.38:.44);
        for(let i=0;i<6;i++)oval(u+(r()-.5)*b*2.1,v+r()*b,b*r(),.22+r()*.77,cream,n?.05:.21);
      }
    }
    for(const row of [[30,153,121,74],[463,119,148,79],[130,108,82,17],[264,75,98,15],[38,240,130,44],[343,224,99,29],[494,240,110,62],[234,276,129,8]])cloud(...row);
    const sx=216,sy=n?164:d?240:151;
    glow(sx,sy,n?78:148,n?'#78c6ffda':'#ffec83e3');
    glow(sx,sy,51,n?'#a2cdffb2':'#fffab6dc');
    if(n){
      c.save();c.translate(sx,sy);c.scale(1,1.36);c.rotate(.73);
      c.beginPath();c.arc(0,0,20,-.55,Math.PI+.55);c.bezierCurveTo(-18,11,13,14,20*Math.cos(.55),-20*Math.sin(.55));c.fillStyle='#fff9d9';c.fill();c.restore();
    }else oval(sx,sy,d?22:15,d?30:21,'#fffdda');
    for(let j=0;j<2;j++){
      const ps=[[0,303]];
      for(let x=0;x<=512;x+=2){
        const y=278+12*j-16*Math.cos(x*.016+j*1.8)-10*Math.sin(x*.053+j*2)+r()*2;
        ps.push([x,y]);
      }
      shape([...ps,[512,307]],j?near:far);
    }
    grad(300,512,[shore,blue,pine]);
    for(let j=0;j<5300;j++){
      const u=r(),y=302+210*u,highlight=r()<.22;
      const x=highlight?sx+(r()+r()-1)*(20+u*85):r()*512;
      oval(x,y,(.2+u)*r()*11+1,.12+.61*r(),highlight?n?'#a0ddff':'#ffefa6':r()>.58?blue:cream,highlight?r()*.84:.2*r());
    }
    for(const [x,y,s] of [[243,331,.7],[171,317,.54],[201,342,.39]]){
      shape([[x-11*s,y],[x+10*s,y],[x+6*s,y+4*s],[x-6*s,y+4*s]],pine);
      shape([[x-8*s,y-3*s],[x,y-26*s],[x,y-3*s]],n?'#839ac7':cream);
    }
    function roof(x,y,w,h){
      c.fillStyle=pink;c.fillRect(x-w,y-h,2*w,h);
      c.fillStyle=hill;c.fillRect(x+w*.22,y-h,w*.78,h);
      shape([[x-w*1.21,y-h],[x-w*.53,y-h*1.54],[x+w*.54,y-h*1.54],[x+w*1.2,y-h]],red);
      shape([[x+w*.54,y-h*1.54],[x+w*.18,y-h],[x+w*.99,y-h]],cream);
      for(let j=0;j<3;j++){
        let a=x+w*(j*.62-.7);
        c.fillStyle=n||d?'#ffcf76':pine;c.fillRect(a,y-h*.72,w*.23,h*.36);
        if(n||d)glow(a,y-h*.5,h*.59,'#ffb85494');
      }
    }
    for(let j=0;j<2;j++){
      c.save();if(j){c.translate(512,28);c.scale(-1,1)}
      shape([[0,267],[74,301],[151,320],[178,339],[138,351],[36,358],[0,369]],hill);
      for(let i=0;i<140;i++){
        const x=r()*150,y=276+x*.36+r()*21;
        oval(x,y,r()*13,8*r()+4,r()>.46?leaf:pine,.92);
      }
      for(let i=0;i<8;i++)roof(17+i*16,302+i*5+r()*9,6+r()*10,11+r()*14);
      c.restore();
    }
    // Windmill.
    const mx=373,my=286;
    shape([[mx-13,my+61],[mx-7,my],[mx+8,my],[mx+12,my+61]],n?grey:'#fff4cf');
    shape([[mx-10,my],[mx,my-17],[mx+10,my]],red);
    c.fillStyle=n?'#ffe58d':pine;c.fillRect(mx-2,my+28,5,9);
    if(n)glow(mx,my+32,11,'#ffbd5fb0');
    c.save();c.translate(mx,my+4);c.scale(1,1.3);
    for(let i=0;i<4;i++){c.rotate(i?Math.PI/2:.65);shape([[0,-1],[33,-1],[33,6],[13,4],[9,1]],pine)}
    c.restore();
    for(let i=0;i<13;i++)roof(i*44,467+56*Math.sin(i*.71)+r()*29,21+r()*17,27+r()*24);
    for(let i=0;i<1200;i++){
      const x=r()*512,y=436+42*Math.sin(.015*x)+r()*96;
      oval(x,y,r()*15,r()*12,r()<.65?pine:leaf);
    }
    if(!n)for(const [x,y,w] of [[235,180,6],[262,198,4],[284,179,4],[314,168,3],[177,203,3]]){
      c.strokeStyle=hill;c.lineWidth=1.4;c.beginPath();c.moveTo(x-w,y-4);c.lineTo(x,y);c.lineTo(x+w,y-6);c.stroke();
    }
  },1536,1024);
}
export function shore(w,parent){
  const mat=new T.ShaderMaterial({
    uniforms:{plate:{value:null},time:{value:0},power:{value:1}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v;uniform sampler2D plate;uniform float time,power;
    void main(){
      vec2 uv=v;
      float sea=smoothstep(.25,.36,v.y)*(1.-smoothstep(.397,.411,v.y))*smoothstep(.25,.38,v.x)*(1.-smoothstep(.59,.67,v.x));
      uv.x+=.003*sea*sin(time*1.29+v.y*378.+v.x*20.);
      vec3 col=texture2D(plate,uv).rgb*power;
      col+=vec3(.34,.29,.23)*sea*pow(abs(sin(uv.y*551.+time+uv.x*10.)),12.)*exp(-abs(uv.x-.422)*25.);
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const pane=w.mesh(new T.PlaneGeometry(2.58,1.824),mat,-2.016,1.51,1.56,parent);
  pane.rotation.y=Math.PI/2;pane.userData.sky=true;
  const maps={};
  return {tick(t){mat.uniforms.time.value=t*.001},set(b){
    if(b==='dawn')b='dusk';
    mat.uniforms.plate.value=maps[b]??=draw(b);mat.uniforms.power.value=b==='day'?1.32:b==='night'?1.05:1.09;
  }};
}
