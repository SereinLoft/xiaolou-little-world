import * as THREE from '../vendor/three/three.module.min.js';
import { studioColors, studioScale } from '../studio.js';
import { gardenArt } from '../garden.js';
import { windowSky, apartmentViewName } from './weather.js';
import { batchStaticParts } from './materials.js';
import { buildFestive } from './christmas.js';

export function buildShell(kit,layout,loadTexture) {
  const { home,mesh,surface,artwork,box }=kit;
  const { width, spots, rooms } = layout;
  const houseDepth = rooms.garden.rect[1];
  box(width, .28, houseDepth, width / 2, -.19, houseDepth / 2, '#b29879', .07);
  const boards = surface('floor-wood', 1.2);
  for (const [room, { rect: [x, z, w, d] }] of Object.entries(rooms)) {
    if (room === 'garden') continue;
    const deck = room === 'balcony';
    box(w, .07, d, x + w / 2, (deck ? gardenArt.steps.deckY : 0) - .035, z + d / 2, deck ? gardenArt.steps.deckColor : '#e8d3b4').castShadow = false;
    if (deck) continue;
    const floor = new THREE.PlaneGeometry(w, d);
    const uv = floor.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, x + uv.getX(i) * w, uv.getY(i) * d - z - d);
    const planks = mesh(floor, boards, x + w / 2, .002, z + d / 2);
    planks.rotation.x = -Math.PI / 2; planks.castShadow = false;
  }
  const wall = surface('wall-beige', 2), cap = '#f3e7d5', skirting = '#e8d4b8';
  const studioWalls = new THREE.Group(); studioWalls.name = 'Studio walls'; home.add(studioWalls);
  const studioWallMat = new THREE.MeshStandardMaterial({
    color: studioColors.wall, emissive: studioColors.wall, emissiveIntensity: studioScale.lift.wall, roughness: .90,
  });
  const galleryWallMat = studioWallMat.clone();
  galleryWallMat.emissive.set(studioColors.galleryGlow);
  function wallSegment(x1, z1, x2, z2, h, innerMaterial) {
    const parent = innerMaterial ? studioWalls : home;
    const w = Math.abs(x2 - x1) || .12, d = Math.abs(z2 - z1) || .12;
    const x = (x1 + x2) / 2, z = (z1 + z2) / 2;
    const geometry = new THREE.BoxGeometry(w, h, d);
    const { position, normal, uv } = geometry.attributes;
    for (let i = 0; i < uv.count; i++) {
      const px = x + position.getX(i), pz = z + position.getZ(i);
      uv.setXY(i, normal.getX(i) ? pz : px, normal.getY(i) ? -pz : h / 2 + position.getY(i));
    }
    if (innerMaterial) {
      const [west,north] = rooms.studio.rect;
      const innerFace = x1 === x2 ? (x1 === west ? 0 : 1) : (z1 === north ? 4 : 5);
      const indices = Array.from(geometry.index.array);
      const start = geometry.groups[innerFace].start;
      const inner = geometry.clone();
      inner.clearGroups(); inner.setIndex(indices.splice(start,6));
      geometry.clearGroups(); geometry.setIndex(indices);
      mesh(inner,innerMaterial,x,h/2,z,parent);
    }
    mesh(geometry, innerMaterial ? studioColors.wall : wall, x, h / 2, z, parent);
    box(w + .025, .045, d + .025, x, h, z, innerMaterial ? '#F7F1E6' : cap, .009, parent);
    box(w + .018, .12, d + .018, x, .06, z, innerMaterial ? '#F7F1E6' : skirting, .006, parent);
  }
  const [left, back, livingWidth, livingDepth] = rooms.living.rect;
  const [studyX, , studyWidth, studyDepth] = rooms.study.rect;
  const [, bedroomZ, , bedroomDepth] = rooms.bedroom.rect;
  const right = studyX + studyWidth, front = bedroomZ + bedroomDepth, balconyZ = back + livingDepth;
  const [wx, wz] = spots.living.window;
  wallSegment(left, back, right, back, 1.12);
  const outer = rooms.studio.rect[0] + rooms.studio.rect[2];
  const northX = right + 1.86, northWidth = 2.44, northHeight = 1.48;
  const westJamb = northX - northWidth / 2, eastJamb = northX + northWidth / 2;
  wallSegment(left, back, left, wz - 1.18, .75);
  wallSegment(left, wz + 1.18, left, balconyZ, .75);
  wallSegment(left, wz - 1.18, left, wz + 1.18, .48);
  wallSegment(right, back, right, studioScale.door[0], .83, studioWallMat);
  wallSegment(right, studioScale.door[1], right, bedroomZ, .83, studioWallMat);
  wallSegment(right, bedroomZ, right, front, 2.08, galleryWallMat);
  wallSegment(right, back, westJamb, back, 2.24, studioWallMat);
  wallSegment(westJamb, back, eastJamb, back, .48, studioWallMat);
  wallSegment(eastJamb, back, outer, back, 2.24, studioWallMat);
  box(northWidth,.20,.12,northX,2.15,back,studioColors.wall,.007,studioWalls);
  mesh(new THREE.PlaneGeometry(northWidth-.014,.186),studioWallMat,northX,2.15,back+.0601,studioWalls);
  box(northWidth,.045,.145,northX,2.24,back,'#F7F1E6',.009,studioWalls);
  wallSegment(outer, back, outer, studioScale.eastReturnZ, .84, studioWallMat);
  wallSegment(outer, studioScale.eastReturnZ, outer, front, .34, studioWallMat);
  wallSegment(right, front, outer, front, .23, studioWallMat);
  batchStaticParts(studioWalls);
  const bedWindowX = spots.bedroom.bed[0];
  wallSegment(studyX, front, bedWindowX - .85, front, .30);
  wallSegment(bedWindowX - .85, front, bedWindowX + .85, front, .48);
  wallSegment(bedWindowX + .85, front, right, front, .30);
  wallSegment(studyX, back, studyX, 2.45, .57);
  wallSegment(studyX, 3.2, studyX, 5.1, .57);
  wallSegment(studyX, 6.1, studyX, front, .57);
  wallSegment(studyX, back + studyDepth, right, back + studyDepth, .57);
  wallSegment(left, balconyZ, 2.5, balconyZ, .45);
  wallSegment(4, balconyZ, left + livingWidth, balconyZ, .45);
  const [sx, sz] = spots.living.sofa, [tx, tz] = spots.living.tv;
  // The whale print is now mounted on the timber panelling in parlor/house.js.

  // Mount the view outside the window frame. The precipitation sits on the inside face of the glass.
  const sky = windowSky(loadTexture);
  const apartmentView = windowSky(loadTexture, 'view-', apartmentViewName);
  const glassWeather = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  const weatherPanes = [];
  const cloth = surface('curtain-linen', 1, { side: THREE.DoubleSide, transparent: true, opacity: .92 });
  function windowFrame(x, z, turn, w, h, outside = sky, photo = false) {
    const frame = new THREE.Group();
    frame.position.set(x, .53, z); frame.rotation.y = turn;
    home.add(frame);
    const view = new THREE.PlaneGeometry(w + .08, h + .06);
    const uv = view.attributes.uv;
    const crop = .90 * (w + .08) / (2 * (h + .06));
    const shift = Math.sign(turn) * .055;
    // Photos are pre-cropped to this pane's shape, so they keep their full UV range.
    if (!photo) for (let i = 0; i < uv.count; i++)
      uv.setXY(i, .5 + shift + (uv.getX(i) - .5) * crop, .05 + uv.getY(i) * .90);
    for (const layer of [outside.base, outside.blend]) {
      const viewPlane = mesh(view, layer, 0, h / 2, turn > 0 ? -.085 : -.11, frame);
      viewPlane.userData.sky = true;
      viewPlane.castShadow = viewPlane.receiveShadow = false;
      viewPlane.renderOrder = -1;
    }
    const pane = mesh(new THREE.PlaneGeometry(w - .04, h - .04), glassWeather, 0, h / 2, .02, frame);
    pane.userData.sky = true;
    pane.castShadow = pane.receiveShadow = pane.visible = false;
    weatherPanes.push(pane);
    const trim = '#f5eddb';
    for (const divider of [-w / 2, 0, w / 2]) box(.056, h, .12, divider, h / 2, 0, trim, .012, frame);
    for (const y of [0, h]) box(w + .052, .056, .132, 0, y, 0, trim, .012, frame);
    box(w, .035, .10, 0, h * .73, 0, trim, .008, frame);
    box(w + .19, .067, .34, 0, -.012, .08, '#dfc49c', .02, frame);
    box(w + .30, .029, .033, 0, h + .08, .18, '#bfa583', .009, frame);
    const curtain = new THREE.PlaneGeometry(.46, h + .10, 24, 8).translate(.23, (h + .10) / 2 - .02, 0);
    const points = curtain.attributes.position;
    for (let i = 0; i < points.count; i++) {
      const u = points.getX(i), v = points.getY(i);
      points.setX(i, u * (1 - .13 * Math.sin(Math.PI * v / h)));
      points.setZ(i, .025 * Math.cos(u * 61) + .024 * (1 - v / h) * u);
    }
    curtain.computeVertexNormals();
    return [-1, 1].map((side) => {
      const panel = mesh(curtain, cloth, side * (w / 2 + .06), 0, .18, frame);
      panel.scale.x = -side;
      panel.castShadow = false;
      return { panel, side };
    });
  }
  const curtains = windowFrame(left, wz, Math.PI / 2, 2.34, 1.40, apartmentView, true);
  // New pleated curtains use the same two gather controls.
  for(const {panel} of curtains) panel.removeFromParent();
  const festive = buildFestive(kit, left, back, wz);
  // The south-facing bedroom bay is built by hush/bay.js.
  const originalFrame=windowFrame(northX, back, 0, northWidth, northHeight)[0].panel.parent;
  return { originalFrame, studioWallMat, galleryWallMat, sky, apartmentView, glassWeather, weatherPanes, curtains, festive,
    left, front, livingWidth, balconyZ, wx, wz, sx, sz, tx, tz };
}
