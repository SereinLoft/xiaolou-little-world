// Call after updating the motion mixer, in place of vrm.update(dt).
// The room can ease the happy expression weight for a gradual head tilt.
export function updateWithHappyTilt(vrm, dt) {
  const weight = Math.max(0, Math.min(1, vrm.expressionManager?.getValue("happy") || 0));
  const head = vrm.humanoid?.getNormalizedBoneNode("head");
  const neck = vrm.humanoid?.getNormalizedBoneNode("neck");
  if (!weight || !head) { vrm.update(dt); return; }
  const savedHead = head.quaternion.clone();
  const savedNeck = neck?.quaternion.clone();
  try {
    neck?.rotateZ(3 * Math.PI / 180 * weight);
    head.rotateZ((neck ? 6 : 9) * Math.PI / 180 * weight);
    vrm.update(dt);
  } finally {
    head.quaternion.copy(savedHead);
    if (neck) neck.quaternion.copy(savedNeck);
  }
}