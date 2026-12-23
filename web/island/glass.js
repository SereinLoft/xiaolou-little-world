'use strict';
(() => {
  // The observatory works in metres. +Z is the seaward face of the reading room.
  const T = THREE, PI=Math.PI, V=(...a)=>new T.Vector3(...a), C=x=>new T.Color(x);
  const move=(p,d,k=1)=>p.map((x,i)=>x+d[i]*k), sub=(a,b)=>move(a,b,-1);
  const dir=(a,b)=>V(...sub(b,a)).normalize().toArray();
  const cylinder=new T.CylinderGeometry(1,1,1,12), cube=new T.BoxGeometry(), orb=new T.SphereGeometry(1,10,6);
  const up=V(0,1,0);
  let flare;
  function bloom(g,p,r,alpha) {
    if(!flare){
      const n=96, pixels=new Uint8Array(n*n*4);
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const k=(j*n+i)*4, rho=Math.hypot(i+.5-n/2,j+.5-n/2)*2/n;
        pixels.set([255,255,255,Math.round(255*Math.pow(Math.max(0,1-rho),3.5))],k);
      }
      flare=new T.DataTexture(pixels,n,n); flare.magFilter=T.LinearFilter; flare.minFilter=T.LinearFilter; flare.needsUpdate=true;
    }
    const sprite=new T.Sprite(new T.SpriteMaterial({map:flare,color:0xffb052,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:alpha}));
    sprite.position.set(...p); sprite.scale.set(r,r,1); sprite.renderOrder=4; g.add(sprite);
  }
  function glassPane(night){
    return new T.ShaderMaterial({
      transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
      uniforms:{night:{value:night?1:0}},
      vertexShader:`
        varying vec3 vN, vP;
        void main(){
          vec4 world=modelMatrix*vec4(position,1.);
          vN=normalize(mat3(modelMatrix)*normal);
          vP=world.xyz-cameraPosition;
          gl_Position=projectionMatrix*viewMatrix*world;
        }`,
      fragmentShader:`
        varying vec3 vN, vP;
        uniform float night;
        void main(){
          vec3 N=normalize(vN), D=normalize(vP);
          vec3 R=reflect(D,N);
          float angle=1.-abs(dot(N,D));
          float edge=pow(angle,3.);
          float roof=abs(N.y);
          float band=R.y+.5*R.x-.24*R.z;
          float stripe=smoothstep(.08,.11,band)*(1.-smoothstep(.13,.21,band)) + .7*(1.-smoothstep(.002,.008,abs(band-.236)));
          float sky=smoothstep(-.25,.75,R.y);
          vec3 tint=mix(mix(vec3(.11,.41,.55),vec3(.56,.85,.94),sky),
                        mix(vec3(.04,.132,.25),vec3(.055,.115,.286),sky),night);
          tint+=(vec3(.20,.38,.46)*stripe+edge*vec3(.12,.31,.45))*(1.-.58*night);
          vec2 uv=R.xz/(.9+abs(R.y))*68.;
          vec2 cell=floor(uv);
          float star=step(.94,fract(sin(dot(cell,vec2(17.6,94.1)))*47169.));
          float light=star*night*(1.-smoothstep(.015,.075,length(fract(uv)-.5)))*sky;
          gl_FragColor=vec4(tint+vec3(.41,.68,.84)*light,.088+.25*edge+.09*roof+.07*stripe+.42*light);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
  }
  // Bake the small metalwork and joinery into a single coloured mesh.
  function atelier(variant,night,lights){
    const power={value:night?1:0};
    const g=new T.Group(), pos=[], normals=[], cols=[], heat=[], indices=[], panes=[];
    const iron=[0x416675,0x397a76,0x47687b][variant], trim=[0xbb7151,0x73a398,0xd39d68][variant];
    const gold=0xe8b76a, dark=0x273943, wood=0xac6946;
    const baseColor=new Map();
    function color(c){
      if(!baseColor.has(c))baseColor.set(c,C(c));
      return baseColor.get(c);
    }
    function stamp(shape,p,size,c,rot,emit=0){
      const q=rot?.isQuaternion?rot:new T.Quaternion().setFromEuler(new T.Euler(...(rot||[0,0,0])));
      const m=new T.Matrix4().compose(V(...p),q,V(...size)), nm=new T.Matrix3().getNormalMatrix(m);
      const pt=V(), normal=V(), source=shape.attributes, off=pos.length/3;
      const base=color(c);
      for(let j=0;j<source.position.count;j++){
        pt.fromBufferAttribute(source.position,j).applyMatrix4(m);
        normal.fromBufferAttribute(source.normal,j).applyNormalMatrix(nm);
        pos.push(pt.x,pt.y,pt.z); normals.push(normal.x,normal.y,normal.z);
        cols.push(base.r,base.g,base.b);
        let f=0;
        if(night)for(const [x,y,z,w] of lights){
          const dx=x-pt.x,dy=y-pt.y,dz=z-pt.z;
          const d2=dx*dx+dy*dy+dz*dz;
          const cos=(dx*normal.x+dy*normal.y+dz*normal.z)/Math.sqrt(d2+.01);
          f+=w*(.18+.82*Math.max(0,cos))/(.28+d2*1.2);
        }
        heat.push(f*(base.r+.02)+emit*base.r,f*.55*(base.g+.02)+emit*base.g,f*.23*(base.b+.02)+emit*base.b);
      }
      if(shape.index)for(const i of shape.index.array)indices.push(i+off);
      else for(let i=0;i<source.position.count;i++)indices.push(i+off);
    }
    function box(p,size,c,rot,emit){stamp(cube,p,size,c,rot,emit)}
    function ball(p,size,c,rot,emit){stamp(orb,p,size,c,rot,emit)}
    function link(a,b,w,c,depth,emit){
      const v=V(...sub(b,a)),len=v.length(),q=new T.Quaternion().setFromUnitVectors(up,v.normalize());
      stamp(depth?cube:cylinder,move(a,sub(b,a),.5),[w,len,depth||w],c,q,emit);
    }
    function ring(p,r,t,c,rotation=[0,0,0]){
      stamp(new T.TorusGeometry(r,t,6,32),p,[1,1,1],c,rotation);
    }
    function pane(a,b,c,d){panes.push(...a,...b,...c); if(d)panes.push(...a,...c,...d)}
    function finish(){
      const geo=new T.BufferGeometry();
      for(const [name,values] of Object.entries({position:pos,normal:normals,color:cols,heat}))geo.setAttribute(name,new T.Float32BufferAttribute(values,3));
      geo.setIndex(indices);
      const mat=new T.MeshLambertMaterial({vertexColors:true});
      mat.onBeforeCompile=s=>{
        s.uniforms.warmth=power;
        s.vertexShader='attribute vec3 heat;\nvarying vec3 vHeat;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHeat=heat;');
        s.fragmentShader='uniform float warmth;\nvarying vec3 vHeat;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vHeat*warmth;');
      };
      const body=new T.Mesh(geo,mat); body.castShadow=true; body.receiveShadow=true; g.add(body);
      if(panes.length){
        const bg=new T.BufferGeometry();
        bg.setAttribute('position',new T.Float32BufferAttribute(panes,3)); bg.computeVertexNormals();
        const glazing=new T.Mesh(bg,glassPane(night)); glazing.renderOrder=2; g.add(glazing);
      }
      g.setNight=k=>{
        power.value=Math.min(1,Math.max(0,k));
        for(const child of g.children)if(child.material?.uniforms?.night)child.material.uniforms.night.value=power.value;
      };
      return g;
    }
    return {g,iron,trim,gold,dark,wood,box,link,ball,ring,pane,finish};
  }

  window.makeStarBench=function(variant=2,night=false){
    const {g,iron,trim,gold,dark,box,ball,link,finish}=atelier(variant,night,[]);
    g.name='stargazing bench';
    const colors=[0xc6895c,0xd79a62,0xb9794d,0xd59c6a,0xc68658];
    for(let i=0;i<5;i++)box([0,.394,.213-i*.105],[2,.052,.098],colors[i]);
    for(let i=0;i<4;i++)box([0,.533+.115*i,-.271-i*.034],[1.97,.101,.042],colors[4-i],[-.285,0,0]);
    for(const s of [-1,1]){
      const x=s*.793;
      box([x,.336,0],[.071,.068,.538],iron);
      for(const end of [-1,1]){
        const f=[x,.031,end*.235];
        link(f,[x,.336,end*.132],.058,iron,.058);
        box(f,[.094,.062,.106],dark);
        link([x,.175,end*.181],[x,.315,0],.025,trim);
      }
      link([x,.31,-.235],[x,.974,-.43],.065,iron,.051);
      ball([x,.976,-.43],[.045,.041,.044],gold);
      link([s*.183,.32,0],[x,.12,0],.019,iron);
      for(let i=0;i<4;i++)ball([x,.533+.115*i,-.246-i*.034],[.011,.011,.008],gold);
      const arm=s*.933;
      link([arm,.385,.18],[arm,.592,.18],.023,iron);
      link([arm,.59,.18],[arm,.655,.103],.023,iron);
      link([arm,.655,.103],[arm,.655,-.286],.023,iron);
      box([arm,.675,-.082],[.086,.042,.426],colors[1]);
    }
    link([-.8,.135,0],[.8,.135,0],.018,iron);
    return finish();
  };

  window.makeGlasshouse=function(variant=2,night=false){
    const lights=[[-1.92,1.84,1.69,.7],[1.92,1.84,1.69,.7],[-1.766,.92,-1.295,1.22],[1.58,2.03,-.58,.65]];
    const {g,iron,trim,gold,dark,wood,box,link,ball,ring,pane,finish}=atelier(variant,night,lights);
    g.name=['gable observatory','barrel vault observatory','asymmetric observatory'][variant];
    const W=2.4,D=1.8,F=.154,E=2.33;
    const plank=[0xce8858,0xbd794c,0xd29262,0xc98557,0xca8652];
    const frame=variant===2?0x976148:iron;
    // Raised timber floor. The narrow middle deck board points towards the door.
    box([0,.053,0],[4.91,.106,3.73],dark);
    for(let i=-11;i<=11;i++)box([i*.212,F-.024,0],[.208,.048,3.668],plank[(i*i+11*i+41)%5]);
    for(const s of [-1,1]){
      box([0,.094,s*1.844],[4.926,.116,.066],wood);
      box([s*2.47,.094,0],[.069,.116,3.692],wood);
      if(s===-1)box([0,.3,s*D],[4.811,.29,.068],frame);
      else for(const side of [-1,1])box([side*1.466,.3,s*D],[1.884,.29,.068],frame);
      box([s*W,.30,0],[.07,.29,3.604],frame);
      // Full-height clear opening in the middle of the front sill.
      for(let i=-2;i<=2;i++){
        if(s===1&&i===0)continue;
        box([i*.96,.297,s*(D+.035)],[.842,.198,.018],dark);
        box([i*.96,.297,s*(D+.044)],[.804,.164,.015],iron);
      }
      for(let i=-1;i<=1;i++){
        box([s*(W+.039),.297,i*1.2],[.019,.198,1.081],dark);
        box([s*(W+.048),.297,i*1.2],[.016,.164,1.041],iron);
      }
    }
    for(let i=-4;i<=4;i++)box([i*.166,.045,2.073],[.162,.087,.464],plank[(i+5)%5]);
    box([0,.043,2.309],[1.507,.084,.036],trim);

    // South front, rear and two returns. Structural uprights stay distinct from
    // the much more delicate intermediate glazing bars.
    for(const s of [-1,1]){
      const z=s*D,x=s*W;
      for(const h of [.452,2.046,E]){
        const width=h===E?.109:.051;
        if(s===1 && h===.452)for(const a of [-1,1])box([a*1.459,h,z],[1.884,width,.094],frame);
        else box([0,h,z],[4.926,width,.094],frame);
        box([x,h,0],[.096,width,3.687],frame);
      }
      box([0,E+.015,z+s*.057],[4.95,.026,.033],trim);
      box([x+s*.057,E+.015,0],[.033,.026,3.758],trim);
      const openings=[-W,-1.48,-.559,.559,1.48,W];
      for(let i=0;i<openings.length;i++){
        const u=openings[i], m=(i===0||i===5)?.104:i===1||i===4?.041:.08;
        box([u,(F+E)*.5,z],[m,E-F,m],frame);
        if(i===0||i===5){
          for(const h of [.452,2.212])box([u,h,z],[.134,.047,.133],trim);
          link([u,1.931,z],[u*.865,2.28,z],.031,frame,.031);
          link([u,1.931,z],[u,2.28,z*.811],.031,frame,.031);
        }
        if(i<5){
          const v=openings[i+1];
          if(s===-1||i!==2)pane([u,.452,z],[v,.452,z],[v,E,z],[u,E,z]);
          else pane([u,2.049,z],[v,2.049,z],[v,E,z],[u,E,z]);
          box([(u+v)/2,2.181,z],[.023,.234,.023],trim);
        }
      }
      for(const dz of [-.6,.6])box([x,(F+E)/2,dz],[.054,E-F,.053],frame);
      for(const dz of [-1.2,0,1.2])box([x,2.181,dz],[.024,.232,.024],trim);
      pane([x,.452,-D],[x,.452,D],[x,E,D],[x,E,-D]);
    }
    // The door slides the full width of one bay. A narrow brass pull catches
    // the exterior lamp light and marks the threshold.
    box([.55,2.06,1.867],[2.421,.061,.063],dark);
    for(const x of [.57,1.664])box([x,1.112,1.87],[.05,1.863,.052],frame);
    for(const h of [.21,.454,1.986])box([1.116,h,1.87],[1.118,.072,.054],frame);
    pane([.57,.19,1.87],[1.661,.19,1.87],[1.661,1.98,1.87],[.57,1.98,1.87]);
    link([.59,.881,1.94],[.59,1.124,1.94],.018,gold);
    for(const h of [.881,1.124])link([.59,h,1.882],[.59,h,1.94],.014,gold);
    box([0,.159,1.835],[1.109,.022,.095],gold);
    for(const x of [-.449,-.22,0,.22,.449])box([x,2.188,1.841],[.132,.025,.016],gold);

    // Three roof sections. The left pair of runners guides the opening skylight.
    const ridge=[0,0,-1.2][variant],H=[3.645,3.494,3.526][variant];
    const profile=x=>variant===1?E+(H-E)*Math.sqrt(Math.max(0,1-(x/W)**2)):
      x<ridge?E+(H-E)*(x+W)/(ridge+W):H-(H-E)*(x-ridge)/(W-ridge);
    const xs=variant===1?Array.from({length:25},(_,i)=>W*Math.sin(PI*(i-12)/24)):[-W,ridge,W];
    const ribs=[-1.832,-.918,0,.918,1.832];
    for(let i=0;i<xs.length-1;i++){
      const a=xs[i],b=xs[i+1],u=profile(a),v=profile(b);
      if(variant===2&&i===0){
        pane([a,u,-D],[b,v,-D],[b,v,0],[a,u,0]);
        pane([a,u,1.51],[b,v,1.51],[b,v,D],[a,u,D]);
        for(const x of [a,b])link([x,profile(x)+.043,-1.654],[x,profile(x)+.043,1.66],.027,trim);
        link([a,u,1.51],[b,v,1.51],.049,frame,.049);
      }else pane([a,u,-D],[b,v,-D],[b,v,D],[a,u,D]);
      for(const s of [-1,1]){
        const z=s*D;
        pane([a,E,z],[b,E,z],[b,v,z],[a,u,z]);
      }
      for(const z of ribs){
        if(variant===2&&i===0&&z===.918)continue;
        const face=Math.abs(z)>1.801;
        const gauge=face?.085:.043;
        link([a,u,z],[b,v,z],gauge,face?trim:frame,gauge);
        if(face)link([a,u-.115,z],[b,v-.115,z],.022,frame,.022);
      }
    }
    for(const s of [-1,1]){
      const x=s*W;
      link([x,E+.012,-1.958],[x,E+.012,1.958],.063,trim);
      link([x*1.026,E-.066,-1.614],[x*1.026,.139,-1.614],.046,trim);
      for(const h of [.322,1.989])link([x*1.026,h,-1.614],[x*1.026,h+.044,-1.614],.055,gold);
    }
    for(const x of variant===1?[-2.078,-1.2,0,1.2,2.078]:[-1.804,-1.2,-.594,0,.596,1.2,1.804]){
      if(variant===2&&x<ridge)continue;
      const centre=Math.abs(x-ridge)<.01;
      const y=profile(x)+.014;
      link([x,y,-1.89],[x,y,1.89],centre?.053:.019,centre?trim:frame);
    }
    
    for(const s of [-1,1]){
      const z=s*D;
      for(const x of [-1.48,-.559,.559,1.48]){
        if(Math.abs(x-ridge)<.65)continue;
        link([x,E,z],[x,profile(x),z],.026,frame,.026);
      }
      const center=[ridge,E+(H-E)*.405,z+s*.029], radius=variant===2?.237:.268;
      ring(center,radius,.023,trim);
      ring(center,radius*.85,.01,gold);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        const d=[Math.sin(a),Math.cos(a),0],len=radius*(i%2?.56:.858);
        link(center,move(center,d,len),i%2?.009:.015,gold,undefined,.115);
        if(i%2===0)ball(move(center,d,radius*.71),[.018,.049,.012],gold,[0,0,-a],.2);
      }
      ball(center,[.068,.068,.045],0xffdc88,null,night?.45:.05);
      link([ridge,E,z],[ridge,center[1]-radius,z],.016,frame);
      link([ridge,center[1]+radius,z],[ridge,H-.063,z],.016,frame);
      if(variant===1)for(const k of [-.75,-.45,.45,.75]){
        const p=[k*W,profile(k*W)-.077,z];
        link(move(center,dir(center,p),radius),p,.011,trim);
      }
    }
    // Bronze wind pennant on the ridge; the two pins run through its eye.
    const vaneZ=1.379;
    link([ridge,H,vaneZ],[ridge,H+.598,vaneZ],.018,trim);
    ball([ridge,H+.274,vaneZ],[.048,.048,.048],gold);
    ball([ridge,H+.594,vaneZ],[.034,.038,.034],gold);
    link([ridge-.322,H+.43,vaneZ],[ridge+.302,H+.43,vaneZ],.012,gold);
    for(const s of [-1,1]){
      link([ridge-.322,H+.43,vaneZ],[ridge-.21,H+.43+s*.054,vaneZ],.013,gold);
      link([ridge+.175,H+.43,vaneZ],[ridge+.325,H+.43+s*.085,vaneZ],.012,trim);
      link([ridge+.243,H+.43,vaneZ],[ridge+.325,H+.43+s*.085,vaneZ],.013,trim);
    }

    // Crisp refractor optics on an equatorial head. The three legs converge
    // at a single hub with a cross-braced accessory tray beneath it.
    const hub=[-1.071,F+.886,.325];
    for(let j=0;j<3;j++){
      const a=.632+2*PI*j/3,radial=[Math.cos(a),0,Math.sin(a)];
      const foot=move([hub[0],F+.02,hub[2]],radial,.519),knee=move(foot,sub(hub,foot),.43);
      link(foot,hub,.023,0xbf8049);
      for(const s of [-1,1]){
        const shift=[-.028*s*radial[2],0,.028*s*radial[0]];
        link(move(knee,shift),move(hub,shift),.037,0xf2c682,.027);
      }
      link(foot,move(foot,sub(hub,foot),.099),.032,dark);
      link(knee,move(knee,sub(hub,knee),.111),.052,iron);
      link(knee,[hub[0],knee[1],hub[2]],.012,iron);
    }
    link(move(hub,[0,-.491,0]),move(hub,[0,-.456,0]),.166,iron);
    link(move(hub,[0,-.065,0]),move(hub,[0,.067,0]),.109,dark);
    link(hub,move(hub,[0,.138,0]),.071,0xe4ebe1);
    const polar=[0,.773,-.634], axis=move(hub,[0,.218,0]);
    const aim=V(-.482,.866,.097).normalize().toArray();
    const decl=V(...polar).cross(V(...aim)).normalize().toArray();
    const main=move(axis,decl,.236);
    function sleeve(p,d,start,end,r,c,em){link(move(p,d,start),move(p,d,end),r,c,0,em)}
    sleeve(axis,polar,-.09,.177,.082,iron);
    sleeve(axis,polar,-.114,-.061,.091,gold);
    sleeve(axis,polar,.129,.206,.045,dark);
    sleeve(axis,decl,-.382,.228,.016,0xf3d29b);
    sleeve(axis,decl,-.331,-.21,.082,0x263646);
    sleeve(axis,decl,-.348,-.324,.057,gold);
    sleeve(axis,decl,-.093,.175,.071,0xe9efdf);
    sleeve(axis,decl,.109,.168,.082,iron);
    sleeve(main,aim,-.462,.479,.091,0xf8efcf,.046);
    for(const distance of [-.169,.159]){
      sleeve(main,aim,distance-.026,distance+.026,.098,iron);
      sleeve(main,aim,distance-.016,distance+.016,.101,gold);
    }
    sleeve(main,aim,.399,.62,.109,0xeee4ce,.106);
    sleeve(main,aim,.574,.64,.114,iron);
    sleeve(main,aim,.64,.649,.105,gold);
    sleeve(main,aim,.649,.652,.093,0x1b4c67);
    sleeve(main,aim,.652,.654,.078,0x46b1bb,.15);
    sleeve(main,aim,-.533,-.42,.079,iron);
    sleeve(main,aim,-.598,-.489,.039,gold);
    sleeve(main,aim,-.647,-.585,.046,dark);
    const finderDelta=[.116,.061,.047],finder=move(main,finderDelta);
    link(move(main,aim,-.216),move(finder,aim,-.216),.019,iron);
    sleeve(finder,aim,-.369,-.074,.027,0xfff6d1,.032);
    sleeve(finder,aim,-.399,-.344,.031,iron);
    sleeve(finder,aim,-.118,-.074,.033,gold);

    // The warm reading corner stays below the sill line when viewed from sea.
    const cushion=[0x6a9f9c,0x698baf,0xd79c77][variant];
    box([1.23,F+.16,-1.124],[1.814,.314,.811],wood);
    box([1.23,F+.322,-1.124],[1.874,.068,.862],plank[2]);
    box([1.23,F+.57,-1.503],[1.841,.648,.048],wood,[-.13,0,0]);
    box([1.23,F+.572,-1.424],[1.775,.579,.124],cushion,[-.13,0,0]);
    for(const k of [-1,0,1]){
      const x=1.23+k*.595;
      box([x,F+.387,-1.068],[.588,.066,.641],0xedd3a2);
      box([x,F+.404,-.749],[.588,.014,.021],0xfde6ba);
    }
    for(const s of [-1,1]){
      const x=1.23+s*.642;
      ball([x,F+.617,-1.118],[.278,.269,.147],s===1?0xffd16e:0xf3eed6,[-.249,s*-.36,.31*s]);
      ball([x,F+.643,-.985],[.032,.031,.024],gold);
    }
    for(let i=0;i<3;i++){
      box([1.685,F+.423-i*.083,-.746],[.43,.086,.044],i===1?0xffdeb1:0xc05f4c);
    }
    // A small round pedestal and folded chart.
    link([-1.612,F,-1.091],[-1.612,F+.043,-1.091],.238,iron);
    link([-1.612,F,-1.091],[-1.612,F+.365,-1.091],.043,wood);
    link([-1.612,F+.34,-1.091],[-1.612,F+.399,-1.091],.401,plank[2]);
    for(const s of [-1,1])box([-1.487+.087*s,F+.421,-1.042],[.174,.022,.263],0xffefce,[0,0,-.106*s]);
    link([-1.829,F+.399,-1.137],[-1.829,F+.51,-1.137],.051,0xd9efed);
    link([-1.829,F+.51,-1.137],[-1.829,F+.512,-1.137],.042,wood);
    ring([-1.781,F+.462,-1.137],.033,.009,0xe3e6d0);
    // Caged bulbs, brass caps and a tiny reading lamp above the bench.
    for(const [x,y,z,w] of lights){
      const front=z>1, radius=front?.086:(y<1?.077:.107);
      const p=[x,y,z+(front?.273:0)];
      if(y>1)link(move(p,[0,.134,0]),move(p,[0,E-y,0]),.011,dark);
      if(front)link([x,E,z],move(p,[0,E-y,0]),.019,trim);
      else if(y<1){
        sleeve(p,[0,1,0],F+.394-y,F+.42-y,.095,trim);
        sleeve(p,[0,1,0],F+.409-y,-.114,.023,gold);
      }else link([W,E,z],move(p,[0,E-y,0]),.021,frame);
      const lamp=night?0xffd792:0xffffde;
      ball(p,[radius,.13,radius],lamp,null,night?1.59:.04);
      sleeve(p,[0,1,0],.111,.151,radius*.815,trim);
      sleeve(p,[0,1,0],-.139,-.118,radius*.694,trim);
      for(const a of [0,PI/2,PI,3*PI/2]){
        const stem=move(p,[Math.cos(a),0,Math.sin(a)],radius);
        sleeve(stem,[0,1,0],-.116,.112,.006,iron);
      }
      if(night)bloom(g,move(p,[-.062,0,.092]),front?1.172:1.4,.18+w*.21);
    }
    // Low glazed clay pots catch the moon on the two outer corners.
    for(const sign of [-1,1]){
      const c=[2.095*sign,.028,2.063],r=sign===1?.184:.211;
      const clay=sign===1?0xb55d47:0x4c8796;
      sleeve(c,[0,1,0],0,.216,r*.92,clay);
      sleeve(c,[0,1,0],.202,.263,r,clay);
      sleeve(c,[0,1,0],.234,.251,r*1.004,0xf3c677);
      sleeve(c,[0,1,0],.263,.268,r*.885,0x4c403e);
      for(let i=0;i<17;i++){
        const a=i*2.4+sign,r2=r*(.55+.39*Math.sin(1.714*i));
        const h=.277+.165*Math.cos(2.62*i);
        const stem=move(c,[0,.239,0]),top=move(stem,[Math.cos(a)*r2,h,Math.sin(a)*r2]);
        const v=V(...sub(top,stem)).normalize();
        ball(move(stem,sub(top,stem),.5),[.038,h*.593,.042],i%2?0x579973:0x779e60,new T.Quaternion().setFromUnitVectors(up,v));
        if(i%3===0){
          const flower=move(top,[0,.024,0]);
          ball(flower,[.043,.041,.041],sign===1?0xffc187:0xe3dbff,null,night?.102:0);
        }
      }
    }
    const building=finish();
    const sash=new T.Group();
    sash.name='sliding skylight';
    if(variant===2){
      const a=V(-W,E+.084,0),b=V(ridge,H+.084,0),span=a.distanceTo(b);
      const panel=new T.Mesh(new T.PlaneGeometry(span,1.51),glassPane(night));
      panel.rotation.set(-PI/2,0,Math.atan2(H-E,ridge+W),'ZXY');
      panel.position.copy(a).lerp(b,.5);panel.position.z=.755;panel.renderOrder=3;
      sash.add(panel);
      const edgeMaterial=new T.MeshLambertMaterial({color:trim});
      function bar(p,q,w=.057,m=edgeMaterial){
        const rail=new T.Mesh(new T.BoxGeometry(w,q.distanceTo(p),w),m);
        rail.position.lerpVectors(p,q,.5);
        rail.quaternion.setFromUnitVectors(up,q.clone().sub(p).normalize());
        rail.castShadow=true;rail.receiveShadow=true;sash.add(rail);
      }
      const far=p=>p.clone().add(V(0,0,1.51));
      bar(a,b);bar(far(a),far(b));bar(a,far(a));bar(b,far(b));
      // A brass sunburst set in the sliding sash makes the moving edge legible.
      const metal=new T.MeshLambertMaterial({color:gold,emissive:0x7d4a13,emissiveIntensity:.51});
      function star(u,v){return a.clone().lerp(b,.5+u/span).add(V(-.036,.04,.785+v))}
      for(let j=0;j<8;j++){
        const pt=k=>{const r=k%2?.062:.242,angle=k*PI/4;return star(r*Math.sin(angle),r*Math.cos(angle))};
        bar(pt(j),pt(j+1),.023,metal);
      }
      for(const v of [-.728,.728])bar(star(-.042,v),star(.042,v),.111,metal);
      const mid=far(a).lerp(far(b),.47);
      bar(mid,mid.clone().add(V(.11,-.093,0)),.063,new T.MeshLambertMaterial({color:gold}));
      building.add(sash);
      const shade=building.setNight;
      building.setNight=v=>{shade(v);panel.material.uniforms.night.value=v};
    }
    building.roofPanel=sash;
    building.setRoof=function(p){
      const t=Math.max(0,Math.min(1,Number(p)||0));
      this.userData.roof=t;
      sash.position.z=-1.535*t;
      sash.updateMatrixWorld(true);
      return t;
    };
    building.setRoof(0);
    return building;
  };
})();
