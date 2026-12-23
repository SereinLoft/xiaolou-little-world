import * as THREE from './vendor/three/three.module.min.js';
import { mergeGeometries } from './vendor/three/addons/utils/BufferGeometryUtils.js';

const cream = '#f1e6ce', pine = '#4e715b', sage = '#9bac91', blue = '#425a79', wood = '#aa8561';
const matte = color => new THREE.MeshStandardMaterial({ color, roughness: .94 });
function place(parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z); parent.add(mesh);
  return mesh;
}
function batch(parent, geometry, material, count) {
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  parent.add(mesh);
  return mesh;
}

// Bake stationary coloured parts into one vertex-coloured mesh at construction.
function bake(parts) {
  parts.updateMatrixWorld(true);
  const inverse = parts.matrixWorld.clone().invert(), shapes = [];
  parts.traverse(mesh => {
    if (!mesh.isMesh) return;
    const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    geometry.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld));
    const count = geometry.attributes.position.count, colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) mesh.material.color.toArray(colors, i * 3);
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    shapes.push(geometry);
  });
  const merged = mergeGeometries(shapes);
  parts.clear();
  const mesh = new THREE.Mesh(merged, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }));
  parts.add(mesh);
  shapes.forEach(shape => shape.dispose());
  return mesh;
}

export function makeLantern(parent, x, y, z, size = 1) {
  const lantern = new THREE.Group(), frame = new THREE.Group(), metal = matte('#50483f');
  lantern.position.set(x, y, z); lantern.scale.setScalar(size);
  parent.add(lantern); lantern.add(frame);
  const bar = (w, h, d, x, y, z) => place(frame, new THREE.BoxGeometry(w, h, d), metal, x, y, z);
  bar(.173, .014, .132, 0, -.097, 0);
  for (const dx of [-.073, .073]) for (const dz of [-.053, .053]) {
    bar(.011, .18, .011, dx, 0, dz);
  }
  const cap = new THREE.ConeGeometry(.129, .072, 4).rotateY(Math.PI / 4);
  place(frame, cap, metal, 0, .125, 0).scale.z = .75;
  place(frame, new THREE.TorusGeometry(.025, .0048, 7, 20), metal, 0, .185, 0);
  bar(.009, .065, .009, 0, .237, 0);
  bar(.015, .014, .085, 0, .27, -.036);
  const iron = bake(frame).material;
  iron.metalness = .38; iron.roughness = .62;
  const glass = new THREE.MeshStandardMaterial({ color: '#d0924c', emissive: '#ffb35c', emissiveIntensity: 0, roughness: .48 });
  place(lantern, new THREE.BoxGeometry(.146, .18, .106), glass, 0, 0, 0);
  return glass;
}

