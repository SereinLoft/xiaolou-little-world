import {highSky} from './zenith/high.js';
// r169 supplies linearToOutputTexel, but not the inverse transfer in r180.
// Supply it to this instance's sky dome only. Do not change THREE.ShaderChunk.
const transfer = `
vec4 sRGBTransferEOTF(in vec4 v) {
  vec3 color=mix(pow((v.rgb+0.055)/1.055,vec3(2.4)),v.rgb/12.92,lessThanEqual(v.rgb,vec3(0.04045)));
  return vec4(color,v.a);
}
`;
export async function createSky(THREE, location, date) {
  await import('../island/starsky.js');
  const sky=globalThis.Starsky.create(THREE,{seed:1,quality:'high',date,...location});
  if(!THREE.ShaderChunk.colorspace_pars_fragment.includes('sRGBTransferEOTF')) {
    const dome=sky.object3d.getObjectByName('starsky.dome').material;
    dome.fragmentShader=transfer+dome.fragmentShader;
  }
  return sky;
}

// Distant haze, a low tree line and a few lit windows. The stars are drawn by
// Starsky itself, between this background and the transparent roof.
function horizon(T) {
  const material=new T.ShaderMaterial({
    uniforms:{light:{value:1},night:{value:0},painting:{value:null},wind:{value:0}},
    depthTest:true,depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec3 ray;
      void main(){
        vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);
        ray=position;
        gl_Position=p.xyww;
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform float light;
      uniform float night,wind;
      uniform sampler2D painting;
      float hash(vec2 p) {return fract(sin(dot(p,vec2(41.535,37.234)))*4368.702);}
      float noise(vec2 p) {
        vec2 cell=floor(p),b=fract(p);
        b=b*b*(3.-2.*b);
        return mix(mix(hash(cell),hash(cell+vec2(1,0)),b.x),mix(hash(cell+vec2(0,1)),hash(cell+1.),b.x),b.y);
      }
      void main(){
        vec3 d=normalize(ray);
        float alt=max(0.,d.y), empty=1.-light;
        float a=atan(d.z,d.x);
        vec3 base=mix(vec3(.99,.67,.48),vec3(1.,.953,.822),light);
        vec3 upper=mix(vec3(.355,.35,.58),vec3(.365,.705,.864),light);
        vec3 c=mix(base,upper,smoothstep(.005,.69,pow(alt,.75)));
        float sun=pow(max(0.,dot(d,normalize(vec3(.962,.075,.27)))),23.);
        c+=vec3(.13,.125,.10)*sun;
        vec2 uv=d.xz/(.13+alt);
        float wisp=.57*noise(uv*vec2(2.,.46))+.31*noise(uv*vec2(3.,.93))+.12*noise(uv*vec2(8.,1.9));
        c=mix(c,mix(vec3(1.,.74,.57),vec3(1.,.99,.946),light),smoothstep(.54,.82,wisp)*.72);
        float h=d.y;
        float hill=.038+.055*noise(vec2(a*7.,2.))+.011*noise(vec2(a*35.,1.));
        float hillMask=1.-smoothstep(hill-.004,hill+.004,h);
        vec3 farColor=mix(vec3(.55,.454,.526),vec3(.668,.783,.821),light);
        c=mix(c,mix(farColor,vec3(.10,.156,.27),night),hillMask);
        // Roofs across a quiet valley, with tiny uneven rows of light.
        float roofId=floor(a*21.), localX=fract(a*21.);
        float dice=hash(vec2(roofId,18.));
        float eave=.001+dice*.042;
        float roof=eave+.011*(1.-abs(2.*localX-1.));
        if(localX>.22&&localX<.29)roof+=.011;
        if(h<roof) {
          vec3 wall=mix(vec3(.44,.48,.58),vec3(.81,.753,.654),dice);
          if(h>eave-.001)wall*=vec3(.69,.68,.74);
          c=mix(mix(vec3(.46,.36,.405),wall,light*.72),vec3(.056,.102,.196),night);
          vec2 windows=vec2(localX*4.,(eave-h)*81.);
          if(h<eave-.003&&h>-.052){
            float lit=hash(floor(windows)+vec2(roofId*7.,12.));
            vec2 frame=abs(fract(windows)-.5);
            if(frame.x<.21&&frame.y<.243)c+=lit>.57?mix(vec3(.78,.49,.17),vec3(.1,.115,.12),light):vec3(-.036,-.028,-.034);
          }
        }
        // Overlapping copses soften the lower edge of the houses.
        float grove=-.046+.037*noise(vec2(a*19.,31.))+.022*noise(vec2(a*71.,50.));
        float nearest=-.123+.061*noise(vec2(a*8.,3.))+.023*noise(vec2(a*59.,72.));
        vec3 trees=mix(vec3(.211,.251,.34),vec3(.39,.545,.475),light);
        float ink=noise(vec2(a*44.,h*76.))*.028;
        c=mix(c,mix(trees+ink,vec3(.057,.102,.15)+ink,night),1.-smoothstep(grove-.002,grove+.002,h));
        c=mix(c,mix(trees*.8+ink,vec3(.038,.066,.133)+ink,night),1.-smoothstep(nearest-.002,nearest+.002,h));
        c+=.003*(hash(gl_FragCoord.xy)-.5);
        if(night<.98&&alt>.13){
           vec2 uv=vec2(.5)+.511*vec2(dot(d.xz,vec2(-.30,-.954)),dot(d.xz,vec2(.954,-.30)));
           uv.x+=.019*sin(wind*.075+uv.y);
           vec3 brush=texture2D(painting,uv).rgb;
           c=mix(c,brush*(.814+.285*brush),smoothstep(.13,.51,alt));
        }
        float solid=max(hillMask,step(h,roof));
        gl_FragColor=vec4(c,mix(1.,solid,night));
      }`,
    side:T.BackSide,transparent:true,forceSinglePass:true
  });
  const dome=new T.Mesh(new T.SphereGeometry(20,32,20),material);
  dome.name='Pavilion horizon';dome.frustumCulled=false;dome.renderOrder=-7600;
  dome.visible=false;dome.userData.ignoreRoomPick=true;
  return dome;
}
export function observingSky(THREE,world,location,requestFrame) {
  const skies=new Map();
  let sky,loading,disposed=false,back,active=false,pendingStar,lines=true;
  function detach(){
    if(sky)sky.object3d.visible=false;
    if(back)back.visible=false;
    active=false;
  }
  return {
    streak(camera){
      pendingStar=camera.getWorldDirection(new THREE.Vector3());
      requestFrame();
    },
    trace(show){lines=show;if(sky)sky.setLines(lines);},
    get flying(){return (sky?.meteorState?.length??0)>0},
    update(camera,now,sun) {
      if(!sun){if(active)detach();return;}
      if(!back){back=horizon(THREE);world.add(back);}
      active=true;
      back.visible=true;back.position.copy(camera.position);
      back.material.uniforms.light.value=sun.daylight;
      back.material.uniforms.night.value=sun.stars;
      if(sun.period!=='night'){
        if(!skies.has(sun.period))skies.set(sun.period,highSky(THREE,sun.period==='dusk'));
        back.material.uniforms.painting.value=skies.get(sun.period);
        back.material.uniforms.wind.value=performance.now()*.001;
      }
      if(!sun.stars){if(sky)sky.object3d.visible=false;return;}
      if(!sky&&!loading) {
        loading=createSky(THREE,location,now).then(result=>{
          if(disposed){result.dispose();return;}
          sky=result;
          sky.setLines(lines);
          sky.setMoonDirection([-.39,.90,.09]);
          sky.object3d.visible=false;
          world.add(sky.object3d);requestFrame();
        }).catch(()=>{loading=null;console.warn('星空暂时没有载入。');});
      }
      if(sky) {
        sky.object3d.visible=true;
        sky.update(now,performance.now()/1000);
        if(pendingStar){sky.meteor(pendingStar);pendingStar=null}
        sky.setOpacity(1); // The horizon blends this view in after sunset.
      }
    },
    dispose() {
      disposed=true;
      for(const value of skies.values())value.dispose();
      if(sky){sky.object3d.removeFromParent();sky.dispose();}
      if(back){back.removeFromParent();back.geometry.dispose();back.material.dispose();}
    }
  };
}
