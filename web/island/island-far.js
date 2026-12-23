/* The Star Crossing, harbour LOD. Units in metres, origin at mean water.
   The front faces +Z. In the harbour: position.set(5,-1,72), rotation.y=Math.PI.
   Static survey from layout.js + island-map.js + stage.js with seed 1.
   No runtime dependency except the supplied THREE. */
;(()=>{
'use strict'
const field=[
 '--------------------------------------------',
 '---------------------------eingha-----------',
 '-------------------------crGHQLHCud---------',
 '-----------------------apJRVWYXQOIyja-------',
 '-----------------------xMQZ2353ZVSKCxc------',
 '----------------------aOV179__972YSLFna-----',
 '---------------------bzW58______95XPKzc-----',
 '---------------------wP08________94ULEmb----',
 '---------------------AP1__________8ZPFukb---',
 '---------------------yR1___________3SJvlfb--',
 '--------------------eGS19__________6VKzlgea-',
 '--------------------jHW19__99______4TKzogd--',
 '--------------------cDT0774168____70OEymgc--',
 '---------------------kPU21VY4____93UJyrkhd--',
 '---------------------atNQYSPQ1__95WQEtnggc--',
 '----------------------kCxuAIJM475ZSKCqkgc---',
 '----------------------awwuzEJLXXWSIEwoid----',
 '-----------------------iuvAFJNNLJFyqqjda----',
 '---------------bbb------bjvABCEywpea--------',
 '-------------cclrsmib-----bgruuphc----------',
 '--------acefefgnuuuusola------aa------------',
 '-----acfiklkghiqtttuuuund-------------------',
 '---aefgiqrrqjikrssttttutla------------------',
 '---eghiowzyvojmrrrssstttnb--------aa--------',
 '---fikmpyDEAsknqqrrrrsssmd------ceeeeaa-----',
 '--ailmmnrBDBuloppqqqqrrqjcbbaaaaadggfeeb----',
 '--ckmmmmnuAwsmooopppqqqofeeedddccdghhfffa---',
 '--blmmmmmopomlnnoooopppkfeeeeeeddcegddffa---',
 '---kmmmmmjiiilmmnnnnoooifeeeeeeeddcedddb----',
 '---blmmmkihijlllmmmnnnmgeddddddccccbefa-----',
 '----ceihighiiiijlllmmmkccbcbbbbbba--bb------',
 '--------dgghhiiijkllllhaa-aaaaaa------------',
 '--------bfeghihiiijjkhf---------------------',
 '---------aadfhhhfgggheb---------------------',
 '------------abeccaa-------------------------',
 '--------------------------------------------',
 '--------------------------------------------'
]
const trees=[
 [21.61,6.736,-16.415,0.985,2.602,1.04],
 [-21.053,1.574,14.55,0.906,1.278,0.842],
 [16.487,4.931,-3.095,1.108,3.054,1.121],
 [20.161,6.436,-19.09,2.171,5.457,2.049],
 [-25.821,1.581,10.331,1.031,2.36,0.966],
 [22.95,5.083,-19.161,1.846,4.305,1.86],
 [8.969,8.484,-21.769,1.839,4.543,1.692],
 [22.105,4.865,-7.554,2.146,5.571,1.765],
 [22.313,5.494,-17.898,1.645,2.344,1.639],
 [24.007,2.796,-7.045,1.665,3.801,1.389],
 [17.545,7.236,-21.076,1.785,4.448,1.846],
 [16.739,8.113,-5.77,1.151,1.505,1.09],
 [-19.929,1.812,9.433,1.753,4.316,1.88],
 [23.821,3.146,-7.544,1.517,4.059,1.333],
 [3.762,7.833,-10.664,1.16,3.274,1.208],
 [19.204,6.636,-20.343,0.921,2.366,0.853],
 [3.954,7.031,-9.213,2.182,5.522,2.179],
 [-24.887,1.415,8.052,2.076,5.059,1.965],
 [19.647,7.323,-8.682,1.764,4.374,1.704],
 [28.177,0.781,-13.125,1.426,2.084,1.551],
 [4.632,7.631,-9.017,1.512,4.177,1.772],
 [5.664,8.904,-11.358,1.701,2.8,1.665],
 [-15.238,3.629,9.4,1.245,3.231,1.28],
 [20.952,7.765,-15.688,1.939,5.236,2.066],
 [9.808,8.527,-21.897,1.241,2.671,1.117],
 [17.389,7.954,-5.706,1.129,2.841,1.09],
 [20.841,0.655,9.113,1.866,4.207,1.993],
 [-12.915,1.972,8.592,1.199,2.859,1.194],
 [-12.544,1.552,8.223,1.344,3.914,1.37],
 [27.716,1.06,-13.881,1.752,4.942,1.797],
 [18.576,0.48,10.39,1.42,3.364,1.37],
 [24.763,4.636,-13.403,0.998,2.707,0.952],
 [28.481,0.882,-10.965,1.451,3.666,1.483],
 [16.236,6.696,-22.62,1.419,3.679,1.432],
 [13.389,3.768,-0.833,1.167,2.908,1.126],
 [17.891,7.7,-20.526,1.276,3.45,1.369],
 [21.628,7.368,-11.599,1.178,3.171,1.125],
 [4.137,8.282,-18.264,1.657,4.385,1.506],
 [14.555,7.09,-4.705,1.192,2.724,1.116],
 [18.142,8.945,-10.265,1.319,2.932,1.158],
 [17.904,6.83,-22.185,1.759,4.407,1.726],
 [21.206,5.943,-19.949,1.243,1.579,0.915],
 [22.849,5.026,-19.182,1.053,2.559,1.041],
 [8.972,8.757,-21.604,2.181,2.716,2.204],
 [20.943,0.519,8.169,2.331,5.611,2.144],
 [2.206,6.706,-13.533,1.169,2.792,1.113],
 [23.211,0.494,9.171,0.996,2.448,0.915],
 [-23.888,0.987,6.296,1.471,3.97,1.629],
 [17.03,5.251,-3.306,1.893,4.926,1.948],
 [-13.388,2.257,7.72,1.754,3.993,1.563],
 [19.566,6.966,-19.58,0.948,2.405,0.998],
 [27.008,1.634,-13.147,1.118,2.532,1.003],
 [28.618,0.674,-7.793,1.937,4.95,1.806],
 [19.307,5.844,-5.237,1.3,3.139,1.134],
 [20.11,8.846,-14.458,1.77,2.586,1.683],
 [13.725,7.108,-23.784,1.082,2.795,1.165],
 [27.276,1.239,-13.874,1.058,2.963,1.18],
 [15.472,6.589,-23.485,2.269,5.32,2.004],
 [18.916,8.947,-11.307,1.415,2.022,1.372],
 [23.281,5.536,-12.146,1.966,5.146,1.992],
 [8.445,8.861,-20.789,1.505,2.252,1.286],
 [19.211,8.937,-12.242,1.277,3.143,1.133],
 [19.244,8.943,-13.392,1.01,2.694,0.984],
 [22.99,5.307,-17.121,1.193,2.644,1.016],
 [4.57,0.697,10.672,1.282,1.631,1.13],
 [23.975,5.176,-14.386,1.097,1.412,0.938],
 [-13.83,0.935,14.305,1.285,1.987,1.302],
 [-15.02,1.477,3.401,1.003,2.552,1.034],
 [-13.021,2.174,8.865,1.88,4.342,1.668],
 [-2.142,1.645,16.448,1.019,1.253,0.883],
 [26.61,2.592,-11.363,0.969,1.684,0.892],
 [20.523,0.649,11.6,0.821,1.36,0.955],
 [5.204,0.432,15.05,1.053,1.273,0.889],
 [19.442,0.637,11.006,0.856,1.355,0.815],
 [11.864,5.668,-3.239,1.046,1.312,0.884],
 [-7.329,2.124,9.308,0.987,1.349,0.993],
 [-23.735,1.481,7.812,0.815,1.141,0.715],
 [17.963,8.95,-10.488,1.724,4.518,1.9]
]
const houses=[
 [-8.51,2.389,8.608,0.91,4.7,3.8,3.54,1.28,-1],
 [-10.24,1.839,14.27,1.17,4.5,4.1,3.18,1.319,1],
 [-6.701,2.935,3.024,1.21,4.65,4.15,4.9,1.586,2],
 [-1.12,1.884,16.677,-1.85,4.03,4.65,3.1,0.987,6],
 [0.269,2.354,11.819,-1.92,4.5,4.34,4.9,1.319,4],
 [-17.9,1.798,12.58,0.096,3.443,3.32,4.4,0.844,0],
 [-17.66,4.101,6.62,0.286,3.422,3.605,3.18,1.003,1],
 [-12.52,1.171,4.5,-0.066,3.556,3.898,4.9,1.212,2],
 [5.91,0.648,12.8,0.058,3.733,3.545,3.44,0.915,3],
 [11.6,0.53,11.6,0.231,3.418,3.774,4.9,1.001,4]
]
const lighthouse=[-23,12,1.82],observatory=[8.299,-15.478,1.99],bridge=[[-1.4,3.28,1.9],[6.2,3.28,-4.9]]
const tau=2*Math.PI,cos=Math.cos,sin=Math.sin
const alphabet='-abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_'
const vertex=`
 attribute vec3 daylight,afterglow;
 uniform float uNight,uSeaFog,uDusk;
 uniform vec3 uAir;
 varying vec3 vColour;
 varying float tide;
 void main(){
  tide=position.y;
  vec4 p=modelViewMatrix*vec4(position,1.);
  vec3 ink=mix(daylight,afterglow,uNight);
  float mist=.14*smoothstep(32.,115.,-p.z);
  vec3 horizon=mix(vec3(.64,.845,.881),vec3(.037,.092,.19),uNight);
  vec3 coast=mix(ink,horizon,mist)*mix(vec3(1.),vec3(1.,.823,.737),uDusk);
  vColour=mix(coast,uAir,clamp(.953*uSeaFog+.045*uDusk,0.,.97));
  gl_Position=projectionMatrix*p;
 }`
const fragment=`
 varying vec3 vColour;
 varying float tide;
 void main(){
  if(tide<-.078)discard;
  gl_FragColor=vec4(vColour,1.);
  #include <colorspace_fragment>
 }`
const beamVertex=`
 varying vec2 st;
 void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const haloVertex=`
 varying vec2 st;
 void main(){
  st=uv;
  vec4 pt=modelViewMatrix*vec4(0.,0.,0.,1.);
  pt.xy+=position.xy*length(modelMatrix[0].xyz);
  gl_Position=projectionMatrix*pt;
 }`
const beamFragment=`
 varying vec2 st;uniform float uNight,uFacing;
 void main(){
  #ifdef FLARE
   float h=length(st-.5);
   float a=(.57+.34*uFacing)*exp(-9.2*h)*(1.-smoothstep(.33,.5,h));
  #else
   float a=.168*pow(1.-st.y,2.);
  #endif
  gl_FragColor=vec4(1.,.786,.391,a*uNight);
  #include <colorspace_fragment>
 }`
function create(T,{seed=1,air=null}={}){
  let rs=Number(seed)|0
  function rand(){rs=(Math.imul(1664525,rs)+1013904223)>>>0;return rs/4294967296}
  const root=new T.Group(),uNight={value:0},uFacing={value:0}
  root.name='star-crossing-far'
  const position=[],day=[],night=[],index=[]
  const C=c=>c?.isColor?c.clone():new T.Color(c)
  const waterBlue=C(0x335d77)
  function point(xyz,c,f=1,n){
    position.push(...xyz)
    const tone=C(c).multiplyScalar(f)
    tone.toArray(day,day.length)
    const dark=n===undefined?tone.multiply(new T.Color(.075,.123,.231)).lerp(waterBlue,.171):C(n)
    dark.toArray(night,night.length)
    return position.length/3-1
  }
  const tri=(a,b,c)=>index.push(a,b,c)
  const quad=(a,b,c,d)=>index.push(a,b,c,c,d,a)
  function panel(a,b,c,d,tint,f=1,n){quad(...[a,b,c,d].map(v=>point(v,tint,f,n)))}
  function patch(a,b,c,tint,f=1,n){tri(...[a,b,c].map(v=>point(v,tint,f,n)))}
  function local(x,y,z,a=0){return (u,v,w)=>[x+cos(a)*u+sin(a)*w,y+v,z-sin(a)*u+cos(a)*w]}
  // Sampled on a 1.5 m grid. Values are quantised to 62 intervals up to 9.18 m.
  const grid=field.map(row=>Array.from(row,c=>alphabet.indexOf(c)))
  const rows=grid.length,cols=grid[0].length,corners=new Map()
  const altitude=(i,j)=>grid[j][i]?(grid[j][i]-1)*9.18/62:-.551
  function tile(i,j){
    let key=i+j*cols
    if(corners.has(key))return corners.get(key)
    let x=i*1.5-31.5,z=j*1.5-28.5,y=altitude(i,j)
    const sand=Math.hypot(x-11.5,z-16.4)<9.41&&y<.96
    const gradient=altitude(Math.max(0,i-1),j)-altitude(Math.min(cols-1,i+1),j)
    const tint=y<.33&&!sand?0x7c9189:sand?0xffe0ab:y<1.31?0x619578:y>8?0x77a969:0x488677
    const id=point([x,y,z],tint,.95+.062*gradient+.1*rand())
    corners.set(key,id);return id
  }
  for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){
    const a=grid[j][i],b=grid[j+1][i],c=grid[j+1][i+1],d=grid[j][i+1]
    if(a+b+c+d===0)continue
    if(a+b+c>0)tri(tile(i,j),tile(i,j+1),tile(i+1,j+1))
    if(c+d+a>0)tri(tile(i+1,j+1),tile(i+1,j),tile(i,j))
  }
  function tuft(x,y,z,w,h,l,rock=false){
    const phase=rand()*tau
    const color=rock?0x82958e:[0x478e70,0x448567,0x347f70,0x569269][Math.floor(rand()*4)]
    const top=point([x+.19*w*sin(phase),y+h,z],rock?0xa1aba1:0x82b460,.9+.12*rand())
    const n=rock?4:6
    const base=point([x,y-.21,z],rock?0x667c7a:0x26635e)
    const ring=[]
    for(let i=0;i<n;i++){
      let t=phase+i*tau/n,u=cos(t),v=sin(t),f=.81+.44*rand()
      let hh=rock?.412:.67
      ring.push(point([x+w*u*f,y+h*(hh+.22*rand()),z+l*v*f],color,.63+.33*rand()+.105*u))
    }
    for(let i=0;i<n;i++){
      let a=ring[i],b=ring[(i+1)%n]
      tri(top,a,b);tri(base,b,a)
    }
  }
  for(const vals of trees)tuft(...vals)
  // Bands of beach stones and low breakers follow the two coves.
  const coast=[[-29.57,11.6],[-28.4,14.4],[-27.4,15.6],[-25.96,16.97],[-24.41,17.56],[-22.87,17.67],[-21.38,17.48],[-19.4,18.37],[-17.62,20.11],[-15.9,21.32],[-14.15,21.29],[-12.54,21.95],[-10.79,22.16],[-2.97,22.02],[-1.24,21.49],[.11,20.84],[1.9,20.24],[3.19,19.58],[19.76,17.11],[21.09,16.81],[22.46,16.51],[24.31,15.91],[25.76,15.34],[27.19,14.71],[27.78,13.41],[28.33,12.29],[29,10.61]]
  for(const [x,z] of coast)tuft(x,-.42,z,1.59,.911+rand()*1.194,1.511,true)
  for(let i=1;i<coast.length;i++){
    const [x,z]=coast[i-1],[a,b]=coast[i]
    if(a-x>4)continue
    const u=1.7+rand()*1.1,v=1.4+rand()*.8
    panel([x-.32,.009,z+u],[a+.13,.015,b+v],[a+.17,.015,b+v+.189],[x-.24,.009,z+u+.061],0xbae9d9)
  }
  const ruby=0xbc4d3d,ivory=0xffefca,teal=0x2c5964
  function cottage(x,y,z,angle,width,depth,h,rise,idx){
    const p=local(x,y,z,angle),a=width*.5,b=depth*.5
    const hut=idx===-2,glass=idx===-3
    const wall=glass?0x68adc0:idx%2===0?ivory:idx===-1?0x935e4d:0xce885a
    const roof=glass?0x90d4dc:idx%2===0?0xd65c3a:ruby
    const ridge=glass?-1.2:0,overhang=glass?.108:hut?.35:.491,lip=glass?.12:hut?.09:.26
    const pane=(A,B,C,D)=>panel(A,B,C,D,teal,1,glass?0xffc480:rand()>.26?0xffd38a:0x253447)
    for(const s of [-1,1]){
      const end=b*s,side=a*s
      panel(p(-a,-1.55,end),p(a,-1.55,end),p(a,h,end),p(-a,h,end),wall,.9)
      patch(p(-a-overhang,h-.031,end),p(a+overhang,h-.031,end),p(ridge,h+rise+lip,end),wall,.77)
      panel(p(side,-1.55,-b),p(side,-1.55,b),p(side,h,b),p(side,h,-b),wall,s>0?1:.77)
      const e=(a+overhang)*s
      panel(p(e,h-.031,-b-overhang),p(e,h-.031,b+overhang),p(ridge,h+rise+lip,b+overhang),p(ridge,h+rise+lip,-b-overhang),roof,s>0?1:.81)
      if(idx%3===2&&s>0){
        const x=.29*width
        panel(p(x-.29,h-.133,-.85),p(x+.29,h-.133,-.85),p(x+.29,h+rise*1.19+.55,-.85),p(x-.29,h+rise*1.19+.55,-.85),0xc69877)
      }
      if(s>0||glass){
        const f=end+.025*s,base=hut?.87:glass?.408:h>4?h-1.36:.85,high=hut?1.88:glass?1.99:base+.896
        for(let t of [-1,1]){
          let u=t*a*.46,w=hut?.722:glass?.94:.41
          pane(p(u-w,base,f),p(u+w,base,f),p(u+w,high,f),p(u-w,high,f))
        }
      }
      for(let t of [-1,1]){
        let u=t*b*.48,f=side+.027*s,w=glass?.72:.4
        const bottom=glass?.43:h>4?h-1.44:.951,high=glass?1.99:bottom+.895
        pane(p(f,bottom,u-w),p(f,bottom,u+w),p(f,high,u+w),p(f,high,u-w))
      }
    }
  }
  for(const house of houses)cottage(...house)
  cottage(-10.7,1.18,19,-.14,4.13,2.26,2.467,.628,-2)
  cottage(observatory[0],9.18,observatory[1],observatory[2],4.84,3.61,2.245,1.281,-3)
  // Pier and white-tipped piles.
  panel([-8.8,1.13,17],[-4.4,1.13,17],[-4.4,1.13,29.28],[-8.8,1.13,29.28],0xd09465)
  panel([-8.8,.839,29.28],[-4.4,.839,29.28],[-4.4,1.13,29.28],[-8.8,1.13,29.28],0x815744)
  for(const x of [-8.721,-4.479]){
    panel([x,.83,17],[x,.83,29.28],[x,1.13,29.28],[x,1.13,17],0x98674b)
    for(let j=0;j<5;j++){
      const z=17.71+j*2.78
      panel([x-.161,-.2,z],[x+.161,-.2,z],[x+.161,2.037,z],[x-.161,2.037,z],0x815445)
      panel([x-.161,2.037,z],[x+.161,2.037,z],[x+.161,2.17,z],[x-.161,2.17,z],ivory)
    }
  }
  // Poles, wires and a little wind sock mark the mouth of the street.
  const lane=local(-4,2.28,10,-.31)
  for(const z of [8.61,-7.1]){
    const h=6.171-.093*z
    panel(lane(2.031,-.81,z),lane(2.209,-.81,z),lane(2.209,h,z),lane(2.031,h,z),0x685449)
    panel(lane(1.49,h-.35,z),lane(2.75,h-.35,z),lane(2.75,h-.26,z),lane(1.49,h-.26,z),teal)
  }
  for(let i=0;i<2;i++){
    const u=lane(2.1,5.51-.093*8.61,8.61),v=lane(2.1,5.049,.4),w=lane(2.1,5.51+.093*7.1,-7.1)
    const p=i?u:v,q=i?v:w
    panel(p,q,[q[0],q[1]+.045,q[2]],[p[0],p[1]+.045,p[2]],teal)
  }
  panel([-5.573,2.764,21.02],[-3.455,2.764,21.02],[-3.455,3.495,21.02],[-5.573,3.495,21.02],teal)
  panel([-4.548,1.12,20.31],[-4.432,1.12,20.31],[-4.432,4.95,20.31],[-4.548,4.95,20.31],0x735941)
  panel([-4.48,3.935,20.31],[-3.12,3.68,20.63],[-3.12,4.562,20.63],[-4.48,4.837,20.31],0x405d76)
  // Convex bridge deck and the paired vermilion rails.
  const span=Math.hypot(7.6,6.8),along=local(...bridge[0],Math.atan2(7.6,-6.8))
  for(let i=0;i<5;i++){
    const a=i/5,b=(i+1)/5,l=a*span,r=b*span,y=.66*sin(Math.PI*a),v=.66*sin(Math.PI*b)
    panel(along(-1,y,l),along(1,y,l),along(1,v,r),along(-1,v,r),0x9d6440)
    for(const s of [-1,1]){
      for(const h of [-.12,.86])panel(along(s,y+h,l),along(s,y+h+.135,l),along(s,v+h+.135,r),along(s,v+h,r),0xe43f25)
      panel(along(s,y-.2,l),along(s,y+1.125,l),along(s,y+1.125,l+.155),along(s,y-.2,l+.155),ruby)
    }
  }
  // A single red belt below a broad gallery and the little copper finial.
  const [lx,lz,ly]=lighthouse
  const tower=local(lx,ly,lz)
  function frustum(y0,y1,r0,r1,c,n=8,light){
    for(let i=0;i<n;i++){
      const A=tau*i/n,B=A+tau/n
      const at=(a,r,y)=>tower(r*cos(a),y,r*sin(a))
      panel(at(A,r0,y0),at(B,r0,y0),at(B,r1,y1),at(A,r1,y1),c,.798+.174*cos(A+.16),light)
    }
  }
  frustum(-2,.237,2.63,2.13,0x83908b)
  frustum(0,4.77,1.637,1.247,ivory,12)
  frustum(4.77,6.23,1.271,1.159,ruby,12)
  frustum(6.23,7.85,1.149,.99,ivory,12)
  frustum(7.72,8.19,1.07,1.62,teal)
  frustum(8.19,8.383,1.62,1.62,ivory)
  frustum(9.068,9.135,1.53,1.53,teal)
  for(let i=0;i<8;i++){
    const a=i*tau/8,x=1.53*cos(a),z=1.53*sin(a)
    panel(tower(x-.04,8.28,z),tower(x+.04,8.28,z),tower(x+.04,9.12,z),tower(x-.04,9.12,z),teal)
  }
  panel(tower(-1.13,2.416,3.443),tower(1.13,2.416,3.443),tower(1.13,2.741,.81),tower(-1.13,2.741,.81),ruby)
  panel(tower(-.981,.22,2.29),tower(.981,.22,2.29),tower(.981,2.429,2.29),tower(-.981,2.429,2.29),ivory)
  panel(tower(-.561,.22,2.398),tower(.561,.22,2.398),tower(.561,2.237,2.398),tower(-.561,2.237,2.398),teal)
  frustum(8.36,9.046,.91,.895,teal)
  frustum(9.046,10.413,.889,.894,0x91cfd3,8,0xffecac)
  frustum(10.413,11.28,1.23,.161,ruby)
  frustum(11.24,12.317,.087,.039,teal,4)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('daylight',new T.Float32BufferAttribute(day,3))
  geo.setAttribute('afterglow',new T.Float32BufferAttribute(night,3))
  geo.setIndex(index)
  const body=new T.Mesh(geo,new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
    uniforms:{uNight,uSeaFog:air?.uFog??{value:0},uDusk:air?.uGold??{value:0},
      uAir:air?.uEdge??{value:new T.Color(0xbad6d5)}},side:T.DoubleSide}))
  body.name='far shore and village'
  root.add(body)
  const pivot=new T.Group();pivot.position.set(lx,ly+9.699,lz);root.add(pivot)
  function illumination(geometry,flare){
    const material=new T.ShaderMaterial({vertexShader:flare?haloVertex:beamVertex,
      fragmentShader:beamFragment,defines:flare?{FLARE:1}:{},uniforms:{uNight,uFacing},
      transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
    material.forceSinglePass=true
    const o=new T.Mesh(geometry,material);pivot.add(o);return o
  }
  const beacon=illumination(new T.CylinderGeometry(2.208,.234,32,7,1,true),false)
  beacon.rotation.x=Math.PI*.5;beacon.position.z=16
  const halo=illumination(new T.PlaneGeometry(6.6,6.6),true)
  halo.position.z=.982
  function update(t=0,night=0){
    if(typeof night==='object'&&night)night=night.night??0
    uNight.value=Math.min(1,Math.max(0,+night||0))
    pivot.visible=uNight.value>.001
    pivot.rotation.y=t*.81
    uFacing.value=Math.max(0,cos(pivot.rotation.y))**9
  }
  function dispose(){
    root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
    root.removeFromParent()
  }
  const triangles=(geo.index.count+beacon.geometry.index.count+halo.geometry.index.count)/3
  update()
  return {object3d:root,update,dispose,triangles}
}
globalThis.IslandFar={create}
})()
