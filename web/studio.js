import './config.js';
export const studioColors = {
  wall: '#F3EDE2', trim: '#F7F1E6', wood: '#D8BC96', edge: '#C2A07A', sage: '#A8B89C',
  cream: '#EFE6D2', clay: '#D9B49A', brass: '#B89B6A', pencil: '#4A4038',
  wool: '#E9E1D0', figDark: '#7F9472', figLight: '#93A585', warm: '#ffd3a0',
  dustyBlue: '#A5B4BB', olive: '#919F87', ochre: '#C7AE86',
  galleryGlow: '#F9DFB9', plaque: '#C8AE80', ragBlue: '#566C8E', ragFold: '#93A5BE',
  pineStem: '#795B43', pineNeedle: '#3E6B4A', pineTip: '#5E8A62', berry: '#B5483C',
  cushion: '#5D7396', ribbon: '#F4EBD8',
};
const C = studioColors;
export const studioScale = {
  turn: -.672, sitter:1.345, tilt: -8 * Math.PI / 180, easelHeight: 1.75,
  canvas: [.722, .915, .025], canvasCentre: 1.209, stoolHeight: .62, stoolRadius: .16,
  trolley: [.45, .72, .35], bench: [1.20, .45, .36], galleryHeight: 1.45, benchClearance: .35,
  frameArt: [.40,.30,.36,.28,.42,.32], canvasMinHeight: .45, canvasInset: .006,
  cradleZ: .055, mastFoot: [0,.41,.035], mastHeadZ: -.10, mastWidth: .065, mastDepth: .054,
  door: [2.22,3.22], eastReturnZ:6.96, plaque: {width:.03, height:.01, gap:.02, font:38},
  lift: {wall:.16, mat:.20, wood:.12, brass:.15, galleryDayMax:.22,
    galleryWallDay:.62, galleryWallNight:.20, shelfDay:.52, plaqueDay:.34, canvasEdgeDay:.44},
  topClamp: {width:.098, height:.034, lip:.007, overlap:.007, bevel:.002, lift:.014,
    slotZ:-.092, mastPlay:.008, shoulder:.012, jointHeight:1.43},
  sprig: {cornerInset:.115, edgeOffset:-.040, faceOffset:.008, length:.27, turn:32},
  north: {x:13.3, y:2.1, fromBack:.6, reach:7.5, day:1.6, dawn:.52},
  clamp: {power:3.4, glowAlpha:.22, glowOffset:.002},
  lowLamp: {power:2.4, reach:3.6, shade:.45},
  rug: {x:13.5, z:5.75, radius:.85, ringInset:.10, ringWidth:.04, turn:7, curl:.009},
  shelf: {z:4.6, length:1.10, depth:.38, height:.74, bevel:.006, wallGap:.07,
    panel:.030, board:.032, edging:.009, shelfYs:[.07,.365],
    books:{x:-.28,z:.01,width:.24,height:.029,depth:.17,offsetX:.008,offsetZ:-.006,turns:[2,3.6,5.2]},
    jar:{x:.015,z:-.023,turn:3.1,upper:.048,base:.039,height:.115,
      pencilHeights:[.12,.131,.142,.153,.164,.175]},
    pothos:{x:.36,z:.04,turn:-4.2,upper:.072,base:.050,height:.104,foliageSize:.31},
    tube:{x:.17,z:.108,turn:4.6,radius:.030,length:.22},
    portfolios:{width:.32,height:.29,depth:.018,x:-.13,spacing:.23,y:.520,turns:[3,5]}},
  fig: {x:12.10, z:7.30, height:1.25, potDiameter:.30, leaves:16, leafMin:.12, leafMax:.18,
    tiltMin:20, tiltMax:50, potHeight:.255, glaze:.70, crownBase:.53, branchBase:.08, branchSpread:.055,
    leafWidthRatio:.72, spiral:Math.PI*(3-Math.sqrt(5))},
  cloth: {pixels:[384,320], edgeFold:.045, broadFold:.012, ridgeWidth:[.013,.019], alpha:.5, spots:[[87,195,16,C.sage],[130,235,11,C.clay],
    [265,103,13,C.ochre],[96,210,9,C.dustyBlue],[284,91,10,C.clay]]},
  rag: {width:.096, length:.132, columns:24, rows:32, drape:.42, x:.14,
    bend:.015, ripple:.0035, loft:.006, folds:1.35},
  throw: {width:.27, depth:.34, thickness:.052, stripeInset:.02, stripeWidth:.009, bevel:.012, turn:4, x:.39},
  frameProfile: .027, mat: .036, gap: .10, galleryMargin: .15,
  easelFromStool: [.537, -.055], trolleyFromEasel: [.612, .125],
  lampFromBench: [-.75, .74], oliveInset: [.298, .858], spareCanvasZ: 6.20,
};
// Eye, focus and vertical field of view, shared with the PC camera rig.
export const studioViews = {
  overview: [[15.34,1.55,8.48], [13.63,.89,4.25], 62],
  easel: [[13.973,1.472,4.524], [13.435,1.104,1.965], 46.9],
  art: [[13.027,1.366,3.056], [13.7,1.209,2.19], 55],
  gallery: [[13.62,1.45,5.60], [11.824,1.45,5.60], 46],
};
const localDay = new Intl.DateTimeFormat('en-CA', { timeZone: XiaolouConfig.timeZone, month: '2-digit', day: '2-digit' });
function dateLabel(at) {
  const parts = localDay.formatToParts(at);
  return ['month','day'].map(key => parts.find(p => p.type === key).value).join('-');
}

export function roomAt(layout, px, pz) {
  return Object.entries(layout.rooms).find(([, {rect:[x,z,w,d]}]) =>
    px >= x && px <= x+w && pz >= z && pz <= z+d)?.[0];
}

export function frameSize(index, width, height) {
  const S = studioScale, long = S.frameArt[index];
  const aspect = width > 0 && height > 0 ? width / height : 1;
  const artW = long * Math.min(1,aspect), artH = long / Math.max(1,aspect);
  const border = 2 * (S.mat + S.frameProfile);
  return {artW, artH, w:artW + border, h:artH + border};
}

