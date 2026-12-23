import * as THREE from '../vendor/three/three.module.min.js';
import { makeLantern } from '../festive-decor.js';
import { paintedTexture } from './materials.js';

export function buildFestive({home,material,mesh,box,column},left,back,wz) {
  const group = new THREE.Group(), tree = new THREE.Group(), windowDecor = new THREE.Group();
  group.name = 'festive';
  group.visible = false;
  home.add(group);
  group.add(tree, windowDecor);
  tree.position.set(left + 1.03, 0, back + .70);
  windowDecor.position.set(left, .53, wz);
  windowDecor.rotation.y = Math.PI / 2; // same local axes as the big window: +Z faces indoors

  column(.087, .42, 0, .21, 0, '#987658', tree);
  const tiers = [[.31, .54, .66, '#3e624f'], [.65, .43, .61, '#486e59'],
    [.95, .32, .52, '#507560'], [1.19, .21, .40, '#587b65']];
  const bulbs = [], ornaments = [];
  const profile = [[.94, 0], [1, .035], [.97, .09], [.61, .46], [.24, .79], [0, 1]];
  for (const [i, [base, r, h, color]] of tiers.entries()) {
    mesh(new THREE.LatheGeometry([[0, 0], ...profile].map(([u, v]) => new THREE.Vector2(u * r, v * h)), 24),
      color, 0, base, 0, tree);
    for (let j = 0; j < 4 - i; j++) {
      const angle = 2 * Math.PI * j / (4 - i) + .82 + i * 1.53;
      ornaments.push([r * Math.cos(angle), base + .027, r * Math.sin(angle)]);
    }
  }
  for (let i = 0; i < 108; i++) {
    const u = i / 107, y = .342 + 1.16 * u + .005 * Math.sin(i * 17);
    const angle = u * Math.PI * 13 + .074 * Math.sin(i * 7.31);
    let radius = 0;
    for (const [base, r, h] of tiers) {
      const t = (y - base) / h;
      if (t < 0 || t >= 1) continue;
      const k = profile.findIndex(([, height]) => height > t);
      const [a, low] = profile[k - 1], [b, high] = profile[k];
      radius = Math.max(radius, r * THREE.MathUtils.lerp(a, b, (t - low) / (high - low)));
    }
    radius += .008;
    bulbs.push([radius * Math.cos(angle), y, radius * Math.sin(angle)]);
  }
  const pearl = new THREE.SphereGeometry(1, 12, 8);
  function beads(positions, radius, mat, palette) {
    const batch = new THREE.InstancedMesh(pearl, mat, positions.length);
    const transform = new THREE.Object3D();
    transform.scale.setScalar(radius);
    positions.forEach(([x, y, z], i) => {
      transform.position.set(x, y, z); transform.updateMatrix(); batch.setMatrixAt(i, transform.matrix);
      if (palette) batch.setColorAt(i, new THREE.Color(palette[i % palette.length]));
    });
    tree.add(batch);
  }
  const bulb = new THREE.MeshStandardMaterial({ color: '#eac589', emissive: '#ffd9a0', emissiveIntensity: 0 });
  beads(bulbs, .011, bulb);
  beads(ornaments, .045, material('#ffffff'), ['#eee4ce', '#d1b57c', '#485e7a', '#ece0c6', '#ab7770']);

  const star = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .052 : .114;
    if (i === 0) star.moveTo(0, r); else star.lineTo(r * Math.cos(a), r * Math.sin(a));
  }
  star.closePath();
  const gold = new THREE.MeshStandardMaterial({ color: '#cfb37e', roughness: .91, emissive: '#ffcf83', emissiveIntensity: 0 });
  const starGeometry = new THREE.ExtrudeGeometry(star, { depth: .019, bevelThickness: .006, bevelSize: .006, bevelSegments: 1 });
  mesh(starGeometry, gold, 0, 1.64, 0, tree).rotation.y = .78;

  const glowMap = paintedTexture(128, 128, (pen) => {
    const gradient = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, '#ffd38aff'); gradient.addColorStop(.46, '#ffd38aa8');
    gradient.addColorStop(1, '#ffd38a00'); pen.fillStyle = gradient; pen.fillRect(0, 0, 128, 128);
  });
  const pool = new THREE.MeshBasicMaterial({ map: glowMap, transparent: true, depthWrite: false, opacity: 0 });
  const decal = mesh(new THREE.PlaneGeometry(1.45, 1.45), pool, 0, .007, 0, tree);
  decal.rotation.x = -Math.PI / 2; decal.castShadow = decal.receiveShadow = false;
  const spill = new THREE.PointLight('#ffd38a', 0, 1.35);
  spill.position.set(.04, .22, .08); tree.add(spill);
  for (const [x, z, w, h, d, paper, ribbon, turn] of [
    [-.24, .24, .28, .16, .21, '#e9ddc7', '#a59471', -.23],
    [.21, .29, .23, .21, .20, '#a5b6a0', '#ede0bd', .18],
    [.33, .04, .18, .14, .17, '#a5b9c9', '#e6dbc1', -.12],
  ]) {
    const parcel = new THREE.Group(); parcel.position.set(x, h / 2 + .012, z);
    parcel.rotation.y = turn; tree.add(parcel);
    box(w, h, d, 0, 0, 0, paper, .011, parcel);
    box(.027, h + .004, d + .004, 0, 0, 0, ribbon, .002, parcel);
    box(w + .004, h + .006, .021, 0, 0, 0, ribbon, .002, parcel);
  }

  // Only 10.5 cm separates the glass (+.02) and the picture (-.085).
  const lamp = makeLantern(windowDecor, -.55, 1.18, -.034, .70);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, blending: THREE.AdditiveBlending,
    transparent: true, depthWrite: false, opacity: 0 }));
  halo.position.set(-.55, 1.18, .012); halo.scale.set(.40, .40, 1); windowDecor.add(halo);

  // A hanging stocking has a narrow ankle and a rounded heel and toe. Its front faces the sofa.
  const cloth = new THREE.Shape();
  cloth.moveTo(-.064, 0); cloth.lineTo(.065, 0); cloth.quadraticCurveTo(.048, -.14, .075, -.20);
  cloth.quadraticCurveTo(.09, -.25, .145, -.254); cloth.bezierCurveTo(.215, -.27, .173, -.361, .10, -.353);
  cloth.lineTo(-.035, -.327); cloth.quadraticCurveTo(-.096, -.318, -.081, -.244);
  cloth.quadraticCurveTo(-.065, -.13, -.064, 0);
  const sock = new THREE.ExtrudeGeometry(cloth, { depth: .014, curveSegments: 8,
    bevelThickness: .004, bevelSize: .004, bevelSegments: 1 });
  const knitMap = paintedTexture(64, 96, (pen) => {
    pen.fillStyle = '#f2e7d2'; pen.fillRect(0, 0, 64, 96);
    pen.strokeStyle = '#ded0ba'; pen.lineWidth = 1.2; pen.beginPath();
    for (let y = 0; y < 96; y += 8) for (let x = 0; x < 64; x += 8) {
      pen.moveTo(x + 1, y); pen.lineTo(x + 4, y + 5); pen.lineTo(x + 7, y);
    }
    pen.stroke();
  });
  knitMap.wrapS = knitMap.wrapT = THREE.RepeatWrapping;
  knitMap.repeat.set(6, 4);
  const knit = new THREE.MeshStandardMaterial({ map: knitMap, roughness: 1 });
  const stockings = [];
  for (const [x, drop] of [[.97, .043], [.69, .069]]) {
    const mount = new THREE.Group(); windowDecor.add(mount);
    mount.position.set(x, -drop, .266);
    const loop = mesh(new THREE.TorusGeometry(.024, .007, 6, 14), '#b09e82', x - .040, -.003, .25, windowDecor);
    loop.scale.y = (drop + .019) / .043;
    const body = mesh(sock, knit, 0, -.016, 0, mount);
    const cuff = box(.153, .063, .041, 0, -.018, .012, '#435978', .011, mount);
    const gift = box(.071, .090, .046, .014, .027, .011, '#acbda4', .009, mount);
    gift.rotation.z = -.2; gift.visible = false;
    stockings.push({ body, cuff, gift });
  }
  function setStockings(filled) {
    for (const { body, cuff, gift } of stockings) {
      body.scale.set(filled ? 1.13 : 1, 1, filled ? 5 : 1);
      cuff.scale.z = filled ? 1.6 : 1; gift.visible = Boolean(filled);
    }
  }
  let treeLevel = 0, lanternLevel = 0, treeGoal = 0, lanternGoal = 0;
  let fromTree = 0, fromLantern = 0, start = 0;
  function fade(time) {
    if (treeLevel === treeGoal && lanternLevel === lanternGoal) return;
    const t = THREE.MathUtils.clamp((time - start) / 1000, 0, 1);
    treeLevel = THREE.MathUtils.lerp(fromTree, treeGoal, t);
    lanternLevel = THREE.MathUtils.lerp(fromLantern, lanternGoal, t);
    bulb.emissiveIntensity = .80 * treeLevel; pool.opacity = .78 * treeLevel;
    gold.emissiveIntensity = .36 * treeLevel;
    spill.intensity = .58 * treeLevel; lamp.emissiveIntensity = .65 * lanternLevel;
    halo.material.opacity = .28 * lanternLevel;
    lights.balconyGlass.emissiveIntensity = .58 * treeLevel;
    return t < 1;
  }
  function lighting(inside, outside) {
    if (inside === treeGoal && outside === lanternGoal) return;
    const now = performance.now(); fade(now);
    fromTree = treeLevel; fromLantern = lanternLevel;
    treeGoal = inside; lanternGoal = outside; start = now;
  }
  const lights = { group, windowDecor, bulb, starGeometry, setStockings, lighting, fade };
  return lights;
}
