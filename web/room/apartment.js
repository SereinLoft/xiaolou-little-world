import * as THREE from '../vendor/three/three.module.min.js';
import {finishStudio} from './pigment/index.js';
import { buildStudio } from '../studio.js';
import { decorateRoom } from '../festive-decor.js';
import { primitives, paintedTexture, batchStaticParts } from './materials.js';
import { buildShell } from './shell.js';
import { buildTown, classicMug } from './living.js';
import { buildLiving } from './parlor/index.js';
import { buildStudy } from './alcove/index.js';
import { buildBedroom } from './hush/index.js';
import { buildBalcony } from './balcony.js';

export function buildApartment(scene, layout, town, loadTexture, onStudioGeometryChange) {
  // Maintain scene order for transparent glass and the ceiling cutaways.
  const kit = primitives(scene, loadTexture), { home, box, mesh, artwork } = kit;
  const shell = buildShell(kit, layout, loadTexture);
  const { studioWallMat, galleryWallMat, sky, apartmentView, glassWeather, weatherPanes, curtains, festive } = shell;
  const studio = buildStudio({THREE, batchStaticParts, home, layout, box, mesh, artwork, paintedTexture, loadTexture, studioWallMat, galleryWallMat,
    onGeometryChange: onStudioGeometryChange});
  const studioArt=finishStudio(kit,shell,studio);
  const mug=classicMug(kit);
  const { ripples, chatSeat, throwBlanket, screen, screenOff, floorLamp, winterCushion, parlor } = buildLiving(kit,shell,loadTexture);
  const { desk, note, closedBook, openBook, steam, deskLamp, studyArt,nib } = buildStudy(kit, layout.spots, loadTexture);
  const { bedLamp, quilts, bedroomArt } = buildBedroom(kit,shell);
  buildBalcony(kit,layout.spots,shell);
  const { modelTown, townCats, roofGeometry, townGlow, townLight, visitors } = buildTown(kit,layout.spots,town);
  const festiveExtras = decorateRoom({ ...festive, layout, town, modelTown, townCats, winterCushion,
    desk, roofGeometry, mug, paintedTexture });
  Object.assign(festive, festiveExtras);
  return { home, desk, note, townGlow, townLight, sky, apartmentView, glassWeather, weatherPanes, parlor,
    curtains, ripples, chatSeat, throwBlanket, screen, screenOff, closedBook, openBook, steam,
    deskLamp, floorLamp, bedLamp, quilts, visitors, festive, studio, studyArt,nib,bedroomArt,studioArt };
}