export function galleryLayout(sizes) {
  if (!sizes.length) return [];
  const S = studioScale, gap = S.gap, border = 2*(S.mat+S.frameProfile);
  const rowWidth = frames => frames.reduce((sum,frame) => sum+frame.w, (frames.length-1)*gap);
  function placeRow(frames, width, y, row) {
    let left = -width/2;
    return frames.map(frame => {
      const x = left + frame.w/2;
      left += frame.w + gap;
      return {...frame, x, y, row};
    });
  }
  if (sizes.length<=3) return placeRow(sizes,rowWidth(sizes),0,0);

  const frames = sizes.map(({w,h,artW=Math.max(.001,w-border),artH=Math.max(.001,h-border)}) => ({w,h,artW,artH}));
  const split = Math.ceil(frames.length/2);
  const maxArtHeight = Math.min(Math.max(...S.frameArt), S.galleryHeight-S.bench[1]-S.benchClearance-gap/2-border);
  const bands = [frames.slice(0,split),frames.slice(split)].map(frames => ({
    frames, fixed: frames.length*border+(frames.length-1)*gap,
    aspect: frames.reduce((sum,f) => sum+f.artW/f.artH,0),
  }));
  // Justify both rows to one span. Reserve a little mat for exceptionally narrow originals.
  const naturalWidth = (rowWidth(bands[0].frames)+rowWidth(bands[1].frames))/2;
  const width = Math.max(...bands.map(b => b.fixed+b.frames.length*S.mat),
    Math.min(naturalWidth,...bands.map(b => b.fixed+b.aspect*maxArtHeight)));
  // Even rows of identical proportions would otherwise turn every print into the same size.
  const sameFormat = 2*split===frames.length && frames.every(f =>
    Math.abs(f.artW*frames[0].artH-f.artH*frames[0].artW)<1e-8);
  const rows = bands.map(({frames,fixed,aspect},row) => {
    const limit = sameFormat && row===1 ? Math.min(maxArtHeight,...frames.map(f=>f.artH)) : maxArtHeight;
    const artH = Math.min(limit,(width-fixed)/aspect);
    const extraMat = Math.max(0,width-fixed-artH*aspect)/frames.length;
    return frames.map(f => {
      const artW = artH*f.artW/f.artH;
      return {artW, artH, w:artW+border+extraMat, h:artH+border};
    });
  });
  return [...placeRow(rows[0],width,(rows[1][0].h+gap)/2,0),
    ...placeRow(rows[1],width,-(rows[0][0].h+gap)/2,1)];
}

