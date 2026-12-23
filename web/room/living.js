import * as THREE from '../vendor/three/three.module.min.js';
import { seatHeight } from './materials.js';

// Shared by holiday decorations outside the living room.
export function classicMug({home,mesh,column}){
  return function mug(x, y, z, parent = home) {
    const ceramic = '#f5e6c9';
    mesh(new THREE.CylinderGeometry(.066, .049, .091, 20), ceramic, x, y + .047, z, parent);
    column(.057, .005, x, y + .094, z, '#a17b59', parent);
    const lip = mesh(new THREE.TorusGeometry(.061, .005, 5, 18), ceramic, x, y + .096, z, parent);
    lip.rotation.x = -Math.PI / 2;
    mesh(new THREE.TorusGeometry(.027, .0065, 6, 16), ceramic, x + .074, y + .052, z, parent);
  };
}

export function buildLiving({home,mesh,column,surface,box,plant},{wx,wz,sx,sz,tx,tz,left,balconyZ},loadTexture) {
  box(.73, .11, .9, wx - .49, .52, wz + .37, '#c5a583', .028);
  column(.24, .105, wx - .52, .623, wz + .37, '#ae8966');
  column(.207, .014, wx - .52, .679, wz + .37, '#9fc5c4');
  const ripples = [.075, .13, .18].map((r) => {
    const color = new THREE.MeshBasicMaterial({ color: '#e4f0e2', transparent: true, opacity: .60, depthWrite: false });
    const ring = mesh(new THREE.TorusGeometry(r, .0037, 5, 28), color, wx - .52, .69, wz + .37);
    ring.rotation.x = -Math.PI / 2;
    ring.castShadow = ring.receiveShadow = false;
    return ring;
  });

  box(3.50, .022, 2.55, sx + .25, .016, sz + .14, '#acbb9e', .06).castShadow = false;
  const rug = mesh(new THREE.PlaneGeometry(3.50, 2.55),
    new THREE.MeshStandardMaterial({ map: loadTexture('rug-sage.jpg'), roughness: 1 }), sx + .25, .029, sz + .14);
  rug.rotation.x = -Math.PI / 2; rug.castShadow = false;
  // The bevelled upholstery uses ExtrudeGeometry's metre-based UVs.
  const fabric = surface('sofa-fabric', .5);
  box(2.65, .24, .93, sx, .09 + .24 / 2, sz + .56, fabric, .10);
  box(2.65, .64, .24, sx, .53, sz + .99, fabric, .085);
  let chatSeat, winterCushion;
  for (const side of [-1, 1]) {
    box(.24, .47, .96, sx + side * 1.24, .36, sz + .55, fabric, .075);
    const seat = box(1.08, .09, .76, sx + side * .55, seatHeight - .09 / 2, sz + .51, fabric, .07);
    if (side < 0) { chatSeat = seat; chatSeat.castShadow = false; }
    const cushion = box(.45, .36, .15, sx + side * .69, seatHeight + .13, sz + .79, fabric, .065);
    cushion.rotation.z = side * .21;
    if (side > 0) winterCushion = cushion;
  }
  const throwBlanket = new THREE.Group();
  throwBlanket.position.set(sx + 1.16, 0, sz + .55); throwBlanket.visible = false;
  home.add(throwBlanket);
  box(.53, .055, .43, 0, .62, 0, '#d8b392', .023, throwBlanket).castShadow = false;
  const throwFold = box(.075, .31, .43, -.22, .49, 0, '#dfbc9d', .026, throwBlanket);
  throwFold.rotation.z = -.20; throwFold.castShadow = false;
  for (const z of [-.13, .10]) box(.065, .28, .025, -.252, .48, z, '#ead1b3', .005, throwBlanket).castShadow = false;
  const mug=classicMug({home,mesh,column});
  function lowLamp(x, z, height) {
    column(.15, .038, x, .028, z, '#b49978');
    column(.020, height - .16, x, (height - .16) / 2, z, '#b49978');
    const shade = new THREE.MeshStandardMaterial({ color: '#e5cfaa', roughness: .93, emissive: '#ffb26e', emissiveIntensity: 0 });
    mesh(new THREE.CylinderGeometry(.16, .23, .23, 22), shade, x, height - .08, z);
    const light = new THREE.PointLight('#ffbd7c', 0, 4.2, 2);
    light.position.set(x, height - .21, z);
    home.add(light);
    return { shade, light };
  }
  const floorLamp = lowLamp(sx - 1.05, sz + 1.40, 1.47);
  column(.22, .056, sx + 1.64, .49, sz + .47, '#dec097');
  column(.055, .43, sx + 1.64, .24, sz + .47, '#be9c73');
  column(.16, .035, sx + 1.64, .036, sz + .47, '#c3a17a');
  mug(sx + 1.65, .52, sz + .46);
  box(1.25, .1, .57, sx + .43, .36, sz - .73, '#d0aa7b', .065);
  for (const dx of [-.43, .43]) box(.09, .31, .36, sx + .43 + dx, .155, sz - .73, '#a47b59', .02);
  box(.29, .033, .21, sx + .25, .43, sz - .77, '#f2e6ce', .009).rotation.y = -.14;
  column(.057, .07, sx + .8, .445, sz - .68, '#f4e4bd');
  box(2.29, .38, .48, tx, .24, tz - 1.11, '#b2906c', .06);
  box(1.65, .94, .1, tx, .97, tz - 1.15, '#666e64', .028);
  const screenOff = new THREE.MeshStandardMaterial({ map: loadTexture('tv-off.jpg'), roughness: .27, metalness: .19 });
  const screen = mesh(new THREE.PlaneGeometry(1.53, .81), screenOff, tx, .98, tz - 1.097);
  screen.castShadow = false;
  box(.45, .08, .25, tx, .47, tz - 1.15, '#575956', .018);
  plant(left + .75, balconyZ - .82);
  return { mug, ripples, chatSeat, throwBlanket, screen, screenOff, floorLamp, winterCushion };
}

