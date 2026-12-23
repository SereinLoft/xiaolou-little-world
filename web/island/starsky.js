// Standalone sidereal skydome. Equatorial frame: +X at the equinox, +Z at the NCP.
// Local frame: east +X, north -Z, zenith +Y. Longitudes are east-positive.
(() => {
  'use strict';
  const PI=Math.PI, TAU=2*PI, RAD=PI/180, DAY=86400000;
  const {sin,cos,asin,atan2,hypot,abs,min,max,sqrt,exp,floor}=Math;
  const clamp=(t,a=0,b=1)=>min(b,max(a,t)), wrap=(a,n=360)=>a-n*floor(a/n);
  const degSin=x=>sin(x*RAD);
  function generator(seed) {
    let x=2166136261;
    for(const c of String(seed)) x=Math.imul(x^c.charCodeAt(0),16777619);
    return ()=>{
      x=(x+0x6d2b79f5)|0;
      let t=Math.imul(x^(x>>>15),1|x);
      t^=t+Math.imul(t^(t>>>7),61|t);
      return ((t^(t>>>14))>>>0)/4294967296;
    };
  }

  // J2000.0. Hours of right ascension, degrees of declination, approximate
  // visual magnitude and a display colour temperature (K). The diagrams
  // are asterisms, not IAU boundaries. Component pairs are unresolved.
  const catalog=Object.create(null), byStar=Object.create(null);
  function diagram(id,name,table,chains) {
    const stars=table.map(([id,ra,dec,mag,temperature])=>{
      const star=Object.freeze({id,ra,dec,mag,temperature});
      byStar[id]=star; return star;
    });
    const paths=chains.map(path=>Object.freeze(path));
    catalog[id]=Object.freeze({name,stars:Object.freeze(stars),paths:Object.freeze(paths)});
  }
  diagram('orion','猎户座',[
    ['betelgeuse',5.91953,7.4071,.50,3500],['bellatrix',5.41885,6.3497,1.64,21000],
    ['mintaka',5.53345,-.2991,2.23,29000],['alnilam',5.60356,-1.2019,1.69,27000],
    ['alnitak',5.67931,-1.9426,1.74,30000],['saiph',5.79594,-9.6696,2.07,25000],
    ['rigel',5.24230,-8.2016,.13,12000],['meissa',5.58563,9.9342,3.39,30000],
    ['hatsya',5.59055,-5.9099,2.77,31000]
  ],[[0,7,1,2,3,4,0],[1,0],[2,6,5,4],[3,8]]);
  diagram('cassiopeia','仙后座',[
    ['caph',.15289,59.1498,2.28,7000],['schedar',.67512,56.5373,2.24,4500],
    ['gamma-cas',.94514,60.7167,2.15,25000],['ruchbah',1.43026,60.2353,2.68,8600],
    ['segin',1.90658,63.6701,3.35,15000]
  ],[[0,1,2,3,4]]);
  diagram('dipper','北斗七星',[
    ['dubhe',11.06213,61.7508,1.79,4700],['merak',11.03068,56.3824,2.37,9600],
    ['phecda',11.89717,53.6948,2.44,9400],['megrez',12.25711,57.0326,3.31,8600],
    ['alioth',12.90049,55.9598,1.76,9100],['mizar',13.39875,54.9254,2.23,9000],
    ['alkaid',13.79234,49.3133,1.85,16000]
  ],[[0,1,2,3,0],[3,4,5,6]]);
  diagram('cygnus','天鹅座',[
    ['deneb',20.69053,45.2803,1.25,8500],['sadr',20.37047,40.2567,2.23,6100],
    ['eta-cyg',19.93844,35.0834,3.89,4700],['albireo',19.51202,27.9597,3.05,4300],
    ['gienah-cyg',20.77018,33.9703,2.46,4700],['delta-cyg',19.74957,45.1308,2.87,10100],
    ['zeta-cyg',21.21561,30.2269,3.20,5100],['iota-cyg',19.49510,51.7298,3.79,8200]
  ],[[0,1,2,3],[6,4,1,5,7]]);
  diagram('lyra','天琴座',[
    ['vega',18.61565,38.7837,.03,9600],['zeta-lyr',18.74621,37.6051,4.36,8000],
    ['sheliak',18.83467,33.3627,3.52,13000],['sulafat',18.98239,32.6896,3.25,9800],
    ['delta2-lyr',18.90841,36.8986,4.30,3700],['epsilon-lyr',18.73997,39.6723,4.63,8300]
  ],[[0,1,2,3,4,1],[1,5,0]]);
  diagram('aquila','天鹰座',[
    ['altair',19.84639,8.8683,.76,7600],['tarazed',19.77099,10.6133,2.72,4100],
    ['alshain',19.92189,6.4068,3.71,5100],['delta-aql',19.42497,3.1148,3.36,7000],
    ['okab',19.09017,13.8635,2.99,9400],['theta-aql',20.18841,-.8215,3.24,10900],
    ['al-thalimain',19.10415,-4.8826,3.43,7100],['eta-aql',19.87455,1.0057,3.90,5800]
  ],[[1,0,2],[0,3,6],[4,3,7,5],[4,1],[2,5]]);
  diagram('taurus','金牛座',[
    ['aldebaran',4.59868,16.5093,.86,3900],['ain',4.47694,19.1804,3.53,4900],
    ['hyadum-i',4.32989,15.6276,3.65,4900],['hyadum-ii',4.38225,17.5425,3.76,5000],
    ['theta2-tau',4.47769,15.8710,3.40,7900],['elnath',5.43820,28.6075,1.65,13800],
    ['tianguan',5.62741,21.1426,3.01,22000],['lambda-tau',4.01134,12.4904,3.41,19000]
  ],[[5,1,3,2,4,0,6],[2,7]]);
  diagram('pleiades','昴星团',[
    ['alcyone',3.79141,24.1051,2.87,12500],['atlas',3.81937,24.0534,3.63,12600],
    ['electra',3.74793,24.1133,3.70,13500],['maia',3.76378,24.3677,3.87,12600],
    ['merope',3.77210,23.9485,4.18,14000],['taygeta',3.75347,24.4673,4.30,14400],
    ['pleione',3.81978,24.1367,5.05,12600],['celaeno',3.74673,24.2895,5.45,12400],
    ['asterope',3.76512,24.5545,5.76,13500]
  ],[[6,1,0,4,2,7,3,0],[3,5,8]]);
  diagram('gemini','双子座',[
    ['castor',7.57667,31.8883,1.58,10300],['pollux',7.75526,28.0262,1.14,4600],
    ['mebsuta',6.73220,25.1311,3.06,4400],['tejat',6.38267,22.5136,2.88,3700],
    ['propus',6.24796,22.5068,3.31,3600],['wasat',7.33538,21.9823,3.53,6900],
    ['mekbuda',7.06848,20.5703,3.79,5300],['alhena',6.62853,16.3993,1.93,9200],
    ['tau-gem',7.18566,30.2452,4.39,4450],['kappa-gem',7.74079,24.3981,3.57,5000]
  ],[[0,8,2,3,4],[1,9,5,6,7],[8,9],[2,5]]);
  diagram('leo','狮子座',[
    ['regulus',10.13953,11.9672,1.36,12300],['eta-leo',10.12221,16.7627,3.49,9500],
    ['algieba',10.33287,19.8415,2.01,4500],['adhafera',10.27817,23.4173,3.44,6800],
    ['rasalas',9.87940,26.0069,3.88,4500],['algenubi',9.76419,23.7743,2.98,5200],
    ['zosma',11.23514,20.5237,2.56,8400],['chertan',11.23733,15.4296,3.34,9300],
    ['denebola',11.81766,14.5721,2.14,8500]
  ],[[0,1,2,3,4,5],[2,6,8,7,0],[6,7]]);
  diagram('ursa-minor','小熊座',[
    ['polaris',2.53030,89.2641,1.98,6000],['yildun',17.53692,86.5865,4.35,9900],
    ['epsilon-umi',16.76616,82.0373,4.23,5100],['zeta-umi',15.73430,77.7945,4.32,8700],
    ['eta-umi',16.29175,75.7553,4.95,7400],['pherkad',15.34548,71.8340,3.00,8300],
    ['kochab',14.84511,74.1555,2.08,4100]
  ],[[0,1,2,3,4,5,6,3]]);
  diagram('andromeda','仙女座',[
    ['alpheratz',.13979,29.0904,2.06,13700],['delta-and',.65546,30.8610,3.28,4300],
    ['mirach',1.16220,35.6206,2.05,3800],['almach',2.06498,42.3297,2.10,4400],
    ['mu-and',.94589,38.4993,3.87,8100],['nu-and',.83023,41.0789,4.53,12300],
    ['51-and',1.63321,48.6282,3.57,4400]
  ],[[0,1,2,3],[2,4,5,6]]);
  diagram('perseus','英仙座',[
    ['mirfak',3.40538,49.8612,1.79,6300],['algol',3.13615,40.9557,2.12,13000],
    ['gamma-per',3.07994,53.5064,2.93,5200],['eta-per',2.84494,55.8955,3.76,4100],
    ['delta-per',3.71541,47.7876,3.01,17000],['epsilon-per',3.96423,40.0102,2.89,26000],
    ['atik',3.73865,32.2882,3.83,21000],['menkib',3.98275,35.7910,4.04,32000],
    ['gorgonea-tertia',3.08627,38.8403,3.39,3500]
  ],[[3,2,0,4,5,7,6],[0,1,8]]);
  diagram('crux','南十字座',[
    ['acrux',12.44330,-63.0991,.76,26000],['gacrux',12.51943,-57.1132,1.63,3600],
    ['mimosa',12.79535,-59.6888,1.25,27000],['imai',12.25242,-58.7489,2.79,22000]
  ],[[0,1],[2,3]]);
  diagram('centaurus','半人马座',[
    ['rigil-kentaurus',14.66014,-60.8339,-.27,5790],['hadar',14.06373,-60.3730,.61,25000],
    ['epsilon-cen',13.66480,-53.4664,2.30,24000],['zeta-cen',13.92567,-47.2883,2.55,23000],
    ['menkent',14.11137,-36.3700,2.06,4800],['iota-cen',13.34335,-36.7123,2.75,9100],
    ['muhlifain',12.69200,-48.9599,2.17,9400],['delta-cen',12.13931,-50.7224,2.58,23000],
    ['eta-cen',14.59179,-42.1578,2.32,19000]
  ],[[0,1,2,3,8,4,5,3],[2,6,7]]);
  Object.freeze(catalog);
  const ids=Object.freeze(Object.keys(catalog));
  const targets=Object.freeze(['moon','pleiades','orion','jupiter','saturn','lighthouse','boat','gull']);
  const aliases={ursaMajor:'dipper','ursa-major':'dipper',ursaMinor:'ursa-minor',bigDipper:'dipper',
    milkyWay:'milkyway','milky-way':'milkyway','orion-nebula':'orion',m42:'orion',m45:'pleiades',
    seagull:'gull','harbor-lighthouse':'lighthouse',shiranami:'boat',ferry:'boat'};
  const normalizeId=id=>aliases[id]||id;

  const j2000=date=>+date/DAY-10957.5;
  function sidereal(date,lon=0) {
    const d=j2000(date), t=d/36525;
    return wrap(280.46061837+360.98564736629*d+.000387933*t*t-t*t*t/38710000+lon);
  }
  function phaseAt(date) {
    // Low-order periodic terms in the solar and lunar longitudes.
    // Phase is ecliptic elongation, not an iterated average month.
    const d=j2000(date), t=d/36525;
    const L=wrap(218.3164477+13.17639648*d-.0015786*t*t);
    const S=wrap(280.46646+.98564736*d+.0003032*t*t);
    const D=wrap(297.8501921+12.19074912*d-.0018819*t*t);
    const M=wrap(357.5291092+.98560028*d-.0001536*t*t);
    const P=wrap(134.9633964+13.06499295*d+.0087414*t*t);
    const F=wrap(93.2720950+13.22935024*d-.0036539*t*t);
    const solar=S+(1.914602-.004817*t)*degSin(M)+.019993*degSin(2*M)+.000289*degSin(3*M);
    const lunar=L+6.288774*degSin(P)+1.274027*degSin(2*D-P)+.658314*degSin(2*D)
      +.213618*degSin(2*P)-.185116*degSin(M)-.114332*degSin(2*F)
      +.058793*degSin(2*D-2*P)+.057066*degSin(2*D-M-P)+.053322*degSin(2*D+P)
      +.045758*degSin(2*D-M)-.040923*degSin(M-P)-.034720*degSin(D)
      -.030383*degSin(M+P)+.015327*degSin(2*D-2*F)-.012528*degSin(P+2*F)
      +.01098*degSin(P-2*F)+.010675*degSin(4*D-P)+.010034*degSin(3*P)
      +.008548*degSin(4*D-2*P)-.007888*degSin(2*D+M-P);
    const angle=wrap(lunar-solar);
    return {angle,fraction:(1-cos(angle*RAD))*.5,waxing:angle<180,age:angle*29.530588853/360};
  }


  // A seamless strip in Galactic longitude with a winding central dust lane.
  // Bake once, then sample one trilinear texture per sky pixel near the plane.
  function bandData(seed,small) {
    const rand=generator('band:'+seed), W=small?1280:2560, H=W*5/32;
    const tile=new Uint8Array(4096*256), out=new Uint8Array(W*H*4);
    for(let i=0;i<tile.length;i++) tile[i]=rand()*256;
    function field(x,y,n) {
      x*=n; y*=n;
      const i=floor(x), j=floor(y), a=i&(n-1), b=(i+1)&(n-1), p=(j&255)<<12, q=((j+1)&255)<<12;
      x-=i; y-=j; x*=x*(3-2*x); y*=y*(3-2*y);
      return ((tile[p+a]*(1-x)+tile[p+b]*x)*(1-y)+(tile[q+a]*(1-x)+tile[q+b]*x)*y)/127.5-1;
    }
    function fbm(x,y) {
      return .55*field(x,y,64)+.335*field(x,y+.72,128)+.21*field(x,y+.56,256)
        +.145*field(x,y+.18,512)+.115*field(x,y+.1,1024)+.081*field(x,y,2048);
    }
    const pack=v=>clamp(42+1.35*v,0,255);
    for(let i=0;i<W;i++) {
      const u=(i+.5)/W;
      const bulge=exp(-(((u-.5)*14)**2));
      const knot=.76+.24*field(u,.13,16)+.48*bulge;
      for(let j=0;j<H;j++) {
        const p=4*(j*W+i), a=((j+.5)/H-.5)*.96, v=a/TAU+.058;
        const curl=.034*field(u,v,32)+.014*field(u,v+.11,64)+.008*field(u,v,128);
        const d=a+curl, dust=fbm(u+curl*.02,v), mist=fbm(u+dust*.002,v+.532+dust*.003);
        const broad=exp(-((4.8*d)**2)), core=exp(-(((d-.018*mist)*13)**2));
        const lane=exp(-(((d-.012+.031*dust+.014*mist)*44)**2))*(.73-.26*dust);
        const knots=max(0,.65+.72*mist+.85*dust+.28*field(u,v+.24,512));
        const cloud=(.83*core+.17*broad)*(.28+knots*knots)*knot;
        const lit=cloud*(1-.88*lane), haze=broad*(.43+.24*mist+.15*dust);
        const ice=.5+.5*field(u,v-.25,32);
        const flecks=cloud*(rand()**9)*36;
        const rim=exp(-(((d+.044+.016*mist)*29)**2));
        out[p]=pack(43*haze+lit*(42-22*ice+12*bulge)+9*rim-12*lane+flecks);
        out[p+1]=pack(46*haze+lit*(36+8*ice)+11*rim-18*lane+flecks);
        out[p+2]=pack(83*haze+lit*(52+8*ice)+14*rim-19*lane+flecks);
        out[p+3]=255;
      }
    }
    return {width:W,height:H,data:out};
  }

  // Hand-placed near-side maria and ray craters on a fine granular relief.
  // RGB encodes albedo and two signed components of the relief normal.
  function moonData() {
    const W=512, R=W/2, rand=generator('luna'), out=new Uint8Array(W*W*4);
    const table=new Float32Array(65536);
    for(let i=0;i<table.length;i++) table[i]=rand()-.5;
    function grain(x,y) {
      const i=floor(x), j=floor(y), a=i&255, b=(i+1)&255, p=(j&255)<<8, q=((j+1)&255)<<8;
      x-=i; y-=j; x*=x*(3-2*x); y*=y*(3-2*y);
      return (table[p+a]*(1-x)+table[p+b]*x)*(1-y)+(table[q+a]*(1-x)+table[q+b]*x)*y;
    }
    const seas=[[-.25,.5,.34,.30],[-.65,.29,.31,.37],[-.51,.04,.26,.24],[-.77,-.16,.11,.19],
      [-.26,-.33,.23,.17],[-.56,-.39,.12,.12],[.26,.44,.226,.19],[.46,.13,.193,.185],
      [.77,.28,.107,.135],[.716,-.092,.125,.18],[.53,-.24,.102,.107],[.071,.73,.39,.054]];
    for(let j=0;j<W;j++) for(let i=0;i<W;i++) {
      const p=(j*W+i)*4,x=(i+.5)/R-1,y=(j+.5)/R-1;
      const g0=grain(x*7,y*7),g1=grain(x*13,y*13),g2=grain(x*32,y*32),g3=grain(x*87,y*87),g4=grain(x*199,y*199);
      const delta=.39*g0+.29*g1+.23*g2+.16*g3+.15*g4;
      let m=0;
      for(const [sx,sy,rx,ry] of seas) {
        const d=((x-sx)/rx)**2+((y-sy)/ry)**2;
        m=max(m,clamp((1+delta-d)*5));
      }
      out[p]=clamp(225+delta*95+g4*32-g2*13+17*(rand()-.5)-m*(61+g1*48),80,255);
      out[p+1]=128+rand()*8-4; out[p+2]=128+rand()*8-4; out[p+3]=255;
    }
    function crater(x,y,r,rays=false) {
      const reach=r*(rays?16:1.25);
      for(let j=max(0,floor(y-reach));j<min(W,y+reach+1);j++) {
        for(let i=max(0,floor(x-reach));i<min(W,x+reach+1);i++) {
          const p=(j*W+i)*4, u=(i-x)/r,v=(j-y)/r,d=sqrt(u*u+v*v);
          if(d<1.18) {
            const rim=clamp(1-abs(d-.92)*6);
            out[p]=clamp(out[p]+rim*60-(d<.85?25:0)+max(0,1-d*3)*51,0,255);
            out[p+1]=clamp(128+u*82*(1-rim*1.85),0,255);out[p+2]=clamp(128+v*82*(1-rim*1.85),0,255);
          } else if(rays) {
            const a=atan2(v,u), ray=abs(sin(17*a+3*sin(7*a)))*abs(sin(9*a+4*cos(5*a)));
            const light=clamp(1-ray*(3+d))*clamp(.95-d/16);
            out[p]=min(255,out[p]+light*(27+rand()*36));
          }
        }
      }
    }
    for(let i=0;i<4000;i++) {
      const x=rand()*W,y=rand()*W,r=.6+rand()**7*5.1;
      if(out[(floor(y)*W+floor(x))*4]>183 || rand()<.15) crater(x,y,r);
    }
    for(const [x,y,r,rays] of [[-.14,-.68,.039,true],[-.32,.16,.045,true],[-.22,.84,.045],
      [-.18,-.84,.068],[-.71,.42,.031,true],[.17,-.48,.044],[.67,.15,.036],[.06,-.14,.042]])
      crater((x+1)*R,(y+1)*R,r*R,rays);
    return {width:W,height:W,data:out};
  }

  const domeVertex=`
    varying vec3 ray;
    void main(){
      vec2 uvScreen=(position.xy+projectionMatrix[2].xy)/vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
      ray=vec3(uvScreen,-1.)*mat3(viewMatrix);
      gl_Position=vec4(position.xy,1.,1.);
    }
  `;
  const domeFragment=`
    uniform mat3 equator;
    uniform sampler2D galaxy, lunarAtlas;
    uniform vec3 lunarDir, lunarRight, lunarUp, sunBearing;
    uniform vec3 head, tail;
    uniform vec2 trail;
    uniform float opacitySky, lunarRadius;
    varying vec3 ray;
    float square(float f) { return f*f; }
    void main(){
      vec3 d=normalize(ray);
      float t=clamp(1.-1.58*d.y,0.,1.);
      float t2=t*t,t4=t2*t2;
      vec3 c=vec3(10.,18.,53.)+t*vec3(20.,36.,76.)+t2*vec3(16.,69.,55.)+
        t4*vec3(46.,61.,25.)+t4*t4*vec3(27.,0.,0.);
      c+=vec3(18.,1.,22.)*exp(-square(4.*(t-.43)))*(.5+.5*sin(4.*d.x+2.*d.z));
      c+=vec3(18.,5.,3.)*exp(-square(17.*(t-.932)));
      c*=mix(vec3(.15,.23,.32),vec3(1.),smoothstep(-.15,0.,d.y));

      // ICRS to Galactic coordinates (basis vectors in columns).
      mat3 gal=mat3(-.0548755604,.4941094279,-.867666149,
                    -.8734370902,-.4448296300,-.1980763734,
                    -.4838350155,.7469822445,.4559837762);
      vec3 g=gal*(d*equator);
      float pix=length(dFdy(d));
      if(abs(g.z)<.48 && d.y>0.){
        vec2 uv=vec2(.5+atan(g.y,g.x)*.159154943,.5+g.z/.96);
        float level=max(0.,log2(float(textureSize(galaxy,0).x)*pix*.159154943));
        vec3 cloud=(textureLod(galaxy,uv,level).rgb*255.-42.)/1.35;
        c+=cloud*smoothstep(.0,.143,d.y)*(1.-smoothstep(.35,.475,abs(g.z)));
      }
      float sunSide=dot(lunarDir,d);
      if(sunSide>.9 && sunBearing.z>-.92387953){
        vec2 uv=vec2(dot(d,lunarRight),dot(d,lunarUp))/lunarRadius;
        float r2=dot(uv,uv),r=sqrt(r2),aa=max(.0005,pix/lunarRadius);
        float litSide=.5+.5*sunBearing.z;
        c+=(vec3(19.,23.,38.)*exp(-r2*.035)+vec3(38.,43.,53.)*exp(-r2*.16)
          +vec3(56.,52.,41.)*exp(-r2*.49))*(.57+.68*sqrt(litSide));
        if(r<1.+aa) {
          vec3 map=textureLod(lunarAtlas,.5+.5*uv,max(0.,log2(256.*aa))).rgb;
          vec3 N=normalize(vec3(uv,sqrt(max(1.-r2,.0)))+vec3((map.gb-.5)*.31,0.));
          float incidence=dot(sunBearing,N);
          float light=smoothstep(-.015,.034+aa,incidence);
          vec3 dark=vec3(55.,89.,144.)*(.70+.30*map.r);
          vec3 lit=vec3(255.,251.,220.)*(.43+.69*map.r)*(.87+.16*sqrt(max(incidence,0.)));
          c=mix(c,mix(dark,lit,light),1.-smoothstep(1.-.58*aa,1.+.58*aa,r));
        }
      }
      if(trail.y>0. && dot(d,head)>.85){
        vec2 q=vec2(dot(d,tail),dot(d,cross(tail,head)));
        float wide=max(.00095,pix*.83);
        float k=1.-smoothstep(0.,trail.x,max(q.x,0.));
        float a=exp(-square(q.y/wide))*k*(1.-smoothstep(-wide,wide,-q.x));
        float haze=exp(-square(q.y/(4.5*wide)))*k*k*smoothstep(-wide,wide,q.x);
        float r2=dot(q,q)/(wide*wide);
        c+=trail.y*(vec3(222.,240.,247.)*a+vec3(16.,24.,39.)*haze+
          vec3(220.,228.,225.)*exp(-.24*r2)+vec3(45.,61.,89.)*exp(-.016*r2));
      }
      // Mild, stationary dither avoids posterisation after output conversion.
      c+=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
      gl_FragColor=sRGBTransferEOTF(vec4(clamp(c/255.,0.,1.),opacitySky));
      #include <colorspace_fragment>
    }
  `;
  const pointsVertex=`
    uniform mat3 equator;
    uniform float tickSky,opacitySky,lunarRadius;
    uniform vec2 viewportSky;
    uniform vec3 lunarDir;
    attribute vec3 tint;
    attribute vec4 spark;
    varying vec3 glow;
    varying vec2 halo;
    void main(){
      vec3 d=equator*position;
      vec3 local=mat3(viewMatrix)*d;
      if(d.y<0. || local.z>=0. || dot(d,lunarDir)>1.-.53*lunarRadius*lunarRadius){
        gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;
      }
      vec4 p=projectionMatrix*vec4(local,0.);
      gl_Position=p.xyww;
      float zoom=clamp(pow(projectionMatrix[1][1]*.52,.26),.78,2.9);
      float scale=clamp(viewportSky.y/1080.,.45,3.8);
      float r=max(.55,spark.x*scale*zoom);
      float span=mix(3.6,14.,spark.w);
      gl_PointSize=ceil(span*r);
      halo=vec2(gl_PointSize/r,spark.w);
      float twinkle=.922+.075*sin(tickSky*floor(280.+fract(spark.z)*366.)*.005+spark.z);
      glow=tint*twinkle*spark.y*opacitySky*smoothstep(.0,.112,d.y);
    }
  `;
  const pointsFragment=`
    varying vec3 glow;
    varying vec2 halo;
    void main(){
      vec2 p=abs((gl_PointCoord-.5)*halo.x);
      float r2=dot(p,p);
      float L=exp(-1.63*r2);
      if(halo.y>0.) {
        float spike=exp(-(p.x*p.y*1.85+.63*p.x+.46*p.y));
        L+=halo.y*(.095*exp(-.109*r2)+.35*spike)*(1.-smoothstep(4.,6.8,max(p.x,p.y)));
      }
      gl_FragColor=vec4(glow*L,1.);
      #include <colorspace_fragment>
    }
  `;
  // Extrude antialiased strips in screen pixels. Hardware lines can be hard
  // one-pixel staircases and have no consistent width across devices.
  const lineVertex=`
    uniform vec2 viewportSky;
    uniform mat3 equator;
    uniform float whichLine;
    attribute vec3 endpoint;
    attribute vec3 offsetSky;
    varying float sideSky,heightSky;
    void main(){
      vec3 a=equator*position,b=equator*endpoint;
      vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*a,0.);
      vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*b,0.);
      if((whichLine>=0. && abs(whichLine-offsetSky.z)>.1) || p.w<.001 || q.w<.001){
        gl_Position=vec4(2.,2.,2.,1.);return;
      }
      float edge=offsetSky.x;
      vec2 r=p.xy/p.w,s=q.xy/q.w;
      vec2 axis=(s-r)*viewportSky;
      vec2 normal=normalize(vec2(-axis.y,axis.x));
      sideSky=offsetSky.y;
      heightSky=mix(a.y,b.y,edge);
      vec2 shift=normal*sideSky*4.*max(1.,viewportSky.y/1080.)/viewportSky;
      gl_Position=vec4(mix(r,s,edge)+shift,1.,1.);
    }
  `;
  const lineFragment=`
    uniform float opacitySky;
    varying float sideSky,heightSky;
    void main(){
      float a=(1.-smoothstep(.0,.59,abs(sideSky)))*smoothstep(.0,.09,heightSky);
      gl_FragColor=vec4(.46,.79,1.,a*.49*opacitySky);
      #include <colorspace_fragment>
    }
  `;


  function create(T,options={}) {
    const {seed=1,quality='high'}=options,small=quality==='low'||quality===0;
    const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), uniform=value=>({value});
    const eq=(hours,degrees)=>{
      const A=hours*15*RAD,D=degrees*RAD;
      return V(cos(A)*cos(D),sin(A)*cos(D),sin(D));
    };
    const eastNorth=(az,alt)=>V(sin(az)*cos(alt),sin(alt),-cos(az)*cos(alt));
    const altitude=v=>asin(clamp(v.y,-1,1))/RAD;
    const up=V(0,1,0), random=generator('sky:'+seed);
    function makeTexture(src) {
      const t=new T.DataTexture(src.data,src.width,src.height,T.RGBAFormat,T.UnsignedByteType);
      t.generateMipmaps=true; t.minFilter=T.LinearMipmapLinearFilter; t.magFilter=T.LinearFilter;
      t.needsUpdate=true; return t;
    }
    const lunarImage=moonData(), moonMap=makeTexture(lunarImage);
    const band=makeTexture(bandData(seed,small)); band.wrapS=T.RepeatWrapping;
    const object3d=new T.Group(); object3d.name='starsky'; object3d.renderOrder=-8000;
    const chart=new T.Matrix3(), moon=V(), right=V(), north=V(), bearing=V(), meteorHead=V(), meteorTrail=V();
    const U={
      equator:uniform(chart),galaxy:uniform(band),lunarAtlas:uniform(moonMap),
      viewportSky:uniform(new T.Vector2(1920,1080)), opacitySky:uniform(1), tickSky:uniform(0),
      lunarDir:uniform(moon),lunarRight:uniform(right),lunarUp:uniform(north),sunBearing:uniform(bearing),
      lunarRadius:uniform(.025),head:uniform(meteorHead),tail:uniform(meteorTrail),
      trail:uniform(new T.Vector2(0,0)),whichLine:uniform(-1)
    };
    const viewport=new T.Vector4();
    function drawPart(name,type,attributes,vs,fs,add=false) {
      const mat=new T.ShaderMaterial({
        uniforms:U,vertexShader:vs,fragmentShader:fs,depthTest:true,depthWrite:false,
        transparent:true,side:T.DoubleSide,forceSinglePass:true,toneMapped:false,
        blending:T.CustomBlending,blendSrc:add?T.OneFactor:T.SrcAlphaFactor,
        blendDst:add?T.OneFactor:T.OneMinusSrcAlphaFactor,blendSrcAlpha:name==='dome'?T.OneFactor:T.ZeroFactor,
        blendDstAlpha:name==='dome'?T.OneMinusSrcAlphaFactor:T.OneFactor
      });
      const g=new T.BufferGeometry();
      for(const [key,array] of Object.entries(attributes)) {
        g.setAttribute(key,new T.Float32BufferAttribute(array,key==='spark'?4:3));
      }
      const obj=new type(g,mat);
      obj.name='starsky.'+name; obj.renderOrder=-8000+object3d.children.length;
      obj.frustumCulled=false; obj.raycast=()=>{};
      object3d.add(obj); return obj;
    }
    const dome=drawPart('dome',T.Mesh,{position:[-1,-1,0,3,-1,0,-1,3,0]},domeVertex,domeFragment);
    dome.onBeforeRender=renderer=>{
      renderer.getCurrentViewport(viewport);
      U.viewportSky.value.set(viewport.z,viewport.w);
    };
    const pointAttr={position:[],tint:[],spark:[]}, lineAttr={position:[],endpoint:[],offsetSky:[]};
    const galactic=new T.Matrix3().set(
      -.0548755604,-.8734370902,-.4838350155,
      .4941094279,-.4448296300,.7469822445,
      -.867666149,-.1980763734,.4559837762).transpose();
    function addStar(v,r,brightness,temperature,halo) {
      const heat=clamp((temperature-6000)/7900),amber=clamp((6000-temperature)/2600);
      pointAttr.position.push(v.x,v.y,v.z);
      pointAttr.tint.push(1-.47*heat,1-.21*heat-.45*amber,1-.74*amber);
      pointAttr.spark.push(r,brightness,random()*128,halo);
    }
    const size=small?13500:29000, dust=small?10500:28000;
    for(let i=0;i<size+dust;i++) {
      const a=random()*TAU;
      if(i<size) {
        const b=random()*2-1, s=sqrt(1-b*b), z=random()**6.8;
        const v=clamp((z-.795)/.21), flare=v*v*(3-2*v);
        addStar(V(cos(a)*s,sin(a)*s,b),.53+z*.874+flare*1.26,.038+random()*.083+.333*z+.58*flare,
          3350+random()**1.4*12800,z>.795?.34+.51*flare:0);
      } else {
        const b=(random()+random()+random()-1.5)*.17,s=sqrt(1-b*b);
        addStar(V(cos(a)*s,sin(a)*s,b).applyMatrix3(galactic),.46+random()*.41,
          .022+random()*.108,3900+random()*10900,0);
      }
    }
    const coords=Object.create(null), diagrams=Object.create(null);
    for(const [i,id] of ids.entries()) {
      const {stars,paths}=catalog[id];
      const points=stars.map(({id,ra,dec,mag,temperature})=>{
        const p=eq(ra,dec);
        const b=clamp((5.8-mag)/5.8);
        addStar(p,1.49+b*1.75,.76+b*1.12,temperature,.55+.45*b);
        coords[id]=p; return p;
      });
      for(const path of paths) for(let j=1;j<path.length;j++) {
        const a=points[path[j-1]], b=points[path[j]];
        for(const [u,v] of [[0,-1],[1,-1],[1,1],[0,-1],[1,1],[0,1]]) {
          lineAttr.position.push(a.x,a.y,a.z);
          lineAttr.endpoint.push(b.x,b.y,b.z);
          lineAttr.offsetSky.push(u,v,i);
        }
      }
      // Center each chart using extrema in its tangent plane.
      const center=points.reduce((sum,p)=>sum.add(p),V()).normalize();
      const h=V().crossVectors(center,V(0,0,1)).normalize(), v=V().crossVectors(h,center).normalize();
      for(const axis of [h,v]) {
        const q=points.map(p=>p.dot(axis)/p.dot(center));
        center.addScaledVector(axis,.5*(min(...q)+max(...q)));
      }
      center.normalize();
      const radius=max(...points.map(p=>p.angleTo(center)))/RAD;
      diagrams[id]={center,points,fov:max(id==='pleiades'?1.97:6.7,radius*2.57)};
    }
    // Other conspicuous first-magnitude stars help the eye find the charts.
    for(const [id,ra,dec,m,k] of [
      ['sirius',6.75248,-16.7161,-1.46,9900],['canopus',6.3992,-52.6957,-.74,7400],
      ['arcturus',14.2610,19.1824,-.05,4300],['capella',5.27815,45.998,.08,5100],
      ['procyon',7.6550,5.225,.34,6500],['achernar',1.62857,-57.2368,.46,15000],
      ['antares',16.49013,-26.432,.96,3600],['spica',13.41989,-11.1613,.98,25000],
      ['fomalhaut',22.96085,-29.6222,1.16,8500],['adhara',6.97710,-28.9721,1.50,22000]
    ]) {
      const p=coords[id]=eq(ra,dec); addStar(p,3.17-m*.36,1.75-m*.18,k,1);
    }
    const lines=drawPart('lines',T.Mesh,lineAttr,lineVertex,lineFragment);
    lines.visible=false;
    const points=drawPart('stars',T.Points,pointAttr,pointsVertex,pointsFragment,true);
    const starCount=points.geometry.attributes.position.count;
    const ncp=V(0,0,1), galaxyAxis=V(0,0,1).applyMatrix3(galactic);
    let latitude=clamp(Number(options.lat??51.51),-90,90), longitude=Number(options.lon??-.13);
    let time=0,fx=0,lst=0,phase,manualMoon=null,manualMeteor=null,slot=-Infinity,automatic;
    const defaultMeteor=eastNorth(195*RAD,29*RAD);
    function horizontal(){
      lst=sidereal(time,longitude);
      const a=lst*RAD,p=latitude*RAD,ca=cos(a),sa=sin(a),cp=cos(p),sp=sin(p);
      chart.set(-sa,ca,0, cp*ca,cp*sa,sp, sp*ca,sp*sa,-cp);
    }
    function placeMoon() {
      // The phase is physical. The all-night moon is placed art-directably
      // over the sea, so a new destination need not alter its local skyline.
      if(manualMoon) moon.copy(manualMoon);
      else moon.copy(eastNorth((latitude<0?20:160)*RAD,24*RAD));
      right.crossVectors(moon,up);
      if(right.lengthSq()<1e-8) right.set(1,0,0);
      right.normalize();north.crossVectors(right,moon).normalize();
    }
    function eventAt(index) {
      const r=generator('meteor:'+seed+':'+index);
      return {start:index*47+3+40*r(),center:eastNorth(TAU*r(),(.28+r()*.7)),
        slope:.25+.44*r(),flip:r()>.5?-1:1};
    }
    const h=V(),v=V(),tangent=V();
    function fly() {
      const i=floor(fx/47);
      if(i!==slot){ slot=i; automatic=eventAt(i); }
      const active=manualMeteor && fx>=manualMeteor.start && fx<manualMeteor.start+1.33
        ?manualMeteor:automatic;
      const age=fx-active.start;
      if(age<0 || age>=1.33) {
        U.trail.value.set(0,0); meteorHead.copy(defaultMeteor);meteorTrail.set(0,0,0); return;
      }
      const p=active.center;
      h.crossVectors(p,up);
      if(h.lengthSq()<1e-7) h.set(1,0,0);
      h.normalize();v.crossVectors(h,p);
      tangent.copy(h).multiplyScalar(active.flip*cos(active.slope)).addScaledVector(v,sin(active.slope));
      const a=(.61-age)*.47;
      meteorHead.copy(p).multiplyScalar(cos(a)).addScaledVector(tangent,sin(a));
      meteorTrail.copy(tangent).multiplyScalar(cos(a)).addScaledVector(p,-sin(a));
      U.trail.value.set(.33*clamp(.06+age*1.8),clamp(.17+age*5.5)*clamp((1.33-age)*2.9));
    }
    function vector(input) {
      const d=Array.isArray(input)?V(...input):V().copy(input);
      if(!(d.lengthSq()>0)) throw new RangeError('A non-zero direction is required');
      return d.normalize();
    }
    function meteor(dir,ageSeconds=0) {
      manualMeteor={center:dir?vector(dir):defaultMeteor,start:fx-ageSeconds,slope:.48,flip:1};
      fly(); return meteorHead.clone();
    }
    function direction(key) {
      key=normalizeId(key);
      if(key==='moon') return moon.clone();
      if(key==='meteor') return meteorHead.clone();
      if(key==='milkyway') {
        const axis=galaxyAxis.clone().applyMatrix3(chart);
        const p=up.clone().addScaledVector(axis,-axis.y);
        return p.lengthSq()<1e-9?V(0,0,1):p.normalize();
      }
      const p=key==='pole'?ncp:diagrams[key]?.center||coords[key];
      if(!p) throw new RangeError('Unknown celestial object '+key);
      return p.clone().applyMatrix3(chart).normalize();
    }
    function frame(key) {
      key=normalizeId(key);
      const g=diagrams[key], d=direction(key), alt=altitude(d);
      const low=g?min(...g.points.map(p=>altitude(p.clone().applyMatrix3(chart)))):alt;
      return {direction:d,fov:g?.fov??({moon:8,meteor:42,milkyway:58}[key]||15),
        minAltitude:low,altitude:alt,azimuth:wrap(atan2(d.x,-d.z)/RAD)};
    }
    function update(date,effectsTimeSeconds) {
      const ms=+date, sec=effectsTimeSeconds??ms/1000;
      if(!Number.isFinite(ms)||!Number.isFinite(sec)) throw new RangeError('Expected a Date or UTC milliseconds');
      time=ms;fx=sec; horizontal();
      U.tickSky.value=wrap(sec,TAU*200);
      phase=phaseAt(time);
      const angle=phase.angle*RAD;
      bearing.set(sin(angle)*.8660254*(latitude<0?-1:1),-.5*abs(sin(angle)),-cos(angle));
      fly(); return api;
    }
    function setLocation(lat,lon) {
      if(typeof lat==='object') ({lat,lon}=lat);
      if(!Number.isFinite(+lat)||!Number.isFinite(+lon)) throw new RangeError('Invalid location');
      latitude=clamp(+lat,-90,90); longitude=+lon; placeMoon(); return update(time,fx);
    }
    function setMoonDirection(dir) {
      manualMoon=dir?vector(dir):null;placeMoon();return api;
    }
    function setOpacity(a) {
      U.opacitySky.value=clamp(a);object3d.visible=U.opacitySky.value>0;return api;
    }
    function setLines(on) {
      const selected=typeof on==='string'?ids.indexOf(normalizeId(on)):-1;
      if(typeof on==='string'&&selected<0) throw new RangeError('Unknown diagram '+on);
      lines.visible=!!on;U.whichLine.value=selected;return api;
    }
    function dispose() {
      object3d.removeFromParent();
      for(const o of object3d.children){ o.geometry.dispose(); o.material.dispose(); }
      object3d.clear(); band.dispose(); moonMap.dispose();
    }
    const api={object3d,catalog,ids,targets,starCount,update,setLines,setOpacity,setLocation,setMoonDirection,
      direction,frame,meteor,clearMeteor(){manualMeteor=null;fly();return api;},
      telescope:(key,light)=>eyepiece(normalizeId(key),seed,bearing,lunarImage,light),dispose,
      get phase(){return {...phase};},get sidereal(){return lst;},
      get meteorState(){return {head:meteorHead.toArray(),tail:meteorTrail.toArray(),length:U.trail.value.x,
        intensity:U.trail.value.y,active:U.trail.value.y>0};},
      get lines(){return !lines.visible?false:(ids[U.whichLine.value]||true);},
      get location(){return {lat:latitude,lon:longitude};}};
    placeMoon(); return update(options.date??Date.now());
  }


  // The removable eyepiece uses no WebGL context and never changes a scene
  // camera. Render it at 2x, then resolve once into the returned canvas.
  function eyepiece(key,seed,bearing,lunarImage,{period='day',weather='clear'}={}) {
    if(!targets.includes(key)) throw new RangeError('Unknown telescope target '+key);
    const rand=generator(seed+':scope:'+key),day=targets.indexOf(key)>=5;
    function surface(w,h=w) {
      const c=typeof document!=='undefined'?document.createElement('canvas'):new OffscreenCanvas(w,h);
      c.width=w; c.height=h; return c;
    }
    const canvas=surface(2048,1280), c=canvas.getContext('2d',{willReadFrequently:true});
    c.translate(1024,640); c.scale(2,2);
    c.lineJoin='round';c.lineCap='round';
    function disc(x,y,w,h,fill,stroke,line=1,angle=0) {
      c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);
      if(fill) { c.fillStyle=fill;c.fill(); }
      if(stroke) { c.strokeStyle=stroke;c.lineWidth=line;c.stroke(); }
    }
    function shape(path,fill,stroke,width=1) {
      const p=new Path2D(path);
      if(fill){c.fillStyle=fill;c.fill(p);}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
    }
    function bar(x,y,w,h,color) { c.fillStyle=color;c.fillRect(x,y,w,h); }
    function seg(x,y,s,t,w,color) {
      c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(s,t);c.stroke();
    }
    function stops(g,colors){
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
    }
    const wash=(x,y,r,...colors)=>stops(c.createRadialGradient(x,y,0,x,y,r),colors);
    const shade=(y,h,...colors)=>stops(c.createLinearGradient(0,y,0,h),colors);
    const glow=(x,y,r,color)=>disc(x,y,r,r,wash(x,y,r,color,color.slice(0,7)+'00'));
    const ink='#274763',cream='#fff8df',snow='#fffdf3',gold='#f2b953',red='#ce493e';
    bar(-512,-320,1024,640,wash(0,0,390,'#050d1c','#0b1824','#02060e'));
    disc(0,0,309,309,'#09131d','#152636',1.4);
    disc(0,0,304,304,'#060912','#203247',1.5);
    c.save();disc(0,0,299,299);c.clip();

    function sparkle(x,y,r,color='#b3dcff') {
      glow(x,y,r*6.3,color+'35');glow(x,y,r*2.7,color+'b2');
      disc(x,y,r,r,color);
      if(r>=2.2) {
        for(let i=0;i<4;i++) {
          const a=i*PI/2;
          seg(x-cos(a)*r*6,y-sin(a)*r*6,x,y,.58,color+'8c');
        }
        disc(x,y,r*.66,r*.66,'#fffef8');
      }
    }
    function stardust(n,strength=1) {
      for(let i=0;i<n;i++) {
        const x=(rand()-.5)*594,y=(rand()-.5)*594,z=rand()**8;
        c.globalAlpha=(.28+rand()*.71)*strength;
        if(z>.93) sparkle(x,y,1.03,rand()<.12?'#ffcf9e':'#d7e8ff');
        else disc(x,y,.28+z*.52,.28+z*.52,rand()<.78?'#c5d9fa':'#fde5cf');
      }
      c.globalAlpha=1;
    }
    function lunarView() {
      glow(0,0,293,'#5d93beab');glow(0,0,226,'#b4d7e58d');
      const {width:w,data}=lunarImage,luna=surface(w),lc=luna.getContext('2d',{willReadFrequently:true});
      const image=lc.createImageData(w,w), d=image.data;
      for(let j=0;j<w;j++) for(let i=0;i<w;i++) {
        const u=i*2/w-1,v=j*2/w-1,p=(j*w+i)*4,k=((w-1-j)*w+i)*4;
        const a=u*u+v*v;if(a>=1) continue;
        const nx=u+(data[p+1]/255-.5)*.31,ny=v+(data[p+2]/255-.5)*.31;
        const incidence=nx*bearing.x+ny*bearing.y+sqrt(1-a)*bearing.z;
        let f=clamp((incidence+.015)/.049);f=f*f*(3-2*f);
        const lit=f*(.20+.90*data[p]/255)*(.77+.23*sqrt(max(0,incidence)));
        const dark=(1-f)*(.34+.65*data[p]/255);
        d[k]=lit*255+dark*40; d[k+1]=lit*247+dark*65; d[k+2]=lit*222+dark*93;
        d[k+3]=clamp((1-a)*w/4)*255;
      }
      lc.putImageData(image,0,0);c.drawImage(luna,-209,-209,418,418);
      disc(0,0,208.6,208.6,null,'#dcecf736',.82);
    }

    function cloudTools() {
      const grid=new Float32Array(65536);
      for(let i=0;i<grid.length;i++) grid[i]=rand()-.5;
      function noise(x,y) {
        const i=floor(x),j=floor(y),a=i&255,b=(i+1)&255,p=(j&255)<<8,q=((j+1)&255)<<8;
        x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y);
        return (grid[p+a]*(1-x)+grid[p+b]*x)*(1-y)+(grid[q+a]*(1-x)+grid[q+b]*x)*y;
      }
      return (x,y)=>noise(x,y)+.55*noise(-y*2.19,x*2.19)+.34*noise(x*4.54,y*4.54)
        +.23*noise(y*9.8,-x*9.8)+.15*noise(x*21,y*21)+.09*noise(y*40,x*40);
    }
    function deepField() {
      const m45=key==='pleiades', n=cloudTools(), w=1056;
      const nebula=surface(w), ctx=nebula.getContext('2d',{willReadFrequently:true}), img=ctx.createImageData(w,w), p=img.data;
      const cluster=catalog.pleiades.stars.map(s=>[(3.781-s.ra)*15*.913*374,(24.211-s.dec)*374,8-s.mag]);
      const sq=x=>x*x;
      for(let j=0;j<w;j++) for(let i=0;i<w;i++) {
        const x=i*2/w-1,y=j*2/w-1,k=4*(i+j*w);
        if(x*x+y*y>1) continue;
        const dust=n(4*x,4*y),ripples=n(8*x+5.1+dust*.44,8*y+dust*.44);
        const mist=n(2*x+dust*.2,2*y+ripples*.08);
        let r=5+3*mist,g=10+4*mist,b=25+8*mist;
        if(m45) {
          const fil=n(x*7+y*4,(y-x*.48)*45+dust*2.6);
          let light=0;
          for(const [X,Y,R] of cluster) {
            const a=300*x-X,b=300*y-Y;
            const radius=(a*a+b*b)/(R*R*82);
            light+=1.2/(1+radius)+.47*exp(-radius*.23);
          }
          const trail=exp(-sq((x-.16*y-.185-.07*dust)*6.4)-sq((y-.26)*3.2));
          const gas=light*max(.055,.5+.33*mist+.35*ripples+.36*fil)+trail*max(0,.67+.47*fil);
          r+=gas*30;g+=gas*67;b+=gas*124;
        } else {
          const a=x+.028*dust,yDust=y+.083*dust;
          const radius=sqrt(sq(a+.02)+sq(yDust+.06));
          const arc=yDust+.022+.57*a*a-.14*mist+.06*ripples;
          const veil=exp(-radius*2.1)*(.73+.46*mist+.33*ripples+.24*dust);
          const wisp=exp(-sq((arc+.087)*7))*max(.04,.55+mist*.65+ripples*.65+dust*.35);
          const shell=exp(-sq((radius-.53-.14*dust-.09*mist)*14))*(.38+.27*ripples+.21*dust);
          const gulf=clamp((a+.27)*4)*exp(-sq((arc+.18+.17*a)*6.6))*.94;
          const H=(veil*1.42+wisp*.6+shell*.52)*(1-gulf);
          const heart=exp(-6.4*radius)*max(0,.82+.44*mist+.52*ripples)*(1-gulf);
          const wings=exp(-sq((yDust-.12+a*a*.35-.04*ripples)*5)-sq(a*2))*max(0,.68-dust*.4);
          const glow=exp(-sq((x-.10)*10)-sq((y+.43)*9))*(1+dust);
          r+=H*166+heart*112+wings*53+glow*136;
          g+=H*49+heart*214+wings*83+glow*85;
          b+=H*98+heart*176+wings*100+glow*111;
        }
        p[k]=r;p[k+1]=g;p[k+2]=b;p[k+3]=255;
      }
      ctx.putImageData(img,0,0);c.drawImage(nebula,-300,-300,600,600);
      stardust(1800,m45?.84:.67);
      if(m45){
        for(const [x,y,R] of cluster) sparkle(x,y,1.37*R,'#d6f2ff');
      } else {
        for(const [x,y,r] of [[-18,-22,2.4],[-12,-25,1.8],[-10,-18,3.1],[-20,-14,1.8],[25,-126,2.6],
          [67,115,3.3],[-164,-96,2.6],[-203,30,1.9],[144,-105,2.4],[92,106,2.7],[116,98,2.2]]) sparkle(x,y,r);
      }
    }

    function planets() {
      const ringed=key==='saturn', R=ringed?111:147, H=R*(ringed?.91:.94);
      c.save();c.rotate(ringed?-.31:.19);
      const noise=cloudTools();
      function rings(front) {
        c.save(); c.scale(1,.337);
        for(let i=0;i<384;i++){
          const r=127+i*.312, rr=r/R;
          if(rr>2.025&&rr<2.087 || rr>2.196&&rr<2.211) continue;
          const light=clamp(.79+.095*sin(34*rr)+.047*sin(270*rr)+.046*sin(677*rr)+.12*(rand()-.5));
          const a=rr<1.51?.28:rr<2.025?.91:.62;
          c.strokeStyle='rgba('+floor(251*light)+','+floor(229*light)+','+floor(192*light)+','+a+')';
          c.lineWidth=1.14;c.lineCap='butt';c.beginPath();c.arc(0,0,r,front?0:PI,front?PI:TAU);c.stroke();
        }
        c.restore();
      }
      glow(0,0,R*1.42,ringed?'#ffca8059':'#d4a58b5b');
      if(ringed) rings(false);
      const w=640, disk=surface(w),ctx=disk.getContext('2d',{willReadFrequently:true}),img=ctx.createImageData(w,w),d=img.data;
      for(let j=0;j<w;j++) for(let i=0;i<w;i++){
        const x=i*2/w-1,y=j*2/w-1,k=(i+j*w)*4,r2=x*x+y*y;
        if(r2>=1)continue;
        const z=sqrt(1-r2),theta=atan2(x,z);
        let t=y+z*(ringed?.295:.082);
        const cx=(x-.37)*6.1,cy=(t-.28)*11.7,dist=hypot(cx,cy);
        const storm=ringed?0:exp(-dist*dist*.48);
        t+=(ringed?.009:.01)*noise(theta*2,t*12)-.128*storm*(cy+.34*cx);
        const grain=ringed?noise(4*theta,32*t):noise(5*theta+storm*2.2,41*t+storm*4.6);
        if(!ringed) t+=.009*grain+.009*sin(25*theta+25*t)*exp(-((t*4)**2));
        const f=.5+.5*sin(t*96);
        let r,g,b;
        if(ringed){
          const belt=cos(17*t)*.073+sin(t*59)*.012+f*.023+grain*.048;
          const gold=exp(-((t*3.7)**2));
          r=210+gold*31+124*belt;g=175+gold*33+160*belt;b=126+gold*49+167*belt+48*t*t;
        } else {
          const jet=exp(-(((t-.24)*9)**2))+exp(-(((t+.19)*12)**2))+.47*exp(-(((t+.54)*22)**2))+.34*exp(-(((t-.49)*21)**2));
          const belt=clamp(.78*jet+.16*grain+.055*sin(87*t+grain*.3)+.117*cos(39*t)+.64*t*t);
          r=238-belt*76+14*grain;g=222-belt*112+10*grain;b=193-belt*120+18*grain;
          const phi=atan2(cy,cx), whirl=sin(dist*23+phi*2+grain*3.9);
          const d=dist+grain*.099+.034*whirl+.04*sin(3*phi);
          const u=clamp((1.52-d)/.42), weight=u*u*(3-2*u);
          if(weight>0){
            const v=clamp(.73*exp(-(((d-1.07)*2.9)**2))+.081*whirl+.18*grain+.045);
            r+=weight*(201+32*v+grain*12-r);
            g+=weight*(101+111*v+grain*17-g);
            b+=weight*(71+110*v+grain*17-b);
          }
        }
        const light=clamp(.34+.71*sqrt(max(0,z-.34*x-.14*y)),.2,1.04);
        d[k]=r*light;d[k+1]=g*light;d[k+2]=b*light;d[k+3]=clamp((1-r2)*w/4)*255;
      }
      ctx.putImageData(img,0,0);c.drawImage(disk,-R,-H,2*R,2*H);
      if(ringed) {
        c.save();disc(0,0,R,H);c.clip();
        c.scale(1,.337);c.strokeStyle='#42312c4a';c.lineWidth=62;c.beginPath();c.arc(0,-30,180,0,PI);c.stroke();c.restore();
        rings(true);
      } else {
        for(const [x,y,r] of [[-254,15,3.2],[-189,6,2.8],[221,-8,4],[264,-14,3.45]]) {
          disc(x,y,r,r,wash(x-r*.48,y-r*.39,1.6*r,'#fff8d5','#9d8771','#332e35'));
        }
      }
      c.restore();
    }


    function harborBackdrop() {
      const horizon=key==='lighthouse'?33:-51;
      const palette=period==='dusk'?['#536495','#ea9c83','#ffd892']:weather==='rain'?['#576e87','#92b0bd','#bac8d5']:['#6fb9e3','#abe1ed','#f2f2d8'];
      bar(-300,-300,600,600,shade(-300,horizon,...palette));
      for(const x of [-226,-139,74,158,223]) {
        const y=horizon-70-rand()*81;
        for(let i=0;i<13;i++) {
          const s=rand()-.5,w=8+rand()*37;
          disc(x+124*s,y+abs(s)*34,w,w*.59,'#f9fce7b5');
        }
        disc(x,y+18,92,9,'#fffdeb84');
      }
      for(let i=0;i<17;i++) {
        const r=33+rand()*72;
        disc(-323+i*44,horizon+7,r,r*(.29+rand()*.36),i%2?'#87b6b7':'#99c5c4');
      }
      bar(-300,horizon,600,352,period==='dusk'?shade(horizon,278,'#d9a799','#69759a','#536892','#405d85'):shade(horizon,278,'#65adb9','#359fb4','#4cbaca','#88d9ce'));
      for(let i=0;i<470;i++) {
        const x=600*rand()-300,y=rand()*(299-horizon)+horizon;
        const w=.5+rand()*((y-horizon)*.046+5);
        disc(x,y,w,.37+w*.051,i%4===0?'#226f8d48':rand()<.5?'#fffee275':'#acfff68c');
      }
      for(const [x,y,s] of [[-122,-182,1],[-172,-169,.7],[156,-203,.58],[203,-82,.86]]){
        c.save(); c.translate(x,y);c.scale(s,s);
        shape('M-21 -4 Q-9 -6 0 0 Q9 -11 25 -9 Q10 -5 1 4 Q-9 -2 -21 -4','#456f80');c.restore();
      }
      if(key!=='lighthouse') {
        const x=215;
        bar(69,horizon,260,9,'#709899');seg(73,horizon,x+59,horizon,4,'#e1e6d2');
        for(let i=0;i<4;i++) bar(x-5+i*.51,horizon-i*8-8,10-i,8,i%2?'#cc7770':'#e6e5cc');
        bar(x-7,horizon-34,14,2,'#577480');bar(x-4,horizon-40,8,6,'#fbdb82');
        shape('M209 -91 L215 -97 L221 -91Z','#bf6961');
      }
      for(let j=0;j<31;j++) {
        const x=rand()*560-280,y=horizon+rand()*244;
        seg(x-3,y,x+3,y,.93,cream);seg(x,y-2,x,y+2,.76,cream);
      }
    }
    function lifeRing(x,y,r) {
      disc(x,y,r,r,null,ink,r*.38);disc(x,y,r,r,null,'#f35a34',r*.30);
      c.lineCap='butt';
      for(let j=0;j<4;j++){
        const t=j*PI/2+.52;
        c.beginPath();c.arc(x,y,r,t,t+.44);c.lineWidth=r*.31;c.strokeStyle=cream;c.stroke();
      }
      c.lineCap='round';
    }
    function lighthouse() {
      bar(-300,171,600,130,shade(171,292,'#efe6cc','#bac8c5'));
      bar(-300,165,600,9,'#fff8df');
      for(let j=0;j<140;j++){
        const x=rand()*590-295,y=180+rand()*113;
        disc(x,y,.7+rand()*9,.4+rand()*1.5,rand()<.6?'#68888c38':'#f6fff984');
      }
      disc(80,203,184,20,'#5c798773',null,1,.094);
      for(let x=-270;x<300;x+=83){
        seg(x,126,x,165,4,ink);disc(x,126,2,2,cream);
      }
      seg(-300,126,300,126,3,ink);seg(-300,142,300,142,1.5,ink);
      disc(0,192,82,10,'#637c86',ink,1.4);bar(-82,172,164,20,'#899e9d');
      disc(0,172,82,10,'#e7e6d6',ink,1.5);
      for(let i=0;i<4;i++) {
        const y=175-i*64,w=68-i*7;
        const path='M'+(-w)+' '+y+' Q0 '+(y+14)+' '+w+' '+y+' L'+(w-7)+' '+(y-64)+
          ' Q0 '+(y-53)+' '+(7-w)+' '+(y-64)+'Z';
        shape(path,i%2?red:snow);
        c.save();c.clip(new Path2D(path));
        shape('M21 -85 L35 181 H75 V-85Z',i%2?'#9a3b42':'#adc6cb');
        shape('M-29 -86 L-56 175 H-45 L-23 -85Z','#ffffff26');c.restore();
      }
      shape('M-68 175 L-40 -81 M40 -81 L68 175',null,ink,1.7);
      shape('M-55 -80 H55 L35 -62 H-35Z','#2d3e52aa');
      for(let j=0;j<140;j++) {
        const x=87*rand()-43,y=241*rand()-63;
        disc(x,y,.51+rand()*1.4,.7,'#5f706825');
      }
      bar(-24,68,48,112,ink);bar(-20,72,40,108,'#20789a');
      bar(-16,76,30,100,'#298aa0');disc(0,98,10,10,ink,cream,3.2);
      disc(-2,95,4,3,'#8adfdc');disc(12,130,2.8,3,gold);
      bar(-23,20,46,18,ink);
      c.textAlign='center';c.font='bold 10px "Yu Gothic",sans-serif';c.fillStyle=cream;c.fillText('汐 見 東',0,33);
      lifeRing(52,121,25);
      disc(0,-68,76,9,ink);bar(-76,-81,152,13,ink);
      disc(0,-81,76,9,'#a1c2be',ink,1.5);
      for(let i=0;i<16;i++){
        const a=i*PI/8,x=67*sin(a),y=-81+7*cos(a);
        if(cos(a)<0) seg(x,y,x,y-42,2.4,'#a84842');
      }
      bar(-38,-156,76,77,'#539dad');bar(-26,-151,51,69,'#f5d68b');
      for(let y=-147;y<-85;y+=7) seg(-23,y,23,y,1.8,'#a5743e');
      glow(-4,-119,45,'#fffbd7dc');
      for(const x of [-38,-14,15,38]) seg(x,-155,x,-79,3,ink);
      shape('M-51 -151 L-9 -188 H10 L52 -151 Q0 -145 -51 -151Z',red,ink,1.75);
      shape('M9 -188 L52 -151 L22 -149Z','#98343a');
      seg(0,-188,0,-229,2.4,ink);disc(0,-191,7,7,gold,ink,1.3);
      for(let i=-4;i<=4;i++){
        const a=i*PI/8,x=68*sin(a),y=-81+7*cos(a);
        seg(x,y,x,y-42,2.4,'#c24637');
      }
      for(const y of [-123,-101]) {
        c.beginPath();c.ellipse(0,y,68,8,0,0,PI);c.strokeStyle='#bd473d';c.lineWidth=3;c.stroke();
      }
      seg(-76,-79,76,-79,2.2,'#34566b');
    }
    function boat() {
      c.save();c.translate(-5,16);
      for(let j=0;j<150;j++){
        const x=rand()*427-197,y=108+rand()*99;
        disc(x,y,2+rand()*17,.52+rand()*2,rand()<.5?'#24627864':'#f3f6c484');
      }
      for(const x of [-154,154]) seg(x,-64,x,55,3,ink);
      bar(-165,-61,61,7,'#e8d6ab');
      seg(-159,-64,-114,-100,1.5,ink);
      for(const x of [3,81]) seg(x,-98,x-9,-175,1.9,ink);
      seg(39,-101,39,-186,5,ink);seg(17,-168,61,-168,4,snow);
      shape('M42 -183 Q69 -176 89 -181 L82 -170 Q64 -166 42 -174Z',red);
      bar(-70,-133,31,33,cream);disc(-54,-132,16,7,snow);
      bar(-102,-100,192,149,cream);bar(-95,-89,178,75,ink);
      bar(-90,-85,170,65,'#4799aa');
      for(const x of [-86,-30,22]) {
        shape('M'+x+' -22 l26 -62 h12 l-26 62Z','#96d7dc8c');
      }
      for(const x of [-92,-39,16,73]) bar(x,-91,5,78,snow);
      bar(-105,-19,198,5,snow);bar(-105,-9,198,10,'#287f98');
      bar(-111,-109,212,13,ink);bar(-111,-112,212,7,'#29788f');bar(-111,-117,212,5,snow);
      disc(-85,-123,6,6,red,ink,1.1);
      for(const [x,y]of[[112,-5],[158,-12],[205,-23],[234,-32]])seg(x,y,x+1,y+31,2.4,ink);
      shape('M104 -5 Q199 -13 236 -34',null,snow,5);shape('M104 -4 Q199 -12 236 -33',null,ink,1.2);
      shape('M-214 17 Q-22 35 241 1 Q187 89 126 102 H-165 Q-194 81 -214 17Z','#fffef3',ink,2.3);
      shape('M-199 53 Q-8 70 209 43 Q176 82 126 102 H-165 Q-189 85 -199 53Z','#29788f');
      shape('M-195 60 Q-8 74 203 50',null,'#df5c47',6);
      shape('M-214 16 Q-22 34 240 1',null,ink,4);
      shape('M-156 97 Q31 106 140 93 L128 104 H-163Z','#164456');
      c.fillStyle=ink;c.textAlign='center';c.font='bold 18px "Yu Gothic",sans-serif';c.fillText('白 波 丸  07',139,36);
      lifeRing(1,13,24);
      for(const x of [-145,-77,62]){
        disc(x,53,16,20,null,'#203e4e',8);
        disc(x,53,15,19,null,'#5a7780',1.7);
        seg(x,33,x-3,20,3,'#b18049');
      }
      for(let i=0;i<77;i++){
        const x=rand()*405-206,y=105+rand()*13;
        disc(x,y,2+rand()*16,.39+rand()*1.3,rand()<.8?'#fffde6b6':'#65c3b9b4');
      }
      c.restore();
    }

    function gull() {
      shape('M-330 114 L330 91 L330 280 L-330 264Z',shade(96,291,'#f6ead1','#bccbc4'));
      shape('M-333 189 L330 163 L330 303 L-330 303Z','#91aeb3');
      shape('M-330 189 L330 163',null,cream,4.5);
      for(let j=0;j<360;j++) {
        const x=593*rand()-297,y=122+rand()*175;
        disc(x,y,rand()*3.9+.36,.5+rand()*1.8,rand()<.5?'#50667238':'#fcfff350');
      }
      shape('M128 171 L132 253 L123 265 L131 288',null,'#668b98',4);
      disc(32,141,131,14,'#526d7f5b',null,1,-.048);
      disc(-9,139,61,7,'#3a647455');
      for(const [x,y] of [[-30,136],[24,144]]) {
        seg(x-13,48,x,y-33,6,'#d18147');seg(x,y-33,x-6,y,6,'#dd9148');
        seg(x-6,y,x+22,y,5,'#df9444');seg(x-7,y-4,x+11,y+6,3,'#f1b14d');
        seg(x-12,51,x+1,y-34,1.8,gold);
        disc(x,y-32,3.6,4,'#bd7048');disc(x-1,y-34,2.1,1.8,'#ffe191');
      }
      shape('M-74 -10 L-219 12 L-158 34 L-66 43Z','#c3d1de',ink,1.5);
      shape('M-108 0 L-207 14 L-157 23 L-96 21Z','#edf6fc');
      shape('M51 -105 Q65 -152 115 -143 Q151 -136 150 -101 Q156 -81 139 -68 '+
        'Q121 -49 119 -6 Q105 63 25 79 Q-59 88 -109 41 Q-127 24 -151 -3 '+
        'Q-54 -35 18 -57 Q40 -71 51 -105Z',snow,ink,1.75);
      shape('M113 -84 Q93 -50 105 -16 Q81 58 21 53 Q-15 68 -78 32 L-135 -1 L-149 0 '+
        'Q-85 85 2 79 Q86 80 110 22 Q124 -7 120 -27 Q119 -49 140 -74Z','#c8d8df');
      shape('M135 -106 Q152 -104 171 -99 L196 -90 Q204 -86 198 -76 L188 -79 L145 -77 '+
        'L131 -82 Q144 -95 135 -106Z','#f2a933','#a06f37',1.3);
      shape('M135 -104 Q169 -102 196 -88 L162 -91 L140 -88Z','#ffda78');
      shape('M137 -84 Q163 -89 190 -83',null,'#9c5c31',1.3);
      disc(184,-81,4.6,3.2,'#df4d38');disc(159,-97,3.6,1.7,'#87552d');
      disc(109,-109,9.5,9,'#ffc756','#e5ad5a',1.2);
      disc(109,-109,7.5,7.6,'#263848');disc(111,-112,2.15,2.15,snow);
      shape('M101 -123 Q115 -127 125 -119',null,'#cedad5',1.6);
      shape('M61 -40 Q31 -72 -21 -59 Q-111 -26 -202 -11 Q-178 23 -110 40 Q-50 49 20 22 '+
        'Q85 1 61 -40Z','#87a6bd','#638394',1.4);
      shape('M-76 -40 Q-142 -25 -213 -16 L-197 -8 Q-146 2 -94 -12Z','#2f465b');
      shape('M-53 -17 Q-140 -6 -194 7 L-183 11 Q-120 24 -60 9Z','#415b70');
      for(let j=0;j<6;j++) {
        const x=-115+j*17,y=20+j*.86;
        shape('M'+x+' '+y+' q26 -41 62 -52 q-3 26 -62 52Z',j%2?'#a3bcd1':'#b5ccdc');
      }
      for(let j=0;j<7;j++) {
        const x=-89+j*17,y=-32-j*2.3;
        shape('M'+x+' '+y+' q21 -21 47 -14 q11 12 -47 14Z','#a6bdcd');
      }
      shape('M-33 -51 Q24 -77 59 -42 Q79 -13 31 8 Q36 -12 -16 3 Q-2 -12 -44 -9 Q-22 -29 -76 -20Z','#b9cedb');
      shape('M-163 -21 Q-125 -28 -82 -44 M-122 -38 Q-81 -43 -48 -51',null,'#d8e8ed',2);
      disc(-178,-14,6,3,snow);disc(-158,-11,4,2,snow);disc(-162,7,5,2,snow);
    }
    if(day) {
      harborBackdrop(); ({boat,gull,lighthouse})[key]();
      if(period==='dusk')bar(-300,-300,600,600,'#4818482a');
      if(weather==='fog')bar(-300,-300,600,600,shade(-300,300,'#d6e1e479','#e5e8eac7','#dae2e673'));
      if(weather==='rain'||weather==='sunshower'){
        bar(-300,-300,600,600,weather==='rain'?'#253f6269':'#fff1b818');
        for(let i=0;i<300;i++){
          const x=rand()*610-305,y=rand()*610-305,h=rand()*22+3;
          seg(x,y,x-3,y+h,.48+rand(),i%2?'#c7e9ff70':'#f4f5ff59');
        }
      }
    } else {
      bar(-300,-300,600,600,wash(0,0,333,'#152641','#0c1834','#050b19'));
      if(key==='pleiades'||key==='orion') deepField();
      else {
        stardust(key==='moon'?215:483,.77);
        if(key==='moon'){if(bearing.z>-Math.cos(PI/8))lunarView();}else planets();
      }
    }
    // Optical falloff and four etched calibration marks on the retaining ring.
    const rim=c.createRadialGradient(0,0,194,0,0,300);
    for(const [p,col] of [[0,'#020a1800'],[.62,'#03142119'],[.88,'#000a1836'],[.994,'#030a17db'],[1,'#020913f4']]) rim.addColorStop(p,col);
    disc(0,0,300,300,rim);
    c.restore();
    for(let i=0;i<4;i++){
      c.rotate(PI*.5);seg(296,0,307,0,1.1,'#8b9fa5');
      seg(301,-8,306,-8,.9,'#506674');seg(301,8,306,8,.9,'#506674');
    }
    const out=surface(1024,640),o=out.getContext('2d',{willReadFrequently:true});
    o.imageSmoothingQuality='high';o.drawImage(canvas,0,0,out.width,out.height);return out;
  }
  // Same Y component as horizontal() applied to each unit equatorial vector.
  // The scheduler can use this without constructing the WebGL scene.
  function minAltitude(id,date,lat,lon){
    const lst=sidereal(+date,lon), phi=lat*RAD;
    return min(...catalog[id].stars.map(({ra,dec})=>{
      const d=dec*RAD;
      return asin(clamp(sin(phi)*sin(d)+cos(phi)*cos(d)*cos((lst-15*ra)*RAD),-1,1))/RAD;
    }));
  }
  globalThis.Starsky=Object.freeze({create,catalog,ids,targets,sidereal,phaseAt,minAltitude});
})();