export function buildStudio({THREE, batchStaticParts, home, layout, box, mesh, artwork, paintedTexture,
  loadTexture, studioWallMat, galleryWallMat, onGeometryChange}) {
  const S = studioScale;
  const [wallX, back, width] = layout.rooms.studio.rect;
  const [sx, sz] = layout.spots.studio.easel, [bx, bz] = layout.spots.studio.gallery;
  const easelAt = [sx + S.easelFromStool[0], sz + S.easelFromStool[1]], galleryX = wallX + .124;
  const [lampX,lampZ] = [bx + S.lampFromBench[0], bz + S.lampFromBench[1]];
  const root = new THREE.Group(); home.add(root);
  function group(parent, x = 0, y = 0, z = 0, rotation = 0) {
    const g = new THREE.Group(); g.position.set(x,y,z); g.rotation.y = rotation; parent.add(g); return g;
  }
  const furniture = group(root);
  const easel = group(furniture, easelAt[0], 0, easelAt[1], S.turn);
  const lifts = [[studioWallMat,S.lift.wall,S.lift.galleryDayMax],
    [galleryWallMat,S.lift.galleryWallNight,S.lift.galleryWallDay]];
  function lifted(color, roughness, amount, extra = {}, dayAmount = amount) {
    const mat = new THREE.MeshStandardMaterial({color, roughness, emissive:color, emissiveIntensity:amount, ...extra});
    lifts.push([mat,amount,dayAmount]);
    return mat;
  }
  const wood = lifted(C.wood,.85,S.lift.wood);
  const rail = (parent, w,h,d, x,y,z, color, bevel = .008) => box(w,h,d,x,y,z,color === C.wood ? wood : color,bevel,parent);
  const vector = p => new THREE.Vector3(...p);
  function timber(parent, a, b, w, d, color) {
    const start = vector(a), end = vector(b), mid = start.clone().lerp(end,.5);
    const part = rail(parent,w,start.distanceTo(end),d,mid.x,mid.y,mid.z,color);
    part.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), end.sub(start).normalize());
    return part;
  }
  const cylinder = new THREE.CylinderGeometry(1,1,1,24), oval = new THREE.SphereGeometry(1,14,10);
  function round(parent,x,y,z,r,h,color) {
    const o = mesh(cylinder,color,x,y,z,parent); o.scale.set(r,h,r); return o;
  }
  function soft(parent,x,y,z,a,b,c,color) {
    const o = mesh(oval,color,x,y,z,parent); o.scale.set(a,b,c); return o;
  }
  const brass = new THREE.MeshStandardMaterial({ color:C.brass, roughness:.5, metalness:.3 });
  const frameWood = lifted(C.wood,.7,S.lift.wood,{},S.lift.galleryDayMax);
  const matPaper = lifted(C.cream,.94,S.lift.mat,{},S.lift.galleryDayMax);
  const plaqueBrass = lifted(C.plaque,.5,S.lift.brass,{metalness:.22},S.lift.plaqueDay);
  const paper = new THREE.MeshStandardMaterial({ color:C.trim, roughness:.94 });
  // A-frame, rear kickstand, sliding mast and canvas ledge.
  const clip = S.topClamp;
  for (const side of [-1,1])
    timber(easel,[side*.36,.025,.17],[side*S.mastWidth/4,clip.jointHeight,-.068],.060,.048,C.wood);
  timber(easel,[.02,.022,-.49],[0,clip.jointHeight,-.085],.054,.049,C.edge);
  const artAnchor = group(root,easelAt[0],0,easelAt[1],S.turn);
  const mast = timber(artAnchor,S.mastFoot,[0,S.easelHeight,S.mastHeadZ],S.mastWidth,S.mastDepth,C.wood);
  mast.name = 'Studio easel mast';
  rail(easel,.58,.063,.04,0,.50,.12,C.edge);
  const [cw,ch,cd] = S.canvas;
  const panel = group(artAnchor,0,S.canvasCentre,S.cradleZ); panel.rotation.x = S.tilt;
  const canvasLinen = lifted(C.trim,.96,S.lift.mat,{},S.lift.canvasEdgeDay);
  const canvas = rail(panel,cw,ch,cd,0,0,0,canvasLinen,.004);
  const ledge = rail(panel,.852,.048,.11,0,-ch/2-.023,.007,C.wood);
  // One bevelled collar. The mast passes through its slot and the tapered nose turns over the linen.
  function clampGeometry() {
    const w = clip.width/2, b = clip.bevel;
    const slotW = S.mastWidth/2+2*b, slotD = S.mastDepth/2+clip.mastPlay;
    const rear = clip.slotZ-slotD-clip.shoulder, shoulder = clip.slotZ+slotD+clip.shoulder;
    const edge = cd/2, front = edge+clip.lip;
    const outline = new THREE.Shape();
    outline.moveTo(-w,rear); outline.lineTo(w,rear); outline.lineTo(w,shoulder);
    outline.lineTo(w-2*b,edge); outline.quadraticCurveTo(w-2*b,front,w-5*b,front);
    outline.lineTo(-w+5*b,front); outline.quadraticCurveTo(-w+2*b,front,-w+2*b,edge);
    outline.lineTo(-w,shoulder); outline.closePath();
    const slot = new THREE.Path();
    slot.moveTo(-slotW,clip.slotZ-slotD); slot.lineTo(-slotW,clip.slotZ+slotD);
    slot.lineTo(slotW,clip.slotZ+slotD); slot.lineTo(slotW,clip.slotZ-slotD); slot.closePath();
    outline.holes.push(slot);
    const geometry = new THREE.ExtrudeGeometry(outline,{depth:clip.height-2*b,
      bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:6}).rotateX(Math.PI/2);
    const p = geometry.attributes.position;
    for (let i=0;i<p.count;i++) {
      const z = p.getZ(i), layer = (p.getY(i)+clip.height-b)/clip.height;
      const taper = THREE.MathUtils.clamp((z-shoulder)/(edge-shoulder),0,1);
      const curl = THREE.MathUtils.clamp((z-edge)/clip.lip,0,1);
      p.setY(i,-clip.lift-clip.overlap*curl+layer*THREE.MathUtils.lerp(clip.height,clip.lip,taper));
    }
    geometry.computeVertexNormals();
    return geometry;
  }
  const topClamp = mesh(clampGeometry(),wood,0,ch/2+clip.lift,0,panel);
  const sprig = group(panel,-cw/2+S.sprig.cornerInset,ch/2+S.sprig.edgeOffset,cd/2+S.sprig.faceOffset);
  sprig.rotation.z = S.sprig.turn*Math.PI/180;
  const picture = (parent,w,h,z) => {
    const material = new THREE.MeshBasicMaterial({ toneMapped:false });
    const face = mesh(new THREE.PlaneGeometry(1,1),material,0,0,z,parent);
    face.visible = face.castShadow = face.receiveShadow = false;
    return { face, w, h };
  };
  const easelPicture = picture(panel,cw-S.canvasInset,ch-S.canvasInset,cd/2+.001);
  const glowMap = paintedTexture(128,192,p => {
    const gradient = p.createRadialGradient(64,0,0,64,0,192);
    gradient.addColorStop(0,'rgba(255,211,160,'+S.clamp.glowAlpha+')');
    gradient.addColorStop(1,'rgba(255,211,160,0)');
    p.fillStyle = gradient; p.fillRect(0,0,128,192);
  });
  const glow = mesh(new THREE.PlaneGeometry(cw,ch),new THREE.MeshBasicMaterial({map:glowMap,
    blending:THREE.AdditiveBlending, transparent:true, depthWrite:false, toneMapped:false}),
    0,0,cd/2+S.clamp.glowOffset,panel);
  glow.visible = glow.castShadow = glow.receiveShadow = false;
  function sizeCanvas(image) {
    const h = image ? THREE.MathUtils.clamp(cw*image.height/image.width,S.canvasMinHeight,ch) : ch;
    const changed = canvas.scale.y !== h/ch;
    canvas.scale.y = glow.scale.y = h/ch;
    topClamp.position.y = h/2+clip.lift; ledge.position.y = -h/2-.023;
    sprig.position.y = h/2+S.sprig.edgeOffset;
    easelPicture.h = h-S.canvasInset;
    return changed;
  }
  const clothMap = paintedTexture(...S.cloth.pixels,p => {
    p.fillStyle=C.wool; p.fillRect(0,0,384,320);
    for(let x=0;x<384;x+=3) { p.fillStyle='rgba(194,160,122,.09)'; p.fillRect(x,0,1,320); }
    for(let y=0;y<320;y+=3) { p.fillStyle='rgba(247,241,230,.27)'; p.fillRect(0,y,384,1); }
    p.globalAlpha=S.cloth.alpha;
    for(const [x,y,r,color] of S.cloth.spots) {
      p.save(); p.translate(x,y); p.scale(r,r*.67); p.fillStyle=color; p.beginPath();
      p.moveTo(-1,.1); p.bezierCurveTo(-.8,-.9,.1,-1,1,-.2); p.bezierCurveTo(1.2,.5,-.2,1.4,-1,.1); p.fill(); p.restore();
    }
  });
  const clothGeo = new THREE.PlaneGeometry(1.65,1.47,30,25).rotateX(-Math.PI/2);
  const pos = clothGeo.attributes.position;
  for(let i=0;i<pos.count;i++) {
    const x=pos.getX(i), z=pos.getZ(i), edge=Math.pow(Math.max(Math.abs(x)/.83,Math.abs(z)/.74),3);
    const ridges = Math.exp(-((x+.65*z-.18)**2)/S.cloth.ridgeWidth[0]) + Math.exp(-((x-.48*z+.29)**2)/S.cloth.ridgeWidth[1]);
    const lift = edge*S.cloth.edgeFold*(.5+.5*Math.cos(16*z+6*x)) + S.cloth.broadFold*ridges;
    pos.setXYZ(i,x+.012*Math.sin(z*15+x*3),.007+.006*Math.sin(20*x+2*z)+lift,z+.017*Math.cos(x*12));
  }
  clothGeo.computeVertexNormals();
  mesh(clothGeo,new THREE.MeshStandardMaterial({map:clothMap,roughness:.95,side:THREE.DoubleSide}),0,.011,.15,easel);
  const stool=group(furniture,sx,0,sz,-.06);
  for(const a of [.18,2.27,4.36])
    timber(stool,[.154*Math.cos(a),.018,.154*Math.sin(a)],[.103*Math.cos(a),.58,.103*Math.sin(a)],.034,.035,C.wood);
  round(stool,0,S.stoolHeight-.047,0,S.stoolRadius,.048,C.wood);
  soft(stool,0,S.stoolHeight-.022,0,.151,.022,.151,C.cushion);
  const trolley=group(furniture,14.412,0,2.601,-.312);
  const [tw,th,td]=S.trolley;
  rail(trolley,tw,.038,td,0,th-.019,0,C.wood);
  rail(trolley,tw-.03,.024,td-.03,0,.20,0,C.cream);
  for(const x of [-.19,.19]) for(const z of [-.14,.14]) rail(trolley,.027,.69,.027,x,.35,z,C.edge);
  // Curved kidney palette, hand-shaped paint dabs and crimped metal tubes.
  const palette=new THREE.Shape();
  palette.moveTo(-.10,0); palette.bezierCurveTo(-.13,.07,.02,.085,.098,.039);
  palette.bezierCurveTo(.14,-.01,.075,-.083,.022,-.048); palette.bezierCurveTo(-.018,-.021,-.085,-.087,-.10,0);
  const hole=new THREE.Path(); hole.absellipse(.055,.023,.014,.010,0,Math.PI*2,true); palette.holes.push(hole);
  const paintBoard=group(trolley,.062,th+.005,.043,-.075);
  mesh(new THREE.ExtrudeGeometry(palette,{depth:.008,bevelEnabled:false}),C.edge,0,0,0,paintBoard).rotation.x=-Math.PI/2;
  for(const [i,color] of [C.ochre,C.sage,C.dustyBlue,C.clay,C.trim].entries()) {
    const x=-.070+i*.030,z=-.029-.011*Math.sin(i);
    soft(paintBoard,x,.010,z,.012+.001*i,.005,.009,color).rotation.y=i*.7;
    soft(paintBoard,x+.008,.009,z+.004,.009,.003,.005,color);
  }
  const jar=group(trolley,-.137,th,-.068,.04);
  mesh(new THREE.CylinderGeometry(.043,.034,.094,24),C.sage,0,.047,0,jar);
  round(jar,0,.095,0,.036,.003,C.olive);
  for(const [i,length] of [.12,.16,.14,.18,.13].entries()) {
    const brush=group(jar,(i-2)*.009,.071,.010*Math.sin(i*2),i);
    brush.rotation.z=(i-2)*.12;
    round(brush,0,length/2,0,.003,length,C.wood);
    round(brush,0,length,0,.005,.023,brass);
    soft(brush,0,length+.023,0,.006,.018,.004,i%2?C.ochre:C.clay);
  }
  for(const [i,color] of [C.cushion,C.sage].entries()) {
    const tube=group(trolley,-.134+i*.048,th+.011,.081,.27+i*.17);
    soft(tube,0,0,0,.016,.011,.040,C.trim);
    rail(tube,.031,.018,.021,0,.002,-.009,color,.004).rotation.x=.12;
    rail(tube,.034,.006,.014,0,-.003,.037,C.edge,.002).rotation.x=-.28;
    round(tube,0,0,-.044,.008,.013,C.cream).rotation.x=Math.PI/2;
  }
  const rag = S.rag;
  const ragGeo = new THREE.PlaneGeometry(rag.width,rag.length,rag.columns,rag.rows).rotateX(-Math.PI/2);
  const threads = ragGeo.attributes.position;
  const ragColors = new Float32Array(threads.count*3);
  const blue = new THREE.Color(C.ragBlue), foldSide = new THREE.Color(C.ragFold), tint = new THREE.Color();
  // One UV unit per texel keeps the fig's 0–1 UVs black and reserves the two ACES-adjusted fills for the cloth.
  const ragFill = paintedTexture(4,1,p => {
    ['#000000','#000000','#52627C','#7789A6'].forEach((color,x) => {
      p.fillStyle=color; p.fillRect(x,0,1,1);
    });
  });
  ragFill.repeat.x=.25;
  ragFill.minFilter=ragFill.magFilter=THREE.LinearFilter;
  ragFill.generateMipmaps=false; ragFill.anisotropy=1;
  for (let i=0;i<threads.count;i++) {
    const x=threads.getX(i), along=threads.getZ(i)+rag.length/2;
    const phase=2*Math.PI*(rag.folds*x/rag.width+.18*along/rag.length);
    const wave=rag.ripple*Math.sin(phase), over=along-rag.length*(1-rag.drape)+.07*x;
    const angle=THREE.MathUtils.clamp(over/rag.bend,0,Math.PI/2);
    const tail=Math.max(0,over-Math.PI/2*rag.bend);
    // Follow the rounded trolley edge, carrying each raised fold from the top onto the hanging face.
    threads.setXYZ(i,x,th+rag.loft-rag.bend*(1-Math.cos(angle))-tail+wave*Math.cos(angle),
      td/2-rag.bend/2+Math.min(0,over)+(rag.bend+wave)*Math.sin(angle));
    const fold=Math.max(0,Math.cos(phase));
    tint.copy(blue).lerp(foldSide,fold).multiplyScalar(.10).toArray(ragColors,i*3);
    ragGeo.attributes.uv.setXY(i,2.5+fold,.5);
  }
  ragGeo.setAttribute('color',new THREE.BufferAttribute(ragColors,3));
  ragGeo.computeVertexNormals();
  const matteColors=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.89,side:THREE.DoubleSide,
    emissive:0xffffff,emissiveMap:ragFill});
  mesh(ragGeo,matteColors,rag.x,0,0,trolley);
  // A slender branching olive, with folded, tapered two-tone leaves.
  const tree=group(furniture,wallX+width-S.oliveInset[0],0,back+S.oliveInset[1]);
  mesh(new THREE.CylinderGeometry(.19,.136,.32,28),C.clay,0,.16,0,tree);
  round(tree,0,.307,0,.194,.038,C.clay); round(tree,0,.329,0,.17,.008,C.edge);
  timber(tree,[0,.32,0],[.016,1.36,-.012],.031,.028,C.edge);
  const blade=new THREE.BufferGeometry();
  blade.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-.020,.054,0,0,.061,.009,0,.113,0,.021,.052,0],3));
  blade.setIndex([0,2,1,1,2,3,3,2,4,4,2,0]); blade.computeVertexNormals();
  const leafMats=[C.sage,C.olive].map(color=>new THREE.MeshStandardMaterial({color,roughness:.89,side:THREE.DoubleSide}));
  for(let i=0;i<11;i++) {
    const a=i*2.4, y=.64+i*.058, span=.21-.006*i, x=span*Math.cos(a), z=span*Math.sin(a);
    timber(tree,[.01,y,0],[x,y+.15,z],.012,.011,C.edge);
    for(let j=0;j<6;j++){
      const t=.31+j*.13, leaf=mesh(blade,leafMats[(i+j)%2],x*t,y+.15*t,z*t,tree);
      leaf.rotation.set(.38+(j%3)*.17,a+(j%2?1:-1)*.83,(j%2?1:-1)*.72);
    }
  }
  const rack = S.shelf;
  const shelf = group(furniture,wallX+width-rack.wallGap-rack.depth/2,0,rack.z,-Math.PI/2);
  const finish = paintedTexture(2,1,p=>{
    p.fillStyle=C.wood; p.fillRect(0,0,1,1);
    p.fillStyle=C.edge; p.fillRect(1,0,1,1);
  });
  finish.magFilter=finish.minFilter=THREE.NearestFilter;
  const shelfWood = lifted('#ffffff',.85,S.lift.wood,{map:finish,emissiveMap:finish},S.lift.shelfDay);
  function shelfBoard(w,h,x,y) {
    const board=rail(shelf,w,h,rack.depth,x,y,0,shelfWood,rack.bevel);
    board.geometry=board.geometry.clone();
    const {position,uv}=board.geometry.attributes;
    // The second swatch starts exactly one edging width behind the room-facing edge.
    for (let i=0;i<uv.count;i++) uv.setXY(i,(position.getZ(i)+rack.edging)/rack.depth,.5);
  }
  const {panel:side,board,books,jar:pencilJar,pothos,tube:rollSpec,portfolios} = rack;
  for (const x of [-1,1])
    shelfBoard(side,rack.height-board,x*(rack.length-side)/2,(rack.height-board)/2);
  for (const y of [...rack.shelfYs,rack.height-board/2]) shelfBoard(rack.length,board,0,y);
  const rad = THREE.MathUtils.degToRad;
  for (const [i,color] of [C.cream,C.sage,C.clay].entries()) {
    const book=group(shelf,books.x+i*books.offsetX,rack.height+i*(books.height+.003),
      books.z+i*books.offsetZ,rad(books.turns[i]));
    rail(book,books.width,books.height,books.depth,0,books.height/2,0,color,rack.bevel);
    rail(book,books.width-.011,books.height-.012,books.depth-.005,0,books.height/2,.003,C.trim,.003);
  }
  const pencils=group(shelf,pencilJar.x,rack.height,pencilJar.z,rad(pencilJar.turn));
  mesh(new THREE.CylinderGeometry(pencilJar.upper,pencilJar.base,pencilJar.height,24),C.clay,0,pencilJar.height/2,0,pencils);
  round(pencils,0,pencilJar.height+.001,0,pencilJar.base,.004,C.olive);
  for (const [i,h] of pencilJar.pencilHeights.entries()) {
    const a=i*S.fig.spiral, shaft=group(pencils,.020*Math.cos(a),.075,.019*Math.sin(a),a);
    shaft.rotation.x=.075+.03*(i%3);
    round(shaft,0,h/2,0,.004,h,i%2?C.wood:C.sage);
    mesh(new THREE.ConeGeometry(.004,.016,7),C.edge,0,h+.008,0,shaft);
  }
  const trailing=group(shelf,pothos.x,rack.height,pothos.z,rad(pothos.turn));
  mesh(new THREE.CylinderGeometry(pothos.upper,pothos.base,pothos.height,24),C.sage,0,pothos.height/2,0,trailing);
  artwork('plant-pothos',pothos.foliageSize,0,pothos.height+.031,.036,trailing).rotation.z=rad(2.6);
  const tube=group(shelf,rollSpec.x,rack.height+rollSpec.radius,rollSpec.z,rad(rollSpec.turn));
  mesh(new THREE.CylinderGeometry(rollSpec.radius,rollSpec.radius,rollSpec.length,24,1,true),
    C.cream,0,0,0,tube).rotation.z=Math.PI/2;
  const roll=Array.from({length:40},(_,i)=>{
    const a=i*Math.PI/12, radius=rollSpec.radius*(.3+.7*i/39);
    return new THREE.Vector3(rollSpec.length/2+.001,radius*Math.cos(a),radius*Math.sin(a));
  });
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(roll),40,.0017,5,false),C.cream,0,0,0,tube);
  for (const [i,color] of [C.sage,C.clay].entries()) {
    const folio=group(shelf,portfolios.x+i*portfolios.spacing,portfolios.y,.008+i*.016,rad(portfolios.turns[i]));
    folio.rotation.x=-.22-i*.06; folio.rotation.z=.065-i*.15;
    rail(folio,portfolios.width,portfolios.height,portfolios.depth,0,0,0,color,rack.bevel);
    rail(folio,portfolios.width-.02,.012,.004,0,.070,.010,C.edge,.002);
  }

  const fig = S.fig, ficus=group(furniture,fig.x,0,fig.z);
  const potRadius=fig.potDiameter/2;
  mesh(new THREE.CylinderGeometry(potRadius,potRadius*.76,fig.potHeight,32),
    new THREE.MeshStandardMaterial({color:C.sage,roughness:fig.glaze}),0,fig.potHeight/2,0,ficus);
  round(ficus,0,.252,0,potRadius*.91,.010,C.edge);
  timber(ficus,[0,.252,0],[.018,fig.height-.08,0],.024,.021,C.edge);
  const leafShapes = [C.figDark,C.figLight].map(color=>{
    const g=oval.clone(), tint=new THREE.Color(color);
    const colors=new Float32Array(g.attributes.position.count*3);
    for(let j=0;j<colors.length;j+=3) tint.toArray(colors,j);
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));
    return g;
  });
  for (let i=0;i<fig.leaves;i++) {
    const a=i*fig.spiral, t=i/(fig.leaves-1), size=fig.leafMin+(fig.leafMax-fig.leafMin)*Math.sin(Math.PI*t);
    const tilt=THREE.MathUtils.degToRad(fig.tiltMin+(fig.tiltMax-fig.tiltMin)*((i*7)%11)/10);
    const crown=group(ficus,.012,fig.crownBase+t*(fig.height-fig.crownBase-size*Math.cos(tilt)),0,a);
    const spread=fig.branchBase+fig.branchSpread*Math.sin(Math.PI*t);
    timber(crown,[0,-.038,0],[0,0,spread],.009,.008,C.edge);
    const leaf=mesh(leafShapes[i%2],matteColors,0,size*.5*Math.cos(tilt),spread+size*.5*Math.sin(tilt),crown);
    leaf.scale.set(size*fig.leafWidthRatio/2,size*.5,.012);
    leaf.rotation.x=tilt;
  }

  const clamp=group(easel,.18,1.655,-.015);
  rail(clamp,.065,.033,.060,0,0,0,brass); timber(clamp,[0,.01,0],[.05,.11,.19],.016,.016,brass);
  const lampMat=new THREE.MeshStandardMaterial({color:C.sage,roughness:.84,emissive:'#ffd3a0',emissiveIntensity:0});
  const shade=mesh(new THREE.CylinderGeometry(.025,.061,.067,20),lampMat,.05,.085,.19,clamp);
  shade.rotation.x=.44;
  batchStaticParts(furniture);
  root.userData.handFinished=true;

  const sprigLength=S.sprig.length;
  const stem=mesh(new THREE.CylinderGeometry(.0016,.003,sprigLength,7),C.pineStem,0,0,0,sprig);
  stem.rotation.z=-Math.PI/2;
  const needleGeo=new THREE.ConeGeometry(.0034,1,6,3).translate(0,.5,0);
  const needlePoints=needleGeo.attributes.position, needleColors=new Float32Array(needlePoints.count*3);
  const pine=new THREE.Color(C.pineNeedle), pineTip=new THREE.Color(C.pineTip);
  for(let i=0;i<needlePoints.count;i++)
    (needlePoints.getY(i)>.65 ? pineTip : pine).toArray(needleColors,i*3);
  needleGeo.setAttribute('color',new THREE.BufferAttribute(needleColors,3));
  const needles=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.94,emissive:C.pineNeedle,emissiveIntensity:.32});
  for(const [i,along] of [.12,.27,.42,.57,.72,.87].entries()) {
    for(const angle of [-54,-36,-18,0,18,36,54]) {
      const spread=Math.abs(angle)/54, taper=1-.25*Math.max(0,along-.6)/.27;
      const x=(along-.5)*sprigLength+.006*(1-spread);
      const needle=mesh(needleGeo,needles,x,0,.0014,sprig);
      needle.scale.y=(.058-.010*spread+.002*(i%2))*taper;
      needle.rotation.z=rad(angle+(i%2 ? 3 : -3)-90);
    }
  }
  soft(sprig,-sprigLength*.30,-.004,.006,.0055,.0055,.0055,C.berry);
  soft(sprig,-sprigLength*.26,.005,.006,.005,.005,.005,C.berry);
  // A small cream bow tied at the cut end: two flattened loops, a knot and two short tails.
  const bow=group(sprig,-sprigLength*.42,0,.005);
  const loop=new THREE.TorusGeometry(.011,.0026,6,14);
  for (const side of [-1,1]) {
    const o=mesh(loop,C.ribbon,side*.012,.003,0,bow);
    o.scale.set(1,.62,.5); o.rotation.z=side*.35;
    const tail=rail(bow,.005,.024,.0015,side*.006,-.014,0,C.ribbon,.0005);
    tail.rotation.z=side*.42;
  }
  soft(bow,0,.001,.001,.0045,.0045,.003,C.ribbon);
  batchStaticParts(sprig); sprig.visible=false;

  const north=new THREE.PointLight('#e4edf2',0,S.north.reach,2);
  north.position.set(S.north.x,S.north.y,back+S.north.fromBack);
  const warm=new THREE.SpotLight(C.warm,0,2,.84,.68,2);
  artAnchor.add(warm,warm.target); warm.position.set(.23,1.70,.18); warm.target.position.set(0,S.canvasCentre,S.cradleZ);
  root.add(north);
  const wall=group(root,galleryX,S.galleryHeight,bz,Math.PI/2);
  const cork=group(wall);
  rail(cork,.45,.33,.022,0,0,.012,C.ochre);
  const sketch=paintedTexture(192,208,p=>{
    p.fillStyle=C.trim; p.fillRect(0,0,192,208); p.strokeStyle=C.olive; p.lineWidth=1.8;
    p.beginPath(); p.moveTo(73,164); p.quadraticCurveTo(109,112,102,52); p.stroke();
    for(const [x,y,s] of [[89,136,-1],[96,119,1],[101,99,-1],[103,78,1]]) {
      p.beginPath(); p.moveTo(x,y); p.quadraticCurveTo(x+26*s,y-6,x+31*s,y-31);
      p.quadraticCurveTo(x+9*s,y-25,x,y); p.stroke();
    }
  });
  const sketchPage=mesh(new THREE.PlaneGeometry(.19,.208),new THREE.MeshBasicMaterial({map:sketch,toneMapped:false}),-.026,0,.026,cork);
  sketchPage.rotation.z=-.054; soft(cork,-.026,.089,.031,.008,.008,.005,brass); batchStaticParts(cork);

  const stamps=paintedTexture(256,6*80,()=>{});
  const stampMat = lifted(C.plaque,.5,S.lift.brass,{map:stamps,metalness:.22},S.lift.plaqueDay);
  stampMat.color.set('#ffffff');
  const template = group(root);
  const rim = S.frameProfile, plaque = S.plaque;
  const moulding = rail(template,.40,rim,.034,0,0,0,frameWood,.003);
  const dummy = new THREE.Object3D();
  const slots = S.frameArt.map((_,i) => {
    const mount=group(wall);
    const rails=new THREE.InstancedMesh(moulding.geometry,frameWood,4);
    rails.castShadow=rails.receiveShadow=true; mount.add(rails);
    const mat=rail(mount,.40,.40,.012,0,0,.018,matPaper,.002);
    const tag=group(mount);
    rail(tag,plaque.width,plaque.height,.004,0,0,.018,plaqueBrass,.001);
    const labelGeo=new THREE.PlaneGeometry(plaque.width-.001,plaque.height-.001);
    const uv=labelGeo.attributes.uv;
    for(let j=0;j<uv.count;j++) uv.setY(j,1-(i+1-uv.getY(j))/6);
    mesh(labelGeo,stampMat,0,0,.021,tag);
    mount.visible=false;
    return {mount, rails, mat, tag, w:0, h:0, picture:picture(mount,0,0,.025)};
  });
  template.removeFromParent();
  function sizeFrame(slot, size) {
    const {w,h,artW,artH} = size;
    if (slot.w===w && slot.h===h && slot.picture.w===artW && slot.picture.h===artH) return false;
    slot.w=w; slot.h=h; slot.picture.w=artW; slot.picture.h=artH;
    slot.mat.scale.set((w-2*rim)/.40,(h-2*rim)/.40,1);
    for (let j=0;j<4;j++) {
      const horizontal=j<2, sign=j%2 ? 1 : -1;
      dummy.position.set(horizontal?0:sign*(w-rim)/2,horizontal?sign*(h-rim)/2:0,.020);
      dummy.rotation.z=horizontal?0:Math.PI/2;
      dummy.scale.set((horizontal?w:h-2*rim)/.40,1,1);
      dummy.updateMatrix(); slot.rails.setMatrixAt(j,dummy.matrix);
    }
    slot.rails.instanceMatrix.needsUpdate=true; slot.rails.computeBoundingSphere();
    slot.tag.position.set(0,-h/2-plaque.gap-plaque.height/2,0);
    return true;
  }
  // The brush tip traces short strokes in canvas space. Solve the seated rig's two
  // arm segments against that point so the hand follows even with a different VRMA.
  const brush = group(root);
  round(brush,0,.04,0,.0046,.18,'#285654');
  round(brush,0,.14,0,.0045,.023,brass);
  soft(brush,0,.163,0,.0065,.014,.005,'#fea751');
  batchStaticParts(brush); brush.visible = false;
  brush.traverse(part => { part.castShadow = false; });
  const up = new THREE.Vector3(0,1,0);
  const shoulder = new THREE.Vector3(), elbow = new THREE.Vector3(), hand = new THREE.Vector3();
  const tip = new THREE.Vector3(), wrist = new THREE.Vector3(), bend = new THREE.Vector3();
  const axis = new THREE.Vector3(), from = new THREE.Vector3(), to = new THREE.Vector3();
  const jointWorld = new THREE.Quaternion(), parentWorld = new THREE.Quaternion(), turn = new THREE.Quaternion();
  function aimJoint(joint, end, target) {
    joint.getWorldPosition(from);
    end.getWorldPosition(to).sub(from).normalize();
    from.subVectors(target,from).normalize();
    turn.setFromUnitVectors(to,from);
    joint.getWorldQuaternion(jointWorld);
    joint.parent.getWorldQuaternion(parentWorld);
    joint.quaternion.copy(parentWorld.invert()).multiply(turn).multiply(jointWorld);
  }
  function paint(humanoid, phase) {
    const upper = humanoid.getRawBoneNode('rightUpperArm');
    const lower = humanoid.getRawBoneNode('rightLowerArm');
    const palm = humanoid.getRawBoneNode('rightHand');
    if (!upper || !lower || !palm) return;
    panel.localToWorld(tip.set(-.136+.038*Math.sin(phase*1.8),-.092+.021*Math.sin(phase*2.2),cd/2+.003));
    panel.localToWorld(wrist.set(-.185+.038*Math.sin(phase*1.8),-.167+.021*Math.sin(phase*2.2),.166));
    upper.getWorldPosition(shoulder); lower.getWorldPosition(elbow); palm.getWorldPosition(hand);
    const a = shoulder.distanceTo(elbow), b = elbow.distanceTo(hand);
    axis.subVectors(wrist,shoulder);
    const reach = THREE.MathUtils.clamp(axis.length(),Math.abs(a-b)+.0001,a+b-.0001);
    axis.normalize();
    bend.set(Math.cos(S.turn)*.45,-1,-Math.sin(S.turn)*.45);
    bend.addScaledVector(axis,-bend.dot(axis)).normalize();
    const along = (a*a-b*b+reach*reach)/(2*reach);
    elbow.copy(shoulder).addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-along*along)));
    aimJoint(upper,lower,elbow); aimJoint(lower,palm,wrist);
    palm.getWorldPosition(hand);
    const finger=humanoid.getRawBoneNode('rightIndexProximal');
    const thumb=humanoid.getRawBoneNode('rightThumbMetacarpal'),thumbEnd=humanoid.getRawBoneNode('rightThumbDistal');
    const last=humanoid.getRawBoneNode('rightIndexDistal');
    if(finger)aimJoint(palm,finger,hand.clone().lerp(tip,.29));
    const grip=finger?finger.getWorldPosition(new THREE.Vector3()):hand;
    if(thumb&&thumbEnd)aimJoint(thumb,thumbEnd,grip);
    if(finger&&last)aimJoint(finger,last,grip.clone().add(new THREE.Vector3(.018,-.027,-.012)));
    const dir=tip.clone().sub(grip).normalize();
    brush.position.copy(tip).addScaledVector(dir,-.177);
    brush.quaternion.setFromUnitVectors(up,dir);
    brush.visible = true;
  }

  const cache=new Map(); let wanted=[], rows=[], versions='', failed=new Set();
  function show() {
    let changed=false;
    const sizes=rows.slice(1).map((entry,i)=>{
      const record=cache.get(wanted[i+1]), image=record?.ready && record.map.image;
      return frameSize(i,image ? image.width : entry.w,image ? image.height : entry.h);
    });
    galleryLayout(sizes).forEach((frame,i)=>{
      slots[i].mount.position.set(frame.x,frame.y,0);
      changed=sizeFrame(slots[i],frame) || changed;
    });
    const surfaces=[easelPicture,...slots.map(s=>s.picture)];
    surfaces.forEach((surface,i)=>{
      const record=cache.get(wanted[i]), map=record?.ready ? record.map : null;
      const image=map?.image;
      if (i===0) changed=sizeCanvas(image) || changed;
      const {face,w,h}=surface;
      surface.drawing = image ? rows[i] : null;
      if(face.material.map!==map) {face.material.map=map;face.material.needsUpdate=true;}
      face.visible=!!map;
      if (image) {
        const scale=Math.min(w/image.width,h/image.height);
        face.scale.set(scale*image.width,scale*image.height,1);
      }
    });
    if (changed) onGeometryChange?.();
  }
  // Compute the frustum from the outside corners (including the brass labels).
  function galleryFov(aspect) {
    const [eye,target,defaultFov]=studioViews.gallery;
    let halfW=0,halfH=0;
    for (const {w,h,mount} of slots.filter(s=>s.mount.visible)) {
      halfW=Math.max(halfW,Math.abs(mount.position.x)+w/2);
      halfH=Math.max(halfH,mount.position.y+h/2,-mount.position.y+h/2+plaque.gap+plaque.height);
    }
    if (!halfW) return defaultFov;
    const depth=eye[0]-target[0]-.04;
    return Math.max(45,2*THREE.MathUtils.radToDeg(Math.atan(Math.max(halfH,halfW/aspect)/(depth*(1-2*S.galleryMargin)))));
  }
  // In-flight obsolete requests keep their slot until completion, including during rapid refresh.
  function reconcile() {
    for(const [url,record] of cache) if(record.ready && !wanted.includes(url)) {
      record.map.dispose(); cache.delete(url);
    }
    for(const url of wanted) {
      if(cache.size>=7) break;
      if(cache.has(url)||failed.has(url)) continue;
      const record={ready:false}; cache.set(url,record);
      record.map=loadTexture(url,()=>{
        record.ready=true; reconcile();
      },()=>{
        record.map.dispose(); cache.delete(url); failed.add(url); reconcile();
      });
    }
    show();
  }
  function setDrawings(list) {
    rows=list.slice(0,7);
    wanted=rows.map(d=>'/drawings/'+d.name+'?v='+d.at);
    const key=wanted.join('|'), changed=key!==versions;
    if(changed) {
      versions=key;
      const count=Math.max(0,rows.length-1);
      cork.visible=rows.length===0;
      const pen=stamps.image.getContext('2d');
      pen.fillStyle=C.plaque;pen.fillRect(0,0,256,480);
      pen.fillStyle=C.pencil;pen.font=plaque.font+'px Georgia';pen.textAlign='center';pen.textBaseline='middle';
      slots.forEach(({mount},i)=>{mount.visible=i<count;});
      rows.slice(1).forEach((entry,i)=>pen.fillText(dateLabel(entry.at),128,i*80+40));
      stamps.needsUpdate=true;
    }
    failed.clear(); reconcile();
    if (changed) onGeometryChange?.();
    return changed;
  }
  return {root,furniture,artAnchor,slots,easelPicture,cork,sprig,brush,paint,setDrawings, mast, panel, canvas, ledge, topClamp, glow, galleryFov,
    lighting(bucket,lights,festive,ambientLevel=1) {
      const night=bucket==='night'||bucket==='dusk';
      for (const [mat,base,day] of lifts) mat.emissiveIntensity=(bucket==='day' ? day : base)*Math.min(1,ambientLevel);
      north.intensity=night?0:bucket==='day'?S.north.day:S.north.dawn;
      warm.intensity=lights&&night?S.clamp.power*.092:0;
      glow.visible=warm.intensity>0;
      lampMat.emissiveIntensity=warm.intensity*.34;
      sprig.visible=festive;
    }};
}
