import * as THREE from '../vendor/three/three.module.min.js';
import { mergeGeometries } from '../vendor/three/addons/utils/BufferGeometryUtils.js';

export const seatHeight = .42;
export const bedCoverHeight = .531 + .115 / 2;
export function paintedTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  draw(canvas.getContext('2d'));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Merge rigid parts in local space. Keep lights, movable art and their surfaces separate.
export function batchStaticParts(group) {
  group.updateWorldMatrix(true, true);
  const inverse = group.matrixWorld.clone().invert(), byMaterial = new Map();
  group.traverse(o => {
    if (!o.isMesh) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, o.matrixWorld));
    if (!byMaterial.has(o.material)) byMaterial.set(o.material, []);
    byMaterial.get(o.material).push(g);
  });
  group.clear();
  for (const [material, geometries] of byMaterial) {
    const item = new THREE.Mesh(mergeGeometries(geometries), material);
    for (const g of geometries) g.dispose();
    item.castShadow = !material.transparent;
    item.receiveShadow = true;
    group.add(item);
  }
}

export function primitives(scene,loadTexture) {
  const home = new THREE.Group();
  scene.add(home);
  const materials = new Map(), boxes = new Map();
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 20);
  const leaf = new THREE.SphereGeometry(1, 10, 8);
  function material(color) {
    if (typeof color !== 'string') return color;
    if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: .85 }));
    return materials.get(color);
  }
  function mesh(geometry, color, x, y, z, parent = home) {
    const item = new THREE.Mesh(geometry, material(color));
    item.position.set(x, y, z);
    item.castShadow = item.receiveShadow = true;
    parent.add(item);
    return item;
  }
  function surface(file, tileSize, options) {
    const map = loadTexture(file + '.jpg');
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.setScalar(1 / tileSize);
    return new THREE.MeshStandardMaterial({ map, roughness: 1, ...options });
  }
  function artwork(file, size, x, y, z, parent = home) {
    const material = new THREE.MeshStandardMaterial({ map: loadTexture(file + '.png'),
      roughness: .95, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const plane = mesh(new THREE.PlaneGeometry(size, size), material, x, y, z, parent);
    plane.castShadow = false;
    return plane;
  }
  function box(w, h, d, x, y, z, color, radius = 0, parent = home) {
    const r = Math.min(radius, w * .24, h * .24, d * .24);
    const key = [w, h, d, r].join('/');
    if (!boxes.has(key)) {
      let geometry;
      if (r) {
        const shape = new THREE.Shape();
        const a = w / 2 - r, b = h / 2 - r;
        shape.moveTo(-a, -b); shape.lineTo(a, -b); shape.lineTo(a, b); shape.lineTo(-a, b); shape.closePath();
        geometry = new THREE.ExtrudeGeometry(shape, {
          depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 2,
        }).translate(0, 0, r - d / 2);
      } else geometry = new THREE.BoxGeometry(w, h, d);
      boxes.set(key, geometry);
    }
    return mesh(boxes.get(key), color, x, y, z, parent);
  }
  function column(r, h, x, y, z, color, parent = home) {
    const item = mesh(cylinder, color, x, y, z, parent);
    item.scale.set(r, h, r);
    return item;
  }
  function plant(x, z) {
    column(.19, .31, x, .155, z, '#b58166');
    column(.167, .012, x, .313, z, '#715b43');
    for (const [dx, y, dz, angle, color] of [
      [-.14, .57, .01, .53, '#748b69'], [.12, .63, .045, -.50, '#839c73'],
      [.01, .70, -.07, -.1, '#98aa7c'], [.045, .51, .16, -.30, '#76996d'],
    ]) {
      const item = mesh(leaf, color, x + dx, y, z + dz);
      item.scale.set(.11, .28, .075);
      item.rotation.z = angle;
    }
  }

  return { home, leaf, material, mesh, surface, artwork, box, column, plant };
}
