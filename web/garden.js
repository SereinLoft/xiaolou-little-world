import { gardenDefault, gardenFacts, plantsAt, seasons, weathers } from './garden-state.js';

// All dimensions are metres. X/Z anchors named in layout.json are shared with the actor and floor plan.
// Object heights are above the lawn. Camera eye and target triples are in room world coordinates.
export const gardenArt = {
  colors: {
    wood: '#D8BC96', woodEdge: '#C2A07A', rail: '#829887', stone: '#CFC8BC', stoneShade: '#B9B6AD',
    moss: '#A9B394', fence: '#EFE8DA', earth: '#AE987C', soil: '#786853',
    gravel: '#DED6C5', gravelEdge: '#BFBC9F', gravelGrain: '#BEB6A5', trunk: '#897463', twig: '#A08A78',
    leaf: '#80976E', water: '#7FA7A8', pond: '#5E8C90', waterCold: '#7A949A', pondCold: '#62808A',
    riverbed: '#9CA8A0', foam: '#E5EAE1', ice: '#DBE6E7', pondIce: '#E3ECEE', iceVein: '#F1F1E9', snow: '#F2F1EC', snowShade: '#DCE3E6',
    frame: '#F1ECE0', glass: '#BDDCDA', pot: '#C98F6B', potLip: '#DCAB86', potInside: '#A47760', hedge: '#879B79',
    paper: '#F5E5BE', lamp: '#FFC98A', flame: '#FFD49A', moon: '#A9B6C6', shade: '#525E59',
    petal: '#F2C9D0', fallen: ['#BB7048','#CB8657','#AC7353','#DBAA63'],
    springBloom: ['#DA998C','#F2E6D0','#E5D29F'], daisy: '#F2EBDC', pollen: '#DAB875',
    lavender: ['#A99BC9','#BAAFD1','#978DB4'], mum: ['#C18059','#D8B77A','#E6C78F'],
    rain: '#ACBEBD', flake: '#F5F4ED', firefly: '#FFDFA1', white: '#FFFFFF',
    textureWash: '129,150,157', grassSpeck: 'rgba(126,139,127,.14)', grassInk: 'rgba(123,140,137,.16)',
    rippleGround: '#EFEFEC', rippleLight: 'rgba(255,255,250,.54)', rippleShade: 'rgba(150,164,161,.19)',
  },
  seasons: {
    spring: { grass: '#9DBB7A', bank: '#92AD81', maple: '#A9BF7F', mapleTip: '#BCCC92', cherry: '#F2C9D0', cherryTip: '#F7DCE0', hedge: '#A2B58D' },
    summer: { grass: '#86A766', bank: '#799B78', maple: '#829C70', mapleTip: '#9AAE7B', cherry: '#92AC83', cherryTip: '#ABC297', hedge: '#839B76' },
    autumn: { grass: '#B5AE73', bank: '#A6A07A', maple: '#C8643C', mapleTip: '#D98A3E', cherry: '#BAAE70', cherryTip: '#D9C384', hedge: '#9BA183' },
    winter: { grass: '#F2F1EC', bank: '#DCE3E6', maple: '#A99079', mapleTip: '#B5A18C', cherry: '#AA9586', cherryTip: '#BBA79B', hedge: '#99A79B' },
  },
  seed: 147062, fadeMs: 3000,
  geometry: { blobDetail: 2, pebbleDetail: 1, branchSides: 8, branchTaper: .64, potSides: 14, potFoot: .75,
    lipSegments: [6,18], ringSides: 20, ringInner: .86, roughness: .94 },
  base: { y: -.68, soilDepth: .24, lip: .11, texture: [896, 408], washes: 460, flecks: 9300, blades: 1850 },
  meadow: { reach: .91, lobe: .21, y: .009, bedReach: .82, pondReach: .34, washSize: 96,
    bedEnds: [[1.18,8.43],[1.32,13.32]], tuftSpacing: .23, blades: 4, bladeSize: [.018,.084,.019],
    bladeColor: ['#8CA07E','#A2B390','#A6AE89'], tuftScatter: .095 },
  steps: { count: 4, width: 1.08, gap: 1.14, tread: .30, rise: .17, bevel: .020,
    deckY: 0, deckColor: '#D7DFCD', landingThickness: .05, newel: [.069,.82,.085], railInset: .10 },
  camera: { eye: [2.20, 5.20, 8.15], target: [7.40, 0.00, 11.90], fov: 58,
    stepsEye: [5.34, 1.45, 10.48], stepsTarget: [3.60, -.15, 8.20], stepsFov: 46,
    overviewOffset: [9.5, 15.2, 16], overviewMinMax: 38, overviewY: .58, overviewTop: 3.0, overviewMargin: 1.09,
  },
  fence: { height: .80, variation: .055, spacing: .31, width: .115, depth: .070, point: .105,
    inset: .10, post: .09, postRise: .04, picketClearance: .16, beamY: [.23,.56], beam: [.061,.064], bevel: .009, cap: .034,
    hedge: { seed: 4104862344, x: .58, y: .29, capY: .54, jitter: .07, from: 8.55, to: 11.12, count: 15, radii: [.28,.32,.36] } },
  water: { source: [11.68,8.20], course: [[11.38,8.70],[11.49,9.20],[11.83,9.68],[11.76,10.13],
    [11.12,10.50],[10.21,10.58],[9.59,10.96],[9.18,11.41]], tail: [[7.78,11.59],[6.91,11.96],
    [6.19,12.48],[5.43,12.70],[4.68,12.54]], mouthOffset: [.69,-.035],
    width: .65, widthSwing: .12, surface: .052, bedWidth: .11, alpha: .78, pondAlpha: .83,
    pondRadii: [1.20,.90], pondSides: 68, pondNoise: [.085,.044], bendSteps: 10,
    rippleTexture: [160,224], rippleCount: 72, wavelength: 1.45, scroll: .072, winterSpeed: .28,
    rim: .075, rimOpacity: .91, iceOpacity: .85, iceLift: .015, iceArc: [.23,.50], iceEdgeWaves: [[.084,1.35,.7],[.049,2.8,-.9],[.024,4.6,1.4]],
    stoneEvery: .31, stoneChance: .62, stoneOffset: [-.045,.065], pebbleScale: [.63,1.26],
    foamChance: .46, foamLift: .012, foamThickness: .008, pebbleDepth: .018, pondStoneStride: 3,
    bankRock: [.14,.085,.11], wetRock: [.085,.035,.068], foamOpacity: .62, pebbles: 27,
    springRocks: [[-.24,.17,-.05,.31,.19,.24],[.17,.14,.03,.29,.17,.19],[-.10,.32,-.07,.31,.16,.21],
      [.22,.31,-.10,.20,.12,.18],[-.08,.44,-.11,.21,.10,.15]],
    fall: { lip: [-.07,.41,.07], foot: [-.16,.059,.31], width: .19, threads: 3, froth: [.090,.018,.055] },
    rainRings: 23, ringRadius: .15, ringPeriod: 1.9, pondSpeed: .38,
    iceCracks: [[[-.28,.37],[-.43,.20],[-.40,.05],[-.58,-.14]],
      [[-.40,.05],[-.56,.08],[-.70,-.01]],[[-.73,-.39],[-.62,-.34],[-.48,-.40]]], crackRadius: .0045, crackOpacity: .32 },
  stones: { base: '#B5AC9E', dark: '#9C9383', moss: '#96A27F', lightness: .05, roughness: .95,
    size: [.60,1.60], flatten: [.38,.58], halfSunk: .32, mossShare: .25, outlineNoise: .115,
    edgeSeed: 914414718, finishSeed: 732, sides: 14, mossRows: 3, snowRows: 4, mossRise: .022, snowRise: .045,
    // [radius, height] from the flat top to the foot. The snow ends on the bevel at radius .80.
    profile: [[0,.94],[.28,.935],[.49,.90],[.66,.72],[.80,.30],[.94,.16],[1,0],
      [.97,-.27],[.87,-.55],[.73,-.75],[.54,-.89],[.29,-.96],[0,-.97]] },
  path: { width: .73, shoulder: .17, edgeOpacity: .43, surface: .021, spacing: .50, jitter: .12,
    stone: [.19,.030,.14], firstClearance: .30, seed: 1963663452,
    fromSteps: [[4.04,9.09],[4.72,9.37],[5.63,10.15],[6.32,10.79],[7.22,10.97],[8.04,10.83]],
    nearBridge: [-.13,-.55], farBridge: [.13,.55], fork: [8.90,12.45],
    toHouse: [[9.58,12.13],[10.46,11.47],[11.39,11.08],[12.08,10.58]],
    toPad: [[9.61,12.85],[10.72,12.97],[11.65,12.70],[12.67,12.71]],
    pad: [13.70,12.50], padRadius: 1.59, padSides: 64, padGrains: 145, padSeed: 4038865790, planPadSeed: 3479229259, grainTexture:128, flecks:870,
    chip: [.016,.006,.012], chipLift: .004, wobble: [.024,.023], fringeDrop: .008 },
  bridge: { yaw: .20, span: 1.24, slabWidth: .55, seam: .023, thickness: .12, height: .15, bevel: .045 },
  trees: {
    maple: { anchor: 'pond', offset: [1.45,.40], height: 3.38, twist: .52, seed: 103, carpetSeed: 998953636 },
    cherry: { anchor: 'bench', offset: [.30,-.78], height: 3.02, twist: -.54, seed: 719, carpetSeed: 4023098924,
      sprayCenters: { 1: [-.183,.653,.253], 11: [-.1635,.735,-.1865] } },
    // These established branch targets also locate the inner foliage. Dimensions are fractions of tree height.
    crown: [[-.245,.675,.055,.105],[-.188,.676,.158,.095],[-.075,.694,.197,.104],[.055,.683,.199,.101],
      [.165,.685,.162,.106],[.252,.661,.111,.097],[.310,.652,.021,.102],[.240,.682,-.083,.107],
      [.153,.720,-.160,.103],[.024,.705,-.192,.105],[-.112,.712,-.172,.103],[-.207,.711,-.087,.101],
      [-.163,.759,.062,.113],[-.055,.771,.112,.109],[.063,.764,.094,.114],[.175,.745,.031,.112],
      [.077,.784,-.061,.116],[-.044,.780,-.084,.107],[-.141,.795,-.030,.105],[-.094,.843,.043,.101],
      [.018,.876,.065,.094],[.052,.837,-.055,.090],[-.083,.849,-.055,.093],[.001,.717,.001,.111]],
    // Each main limb forks at a trunk ring and carries branches into neighbouring clumps.
    boughs: [{ joint: 4, tip: 0, laterals: [11,12,1] }, { joint: 5, tip: 6, laterals: [3,4,7,5] },
      { joint: 7, tip: 21, laterals: [9,8,16] }, { joint: 8, tip: 20, laterals: [10,2,18,19] }],
    trunkRadius: .042, trunkTop: [.035,.51,.008], trunkBow: [-.031,-.012,.016], trunkSegments: 8,
    limbSegments: 8, secondarySegments: 5, mainTipRadius: .0105, secondaryTipRadius: .0075, twigTipRadius: .0035,
    snowHalfAngle: .32, crownWarp: .075, crownLightness: .07, underside: .70,
    leafScale: [.60,.72,.60], leafDrop: .009, leafProfilePower: .72, lowerLight: [.85,.88],
    // Leaf-only centres cover the inner forks. The outer sprays give each crown an uneven edge.
    leafCenters: { 13: [.003,.759,.059], 14: [.004,.647,.100], 15: [.119,.662,-.126], 16: [.063,.765,-.052],
      17: [-.056,.717,.001], 19: [-.090,.827,.041], 22: [-.075,.657,-.130], 23: [.037,.667,.007] },
    sprays: [[0,-.142,.645,.077],[1,-.213,.653,.203],[3,-.068,.648,.135],[5,.284,.6405,.149],
      [6,.361,.628,.0285],[8,.177,.742,-.197],[9,.026,.656,-.156],[11,-.2285,.735,-.1185],
      [19,-.197,.645,-.070],[20,.028,.8975,.081]],
    shadowRadius: 1.30, shadeOpacity: .17, shadowLift: .014, leafLift: .028,
    carpet: 79, carpetRadius: 1.28, leafSize: [.071,.014,.034] },
  bench: { faces: [5.4,12.1], width: 1.4, seat: .45, depth: .48, slats: 4, plank: .050,
    leg: .073, legInset: .15, back: [.61,.76], railWidth: .103, bevel: .015, snowSeat: .033, snowBack: .027 },
  beds: { seed: 2802801410, centers: [[1.26,9.11],[1.29,10.80],[1.23,12.39]], width: .90, depth: 1.33, height: .20,
    board: .055, bevel: .014, drift: 5, stems: 5, heightRange: [.25,.49], stemRadius: .011,
    head: .054, tulipPetals: 3, daisyPetals: 7, lavenderWhorls: 5, mumPetals: 9, leafRadius: [.032,.072,.019],
    snowOverhang: .025, snowDepth: .045, stemLean: .025, leafOffset: .023, pollenLift: .012,
    driftSpread: [.27,.33], stemSpread: [.15,.14], lavenderLean: .009, lavenderBase: .034 },
  greenhouse: { offset: [.43,-.89], w: 2.04, d: 1.42, high: 2.02, low: 1.62, bar: .042, sill: .12,
    door: .65, glass: .18, eave: .27, shelfY: .81, shelfD: .34, shelfSlats: 5, shelfGap: .018, shelfX: .37,
    bed: [.47,.18,.88], pots: [[.33,.00,.12],[.61,.035,.10],[.86,-.025,.085]], potHeight: .19,
    bedOffset: [-.72,.04], bevel: .009, rimRatio: .105, insideRatio: .88 },
  lanterns: { sites: [[4.60,9.68],[7.87,10.55],[9.39,12.46],[11.94,10.17],[11.60,13.19]],
    height: .50, foot: [.145,.082,.14], post: .095, body: [.176,.17,.16], roof: [.246,.060,.22],
    poolRadius: .95, poolOpacity: .42, poolLift: .066, snowLift: .009, emissive: 1.12, bevel: .012 },
  light: { shade: '#ACBFCE', wet: '#9AACA8', cloudDim: .31, rainDim: .39, wetGround: .20,
    moonFill: .34, moonGround: .40, grassBounce: '#A5AB92', snowBounce: '#FEFFFA',
    duskGlow: .34, night2d: '#9699D5', snowNight2d: '#A2B0C3', overcast2d: '#637C951B', wet2d: '#415F6726' },
  particles: {
    petals: { n: 55, size: [.040,.014,.026], speed: .23, range: 2.3 },
    leaves: { n: 70, size: [.070,.019,.034], speed: .32, range: 2.2 },
    flies: { n: 30, size: .10, opacity: .85, period: [3.4,4.9], range: 2.7, height: [.32,1.25] },
    rain: { n: 126, size: [.006,.090,.006], speed: 3.9, opacity: .44, lean: .16 },
    snow: { n: 226, size: [.025,.019,.023], speed: .32, opacity: .85 },
    height: 3.62, crownRelease: .93, drift: .23, edgeMargin: .04, cameraFade: [2.2,3.0], ringsOpacity: .60, dotTexture: 64 },
};

