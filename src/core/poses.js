import * as THREE from 'three';

export const POSES = {
  front: { label: 'Portada', key: '1' },
  back: { label: 'Contraportada', key: '2' },
  spine: { label: 'Lomo', key: '3' },
  open: { label: 'Abierta', key: '4' },
  inside: { label: 'Interior', key: '5' },
  media: { label: 'Disco / Cartucho', key: '6' },
  bottom: { label: 'Conector', key: '7' }
};
export const POSE_ORDER = ['front', 'back', 'spine', 'open', 'inside', 'media', 'bottom'];

const D = THREE.MathUtils.degToRad;

/** Qué poses soporta un producto. */
export function supportedPoses(product) {
  const list = ['front', 'back', 'spine'];
  if (product.caps.hinge) list.push('open', 'inside');
  if (product.caps.media) list.push('media');
  if (product.caps.bottom) list.push('bottom');
  return list;
}

/** Resuelve la pose pedida a una soportada por el producto. */
export function resolvePose(product, id) {
  const ok = supportedPoses(product);
  if (ok.includes(id)) return id;
  if (id === 'inside') return ok.includes('open') ? 'open' : 'front';
  return 'front';
}

/**
 * Objetivo de una pose: { yaw, tilt, door, media, lift } en radianes.
 * El quaternion final = Ry(yaw) · Rx(tilt).
 */
export function poseTarget(product, id, layout = 'stand') {
  const hinge = product.caps.hinge;
  const open = product.openAngle || 0;
  const flat = layout === 'flat';
  const solo = !hinge; // cartucho / disco sueltos

  const T = { yaw: 0, tilt: 0, door: 0, media: 0, lift: 0 };
  switch (id) {
    case 'back':
      if (flat) { T.tilt = Math.PI / 2; T.yaw = Math.PI - 0.1; } else { T.yaw = Math.PI - 0.38; }
      break;
    case 'spine':
      if (flat) { T.tilt = -Math.PI / 2; T.yaw = Math.PI / 2 - 0.25; } else { T.yaw = D(72); }
      break;
    case 'open':
      T.door = open;
      if (flat) { T.tilt = -Math.PI / 2; T.yaw = -0.05; } else { T.yaw = -0.14; }
      break;
    case 'inside':
      T.door = open + D(8);
      if (flat) { T.tilt = -Math.PI / 2; } else { T.yaw = -0.02; T.tilt = -0.02; }
      break;
    case 'media':
      T.media = 1;
      if (hinge) { T.door = open; if (flat) { T.tilt = -Math.PI / 2; T.yaw = -0.05; } else { T.yaw = -0.1; T.tilt = -0.03; } }
      else if (flat) { T.tilt = -Math.PI / 2; T.yaw = -0.35; }
      else { T.yaw = -0.62; T.tilt = -0.14; }
      break;
    case 'bottom':
      if (flat) { T.tilt = -Math.PI / 2; T.yaw = -0.12; } else { T.tilt = -1.05; T.yaw = -0.3; }
      break;
    default: // front
      if (flat) { T.tilt = -Math.PI / 2; T.yaw = -0.12; }
      else { T.yaw = solo ? -0.42 : -0.38; T.tilt = solo ? -0.05 : 0; }
  }
  return T;
}
