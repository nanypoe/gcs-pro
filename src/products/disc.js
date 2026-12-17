import * as THREE from 'three';
import { ringGeoUV } from '../core/geo.js';

/**
 * Disco óptico (CD / DVD / Blu-ray / mini-DVD / GD-ROM).
 * Eje en +Z. Cara impresa (etiqueta) mira a +Z; cara espejo iridiscente a -Z.
 */
export function buildDisc(spec, ctx) {
  const { kit, art, assets, fit } = ctx;
  const dia = spec.dia ?? 12, hole = spec.hole ?? 1.5, th = spec.thick ?? 0.12;
  const hubClear = spec.hubClear ?? 3.6;
  const R = dia / 2 - 0.02;
  const g = new THREE.Group();

  // Cara impresa
  const src = assets.media;
  let map = null;
  if (src && art.has(src)) map = art.texture(src, 1, fit);
  const labelMat = kit.print(map, { color: map ? 0xffffff : (spec.labelColor ?? 0xc9ccd4) });
  const top = new THREE.Mesh(ringGeoUV(hubClear / 2, R, 160), labelMat);
  top.position.z = th / 2;
  g.add(top);

  // Zona transparente interior
  const clearMat = kit.clear(0xdfe8f5, 0.3);
  const clearRing = new THREE.Mesh(new THREE.RingGeometry(hole / 2, hubClear / 2, 64), clearMat);
  clearRing.position.z = th / 2;
  g.add(clearRing);
  const clearRing2 = clearRing.clone();
  clearRing2.rotation.y = Math.PI; clearRing2.position.z = -th / 2;
  g.add(clearRing2);

  // Cara espejo (datos)
  const bottomGeo = ringGeoUV(hubClear / 2, R, 160);
  bottomGeo.rotateY(Math.PI);
  const bottom = new THREE.Mesh(bottomGeo, kit.discMirror(spec.mirror ?? 0xe9ecf2));
  bottom.position.z = -th / 2;
  g.add(bottom);

  // Canto exterior e interior
  const edgeMat = kit.metal(0xd7dae0, 0.35);
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(R, R, th, 96, 1, true), edgeMat);
  outer.rotation.x = Math.PI / 2;
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(hole / 2, hole / 2, th, 48, 1, true), edgeMat);
  inner.rotation.x = Math.PI / 2;
  inner.material = edgeMat.clone(); inner.material.side = THREE.BackSide;
  g.add(outer, inner);

  g.userData.radius = dia / 2;
  g.userData.thick = th;
  return g;
}