// Small line drawings in a 32-unit square. All strokes are local vector paths.
const motifs = [
  'M16 3l4 9 10 1-8 7 2 9-8-5-9 5 2-9-7-7 10-1Z', // star
  'M9 23C6 18 4 13 7 12Q9 11 12 16V8Q12 2 17 4Q24 2 24 10V18L20 24ZM9 24l12 1-1 4-12-1Z', // mitten
  'M5 17L5 5l8 6q4-2 7 0l7-6v13Q27 28 16 28T5 17ZM10 17h2m8 0h2m-8 4 2 2 2-2', // cat
  'M16 2v28M4 9l24 14M4 23 28 9M12 6l4 4 4-4M12 26l4-4 4 4M5 14l5-2-1-5M23 25l-1-5 5-1M5 18l5 2-1 5M23 7l-1 5 5 1',
  'M5 12h17v10q-1 6-8 6t-9-6ZM22 14q10-3 6 5l-6 2M10 9q-4-4 0-6m6 6q-4-4 0-6', // mug
  'M16 2 8 13h4l-7 8h5l-6 5h24l-6-5h5l-7-8h4ZM16 26v4', // little tree
  'M5 23q5-2 5-10 0-7 6-7t6 7q0 8 5 10ZM13 26q3 5 6 0M16 3v3',
  'M22 4Q7 1 5 16T25 27Q12 24 13 15T22 4Z',
  'M3 16q9-15 20-3l6-5v16l-6-5Q12 30 3 16ZM10 15h1', // fish
  'M3 6q7-2 13 3 7-5 13-3v20q-8-2-13 2-6-4-13-2ZM16 9v18',
  'M16 3Q4 10 7 20t9 9q10-2 10-12T16 3ZM10 10l6 4 6-4M8 16l8 5 8-5M10 22l6 4 6-4',
  'M5 7q11 5 21-1l1 6q-7 4-13 4l3 11-6 2-4-14-3-2ZM12 23l4-1', // scarf
  'M10 15h12v13H10ZM16 2q-9 10-2 11 9 1 2-11ZM16 13v3',
  'M4 14h24v14H4ZM3 10h26v5H3ZM16 10v18m0-18Q3 9 8 4q5-2 8 6Q22-1 25 5t-9 5',
  'M3 19l8 1q-2-8 5-11 6-2 8 4l5 1-5 3q-4 12-16 8ZM11 18q4 5 8-2M14 26l-1 4',
  'M5 27Q2 7 27 4q1 20-18 21ZM5 28 23 9m-10 10v-6m4 2h5',
  'M16 28Q0 18 4 9q5-9 12 0 8-9 12-1 5 9-12 20Z',
  'M3 15 16 3l13 12M7 12v16h18V12M13 28V18h6v10',
  'M13 4h11v14q1 6-6 9L8 29q-8-3-2-7l8-5ZM13 9h11',
  'M7 24Q0 23 3 16q2-4 6-3 2-13 14-6l2 6q9 0 5 8-2 3-6 3Z',
  'M7 23q8-15 16-1 3 7-5 5-3-2-6 0-7 2-5-4ZM4 14q-4-8 1-7 5 3 3 8ZM11 11q-4-9 1-8 5 1 3 8ZM18 11q-1-9 4-8 4 3-1 9ZM25 15q-1-8 4-7 4 4-2 9Z',
  'M16 2 28 12 17 23 5 12ZM16 2l1 21M5 12h23M17 23q-5 2-1 5t-5 2',
  'M5 14h17v9q-3 7-12 3l-5-4ZM22 15q9-3 7 3t-7 4M7 10l3-5 5 3-3 5Zm10 0 1-6 6 1-2 6Z', // cocoa
  'M7 11l9-6 9 6ZM9 12h14l-2 15H11ZM8 28h16M13 6q-1-7 4-5l2 5M16 14v9', // lantern
];