const colors = gardenArt.colors, TAU = 2 * Math.PI;
const clamp01 = x => Math.max(0, Math.min(1, x));
const mix = (a,b,t) => a + (b-a)*t;
const offset = ([x,z],[dx,dz]) => [x+dx,z+dz];
const distance = (a,b) => Math.hypot(b[0]-a[0],b[1]-a[1]);
function randomSource(seed) {
  return () => { seed = (Math.imul(seed,1664525) + 1013904223) >>> 0; return seed / 4294967296; };
}
function mixSwatch(from,to,t,lightness=1) {
  const rgb=[1,3,5].map(i=>mix(parseInt(from.slice(i,i+2),16),parseInt(to.slice(i,i+2),16),t)/255);
  const light=(Math.min(...rgb)+Math.max(...rgb))/2, adjusted=clamp01(light*lightness);
  const chroma=(1-Math.abs(2*adjusted-1))/(1-Math.abs(2*light-1)||1);
  return '#'+rgb.map(c=>Math.round(255*clamp01(adjusted+(c-light)*chroma)).toString(16).padStart(2,'0')).join('');
}
function crownClusters(tree) {
  const t=gardenArt.trees,rnd=randomSource(tree.seed);
  return t.crown.map(([u,v,w,r])=>({
    center:[u,v,w], radii:[r*mix(.90,1.15,rnd()),r*mix(.70,.88,rnd()),r*mix(.90,1.15,rnd())],
    rotation:[(rnd()-.5)*.38,rnd()*TAU,(rnd()-.5)*.34], tint:rnd(), light:1+(2*rnd()-1)*t.crownLightness,
  }));
}
function leafyCrown(tree,anchors) {
  const t=gardenArt.trees,rnd=randomSource(tree.seed+2);
  const clumps=anchors.map((base,i)=>{
    const [x,y,z]=base.center;
    return {...base,center:t.leafCenters[i]??[x,y-t.leafDrop,z]};
  });
  for (const [index,...site] of t.sprays) {
    const base=anchors[index],center=tree.sprayCenters?.[index]??site;
    clumps.push({...base,center,rotation:[base.rotation[0],rnd()*TAU,base.rotation[2]],
      tint:rnd(),light:1+(2*rnd()-1)*t.crownLightness});
  }
  const heights=clumps.map(c=>c.center[1]),middle=(Math.min(...heights)+Math.max(...heights))/2;
  return clumps.map(c=>({...c,radii:c.radii.map((r,k)=>r*t.leafScale[k]),
    light:c.light*(c.center[1]<middle?mix(...t.lowerLight,rnd()):1)}));
}
function leafCoordinate(value) {
  return Math.sign(value)*Math.abs(value)**gardenArt.trees.leafProfilePower;
}
const planLeafRim=Array.from({length:32},(_,i)=>{
  const angle=TAU*i/32;
  return [leafCoordinate(Math.cos(angle)),leafCoordinate(Math.sin(angle))];
});
function treePoint([x,z],tree,[u,v,w]) {
  const c=Math.cos(tree.twist),s=Math.sin(tree.twist),h=tree.height;
  return [x+h*(c*u+s*w),h*v,z+h*(c*w-s*u)];
}
function treeSkeleton(tree,clusters) {
  const t=gardenArt.trees,rnd=randomSource(tree.seed+1),branches=[];
  function branch(kind,start,end,bow,segments,base,tip) {
    const points=Array.from({length:segments+1},(_,i)=>{
      const u=i/segments;
      return start.map((v,k)=>mix(v,end[k],u)+4*u*(1-u)*bow[k]);
    });
    const part={kind,points,base,tip};
    branches.push(part);
    return part;
  }
  const radius=tree.height*t.trunkRadius;
  const trunk=branch('trunk',[0,0,0],t.trunkTop,t.trunkBow,t.trunkSegments,radius,radius*.42);
  function grow(kind,parent,joint,clump) {
    const main=kind==='main',start=parent.points[joint],[cx,cy,cz]=clump.center;
    const yaw=Math.atan2(cx-start[0],cz-start[2]),reach=Math.min(...clump.radii)*.73;
    // The terminal fork and its two twig tips fit inside the clump's smallest inscribed sphere.
    const end=[cx-.22*reach*Math.sin(yaw),cy-.65*reach,cz-.22*reach*Math.cos(yaw)];
    const sweep=Math.hypot(cx-start[0],cy-start[1],cz-start[2])*mix(.055,.125,rnd())*(rnd()<.5?-1:1);
    const bow=[Math.cos(yaw)*sweep,-(end[1]-start[1])*mix(.09,.18,rnd()),-Math.sin(yaw)*sweep];
    const base=mix(parent.base,parent.tip,joint/(parent.points.length-1))*(main ? .76 : .60);
    const part=branch(kind,start,end,bow,main?t.limbSegments:t.secondarySegments,base,main?t.mainTipRadius:t.secondaryTipRadius);
    const previous=part.points.at(-2),lastLength=Math.hypot(...end.map((v,k)=>v-previous[k]));
    for (const side of [-1,1]) {
      const angle=yaw+side*mix(.65,1.35,rnd()),spread=reach*mix(.49,.76,rnd());
      const twigEnd=[cx+Math.sin(angle)*spread,cy+reach*mix(.22,.61,rnd()),cz+Math.cos(angle)*spread];
      const back=side<0?Math.min(1,.24*reach/lastLength):0;
      const twigStart=end.map((v,k)=>mix(v,previous[k],back)),twigBase=mix(part.tip,base,back/(part.points.length-1))*.72;
      branch('twig',twigStart,twigEnd,[.08*spread*Math.cos(angle),-.10*reach,-.08*spread*Math.sin(angle)],3,twigBase,t.twigTipRadius);
    }
    return part;
  }
  for (const {joint,tip,laterals} of t.boughs) {
    const main=grow('main',trunk,joint,clusters[tip]);
    laterals.forEach((target,i)=>{
      const ring=Math.round(t.limbSegments*mix(.27,.80,i/(laterals.length-1)));
      grow('secondary',main,ring,clusters[target]);
    });
  }
  return branches;
}
export const gardenPalette = season => gardenArt.seasons[Object.hasOwn(seasons,season) ? season : gardenDefault.season];

// Keep the displayed mixture when a second change arrives before the first one finishes.
export function gardenTransition(initial = gardenDefault, bucket = 'day') {
  const keys = [...Object.keys(seasons), ...Object.keys(weathers), 'night', 'lantern'];
  function weights(state, time) {
    const { season, weather } = gardenFacts(state);
    return Object.fromEntries(keys.map(k => [k, k === 'night' ? Number(time === 'night') :
      k === 'lantern' ? (time === 'night' ? 1 : time === 'dusk' ? gardenArt.light.duskGlow : 0) : Number(k === season || k === weather)]));
  }
  let to = weights(initial,bucket), from = to, start = -Infinity;
  function sample(now) {
    const t = clamp01((now-start)/gardenArt.fadeMs);
    if (t === 1) return to;
    const eased = t*t*(3-2*t);
    return Object.fromEntries(keys.map(k => [k, mix(from[k],to[k],eased)]));
  }
  return { sample, set(state,time,now) {
    const next = weights(state,time);
    if (keys.every(k => next[k] === to[k])) return;
    from = sample(now); to = next; start = now;
  } };
}