export function buildTown({home,mesh,column,leaf,surface,box},spots,town) {
  const [townX, townZ] = spots.living.figures;
  const treeX = townX - .23, treeZ = townZ + 1.16;
  box(.82, .075, .65, treeX, .038, treeZ, '#d2b78f', .035);
  const sisal = surface('cat-tree-sisal', .3);
  for (const [r, h, x, y, z] of [[.070, .84, -.19, .49, -.12], [.062, .42, .22, .274, .15]]) {
    const post = new THREE.CylinderGeometry(r, r, h, 20);
    const uv = post.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * Math.PI * r, uv.getY(i) * h);
    mesh(post, sisal, treeX + x, y, treeZ + z);
  }
  for (const [x, y, z, radius] of [[-.19, .88, -.12, .26], [.22, .48, .15, .24]]) {
    column(radius, .065, treeX + x, y, treeZ + z, '#dfcbb2');
    column(radius - .025, .037, treeX + x, y + .04, treeZ + z, '#e9d9c2');
  }
  column(.27, .066, townX + .40, .044, townZ + .91, '#b1bea0');
  column(.226, .045, townX + .40, .081, townZ + .91, '#cad3b4');
  const modelTown = new THREE.Group();
  modelTown.position.set(townX, .57, townZ - 1.03);
  home.add(modelTown);
  box(1.20, .085, .60, 0, -.043, 0, '#ba9671', .025, modelTown);
  for (const x of [-.48, .48]) {
    for (const z of [-.22, .22]) box(.075, .485, .075, x, -.328, z, '#9b7655', .012, modelTown);
  }
  box(1.16, .012, .165, 0, .006, 0, '#d9c4a1', .004, modelTown);
  const townGlow = new THREE.MeshStandardMaterial({ color: '#f1d8a3', emissive: '#ffbc64', emissiveIntensity: 0 });
  const townLight = new THREE.PointLight('#ffd09a', 0, 1.45, 2);
  townLight.position.set(.12, .59, .12);
  modelTown.add(townLight);
  const cream = new THREE.Color('#fff2d9');
  const townColor = (color) => '#' + new THREE.Color(color).lerp(cream, .16).getHexString();
  const roofProfile = new THREE.Shape();
  roofProfile.moveTo(-.116, 0); roofProfile.lineTo(.116, 0); roofProfile.lineTo(0, .057); roofProfile.closePath();
  const roofGeometry = new THREE.ExtrudeGeometry(roofProfile, { depth: .192, bevelEnabled: false }).translate(0, 0, -.096);
  for (const [x, z, facade, roof, h] of town.houses) {
    const front = z - Math.sign(z) * .086;
    box(.214, h, .166, x, h / 2, z, townColor(facade), .007, modelTown);
    mesh(roofGeometry, townColor(roof), x, h, z, modelTown);
    box(.030, .068, .011, x, .036, front, '#966c56', .003, modelTown);
    for (const wallZ of [front, z + Math.sign(z) * .086]) {
      for (const offset of [-.05, .05]) {
        box(.060, .047, .012, x + offset, h * .68, wallZ, '#98795e', .002, modelTown);
        box(.050, .037, .016, x + offset, h * .68, wallZ, townGlow, .002, modelTown);
      }
    }
  }
  for (const [x, z] of town.lamps) {
    column(.008, .125, x, .067, z, '#82917f', modelTown);
    column(.025, .034, x, .147, z, townGlow, modelTown);
    mesh(new THREE.ConeGeometry(.018, .024, 8), '#82917f', x, .175, z, modelTown);
  }
  const sign = document.createElement('canvas');
  sign.width = 192; sign.height = 48;
  const paint = sign.getContext('2d');
  paint.fillStyle = '#f3dcab'; paint.fillRect(0, 0, 192, 48);
  paint.fillStyle = '#704536'; paint.font = 'bold 30px sans-serif';
  paint.textAlign = 'center'; paint.textBaseline = 'middle'; paint.fillText('面包房', 96, 25);
  const signTexture = new THREE.CanvasTexture(sign);
  signTexture.colorSpace = THREE.SRGBColorSpace;
  const signMesh = mesh(new THREE.PlaneGeometry(.125, .031),
    new THREE.MeshBasicMaterial({ map: signTexture }), 0, .125, -.101, modelTown);
  signMesh.castShadow = false;
  box(.087, .009, .042, -.52, .033, -.021, '#966b50', .003, modelTown);
  box(.087, .026, .009, -.52, .052, -.039, '#966b50', .002, modelTown);
  for (const x of [-.551, -.49]) box(.009, .035, .041, x, .018, -.021, '#79675b', 0, modelTown);

  const body = new THREE.CapsuleGeometry(.01, .022, 3, 8);
  const head = new THREE.SphereGeometry(.012, 8, 6);
  const ear = new THREE.ConeGeometry(.005, .013, 7);
  const tail = new THREE.CapsuleGeometry(.0035, .021, 2, 6);
  const visitors = [];
  const townCats = [];
  for (const [i, [x, y, z, fur]] of town.cats.entries()) {
    const color = townColor(fur);
    const cat = new THREE.Group();
    const torso = mesh(body, color, 0, .012, 0, cat);
    torso.rotation.z = Math.PI / 2;
    const face = new THREE.Group();
    face.position.set(-.016, .022, 0); cat.add(face);
    townCats.push(face);
    mesh(head, color, 0, 0, 0, face);
    for (const side of [-1, 1]) {
      mesh(ear, color, -.002, .011, side * .007, face).rotation.x = side * .22;
      const eye = mesh(leaf, '#685549', -.009, .002, side * .006, face);
      eye.scale.setScalar(.0016);
    }
    const catTail = mesh(tail, color, .028, .018, 0, cat);
    catTail.rotation.z = -.74;
    if (i !== 3 && i !== 6) {
      cat.position.set(x, y, z); modelTown.add(cat); continue;
    }
    const first = i === 3;
    const routeX = townX + (first ? -.52 : .53);
    const restX = first ? treeX + .22 : townX + .40;
    const restZ = first ? treeZ + .15 : townZ + .91;
    const points = [
      [townX + x, .57 + y, townZ - 1.03 + z],
      [routeX, .57, townZ - .70],
      [routeX, .014, townZ - .38],
      [routeX, .014, restZ - .29],
      [restX, first ? .54 : .105, restZ],
    ].map((p) => new THREE.Vector3(...p));
    cat.position.copy(points[0]); cat.traverse((item) => { item.castShadow = false; });
    home.add(cat);
    visitors.push({ cat, points, torso, face, catTail, first });
  }

  return { modelTown, townCats, roofGeometry, townGlow, townLight, visitors };
}