function calendar(parent, x, y, z, paintedTexture) {
  const board = new THREE.Group(); parent.add(board); board.position.set(x, y, z);
  place(board, new THREE.BoxGeometry(.86, .59, .035), matte(wood), 0, 0, 0);
  const pockets = batch(board, new THREE.BoxGeometry(.121, .117, .03), matte('#baaa8b'), 24);
  const flaps = batch(board, new THREE.BoxGeometry(.119, .048, .004).rotateX(1.39), matte('#b5c1a6'), 24);
  const matrix = new THREE.Matrix4();
  for (let i = 0; i < 24; i++) {
    const x = (i % 6 - 2.5) * .132, y = (1.5 - Math.floor(i / 6)) * .132;
    pockets.setMatrixAt(i, matrix.makeTranslation(x, y, .023));
    flaps.setMatrixAt(i, matrix.makeTranslation(x, y - .052, .063));
  }
  flaps.computeBoundingSphere();
  const map = paintedTexture(768, 512, () => {});
  const faces = place(board, new THREE.PlaneGeometry(.792, .528), new THREE.MeshStandardMaterial({
    map, transparent: true, alphaTest: .2, roughness: 1 }), 0, 0, .039);
  faces.material.depthWrite = false;
  let last = '';
  return (count, today) => {
    board.visible = count > 0;
    if (!board.visible || last === count + '/' + today) return;
    last = count + '/' + today;
    flaps.count = count;
    const pen = map.image.getContext('2d'); pen.clearRect(0, 0, 768, 512);
    for (let i = 0; i < 24; i++) {
      pen.save(); pen.translate((i % 6) * 128, Math.floor(i / 6) * 128);
      const open = i < count;
      const current = i + 1 === today;
      pen.fillStyle = open ? '#786951' : (i % 2 ? '#cad2bc' : '#e8dcc4'); pen.fillRect(6, 8, 116, 112);
      if (open) {
        pen.fillStyle = current ? '#fff2ce' : '#f0e5d0'; pen.fillRect(11, 13, 106, 89);
        pen.save(); pen.translate(55, 39); pen.scale(1.55, 1.55);
        pen.strokeStyle = [blue, pine, '#97774f'][i % 3]; pen.lineWidth = 1.8;
        pen.lineCap = pen.lineJoin = 'round'; pen.stroke(new Path2D(motifs[i])); pen.restore();
        pen.fillStyle = '#bdc8af'; pen.fillRect(6, 86, 116, 34);
      }
      pen.fillStyle = '#35483c'; pen.textAlign = open ? 'left' : 'center'; pen.textBaseline = 'middle';
      pen.font = open ? 'bold 31px serif' : 'bold 43px serif'; pen.fillText(String(i + 1), open ? 18 : 64, open ? 34 : 65);
      if (current) { pen.strokeStyle = '#d8a64c'; pen.lineWidth = 8; pen.strokeRect(10, 12, 108, 104); }
      pen.restore();
    }
    map.needsUpdate = true;
  };
}

function frostTexture(pen) {
  // Each pane uses the full 512-square map, with ice confined to its outer 17%.
  for (const [x, y, sx, sy] of [[0, 0, 1, 1], [512, 0, -1, 1], [0, 512, 1, -1], [512, 512, -1, -1]]) {
    pen.save(); pen.translate(x, y); pen.scale(sx, sy);
    const mist = pen.createRadialGradient(0, 0, 0, 0, 0, 87);
    mist.addColorStop(0, '#f8fcfff5'); mist.addColorStop(.55, '#edf7ff98'); mist.addColorStop(1, '#ffffff00');
    pen.fillStyle = mist; pen.fillRect(0, 0, 87, 87);
    pen.strokeStyle = '#ffffffeb'; pen.lineWidth = 2.6; pen.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      pen.save(); pen.rotate(.09 + i * .27);
      const len = 72 + 12 * Math.cos(i * 2);
      pen.beginPath(); pen.moveTo(0, 0); pen.quadraticCurveTo(len / 2, -3, len, 0);
      for (let j = 8; j < len - 8; j += 7) for (const side of [-1, 1]) {
        pen.moveTo(j, -1); pen.lineTo(j + 9, side * (1 - j / len) * 12);
      }
      pen.stroke(); pen.restore();
    }
    pen.restore();
  }
}

function knit(pen) {
  pen.fillStyle = cream; pen.fillRect(0, 0, 192, 160);
  pen.strokeStyle = '#d8cbb6'; pen.lineWidth = 1; pen.beginPath();
  for (let y = 0; y < 160; y += 6) for (let x = 0; x < 192; x += 6) {
    pen.moveTo(x, y); pen.lineTo(x + 3, y + 4); pen.lineTo(x + 6, y);
  }
  pen.stroke(); pen.translate(96, 80); pen.scale(3, 3); pen.translate(-16, -16);
  pen.strokeStyle = blue; pen.lineWidth = 1.4; pen.stroke(new Path2D(motifs[3]));
}