// Catmull–Rom centre lines sampled with distance and a bank normal, shared by both renderers.
function course(points) {
  const out = [];
  function at(a,b,c,d,t) {
    return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
  }
  const steps = gardenArt.water.bendSteps;
  for (let i=0; i<points.length-1; i++) {
    const a=points[Math.max(0,i-1)], b=points[i], c=points[i+1], d=points[Math.min(points.length-1,i+2)];
    for (let j=0;j<steps;j++) out.push([at(a[0],b[0],c[0],d[0],j/steps),at(a[1],b[1],c[1],d[1],j/steps)]);
  }
  out.push(points.at(-1));
  let length=0;
  return out.map(([x,z],i) => {
    const prev=out[Math.max(0,i-1)], next=out[Math.min(out.length-1,i+1)], span=distance(prev,next) || 1;
    if (i) length += distance(prev,out[i]);
    return {x,z,s:length,nx:(prev[1]-next[1])/span,nz:(next[0]-prev[0])/span};
  });
}
function spaced(line, spacing) {
  const result=[];
  let next=spacing/2;
  for (const p of line) if (p.s >= next) { result.push(p); next+=spacing; }
  return result;
}
function stoneInstance(x,z,surface,base,rnd,finish) {
  const t=gardenArt.stones,size=mix(...t.size,rnd()),depth=mix(size,mix(...t.size,rnd()),.55);
  const scale=[base[0]*size,base[1]*size*mix(...t.flatten,finish()),base[2]*depth];
  const y=surface+scale[1]*(finish()<t.halfSunk?0:mix(.28,.54,finish()));
  const yaw=rnd()*TAU,shade=clamp01(rnd()*1.22-.11);
  const color=mixSwatch(t.base,t.dark,shade,1+(2*finish()-1)*t.lightness);
  return {x,y,z,scale,yaw,color};
}
// One weathered profile supplies the body and both deposits, including their shared rim vertices.
function stonePoint(angle,row) {
  const t=gardenArt.stones,[radius,height]=t.profile[row];
  const noise=.70*Math.cos(3*angle+1.35)+.30*Math.sin(5*angle-.82);
  const r=radius*(1+t.outlineNoise*noise),x=r*Math.cos(angle),z=r*Math.sin(angle);
  return [x,height+.025*x-.017*z,z];
}
function edgeStones(plan,rnd=randomSource(gardenArt.stones.edgeSeed)) {
  const w=gardenArt.water,t=gardenArt.stones,finish=randomSource(t.finishSeed),stones=[];
  for (const p of spaced(plan.stream,w.stoneEvery)) for (const sign of [-1,1]) {
    if (rnd()>w.stoneChance || distance([p.x,p.z],plan.spots.bridge)<gardenArt.bridge.slabWidth) continue;
    const edge=mix(...w.stoneOffset,rnd()),span=sign*(bankWidth(p.s)+edge);
    const rock=stoneInstance(p.x+p.nx*span,p.z+p.nz*span,edge<0?w.surface:gardenArt.path.surface,w.bankRock,rnd,finish);
    rock.moss=rnd()<t.mossShare;
    if (rnd()<w.foamChance) rock.foam={nx:p.nx,nz:p.nz,sign};
    stones.push(rock);
  }
  for (let i=0;i<plan.pond.length;i+=w.pondStoneStride) {
    if (rnd()<.32 || i<5 || i>plan.pond.length-4) continue;
    const [x,z]=plan.pond[i],rock=stoneInstance(x,z,w.surface+.003,w.bankRock,rnd,finish);
    rock.moss=rnd()<t.mossShare;
    stones.push(rock);
  }
  return stones;
}
function steppingStones(plan) {
  const p=gardenArt.path,rnd=randomSource(p.seed),finish=randomSource(gardenArt.stones.finishSeed+1);
  const front=plan.deckEnd+gardenArt.steps.count*gardenArt.steps.tread;
  const stones=[];
  for (const [index,line] of plan.paths.entries()) for (const q of spaced(line,p.spacing)) {
    const shift=mix(-p.jitter,p.jitter,rnd()),x=q.x+q.nx*shift,z=q.z+q.nz*shift;
    const rock=stoneInstance(x,z,p.surface,p.stone,rnd,finish);
    const outline=stoneFootprint(rock);
    const halfDepth=Math.max(...outline.map(([,dz])=>-dz));
    if (index===0 && z-halfDepth<front+p.firstClearance) continue;
    if (distance([x,z],p.pad)<p.padRadius+Math.max(...outline.map(([dx,dz])=>Math.hypot(dx,dz)))) continue;
    stones.push(rock);
  }
  return stones;
}
function stoneFootprint({scale,yaw},row=(gardenArt.stones.profile.length-1)/2) {
  const t=gardenArt.stones,c=Math.cos(yaw),s=Math.sin(yaw);
  return Array.from({length:t.sides},(_,i)=>{
    const [u,,v]=stonePoint(TAU*i/t.sides,row);
    return [c*u*scale[0]+s*v*scale[2],c*v*scale[2]-s*u*scale[0]];
  });
}
const bankWidth = s => (gardenArt.water.width + gardenArt.water.widthSwing*Math.sin(s*1.8))/2;
function meadowWidth(s) {
  const m=gardenArt.meadow;
  return bankWidth(s)+m.reach+m.lobe*(Math.sin(s*2.1)+.52*Math.sin(s*3.5+.8));
}
function pondOutline(centre) {
  const { pondRadii:[rx,rz], pondSides:n, pondNoise:[w1,w2] } = gardenArt.water;
  return Array.from({length:n},(_,i) => {
    const a=TAU*i/n, r=1+w1*Math.sin(3*a+.7)+w2*Math.cos(5*a-.6);
    return offset(centre,[rx*r*Math.cos(a),rz*r*Math.sin(a)]);
  });
}
function iceOutline(pond) {
  const w=gardenArt.water,n=pond.length,start=Math.floor(w.iceArc[0]*n),count=Math.floor(w.iceArc[1]*n);
  const shore=Array.from({length:count+1},(_,i)=>pond[(start+i)%n]);
  const inner=[];
  for (let i=count-1;i>0;i--) {
    const t=i/count,opposite=pond[(start+n-i)%n];
    // Displace the free edge across the pond. The two ends round back along the shoreline tangent.
    const wave=w.iceEdgeWaves.reduce((sum,[amp,hz,phase])=>sum+amp*Math.sin(TAU*t*hz+phase),0);
    const across=.49+wave+.34*Math.cos(Math.PI*t)**8;
    inner.push(shore[i].map((v,k)=>mix(v,opposite[k],across)));
  }
  return [...shore,...inner];
}
export function gardenLayout(layout) {
  const spots=layout.spots.garden, stepsX=layout.spots.balcony.railing[0];
  const [,balconyZ,,balconyDepth]=layout.rooms.balcony.rect;
  const deckEnd=balconyZ+balconyDepth;
  const p=gardenArt.path, bridge=spots.bridge;
  const [x,z,w,d]=layout.rooms.garden.rect, inset=gardenArt.fence.inset, [fx,fz]=gardenArt.bench.faces;
  const pond=pondOutline(spots.pond);
  return { rect:layout.rooms.garden.rect, spots, stepsX, deckEnd, pond, ice:iceOutline(pond),
    benchYaw:Math.atan2(fx-spots.bench[0],fz-spots.bench[1]),
    fencePosts:[[x+inset,z+inset],[x+inset,z+d-inset],[x+w-inset,z+d-inset],[x+w-inset,z+inset]],
    stream:course([gardenArt.water.source,...gardenArt.water.course,bridge,...gardenArt.water.tail,offset(spots.pond,gardenArt.water.mouthOffset)]),
    paths:[course([[stepsX,deckEnd+gardenArt.steps.count*gardenArt.steps.tread],...p.fromSteps,offset(bridge,p.nearBridge)]),
      course([offset(bridge,p.farBridge),p.fork,...p.toHouse,spots.greenhouse]),
      course([p.fork,...p.toPad])],
    trees:Object.fromEntries(['cherry','maple'].map(name => [name,offset(spots[gardenArt.trees[name].anchor],gardenArt.trees[name].offset)])),
    house:offset(spots.greenhouse,gardenArt.greenhouse.offset),
  };
}

export function gardenFloorAt(z, layout) {
  const start=layout.rooms.balcony.rect[1]+layout.rooms.balcony.rect[3];
  return -Math.min(gardenArt.steps.count, Math.max(0, Math.floor((z-start)/gardenArt.steps.tread))) * gardenArt.steps.rise;
}

function paintedMap(THREE,w,h,paint) {
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  paint(canvas.getContext('2d'),w,h);
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=4;
  return texture;
}

function lawnMap(THREE) {
  const rnd=randomSource(gardenArt.seed), { texture, washes, flecks, blades }=gardenArt.base;
  return paintedMap(THREE,...texture,(p,w,h) => {
    p.fillStyle=colors.white; p.fillRect(0,0,w,h);
    for (let i=0;i<washes;i++) {
      const x=rnd()*w,z=rnd()*h,r=(.024+rnd()*.065)*h;
      const g=p.createRadialGradient(x,z,0,x,z,r);
      g.addColorStop(0,'rgba('+colors.textureWash+',.16)'); g.addColorStop(1,'rgba('+colors.textureWash+',0)');
      p.fillStyle=g; p.fillRect(x-r,z-r,r*2,r*2);
    }
    p.fillStyle=colors.grassSpeck;
    for (let i=0;i<flecks;i++) p.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1);
    p.strokeStyle=colors.grassInk; p.lineWidth=.8; p.beginPath();
    for (let i=0;i<blades;i++) {
      const x=rnd()*w,y=rnd()*h; p.moveTo(x,y); p.lineTo(x+1,y-1.7); p.lineTo(x+2.6,y-.9);
    }
    p.stroke();
  });
}
function rippleMap(THREE) {
  const rnd=randomSource(gardenArt.seed+1);
  const tex=paintedMap(THREE,...gardenArt.water.rippleTexture,(p,w,h) => {
    p.fillStyle=colors.rippleGround; p.fillRect(0,0,w,h);
    for (let i=0;i<gardenArt.water.rippleCount;i++) {
      const x=rnd()*w,y=rnd()*h,length=(.04+.27*rnd())*w;
      p.strokeStyle=i%4 ? colors.rippleLight : colors.rippleShade;
      p.lineWidth=1+rnd();
      for (const dx of [-w,0,w]) for (const dy of [-h,0,h]) {
        p.beginPath(); p.moveTo(x+dx,y+dy);
        p.quadraticCurveTo(x+dx+length*.49,y+dy+3,x+dx+length,y+dy); p.stroke();
      }
    }
  });
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  return tex;
}