export function decorateRoom({ group, windowDecor, bulb, starGeometry, layout, town, modelTown, townCats,
  winterCushion, desk, roofGeometry, mug, paintedTexture }) {
  const solid = new THREE.Group(); group.add(solid);
  const { spots, rooms } = layout;
  const [sx, sz] = spots.living.sofa, [tx, tz] = spots.living.tv;
  const [railX, railZ] = spots.balcony.railing;
  const [bx, bz] = spots.bedroom.bed;
  const back = rooms.living.rect[1], front = rooms.balcony.rect[1] + rooms.balcony.rect[3];
  const sphere = new THREE.SphereGeometry(1, 10, 8), block = new THREE.BoxGeometry();
  const cone = new THREE.ConeGeometry(1, 1, 12), pot = new THREE.CylinderGeometry(1, .76, 1, 14);
  const scratch = new THREE.Object3D(), treeDots = [];
  function part(shape, color, x, y, z, w, h, d) {
    const item = place(solid, shape, matte(color), x, y, z); item.scale.set(w, h, d);
    return item;
  }
  function littleTree(x, y, z, height, dots, dotRadius) {
    part(pot, wood, x, y + height * .105, z, height * .18, height * .21, height * .18);
    for (let j = 0; j < 3; j++) {
      const r = height * (.32 - j * .07);
      part(cone, j === 1 ? '#62816b' : pine, x, y + height * (.41 + j * .185), z, r, height * .44, r);
    }
    for (let i = 0; i < dots; i++) {
      const t = i / dots, a = i * 2.45, tier = i % 3;
      const r = height * (.32 - tier * .07) * .90;
      treeDots.push([x + r * Math.cos(a), y + height * (.23 + tier * .185 + .008 * t), z + r * Math.sin(a), dotRadius]);
    }
  }
  const pineX = modelTown.position.x - .18, pineZ = modelTown.position.z + .024;
  littleTree(pineX, .582, pineZ, .118, 8, .006);
  part(starGeometry, '#e9c27c', pineX, .714, pineZ, .16, .16, .16);
  littleTree(railX - 1.45, 0, railZ + .37, .60, 12, .0126);
  const dots = batch(group, sphere, bulb, treeDots.length);
  treeDots.forEach(([x, y, z, r], i) => {
    scratch.position.set(x, y, z); scratch.scale.setScalar(r); scratch.updateMatrix(); dots.setMatrixAt(i, scratch.matrix);
  });
  const balconyGlass = makeLantern(group, railX + 1.24, .51, front - .016);

  const slope = Math.atan2(.057, .116), panel = new THREE.BoxGeometry(.137, .006, .204);
  const snowRoof = mergeGeometries([-1, 1].map(side => panel.clone().rotateZ(-side * slope).translate(side * .060, .03, 0)));
  const roofs = batch(group, snowRoof, matte('#eeeade'), town.houses.length);
  town.houses.forEach(([x, z, , , h], i) => {
    scratch.position.set(modelTown.position.x + x, .575 + h, modelTown.position.z + z);
    scratch.scale.setScalar(1); scratch.updateMatrix(); roofs.setMatrixAt(i, scratch.matrix);
  });
  const ring = new THREE.TorusGeometry(.0115, .0055, 8, 16).rotateY(Math.PI / 2).rotateZ(-.4);
  const end = new THREE.BoxGeometry(.012, .019, .006).rotateZ(-.48).translate(.002, -.007, .013);
  const scarves = batch(group, mergeGeometries([ring, end]), matte('#ffffff'), townCats.length);
  const neck = new THREE.Matrix4().makeTranslation(.003, -.008, 0);
  function syncScarves() {
    group.updateWorldMatrix(true, false);
    const inverse = new THREE.Matrix4().copy(group.matrixWorld).invert();
    townCats.forEach((face, i) => {
      face.updateWorldMatrix(true, false);
      scarves.setMatrixAt(i, scratch.matrix.multiplyMatrices(inverse, face.matrixWorld).multiply(neck));
    });
    scarves.instanceMatrix.needsUpdate = true; scarves.computeBoundingSphere();
  }
  const scarfColors = [blue, '#a75851', cream, blue, cream, blue, '#a75851', cream];
  scarfColors.forEach((color, i) => scarves.setColorAt(i, new THREE.Color(color)));
  syncScarves();

  const updateCalendar = calendar(group, 1.97, .81, back + .083, paintedTexture);
  // The centre mullion and the transom at 73% height divide the glass into four panes.
  const frostPanes = [];
  for (const x of [-.585, .585]) for (const [bottom, top] of [[.028, 1.0045], [1.0395, 1.372]]) {
    frostPanes.push(new THREE.PlaneGeometry(1.114, top - bottom).translate(x, (bottom + top) / 2, 0));
  }
  place(windowDecor, mergeGeometries(frostPanes), new THREE.MeshBasicMaterial({
    map: paintedTexture(512, 512, frostTexture), transparent: true, depthWrite: false, toneMapped: false }), 0, 0, .032);
  const cord = [];
  for (let i = 0; i < 27; i++) {
    const t = i / 26;
    cord.push(new THREE.Vector3((t - .5) * 2.42, 1.477 - .075 * Math.abs(Math.sin(2 * Math.PI * t)), .199));
  }
  place(windowDecor, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cord), 28, .004, 5, false), matte('#8b896e'), 0, 0, 0);
  const rodBulbs = batch(windowDecor, sphere, bulb, cord.length);
  // Tint the reflected daylight on the rod bulbs; the shared tree emission stays warm at night.
  const amberTint = new THREE.Color('#ffe0ae');
  cord.forEach((p, i) => {
    scratch.position.copy(p); scratch.position.y -= .009;
    scratch.scale.setScalar(.009); scratch.updateMatrix(); rodBulbs.setMatrixAt(i, scratch.matrix);
    rodBulbs.setColorAt(i, amberTint);
  });

  const coverMap = paintedTexture(192, 160, knit);
  coverMap.wrapS = coverMap.wrapT = THREE.RepeatWrapping; coverMap.repeat.set(1 / .45, 1 / .36); coverMap.offset.set(.5, .5);
  const cover = place(group, winterCushion.geometry, new THREE.MeshStandardMaterial({ map: coverMap, roughness: 1 }),
    ...winterCushion.position.toArray());
  cover.rotation.copy(winterCushion.rotation);
  const plaid = paintedTexture(128, 128, pen => {
    pen.fillStyle = cream; pen.fillRect(0, 0, 128, 128);
    for (const [at, width, color] of [[18, 18, '#9aaa9188'], [45, 3, '#aa7c7288'], [95, 5, '#b9a68399']]) {
      pen.fillStyle = color; pen.fillRect(at, 0, width, 128); pen.fillRect(0, at, 128, width);
    }
  });
  plaid.wrapS = plaid.wrapT = THREE.RepeatWrapping; plaid.repeat.set(2, 3);
  const plaidMat = new THREE.MeshStandardMaterial({ map: plaid, roughness: 1 });
  place(group, new THREE.BoxGeometry(.28, .048, .48), plaidMat, sx - 1.24, .618, sz + .55);
  place(group, new THREE.BoxGeometry(.038, .23, .48), plaidMat, sx - 1.105, .521, sz + .55);

  const deskZ = desk.position.z, globeX = desk.position.x + .323, globeZ = deskZ - .747;
  const tableY = .64, globeY = tableY + .16;
  part(pot, wood, globeX, tableY + .032, globeZ, .093, .064, .093);
  part(block, cream, globeX, globeY - .038, globeZ, .072, .062, .056);
  part(roofGeometry, sage, globeX, globeY - .006, globeZ, .37, .49, .37);
  part(block, blue, globeX, globeY - .045, globeZ + .029, .017, .037, .004);
  const clear = new THREE.MeshStandardMaterial({ color: '#c9ddd7', transparent: true, opacity: .18, depthWrite: false, roughness: .20 });
  place(group, new THREE.SphereGeometry(.119, 24, 16), clear, globeX, globeY, globeZ);
  const flakes = batch(group, sphere, matte('#f5f1e3'), 14);
  flakes.position.set(globeX, globeY, globeZ);
  flakes.boundingSphere = new THREE.Sphere(new THREE.Vector3(), .119);
  const tracks = Array.from({ length: flakes.count }, (_, i) => {
    const r = .09 * Math.sqrt((i + .5) / flakes.count), a = i * 2.39996;
    return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(.11 ** 2 - r ** 2)];
  });
  function snow(time) {
    tracks.forEach(([x, z, span], i) => {
      const phase = (time / 14000 + i * .618034) % 1;
      scratch.position.set(x, (1 - phase * 2) * span, z);
      scratch.scale.setScalar(.0031); scratch.updateMatrix(); flakes.setMatrixAt(i, scratch.matrix);
    });
    flakes.instanceMatrix.needsUpdate = true;
  }
  snow(0);
  const cocoaX = desk.position.x - .269, cocoaZ = deskZ - .673;
  mug(cocoaX, tableY, cocoaZ, solid);
  part(pot, '#76513d', cocoaX, tableY + .097, cocoaZ, .055, .004, .055);
  for (const offset of [-.022, .021]) part(block, cream, cocoaX + offset, tableY + .106, cocoaZ + offset * .45,
    .025, .018, .027).rotation.y = offset * 14;
  function sprig(x, y, z, h) {
    part(pot, wood, x, y + h * .48, z, .006, h, .006).rotation.z = -.08;
    for (let i = 0; i < 7; i++) {
      const side = i % 2 ? -1 : 1, size = 1 - i / 12;
      part(cone, pine, x + side * h * .12 * size, y + h * (.26 + i * .105), z,
        h * .09 * size, h * .43 * size, h * .10 * size).rotation.z = -side * .72;
    }
  }
  const jarX = desk.position.x - .394, jarZ = deskZ - .475;
  place(group, new THREE.CylinderGeometry(.048, .053, .104, 16), clear, jarX, tableY + .053, jarZ);
  sprig(jarX, tableY + .008, jarZ, .235);
  part(pot, cream, bx - 1.57, .552, bz - .74, .052, .074, .052);
  sprig(bx - 1.57, .571, bz - .74, .155);

  const garlandZ = tz - 1.30;
  for (let i = 0; i < 23; i++) {
    const x = tx - .96 + i * .087, z = garlandZ + .025 * Math.sin(i * .46);
    part(cone, i % 2 ? pine : '#648067', x, .461, z, .048, .18, .046).rotation.z = (i % 2 ? 1 : -1) * 1.17;
  }
  const pineCone = new THREE.LatheGeometry([[0, -.045], [.024, -.035], [.013, -.029], [.032, -.017],
    [.021, -.010], [.031, .002], [.018, .010], [.024, .019], [.011, .029], [0, .043]].map(([r, h]) => new THREE.Vector2(r, h)), 8);
  const cones = batch(group, pineCone, matte('#917255'), 4);
  for (let i = 0; i < cones.count; i++) {
    scratch.scale.setScalar(1); scratch.rotation.z = .8 + i * .23;
    scratch.position.set(tx - .88 + i * .58, .48, garlandZ + .035); scratch.updateMatrix(); cones.setMatrixAt(i, scratch.matrix);
  }
  scratch.rotation.set(0, 0, 0);
  bake(solid);
  return { balconyGlass, snow, syncScarves, setCalendar(count, today) {
    winterCushion.visible = !group.visible;
    if (group.visible) updateCalendar(count, today);
  } };
}