export function buildGarden(THREE, layout) {
  const plan=gardenLayout(layout), [west,north,w,d]=plan.rect;
  const root=new THREE.Group(); root.name='Garden'; root.position.y=gardenArt.base.y;
  // The established hedge, banks, flower beds and pad have independent scatter seeds.
  let rnd=randomSource(gardenArt.fence.hedge.seed);
  const between=(lo,hi)=>mix(lo,hi,rnd());
  const dummy=new THREE.Object3D(), tint=new THREE.Color(), up=new THREE.Vector3(0,1,0);
  const va=new THREE.Vector3(), vb=new THREE.Vector3(), sizes=new Map(), batches=new Map(), shaded=[];
  const geometryStyle=gardenArt.geometry;
  const seasonal=[], crowns=[];
  function matte(color,options={}) {
    const mat=new THREE.MeshStandardMaterial({color,roughness:geometryStyle.roughness,...options});
    shaded.push({mat,base:mat.color.clone()});
    return mat;
  }
  const materials={
    solid:matte(colors.white), pale:matte(colors.fence), grass:matte(colors.snow,{map:lawnMap(THREE)}), hedge:matte(colors.hedge),
    meadow:matte(colors.moss,{transparent:true,depthWrite:false}),
    snow:matte(colors.snow), carpet:matte(colors.white), stone:matte(colors.white), gravel:matte(colors.gravel),
    fringe:matte(colors.gravelEdge,{transparent:true,opacity:gardenArt.path.edgeOpacity,depthWrite:false}),
    bed:matte(colors.riverbed), glass:matte(colors.glass,{transparent:true,opacity:gardenArt.greenhouse.glass,depthWrite:false,side:THREE.DoubleSide}),
    water:matte(colors.water,{transparent:true,opacity:gardenArt.water.alpha,depthWrite:false,map:rippleMap(THREE)}),
    pond:matte(colors.pond,{transparent:true,opacity:gardenArt.water.pondAlpha,depthWrite:false}),
    foam:matte(colors.foam,{transparent:true,opacity:gardenArt.water.foamOpacity,depthWrite:false}),
    ice:matte(colors.pondIce), streamIce:matte(colors.ice),
    vein:matte(colors.iceVein), paper:matte(colors.paper), leaves:matte(colors.white), potInside:matte(colors.potInside,{side:THREE.BackSide}),
  };
  materials.pond.map=materials.water.map.clone(); materials.pond.map.needsUpdate=true;
  const soft=paintedMap(THREE,gardenArt.particles.dotTexture,gardenArt.particles.dotTexture,(p,w,h) => {
    const g=p.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
    g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.35,'rgba(255,255,255,.58)');
    g.addColorStop(1,'rgba(255,255,255,0)'); p.fillStyle=g; p.fillRect(0,0,w,h);
  });
  const unlit=(color,opts={})=>new THREE.MeshBasicMaterial({color,transparent:true,depthWrite:false,...opts});
  materials.pool=unlit(colors.lamp,{map:soft,toneMapped:false});
  materials.shadow=unlit(colors.shade,{map:soft});
  for (const [name,mat] of Object.entries(materials)) mat.name=name;
  const matsBySeason={};
  function fades(mat,key,peak=1) {
    // The solid seasonal layers dissolve in place; overlapping crowns keep their depth at every fade weight.
    mat.alphaHash=peak===1; mat.transparent=!mat.alphaHash; mat.depthWrite=mat.alphaHash;
    mat.userData.seasonal=true;
    seasonal.push({mat,key,peak});
    return mat;
  }
  fades(materials.snow,'winter'); fades(materials.ice,'winter',gardenArt.water.iceOpacity);
  fades(materials.streamIce,'winter',gardenArt.water.rimOpacity); fades(materials.vein,'winter',gardenArt.water.crackOpacity);
  fades(materials.carpet,'autumn');
  for (const key of ['spring','summer','autumn']) {
    matsBySeason[key]=fades(matte(colors.white),key);
    matsBySeason[key].name=key+' flowers';
  }
  const bark=matte(colors.trunk),twigWood=matte(colors.twig);
  bark.name='bark'; twigWood.name='twig';
  const pebble=new THREE.IcosahedronGeometry(1,geometryStyle.pebbleDetail);
  const stoneStyle=gardenArt.stones,stoneBody=matte(stoneStyle.base,{roughness:stoneStyle.roughness});
  const moss=matte(stoneStyle.moss,{roughness:stoneStyle.roughness});
  stoneBody.name='stone'; moss.name='stone moss';
  const inverseStoneTint=new THREE.Color().setRGB(1/stoneBody.color.r,1/stoneBody.color.g,1/stoneBody.color.b);
  function stoneGeometry(rows,rise=0) {
    const theta=Math.PI*rows/(stoneStyle.profile.length-1);
    const geo=new THREE.SphereGeometry(1,stoneStyle.sides,rows,0,TAU,0,theta),pos=geo.attributes.position;
    for (let row=0;row<=rows;row++) {
      const thickness=rise*(1-(row/rows)**2);
      for (let side=0;side<=stoneStyle.sides;side++) {
        const [x,height,z]=stonePoint(Math.PI-TAU*side/stoneStyle.sides,row);
        pos.setXYZ(row*(stoneStyle.sides+1)+side,x,height+thickness,z);
      }
    }
    geo.computeVertexNormals();
    return geo;
  }
  const rockShape=stoneGeometry(stoneStyle.profile.length-1),mossCap=stoneGeometry(stoneStyle.mossRows,stoneStyle.mossRise);
  const snowCap=stoneGeometry(stoneStyle.snowRows,stoneStyle.snowRise);
  function placeStone({x,y,z,scale,yaw,color,moss:mossy}) {
    const point=[x,y,z],rot=[0,yaw,0];
    place(rockShape,stoneBody,point,scale,rot,new THREE.Color(color).multiply(inverseStoneTint));
    if (mossy) place(mossCap,moss,point,scale,rot);
    place(snowCap,materials.snow,point,scale,rot);
  }
  function warpFoliage(geometry) {
    const pos=geometry.attributes.position;
    for (let i=0;i<pos.count;i++) {
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),k=1+gardenArt.trees.crownWarp*Math.sin(5*x+2*y)*Math.cos(4*z-2*y);
      pos.setXYZ(i,x*k,y*k,z*k);
    }
    return geometry;
  }
  const hedgeShape=warpFoliage(pebble.clone()); hedgeShape.computeVertexNormals();
  // Broaden the shoulders of each small spray and transform its smooth normals with the same profile.
  const crown=warpFoliage(new THREE.IcosahedronGeometry(1,geometryStyle.blobDetail));
  const positions=crown.attributes.position,normals=crown.attributes.normal,leafTones=[];
  const leafNormal=new THREE.Vector3(),normalPower=1-gardenArt.trees.leafProfilePower;
  for (let i=0;i<normals.count;i++) {
    const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
    positions.setXYZ(i,leafCoordinate(x),leafCoordinate(y),leafCoordinate(z));
    leafNormal.set(normals.getX(i)*Math.abs(x)**normalPower,normals.getY(i)*Math.abs(y)**normalPower,
      normals.getZ(i)*Math.abs(z)**normalPower).normalize();
    normals.setXYZ(i,leafNormal.x,leafNormal.y,leafNormal.z);
    const shade=mix(gardenArt.trees.underside,1,THREE.MathUtils.smoothstep(leafNormal.y,-.85,.26));
    leafTones.push(shade,shade,shade);
  }
  crown.setAttribute('color',new THREE.Float32BufferAttribute(leafTones,3));
  const cone=new THREE.CylinderGeometry(geometryStyle.branchTaper,1,1,geometryStyle.branchSides);
  const rod=new THREE.CylinderGeometry(1,1,1,geometryStyle.branchSides);
  const potShape=new THREE.CylinderGeometry(1,geometryStyle.potFoot,1,geometryStyle.potSides,1,true);
  const potRim=new THREE.TorusGeometry(1,gardenArt.greenhouse.rimRatio,...geometryStyle.lipSegments).rotateX(Math.PI/2);
  const disk=new THREE.CircleGeometry(1,gardenArt.path.padSides).rotateX(-Math.PI/2);
  const flat=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const ring=new THREE.RingGeometry(geometryStyle.ringInner,1,geometryStyle.ringSides).rotateX(-Math.PI/2);
  function boardGeometry(w,h,d,r) {
    const key=[w,h,d,r].join('/');
    if (sizes.has(key)) return sizes.get(key);
    r=Math.min(r,w*.24,h*.24,d*.24);
    const a=w/2-r,b=h/2-r,s=new THREE.Shape();
    s.moveTo(-a,-b); s.lineTo(a,-b); s.lineTo(a,b); s.lineTo(-a,b); s.closePath();
    const geo=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelSize:r,bevelThickness:r,bevelSegments:1,steps:1})
      .translate(0,0,r-d/2);
    sizes.set(key,geo); return geo;
  }
  // Retain only the static architecture transforms for the optional silhouette pass.
  const structure=[];
  let tracing=false;
  // One draw per (shape, material). Branches, boards, pebbles, foliage and flower heads share instance buffers.
  function place(geo,mat,point,scale=[1,1,1],rot=[0,0,0],color=colors.white) {
    const key=geo.id+'/'+mat.id;
    if (!batches.has(key)) batches.set(key,{geo,mat,items:[]});
    dummy.position.fromArray(point); dummy.scale.fromArray(scale);
    if (rot.isQuaternion) dummy.quaternion.copy(rot);
    else dummy.rotation.set(...rot);
    dummy.updateMatrix();
    const matrix=dummy.matrix.clone();
    batches.get(key).items.push([matrix,color]);
    if(tracing)structure.push([geo,matrix]);
  }
  function board(w,h,d,x,y,z,color,bevel=gardenArt.bench.bevel,yaw=0,mat=materials.solid) {
    place(boardGeometry(w,h,d,bevel),mat,[x,y,z],[1,1,1],[0,yaw,0],color);
  }
  function limb(a,b,radius,mat,color,geometry=cone) {
    va.fromArray(a); vb.fromArray(b).sub(va);
    const len=vb.length(), q=new THREE.Quaternion().setFromUnitVectors(up,vb.divideScalar(len));
    const centre=va.addScaledVector(vb,len/2);
    place(geometry,mat,centre.toArray(),[radius,len,radius],q,color);
  }
  function mesh(geo,mat,name,order=0) {
    const item=new THREE.Mesh(geo,mat);
    item.name=name; item.receiveShadow=true; item.renderOrder=order;
    root.add(item); return item;
  }
  // Horizontal strips carry longitudinal UVs for current and bank textures, even around a bend.
  function strip(line,edges,y,mat,name,order=0,roundStart=false) {
    const vertices=[],uv=[],indices=[];
    for (const [i,p] of line.entries()) {
      for (const [side,width] of edges(p.s).entries()) {
        const x=p.x+p.nx*width,z=p.z+p.nz*width;
        vertices.push(Math.max(west,Math.min(west+w,x)),y,Math.max(north,Math.min(north+d,z)));
        uv.push(side,p.s/gardenArt.water.wavelength);
      }
      const k=i*2;
      if (i) indices.push(k-2,k-1,k,k,k-1,k+1);
    }
    if (roundStart) {
      const p=line[0],[lo,hi]=edges(0),r=(hi-lo)/2,mid=(hi+lo)/2;
      const cx=p.x+p.nx*mid,cz=p.z+p.nz*mid,hub=vertices.length/3;
      vertices.push(cx,y,cz); uv.push(.5,0);
      for (let i=0;i<=16;i++) {
        const angle=Math.PI*i/16,across=-Math.cos(angle),along=-Math.sin(angle);
        vertices.push(cx+r*(p.nx*across+p.nz*along),y,cz+r*(p.nz*across-p.nx*along));
        uv.push(mat===materials.fringe?0:(1+across)/2,r*along/gardenArt.water.wavelength);
        if (i) indices.push(hub,hub+i,hub+i+1);
      }
    }
    return surface(vertices,uv,indices,mat,name,order);
  }
  function surface(vertices,uv,indices,mat,name,order=0) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(indices); g.computeVertexNormals();
    return mesh(g,mat,name,order);
  }
  function poolFace(points,[cx,cz],y,mat,name,order=0) {
    const vertices=[cx,y,cz], uv=[.5,.5], indices=[];
    points.forEach(([x,z],i) => {
      vertices.push(x,y,z); uv.push(.5+(x-cx)/(2*gardenArt.water.pondRadii[0]),.5-(z-cz)/(2*gardenArt.water.pondRadii[1]));
      if (i) indices.push(0,i+1,i);
    });
    return surface(vertices,uv,indices,mat,name,order);
  }
  const ground=mesh(flat,materials.grass,'Garden lawn');
  ground.position.set(west+w/2,0,north+d/2); ground.scale.set(w,1,d);
  board(w,gardenArt.base.soilDepth,d,west+w/2,-gardenArt.base.soilDepth/2-.004,north+d/2,colors.earth,gardenArt.base.lip);

  tracing=true;
  const steps=gardenArt.steps;
  for (let i=0;i<steps.count;i++) {
    const top=steps.deckY-root.position.y-i*steps.rise, z=plan.deckEnd+(i+.5)*steps.tread;
    if (i===0) {
      // The house plinth supports this landing. Its flat surface continues the balcony deck.
      place(new THREE.BoxGeometry(steps.width,steps.landingThickness,steps.tread),materials.solid,
        [plan.stepsX,top-steps.landingThickness/2,z],[1,1,1],[0,0,0],steps.deckColor);
    } else board(steps.width,top,steps.tread,plan.stepsX,top/2,z,i%2 ? colors.woodEdge : colors.wood,steps.bevel);
  }
  const [postW,postH,postD]=steps.newel;
  for (const sign of [-1,1]) board(postW,postH,postD,plan.stepsX+sign*(steps.gap+postW)/2,
    -gardenArt.base.y+postH/2,plan.deckEnd-steps.railInset,colors.rail,steps.bevel);
  tracing=false;
  const fenceStyle=gardenArt.fence, fenceRandom=randomSource(gardenArt.seed);
  const postHeight=fenceStyle.height+fenceStyle.postRise;
  for (const [x,z] of plan.fencePosts) {
    board(fenceStyle.post,postHeight,fenceStyle.post,x,postHeight/2,z,colors.white,fenceStyle.bevel,0,materials.pale);
    place(pebble,materials.snow,[x,postHeight,z],[fenceStyle.post*.55,fenceStyle.cap*.55,fenceStyle.post*.55]);
  }
  function fence(a,b) {
    const len=distance(a,b),dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len,yaw=Math.atan2(-dz,dx);
    const n=Math.round(len/fenceStyle.spacing);
    for (const y of fenceStyle.beamY) board(len-fenceStyle.post,fenceStyle.beam[0],fenceStyle.beam[1],(a[0]+b[0])/2,y,(a[1]+b[1])/2,colors.fence,fenceStyle.bevel,yaw);
    const picket=boardGeometry(fenceStyle.width,fenceStyle.height-fenceStyle.point,fenceStyle.depth,fenceStyle.bevel);
    const tipGeom=new THREE.ConeGeometry(1,1,4).rotateY(Math.PI/4);
    for (let i=1;i<n;i++) {
      const along=len*i/n;
      if (Math.min(along,len-along)<fenceStyle.picketClearance) continue;
      const h=fenceStyle.height+mix(-fenceStyle.variation,fenceStyle.variation,fenceRandom()),x=a[0]+dx*along,z=a[1]+dz*along;
      const turn=yaw+mix(-.035,.035,fenceRandom());
      place(picket,materials.pale,[x,(h-fenceStyle.point)/2,z],[1,(h-fenceStyle.point)/(fenceStyle.height-fenceStyle.point),1],[0,turn,0]);
      place(tipGeom,materials.pale,[x,h-fenceStyle.point/2,z],[fenceStyle.width/Math.SQRT2,fenceStyle.point,fenceStyle.depth/Math.SQRT2],[0,turn,0]);
      place(pebble,materials.snow,[x,h-fenceStyle.cap*.5,z],[fenceStyle.width*.63,fenceStyle.cap,fenceStyle.depth*.8],[0,turn,0]);
    }
  }
  for (let i=1;i<plan.fencePosts.length;i++) fence(plan.fencePosts[i-1],plan.fencePosts[i]);
  const hedge=fenceStyle.hedge;
  for (let i=0;i<hedge.count;i++) {
    const x=hedge.x+between(-hedge.jitter,hedge.jitter), z=mix(hedge.from,hedge.to,i/(hedge.count-1));
    place(hedgeShape,materials.hedge,[x,hedge.y,z],hedge.radii.map(v=>v*between(.84,1.17)),[0,rnd()*TAU,0]);
    place(pebble,materials.snow,[x,hedge.capY,z],hedge.radii.map((v,j)=>v*(j===1 ? .20 : .77)),[0,rnd(),0]);
  }
  const pathStyle=gardenArt.path, bridgeStyle=gardenArt.bridge, waterStyle=gardenArt.water;
  const closedPond=[...plan.pond,plan.pond[0]], pond=plan.spots.pond;
  const meadow=gardenArt.meadow;
  // A feathered, low meadow follows the water and links the raised beds. The centre lawn stays open.
  const wash=paintedMap(THREE,meadow.washSize,4,(p,n,h) => {
    const grad=p.createLinearGradient(0,0,n,0);
    for (const [at,alpha] of [[0,0],[.11,.75],[.29,1],[.71,1],[.90,.73],[1,0]])
      grad.addColorStop(at,'rgba(255,255,255,'+alpha+')');
    p.fillStyle=grad; p.fillRect(0,0,n,h);
  });
  materials.meadow.map=wash;
  materials.fringe.map=wash;
  materials.gravel.map=paintedMap(THREE,pathStyle.grainTexture,pathStyle.grainTexture,(p,w,h)=>{
    const grain=randomSource(gardenArt.seed+2);
    p.fillStyle=colors.white; p.fillRect(0,0,w,h); p.fillStyle=colors.gravelGrain+'55';
    for (let i=0;i<pathStyle.flecks;i++) p.fillRect(grain()*w,grain()*h,1+grain(),1+grain());
  });
  materials.gravel.map.wrapS=materials.gravel.map.wrapT=THREE.RepeatWrapping;
  const bedLine=course([meadow.bedEnds[0],...gardenArt.beds.centers,meadow.bedEnds[1]]);
  strip(plan.stream,s=>[-meadowWidth(s),meadowWidth(s+.7)],meadow.y,materials.meadow,'Meadow banks',-1);
  strip(bedLine,s=>[-meadow.bedReach,meadow.bedReach+meadow.lobe*Math.sin(s*2.4)],meadow.y,materials.meadow,'Flower bed verge',-1);
  const pondBank=course([...plan.pond.filter((_,i)=>i%4===0),plan.pond[0]]);
  strip(pondBank,()=>[-meadow.pondReach,meadow.pondReach],meadow.y,materials.meadow,'Pond meadow',-1);
  const blades=fades(matte(colors.white),'crown');
  blades.name='meadow grasses';
  for (const p of spaced(plan.stream,meadow.tuftSpacing)) {
    const side=rnd()<.5?-1:1, reach=side*(bankWidth(p.s)+between(meadow.reach*.28,meadow.reach*.79));
    const cx=p.x+p.nx*reach,cz=p.z+p.nz*reach;
    if (cz<north+.12 || plan.paths.some(line=>line.some(q=>Math.hypot(cx-q.x,cz-q.z)<pathStyle.width/2))) continue;
    for (let i=0;i<meadow.blades;i++) {
      const x=cx+between(-meadow.tuftScatter,meadow.tuftScatter),z=cz+between(-meadow.tuftScatter,meadow.tuftScatter);
      place(pebble,blades,[x,meadow.bladeSize[1]*.67,z],meadow.bladeSize,[between(-.42,.42),rnd()*TAU,between(-.42,.42)],
        meadow.bladeColor[i%meadow.bladeColor.length]);
    }
  }
  strip(plan.stream,s=>[-bankWidth(s)-waterStyle.bedWidth,bankWidth(s)+waterStyle.bedWidth],pathStyle.surface,materials.bed,'Stream bank');
  poolFace(closedPond,pond,pathStyle.surface+.001,materials.bed,'Pond bed');
  strip(plan.stream,s=>[-bankWidth(s),bankWidth(s)],waterStyle.surface,materials.water,'Stream current',1);
  poolFace(closedPond,pond,waterStyle.surface+.003,materials.pond,'Pond',1);
  for (const sign of [-1,1]) {
    strip(plan.stream,s=>sign<0 ? [-bankWidth(s),-bankWidth(s)+waterStyle.rim] : [bankWidth(s)-waterStyle.rim,bankWidth(s)],
      waterStyle.surface+waterStyle.iceLift,materials.streamIce,'Winter stream rim',3);
  }
  const iceY=waterStyle.surface+waterStyle.iceLift;
  const iceIndices=THREE.ShapeUtils.triangulateShape(plan.ice.map(([x,z])=>new THREE.Vector2(x,z)),[]);
  surface(plan.ice.flatMap(([x,z])=>[x,iceY,z]),plan.ice.flatMap(([x,z])=>[x-pond[0],z-pond[1]]),
    iceIndices.flatMap(([a,b,c])=>[a,c,b]),materials.ice,'Pond half ice',3);
  for (const crack of waterStyle.iceCracks) for (let i=1;i<crack.length;i++) {
    const point=([dx,dz])=>[pond[0]+dx,iceY+waterStyle.crackRadius,pond[1]+dz];
    limb(point(crack[i-1]),point(crack[i]),waterStyle.crackRadius,materials.vein,colors.white,rod);
  }
  rnd=randomSource(stoneStyle.edgeSeed);
  for (const rock of edgeStones(plan,rnd)) {
    placeStone(rock);
    if (rock.foam) {
      const {nx,nz,sign}=rock.foam,[rx,,rz]=rock.scale;
      place(pebble,materials.foam,[rock.x-nx*sign*rx*.6,waterStyle.surface+waterStyle.foamLift,rock.z-nz*sign*rz*.6],
        [rx*.76,waterStyle.foamThickness,rz*.42],[0,-Math.atan2(nz,nx),0]);
    }
  }
  for (let i=0;i<waterStyle.pebbles;i++) {
    const p=plan.stream[Math.floor(rnd()*plan.stream.length)],span=between(-.8,.8)*bankWidth(p.s);
    place(pebble,materials.stone,[p.x+p.nx*span,waterStyle.surface-waterStyle.pebbleDepth,p.z+p.nz*span],waterStyle.wetRock.map(v=>v*between(...waterStyle.pebbleScale)),
      [0,rnd()*TAU,0],colors.moss);
  }
  const [sx,sz]=waterStyle.source;
  for (const [x,y,z,rx,ry,rz] of waterStyle.springRocks) {
    place(pebble,materials.stone,[sx+x,y,sz+z],[rx,ry,rz],[.08,rnd()*.9,-.07],colors.stoneShade);
    place(pebble,materials.stone,[sx+x,y+ry*.65,sz+z],[rx*.84,ry*.40,rz*.76],[0,rnd(),0],colors.moss);
  }
  const fall=waterStyle.fall;
  for (let i=0;i<fall.threads;i++) {
    const dx=(i/(fall.threads-1)-.5)*fall.width;
    const a=[sx+fall.lip[0]+dx,fall.lip[1],sz+fall.lip[2]];
    const b=[sx+fall.foot[0]+dx,fall.foot[1],sz+fall.foot[2]];
    limb(a,b,fall.width/(fall.threads*1.4),i===1?materials.foam:materials.water,colors.white,rod);
    place(pebble,materials.foam,b,fall.froth,[0,i,0]);
  }
  for (const [index,line] of plan.paths.entries()) {
    strip(line,s=>[-pathStyle.width/2-pathStyle.shoulder*(.58+.3*Math.sin(s*4)),pathStyle.width/2+pathStyle.shoulder*(.60+.29*Math.cos(s*3))],
      pathStyle.surface-pathStyle.fringeDrop,materials.fringe,'Soft grass verge',0,index===0);
    strip(line,s=>[-pathStyle.width/2+pathStyle.wobble[0]*Math.cos(s*3),pathStyle.width/2+pathStyle.wobble[1]*Math.sin(s*4)],pathStyle.surface,materials.gravel,'Gravel walk',0,index===0);
  }
  for (const rock of steppingStones(plan)) placeStone(rock);
  const [padX,padZ]=pathStyle.pad;
  const grains=randomSource(pathStyle.padSeed);
  place(disk,materials.gravel,[padX,pathStyle.surface,padZ],[pathStyle.padRadius,1,pathStyle.padRadius]);
  for (let i=0;i<pathStyle.padGrains;i++) {
    const r=Math.sqrt(grains())*pathStyle.padRadius,a=grains()*TAU;
    place(pebble,materials.stone,[padX+r*Math.cos(a),pathStyle.surface+pathStyle.chipLift,padZ+r*Math.sin(a)],pathStyle.chip,[0,a,0],colors.gravelGrain);
  }
  const [bx,bz]=plan.spots.bridge;
  for (const side of [-1,1]) {
    const sideX=side*(bridgeStyle.slabWidth+bridgeStyle.seam)/2;
    board(bridgeStyle.slabWidth,bridgeStyle.thickness,bridgeStyle.span,bx+sideX*Math.cos(bridgeStyle.yaw),bridgeStyle.height-bridgeStyle.thickness/2,bz-sideX*Math.sin(bridgeStyle.yaw),
      side<0 ? colors.stone : colors.stoneShade,bridgeStyle.bevel,bridgeStyle.yaw);
  }
  // Join neighbouring rings into one smoothly tapered tube. A narrow strip follows the sky-facing wood facets.
  function appendBranch(buffer,points,part,snow=false) {
    const sides=geometryStyle.branchSides,faces=snow?2:sides,cols=snow?3:sides,first=buffer.vertices.length/3;
    const halfFacet=Math.PI/sides;
    const tangent=new THREE.Vector3(),side=new THREE.Vector3(),upper=new THREE.Vector3(),vertex=new THREE.Vector3();
    const axis=part.kind==='trunk'?new THREE.Vector3(0,0,1):up;
    for (let i=0;i<points.length;i++) {
      tangent.subVectors(points[Math.min(points.length-1,i+1)],points[Math.max(0,i-1)]).normalize();
      side.crossVectors(tangent,axis);
      if (side.lengthSq()<1e-10) side.set(1,0,0);
      side.normalize(); upper.crossVectors(side,tangent).normalize();
      const radius=mix(part.base,part.tip,i/(points.length-1));
      for (let j=0;j<cols;j++) {
        const angle=snow?(j-1)*gardenArt.trees.snowHalfAngle:TAU*j/sides;
        let outerRadius=radius;
        if (snow) {
          const woodFace=Math.cos(halfFacet)/Math.cos(halfFacet-Math.abs(angle));
          outerRadius*=woodFace+(j===1 ? .055 : .006);
        }
        vertex.copy(points[i]).addScaledVector(upper,outerRadius*Math.cos(angle)).addScaledVector(side,outerRadius*Math.sin(angle));
        buffer.vertices.push(vertex.x,vertex.y,vertex.z);
      }
      if (i===0) continue;
      for (let j=0;j<faces;j++) {
        const a=first+(i-1)*cols+j,b=first+(i-1)*cols+(j+1)%cols;
        buffer.indices.push(a,b,a+cols,b,b+cols,a+cols);
      }
    }
    if (!snow) {
      const last=first+(points.length-1)*cols;
      for (let j=1;j<cols-1;j++) buffer.indices.push(first,first+j+1,first+j,last,last+j,last+j+1);
    }
  }
  function growTree(name) {
    const tree=gardenArt.trees[name],h=tree.height,[x,z]=plan.trees[name],t=gardenArt.trees;
    const local=p=>treePoint(plan.trees[name],tree,p);
    const foliage=fades(matte(gardenPalette('spring')[name],{vertexColors:true}),'crown');
    foliage.name=name;
    const anchors=crownClusters(tree),swatches=[];
    for (const blob of leafyCrown(tree,anchors)) {
      place(crown,foliage,local(blob.center),blob.radii.map(r=>r*h),blob.rotation);
      swatches.push(Object.fromEntries(Object.entries(gardenArt.seasons).map(([season,pal])=>
        [season,new THREE.Color(mixSwatch(pal[name],pal[name+'Tip'],blob.tint,blob.light))])));
    }
    crowns.push({name,mat:foliage,swatches});
    const layers=new Map([bark,twigWood,materials.snow].map(mat=>[mat,{vertices:[],indices:[]}]));
    for (const part of treeSkeleton(tree,anchors)) {
      const points=part.points.map(p=>new THREE.Vector3(...local(p)));
      const wood=part.kind==='trunk'||part.kind==='main'?bark:twigWood;
      appendBranch(layers.get(wood),points,part);
      if (part.kind==='main') appendBranch(layers.get(materials.snow),points,part,true);
    }
    for (const [mat,{vertices,indices}] of layers) {
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      geo.setIndex(indices); geo.computeVertexNormals();
      const wood=mesh(geo,mat,name+' '+mat.name,mat===materials.snow?3:0);
      wood.castShadow=mat!==materials.snow;
    }
    place(flat,materials.shadow,[x,t.shadowLift,z],[2*t.shadowRadius,1,2*t.shadowRadius]);
    const random=randomSource(tree.carpetSeed);
    for (let i=0;i<t.carpet;i++) {
      const a=random()*TAU,r=Math.sqrt(random())*t.carpetRadius,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;
      if (plan.stream.some(p=>Math.hypot(px-p.x,pz-p.z)<bankWidth(p.s)+.11) ||
          Math.hypot((px-plan.spots.pond[0])/waterStyle.pondRadii[0],(pz-plan.spots.pond[1])/waterStyle.pondRadii[1])<1.03) continue;
      place(pebble,materials.carpet,[px,pathStyle.surface+t.leafLift,pz],t.leafSize.map(v=>v*mix(.65,1,random())),
        [.08,random()*TAU,.12],colors.fallen[i%colors.fallen.length]);
    }
  }
  growTree('maple'); growTree('cherry');
  tracing=true;
  const seat=gardenArt.bench,[seatX,seatZ]=plan.spots.bench;
  function benchBoard(width,height,depth,x,y,z,color,mat=materials.solid) {
    const yaw=plan.benchYaw;
    board(width,height,depth,seatX+x*Math.cos(yaw)+z*Math.sin(yaw),y,
      seatZ-x*Math.sin(yaw)+z*Math.cos(yaw),color,seat.bevel,yaw,mat);
  }
  for (let i=0;i<seat.slats;i++) benchBoard(seat.width,seat.plank,seat.depth/seat.slats*.87,0,
    seat.seat-seat.plank/2,seat.depth*((i+.5)/seat.slats-.5),i%2 ? colors.wood : colors.woodEdge);
  for (const side of [-1,1]) for (const end of [-1,1]) {
    const h=end<0 ? seat.back[1] : seat.seat;
    benchBoard(seat.leg,h,seat.leg,side*(seat.width/2-seat.legInset),h/2,end*seat.depth*.37,colors.woodEdge);
  }
  for (const y of seat.back) benchBoard(seat.width,seat.railWidth,seat.plank,0,y,-seat.depth/2,colors.wood);
  tracing=false;
  benchBoard(seat.width*.94,seat.snowSeat,seat.depth*.94,0,seat.seat+seat.snowSeat/2,0,colors.snow,materials.snow);
  benchBoard(seat.width,seat.snowBack,seat.plank*1.25,0,seat.back[1]+seat.railWidth/2,-seat.depth/2,colors.snow,materials.snow);

  const beds=gardenArt.beds;
  rnd=randomSource(beds.seed);
  for (const [bedIndex,[x,z]] of beds.centers.entries()) {
    board(beds.width,beds.height*.8,beds.depth,x,beds.height*.4,z,colors.soil,beds.bevel);
    for (const side of [-1,1]) {
      board(beds.board,beds.height,beds.depth,x+side*beds.width/2,beds.height/2,z,colors.woodEdge,beds.bevel);
      board(beds.width,beds.height,beds.board,x,beds.height/2,z+side*beds.depth/2,colors.wood,beds.bevel);
    }
    board(beds.width+beds.snowOverhang,beds.snowDepth,beds.depth+beds.snowOverhang,x,beds.height,z,colors.snow,beds.bevel,0,materials.snow);
    for (let drift=0;drift<beds.drift;drift++) {
      const u=(rnd()*2-1)*beds.driftSpread[0]*beds.width,v=(rnd()*2-1)*beds.driftSpread[1]*beds.depth;
      for (let j=0;j<beds.stems;j++) {
        const xx=x+u+(rnd()*2-1)*beds.stemSpread[0]*beds.width,zz=z+v+(rnd()*2-1)*beds.stemSpread[1]*beds.depth;
        const h=between(...beds.heightRange), foot=beds.height*.76,y=foot+h, headR=beds.head*between(.77,1.12);
        limb([xx-beds.stemLean,foot,zz],[xx,y,zz],beds.stemRadius,materials.leaves,colors.leaf);
        place(pebble,materials.leaves,[xx+beds.leafOffset,y-h*.51,zz],beds.leafRadius,[.22,rnd()*TAU,-.46],colors.leaf);
        const spring=matsBySeason.spring,summer=matsBySeason.summer,autumn=matsBySeason.autumn;
        if (drift%3) {
          for (let k=0;k<beds.tulipPetals;k++) {
            const a=k*TAU/beds.tulipPetals;
            place(pebble,spring,[xx+headR*.34*Math.cos(a),y,zz+headR*.34*Math.sin(a)],
              [headR*.7,headR*1.08,headR*.67],[0,a,.13],colors.springBloom[(drift+bedIndex)%colors.springBloom.length]);
          }
        } else {
          for (let k=0;k<beds.daisyPetals;k++) {
            const a=k*TAU/beds.daisyPetals;
            place(pebble,spring,[xx+headR*.64*Math.cos(a),y,zz+headR*.64*Math.sin(a)],
              [headR*.60,headR*.23,headR*.31],[0,-a,0],colors.daisy);
          }
          place(pebble,spring,[xx,y+beds.pollenLift,zz],[headR*.47,headR*.29,headR*.47],[0,0,0],colors.pollen);
        }
        for (let k=0;k<beds.lavenderWhorls;k++) {
          const r=headR*(.60-.071*k);
          place(pebble,summer,[xx+beds.lavenderLean*Math.sin(k),y-beds.lavenderBase+k*headR*.54,zz],[r,r*.90,r],[0,k,0],
            colors.lavender[(j+k)%colors.lavender.length]);
        }
        for (let k=0;k<beds.mumPetals;k++) {
          const a=k*2.4,r=headR*Math.sqrt(k/beds.mumPetals);
          place(pebble,autumn,[xx+r*Math.cos(a),y+headR*(1-r/headR)*.53,zz+r*Math.sin(a)],
            [headR*.52,headR*.43,headR*.42],[0,-a,0],colors.mum[drift%colors.mum.length]);
        }
      }
    }
  }
  fades(materials.leaves,'crown');

  tracing=true;
  const greenhouse=gardenArt.greenhouse,[gx,gz]=plan.house,back=gz-greenhouse.d/2,front=gz+greenhouse.d/2,left=gx-greenhouse.w/2,right=gx+greenhouse.w/2;
  const doorX=plan.spots.greenhouse[0];
  // A visible threshold, an open central doorway and a bare potting shelf.
  board(greenhouse.door,greenhouse.bar,greenhouse.sill,doorX,greenhouse.bar/2,front,colors.wood,greenhouse.bevel);
  const shelfW=greenhouse.w*.68,shelfZ=back+greenhouse.shelfD;
  for (let i=0;i<greenhouse.shelfSlats;i++) board(shelfW,greenhouse.bar,greenhouse.shelfD/greenhouse.shelfSlats-greenhouse.shelfGap,
    gx+greenhouse.shelfX,greenhouse.shelfY,shelfZ+greenhouse.shelfD*((i+.5)/greenhouse.shelfSlats-.5),colors.wood,greenhouse.bevel);
  for (const side of [-1,1]) for (const end of [-1,1]) board(greenhouse.bar,greenhouse.shelfY,greenhouse.bar,
    gx+greenhouse.shelfX+side*shelfW*.45,greenhouse.shelfY/2,shelfZ+end*greenhouse.shelfD*.38,colors.woodEdge,greenhouse.bevel);
  const [bedW,bedH,bedD]=greenhouse.bed, [bedX,bedZ]=offset(plan.house,greenhouse.bedOffset);
  board(bedW,bedH,bedD,bedX,bedH/2,bedZ,colors.woodEdge,greenhouse.bevel);
  board(bedW-greenhouse.bar*2,greenhouse.bar,bedD-greenhouse.bar*2,bedX,bedH,bedZ,colors.soil,greenhouse.bevel);
  tracing=false;
  for (const [x,z,r] of greenhouse.pots) {
    const h=greenhouse.potHeight*r/greenhouse.pots[0][2],foot=greenhouse.shelfY+greenhouse.bar/2;
    place(potShape,materials.solid,[gx+x,foot+h/2,shelfZ+z],[r,h,r],[0,0,0],colors.pot);
    place(potShape,materials.potInside,[gx+x,foot+h/2,shelfZ+z],[r*greenhouse.insideRatio,h,r*greenhouse.insideRatio]);
    place(potRim,materials.solid,[gx+x,foot+h,shelfZ+z],[r,r,r],[0,0,0],colors.potLip);
    place(disk,materials.solid,[gx+x,foot+greenhouse.bar/2,shelfZ+z],[r*.74,1,r*.74],[0,0,0],colors.potInside);
  }
  const lanterns=gardenArt.lanterns;
  for (const [x,z] of lanterns.sites) {
    const [fw,fh,fd]=lanterns.foot,[bw,bh,bd]=lanterns.body,[rw,rh,rd]=lanterns.roof;
    place(pebble,materials.stone,[x,fh*.68,z],[fw,fh,fd],[0,rnd(),0],colors.stoneShade);
    const stem=lanterns.height-fh-rh-bh;
    board(lanterns.post,stem,lanterns.post,x,fh+stem/2,z,colors.woodEdge,lanterns.bevel);
    const lightY=lanterns.height-rh-bh/2;
    board(bw,bh,bd,x,lightY,z,colors.white,lanterns.bevel,0,materials.paper);
    for (const side of [-1,1]) for (const end of [-1,1]) board(lanterns.post*.18,bh,lanterns.post*.18,
      x+side*bw*.49,lightY,z+end*bd*.49,colors.woodEdge,lanterns.bevel);
    board(rw,rh,rd,x,lanterns.height-rh/2,z,colors.stone,lanterns.bevel);
    place(pebble,materials.snow,[x,lanterns.height+lanterns.snowLift,z],[rw*.55,rh*.37,rd*.55],[0,0,0]);
    place(flat,materials.pool,[x,pathStyle.surface+lanterns.poolLift,z],[2*lanterns.poolRadius,1,2*lanterns.poolRadius]);
  }
  for (const {geo,mat,items} of batches.values()) {
    const inst=new THREE.InstancedMesh(geo,mat,items.length);
    items.forEach(([matrix,color],i)=>{ inst.setMatrixAt(i,matrix); inst.setColorAt(i,tint.set(color)); });
    inst.name='Garden '+mat.name;
    const tree=crowns.find(tree=>tree.mat===mat);
    if (tree) tree.mesh=inst;
    inst.castShadow=!mat.transparent && !mat.userData.seasonal; inst.receiveShadow=true;
    if (mat===materials.pool) inst.renderOrder=5;
    if (mat===materials.foam) inst.renderOrder=2;
    if (mat===materials.snow) inst.renderOrder=3;
    if (mat===materials.vein) inst.renderOrder=4;
    root.add(inst);
  }
  const effects=gardenArt.particles, particles=[];
  const wrap=x=>x-Math.floor(x);
  const flySites=[pond,plan.spots.bridge,...waterStyle.course.slice(-2),waterStyle.tail[0],plan.spots.bridge];
  for (const kind of ['petals','leaves','flies','rain','snow','rings']) {
    const cfg=effects[kind], n=cfg?.n ?? waterStyle.rainRings;
    const color={petals:colors.petal,leaves:colors.fallen[1],flies:colors.firefly,rain:colors.rain,snow:colors.flake,rings:colors.foam}[kind];
    const mat=unlit(color,kind==='flies'?{map:soft,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide}:
      kind==='rings'?{blending:THREE.AdditiveBlending}:{});
    const geo=kind==='rings'?ring:kind==='flies'?new THREE.PlaneGeometry(1,1):kind==='rain'?rod:pebble;
    const inst=new THREE.InstancedMesh(geo,mat,n), seeds=[];
    inst.name='Garden '+kind; inst.userData.gardenParticle=kind; inst.userData.ignoreRoomPick=true;
    inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage); inst.renderOrder=6;
    inst.boundingSphere=new THREE.Sphere(new THREE.Vector3(west+w/2,effects.height/2,north+d/2),
      Math.hypot(w,d,effects.height)/2+effects.drift);
    for (let i=0;i<n;i++) {
      const a=rnd()*TAU, phase=rnd(),speed=between(.84,1.14),size=between(.68,1.18);
      const margin=effects.edgeMargin+effects.drift;
      let x=between(west+margin,west+w-margin), z=between(north+margin,north+d-margin);
      if (kind==='petals' || kind==='leaves' || kind==='flies') {
        const centre=kind==='petals'?plan.trees.cherry:kind==='leaves'?plan.trees.maple:flySites[i%flySites.length];
        const dx=Math.cos(a),dz=Math.sin(a);
        const xmax=dx>0?west+w-margin-centre[0]:centre[0]-west-margin;
        const zmax=dz>0?north+d-margin-centre[1]:centre[1]-north-margin;
        const radius=Math.sqrt(rnd())*Math.min(cfg.range,xmax/Math.abs(dx),zmax/Math.abs(dz));
        x=centre[0]+radius*dx; z=centre[1]+radius*dz;
      }
      if (kind==='rings') {
        if (i%2) {
          const p=plan.stream[Math.floor(rnd()*plan.stream.length)],span=between(-.56,.56)*bankWidth(p.s);
          x=p.x+p.nx*span; z=p.z+p.nz*span;
        } else {
          const r=Math.sqrt(rnd())*.82;
          x=pond[0]+r*waterStyle.pondRadii[0]*Math.cos(a); z=pond[1]+r*waterStyle.pondRadii[1]*Math.sin(a);
        }
      }
      seeds.push({x,z,a,phase,speed,size,period:between(...effects.flies.period),lift:between(...effects.flies.height)});
      if (kind==='leaves') inst.setColorAt(i,tint.set(colors.fallen[i%colors.fallen.length]));
      if (kind==='flies') inst.setColorAt(i,tint.setScalar(1));
    }
    if (kind==='leaves') mat.color.set(colors.white);
    if (kind==='flies') inst.instanceColor.setUsage(THREE.DynamicDrawUsage);
    const tree=kind==='petals' ? gardenArt.trees.cherry : kind==='leaves' ? gardenArt.trees.maple : null;
    const height=tree ? tree.height*effects.crownRelease : effects.height;
    root.add(inst); particles.push({kind,inst,seeds,cfg,height});
  }
  const skyColor=new THREE.Color(gardenArt.light.shade),wetColor=new THREE.Color(gardenArt.light.wet);
  const waterWarm=new THREE.Color(colors.water),waterCold=new THREE.Color(colors.waterCold);
  const pondWarm=new THREE.Color(colors.pond),pondCold=new THREE.Color(colors.pondCold),moon=new THREE.Color(colors.moon);
  const grassBounce=new THREE.Color(gardenArt.light.grassBounce),snowBounce=new THREE.Color(gardenArt.light.snowBounce);
  const blend=new THREE.Color(), scratchColor=new THREE.Color(), rainTint=new THREE.Color();
  const palettes=Object.fromEntries(Object.entries(gardenArt.seasons).map(([key,palette]) =>
    [key,Object.fromEntries(Object.entries(palette).map(([k,c])=>[k,new THREE.Color(c)]))]));
  const fade= gardenTransition(), bases=new Map(shaded.map(({mat,base})=>[mat,base]));
  let lastMix, lastTime;
  function paint(m) {
    function palette(mat,part) {
      blend.setRGB(0,0,0);
      for (const key of Object.keys(palettes)) blend.add(scratchColor.copy(palettes[key][part]).multiplyScalar(m[key]));
      bases.get(mat).copy(blend);
    }
    palette(materials.grass,'grass'); palette(materials.hedge,'hedge'); palette(materials.meadow,'bank');
    for (const {name,mat,swatches,mesh} of crowns) {
      palette(mat,name);
      const base=bases.get(mat);
      swatches.forEach((swatch,i)=>{
        blend.setRGB(0,0,0);
        for (const key of Object.keys(palettes)) blend.add(scratchColor.copy(swatch[key]).multiplyScalar(m[key]));
        mesh.setColorAt(i,tint.setRGB(blend.r/base.r,blend.g/base.g,blend.b/base.b));
      });
      mesh.instanceColor.needsUpdate=true;
    }
    bases.get(materials.water).lerpColors(waterWarm,waterCold,m.winter);
    bases.get(materials.pond).lerpColors(pondWarm,pondCold,m.winter);
    rainTint.setRGB(1,1,1).lerp(skyColor,m.cloudy*gardenArt.light.cloudDim).lerp(wetColor,m.rain*gardenArt.light.rainDim);
    for (const {mat,base} of shaded) {
      mat.color.copy(base).multiply(rainTint);
      mat.emissive.copy(base).multiply(moon);
      mat.emissiveIntensity=m.night*(mat===materials.grass?gardenArt.light.moonGround:gardenArt.light.moonFill);
    }
    // A less saturated ground return under moonlight preserves the daytime turf and snow albedos.
    materials.grass.emissive.lerpColors(grassBounce,snowBounce,m.winter).multiply(moon);
    materials.meadow.emissive.lerp(materials.grass.emissive,.55);
    materials.grass.color.multiplyScalar(1-gardenArt.light.wetGround*m.rain);
    materials.paper.emissive.set(colors.flame); materials.paper.emissiveIntensity=m.lantern*lanterns.emissive;
    materials.pool.opacity=m.lantern*lanterns.poolOpacity; materials.pool.visible=materials.pool.opacity>.001;
    materials.shadow.opacity=gardenArt.trees.shadeOpacity*(1-m.winter*.79);
    for (const {mat,key,peak} of seasonal) {
      mat.opacity=peak*(key==='crown'?1-m.winter:m[key]);
      mat.visible=mat.opacity>.001;
    }
  }
  const cameraLocal=new THREE.Vector3(),[hideAt,showAt]=effects.cameraFade;
  function update(now,camera) {
    const m=fade.sample(now),t=now/1000;
    if (lastMix!==m) { paint(m); lastMix=m; }
    const dt=lastTime===undefined?0:Math.min(.1,Math.max(0,(now-lastTime)/1000)); lastTime=now;
    const shift=dt*waterStyle.scroll*mix(1,waterStyle.winterSpeed,m.winter);
    materials.water.map.offset.y=wrap(materials.water.map.offset.y-shift);
    materials.pond.map.offset.y=wrap(materials.pond.map.offset.y-shift*waterStyle.pondSpeed);
    if (camera) root.worldToLocal(camera.getWorldPosition(cameraLocal));
    const weights={petals:m.spring,leaves:m.autumn,flies:m.summer*m.night,rain:m.rain,snow:m.snow,rings:m.rain};
    for (const {kind,inst,seeds,cfg,height} of particles) {
      const amount=weights[kind];
      inst.visible=amount>.001;
      if (!inst.visible) continue;
      // Rain ripples sit on the water, underneath the translucent winter sheet.
      if (kind==='rings') inst.renderOrder=m.winter>0?2:6;
      inst.material.opacity=amount*(cfg?.opacity ?? (kind==='rings'?effects.ringsOpacity:1));
      for (let i=0;i<seeds.length;i++) {
        const s=seeds[i],angle=s.a+t*.51,cycle=wrap(s.phase+t*s.speed*(cfg?.speed ?? 1)/height);
        const fallEnvelope=clamp01(Math.min(cycle,1-cycle)*12);
        dummy.rotation.set(0,0,0);
        if (kind==='flies') {
          dummy.position.set(s.x+effects.drift*Math.sin(angle),s.lift+effects.drift*.42*Math.sin(angle*.71),s.z+effects.drift*Math.cos(angle*.89));
          if (camera) dummy.quaternion.copy(camera.quaternion);
          dummy.scale.setScalar(cfg.size*s.size);
          const breath=.5-.5*Math.cos(TAU*(t/s.period+s.phase));
          inst.setColorAt(i,tint.setScalar(breath*(2-breath)));
        } else if (kind==='rings') {
          const age=wrap(s.phase+t*s.speed/waterStyle.ringPeriod),r=waterStyle.ringRadius*s.size*age;
          dummy.position.set(s.x,waterStyle.surface+.010,s.z);
          dummy.scale.set(r*1.16,1,r*.86);
          inst.setColorAt(i,tint.setScalar(1-age));
        } else {
          const y=(1-cycle)*height;
          const sway=kind==='rain'?0:effects.drift*Math.sin(angle);
          const x=Math.max(west+.03,Math.min(west+w-.03,s.x+sway+(kind==='rain'?cfg.lean*(cycle-.5):0)));
          const z=Math.max(north+.03,Math.min(north+d-.03,s.z+sway*.48));
          dummy.position.set(x,y,z); dummy.scale.fromArray(cfg.size).multiplyScalar(s.size*fallEnvelope);
          const roofX=(x-gx)/1.19;
          if (Math.abs(roofX)<=1 && z>=back && z<=front+.064 && y<1.546+.652*Math.sqrt(1-roofX*roofX)) dummy.scale.setScalar(0);
          if (kind==='rain') dummy.rotation.z=cfg.lean;
          else dummy.rotation.set(angle*.72,s.a+t*.57,s.a+Math.sin(angle));
        }
        if (camera) {
          const visibility=clamp01((dummy.position.distanceTo(cameraLocal)-hideAt)/(showAt-hideAt));
          dummy.scale.multiplyScalar(visibility*visibility*(3-2*visibility));
        }
        dummy.updateMatrix(); inst.setMatrixAt(i,dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate=true;
      if (kind==='flies'||kind==='rings') inst.instanceColor.needsUpdate=true;
    }
    return m;
  }
  for (const node of root.children) {
    if ([materials.fringe,materials.meadow,materials.pool,materials.shadow,materials.foam,materials.vein].includes(node.material)) node.userData.ignoreRoomPick=true;
  }
  update(0);
  return {root, structure, benchYaw:plan.benchYaw, setState(state,bucket,now) { fade.set(state,bucket,now); }, update};
}

// A top-down ink-and-wash plan. Its landmarks use the same curves, door opening and footprints as the diorama.
export function drawGardenPlan(p,layout,state,bucket) {
  const g=gardenLayout(layout),[x,z,w,d]=g.rect,{season,weather}=gardenFacts(state),pal=gardenPalette(season);
  const winter=season==='winter',night=bucket==='night';
  let rnd=randomSource(gardenArt.seed);
  const waterStyle=gardenArt.water, pathStyle=gardenArt.path, fenceStyle=gardenArt.fence, benchStyle=gardenArt.bench, greenhouse=gardenArt.greenhouse;
  function oval(x,z,rx,rz,color,angle=0) {
    p.fillStyle=color; p.beginPath(); p.ellipse(x,z,rx,rz,angle,0,TAU); p.fill();
  }
  function box(x,z,w,d,color,r=.022) {
    p.fillStyle=color; p.beginPath(); p.roundRect(x-w/2,z-d/2,w,d,r); p.fill();
  }
  function stroke(points,color,width,closed=false) {
    p.beginPath(); p.moveTo(...points[0]); for (const point of points.slice(1)) p.lineTo(...point);
    if (closed) p.closePath(); p.strokeStyle=color; p.lineWidth=width; p.stroke();
  }
  function fill(points,color) {
    p.fillStyle=color; p.beginPath(); p.moveTo(...points[0]); for (const point of points.slice(1)) p.lineTo(...point);
    p.closePath(); p.fill();
  }
  function paintStone(rock) {
    const ring=row=>stoneFootprint(rock,row).map(([dx,dz])=>[rock.x+dx,rock.z+dz]);
    fill(ring(),rock.color);
    if (winter) fill(ring(gardenArt.stones.snowRows),colors.snow);
    else if (rock.moss) fill(ring(gardenArt.stones.mossRows),gardenArt.stones.moss);
  }
  p.save(); p.lineCap='round'; p.lineJoin='round';
  p.save(); p.beginPath(); p.rect(x,z,w,d); p.clip();
  box(x+w/2,z+d/2,w,d,pal.grass,.08);
  for (let i=0;i<gardenArt.base.blades/3;i++) {
    const xx=x+.05+rnd()*(w-.10),zz=z+.04+rnd()*(d-.08);
    stroke([[xx-.020,zz-.022],[xx,zz],[xx+.023,zz-.028]],winter?colors.snowShade+'99':colors.leaf+'56',.012);
  }
  const stream=g.stream.map(q=>[q.x,q.z]);
  const bank=g.stream.map(q=>[q.x+q.nx*meadowWidth(q.s+.7),q.z+q.nz*meadowWidth(q.s+.7)]);
  fill([...bank,...g.stream.map(q=>[q.x-q.nx*meadowWidth(q.s),q.z-q.nz*meadowWidth(q.s)]).reverse()],pal.bank+'91');
  stroke([gardenArt.meadow.bedEnds[0],...gardenArt.beds.centers,gardenArt.meadow.bedEnds[1]],pal.bank+'88',2*gardenArt.meadow.bedReach);
  stroke(g.pond,pal.bank+'80',gardenArt.meadow.pondReach*2,true);
  stroke(stream,winter?colors.ice:colors.moss,waterStyle.width+.10);
  stroke(stream,winter?colors.waterCold:colors.water,waterStyle.width);
  fill(g.pond,winter?colors.pondCold:colors.pond);
  if (winter) {
    fill(g.ice,colors.pondIce+Math.round(255*waterStyle.iceOpacity).toString(16));
    for (const crack of waterStyle.iceCracks) stroke(crack.map(pt=>offset(g.spots.pond,pt)),
      colors.iceVein+Math.round(255*waterStyle.crackOpacity).toString(16),2*waterStyle.crackRadius);
  }
  for (const rock of edgeStones(g)) paintStone(rock);
  for (const [dx,,dz,rx,,rz] of waterStyle.springRocks)
    oval(waterStyle.source[0]+dx,waterStyle.source[1]+dz,rx,rz,colors.moss);
  for (const line of g.paths) {
    const pts=line.map(q=>[q.x,q.z]);
    stroke(pts,colors.gravelEdge+'AA',pathStyle.width+pathStyle.shoulder); stroke(pts,colors.gravel,pathStyle.width);
  }
  for (const rock of steppingStones(g)) paintStone(rock);
  oval(...pathStyle.pad,pathStyle.padRadius,pathStyle.padRadius,colors.gravel);
  rnd=randomSource(pathStyle.planPadSeed);
  for (let i=0;i<pathStyle.padGrains;i++) {
    const r=Math.sqrt(rnd())*pathStyle.padRadius,a=rnd()*TAU;
    oval(pathStyle.pad[0]+r*Math.cos(a),pathStyle.pad[1]+r*Math.sin(a),pathStyle.chip[0],pathStyle.chip[2],colors.gravelGrain);
  }
  const pad=pathStyle.pad;
  oval(...pad,1.404,1.404,'#a77753');oval(...pad,1.36,1.36,'#d2a879');
  box(pad[0]+.205,pad[1]-.31,1.16,.58,'#517e72');
  for(const dz of [-.14,0,.14])box(pad[0]+.205,pad[1]-.31+dz,1.17,.06,'#ebddac');
  stroke([[pad[0]+.27,pad[1]+.72],[pad[0]-.51,pad[1]+.49]],'#466b6b',.17);
  oval(pad[0]-.24,pad[1]-.97,.14,.14,'#fbd78a');
  oval(...pad,1.32,1.32,'#bad6d73d');
  for(let i=0;i<8;i++){
    const a=(i+.5)*TAU/8;
    stroke([.86,1.32].map(r=>[pad[0]+Math.cos(a)*r,pad[1]+Math.sin(a)*r]),'#996543',.037);
  }
  for(const r of [1.32,.86])stroke(Array.from({length:40},(_,i)=>[pad[0]+Math.cos(i*TAU/40)*r,pad[1]+Math.sin(i*TAU/40)*r]),'#986745',.034,true);
  p.save(); p.translate(...g.spots.bridge); p.rotate(-gardenArt.bridge.yaw);
  for (const side of [-1,1]) box(side*(gardenArt.bridge.slabWidth+gardenArt.bridge.seam)/2,0,gardenArt.bridge.slabWidth,gardenArt.bridge.span,
    side<0?colors.stone:colors.stoneShade,gardenArt.bridge.bevel); p.restore();
  for (let j=1;j<g.fencePosts.length;j++) {
    const a=g.fencePosts[j-1],b=g.fencePosts[j],len=distance(a,b),n=Math.round(len/fenceStyle.spacing);
    p.lineCap='butt';
    const trim=fenceStyle.post/(2*len);
    stroke([a.map((v,k)=>mix(v,b[k],trim)),b.map((v,k)=>mix(v,a[k],trim))],colors.woodEdge,fenceStyle.depth);
    p.lineCap='round';
    for (let i=1;i<n;i++) if (len*Math.min(i,n-i)/n>=fenceStyle.picketClearance)
      box(mix(a[0],b[0],i/n),mix(a[1],b[1],i/n),fenceStyle.width,fenceStyle.width,winter?colors.snow:colors.fence);
  }
  for (const [xx,zz] of g.fencePosts) box(xx,zz,fenceStyle.post,fenceStyle.post,winter?colors.snow:colors.fence,fenceStyle.bevel);
  for (let i=0;i<fenceStyle.hedge.count;i++) oval(fenceStyle.hedge.x,mix(fenceStyle.hedge.from,fenceStyle.hedge.to,i/(fenceStyle.hedge.count-1)),
    fenceStyle.hedge.radii[0],fenceStyle.hedge.radii[2],winter?colors.snowShade:pal.hedge);
  for (const [cx,cz] of gardenArt.beds.centers) {
    const b=gardenArt.beds; box(cx,cz,b.width,b.depth,colors.woodEdge,b.bevel);
    box(cx,cz,b.width-2*b.board,b.depth-2*b.board,winter?colors.snow:colors.soil,b.bevel);
    if (winter) continue;
    const flowers=season==='summer'?colors.lavender:season==='autumn'?colors.mum:colors.springBloom;
    for (let i=0;i<b.drift*b.stems;i++) {
      const xx=cx+(rnd()-.5)*b.width*.8,zz=cz+(rnd()-.5)*b.depth*.86;
      oval(xx,zz,b.head*1.21,b.head*.73,colors.leaf,rnd()*TAU);
      oval(xx,zz-b.head*.3,b.head*.88,b.head*.83,flowers[i%flowers.length]);
    }
  }
  for (const name of ['maple','cherry']) {
    const [cx,cz]=g.trees[name],t=gardenArt.trees[name],h=t.height;
    if (season==='autumn') for (let i=0;i<gardenArt.trees.carpet/2;i++) {
      const a=rnd()*TAU,r=Math.sqrt(rnd())*gardenArt.trees.carpetRadius;
      oval(cx+r*Math.cos(a),cz+r*Math.sin(a),gardenArt.trees.leafSize[0],gardenArt.trees.leafSize[2],colors.fallen[i%colors.fallen.length],a);
    }
    oval(cx+.12,cz+.13,h*.28,h*.21,colors.shade+'22');
    function overhead(point) {
      const [xx,,zz]=treePoint([cx,cz],t,point); return [xx,zz];
    }
    const anchors=crownClusters(t);
    if (winter) {
      for (const part of treeSkeleton(t,anchors)) {
        const pts=part.points.map(overhead),wood=part.kind==='trunk'||part.kind==='main'?colors.trunk:colors.twig;
        for (let i=1;i<pts.length;i++) {
          const radius=mix(part.base,part.tip,(i-.5)/(pts.length-1)),segment=[pts[i-1],pts[i]];
          stroke(segment,wood,2*radius);
          if (part.kind==='main') stroke(segment,colors.snow,2*radius*Math.sin(gardenArt.trees.snowHalfAngle));
        }
      }
    } else {
      for (const blob of leafyCrown(t,anchors).sort((a,b)=>a.center[1]-b.center[1])) {
        const [xx,zz]=overhead(blob.center),rx=h*blob.radii[0],rz=h*blob.radii[2];
        const c=Math.cos(blob.rotation[1]),s=Math.sin(blob.rotation[1]);
        const rim=planLeafRim.map(([u,v])=>[xx+c*rx*u+s*rz*v,zz+c*rz*v-s*rx*u]);
        fill(rim,mixSwatch(pal[name],pal[name+'Tip'],blob.tint,blob.light));
      }
    }
  }
  p.save(); p.translate(...g.spots.bench); p.rotate(-g.benchYaw);
  for (let i=0;i<benchStyle.slats;i++) box(0,benchStyle.depth*((i+.5)/benchStyle.slats-.5),benchStyle.width,benchStyle.depth/benchStyle.slats*.87,winter?colors.snow:colors.wood,benchStyle.bevel);
  box(0,-benchStyle.depth/2,benchStyle.width,benchStyle.railWidth,winter?colors.snowShade:colors.woodEdge,benchStyle.bevel); p.restore();
  const [gx,gz]=g.house;
  box(gx,gz,greenhouse.w,greenhouse.d,colors.glass+'91'); box(gx+greenhouse.shelfX,gz-greenhouse.d/2+greenhouse.shelfD,greenhouse.w*.68,greenhouse.shelfD,colors.wood);
  box(gx+greenhouse.bedOffset[0],gz+greenhouse.bedOffset[1],greenhouse.bed[0],greenhouse.bed[2],colors.soil);
  for (const [dx,dz,r] of greenhouse.pots) {
    const xx=gx+dx,zz=gz-greenhouse.d/2+greenhouse.shelfD+dz;
    oval(xx,zz,r,r,colors.potLip); oval(xx,zz,r*greenhouse.insideRatio,r*greenhouse.insideRatio,colors.potInside);
  }
  const potted=plantsAt(state,Date.now());
  const xx=gx+greenhouse.bedOffset[0],zz=gz+greenhouse.bedOffset[1];
  if(potted.planted) {
    oval(xx,zz-.1,.156,.14,potted.wilt?'#6a713a':potted.stage?'#679343':'#c9b779');
    if(potted.stage>=3)for(const i of [-1,0,1])oval(xx+i*.087,zz-.105+i*i*.05,.047,.052,
      ['#f9d448','#c7df6d','#e34c35'][potted.stage-3]);
  }
  oval(xx,zz+.24,.094+potted.mint*.033,.11,'#4b9971');
  if(potted.snowman){
    oval(13.13,10.35,.33,.33,'#acc5dd');oval(13.13,10.35,.26,.26,'#fffef8');oval(13.13,10.35,.173,.173,'#335777');
  }
  if(potted.raked)oval(13.13,10.35,.35,.31,'#c17635');
  const front=gz+greenhouse.d/2,doorX=g.spots.greenhouse[0];
  stroke([[doorX-greenhouse.door/2,front],[gx-greenhouse.w/2,front],[gx-greenhouse.w/2,gz-greenhouse.d/2],[gx+greenhouse.w/2,gz-greenhouse.d/2],
    [gx+greenhouse.w/2,front],[doorX+greenhouse.door/2,front]],colors.frame,greenhouse.bar*1.6);
  for (const xx of [doorX-greenhouse.door/2,doorX+greenhouse.door/2,gx+greenhouse.w*.20]) stroke([[xx,gz-greenhouse.d/2],[xx,front]],colors.frame,greenhouse.bar);
  if (weather==='cloudy'||weather==='rain') box(x+w/2,z+d/2,w,d,weather==='rain'?gardenArt.light.wet2d:gardenArt.light.overcast2d);
  if (night) {
    p.save(); p.globalCompositeOperation='multiply';
    box(x+w/2,z+d/2,w,d,winter?gardenArt.light.snowNight2d:gardenArt.light.night2d); p.restore();
  }
  for (const [xx,zz] of gardenArt.lanterns.sites) {
    if (night) {
      const r=gardenArt.lanterns.poolRadius,g=p.createRadialGradient(xx,zz,0,xx,zz,r);
      g.addColorStop(0,colors.lamp+Math.round(255*gardenArt.lanterns.poolOpacity).toString(16));
      g.addColorStop(1,colors.lamp+'00'); oval(xx,zz,r,r,g);
    }
    box(xx,zz,gardenArt.lanterns.roof[0],gardenArt.lanterns.roof[2],winter?colors.snowShade:colors.stoneShade);
    box(xx,zz,gardenArt.lanterns.body[0]*.72,gardenArt.lanterns.body[2]*.72,night?colors.flame:colors.paper);
  }
  if (weather==='snow'||weather==='rain') for (let i=0;i<gardenArt.particles[weather].n/3;i++) {
    const xx=x+.12+rnd()*(w-.24),zz=z+.12+rnd()*(d-.24);
    if (weather==='snow') oval(xx,zz,.029,.026,colors.flake+'B0');
    else stroke([[xx,zz],[xx+.035,zz-.091]],colors.rain+'B0',.014);
  }
  p.restore();
  for (let i=0;i<gardenArt.steps.count;i++) box(g.stepsX,g.deckEnd+gardenArt.steps.tread*(i+.5),gardenArt.steps.width,gardenArt.steps.tread*.94,
    i===0?gardenArt.steps.deckColor:i%2?colors.woodEdge:colors.wood,gardenArt.steps.bevel);
  p.restore();
}
