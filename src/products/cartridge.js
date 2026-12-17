import * as THREE from 'three';
import { extrudeShape, roundedPolyShape, plateGeo } from '../core/geo.js';
import { artPlane } from './common.js';
import { pinsTexture } from '../core/textures.js';

/**
 * Cartucho paramétrico (NES, SNES, N64, Genesis, GB, GBA, DS, Switch...).
 * spec: { w,h,d, shape:[[x,y]...] (normalizado -0.5..0.5), color, corner, bevel,
 *         label:{w,h,x,y}, ribs:[{x,y,w,h}], connector:{w,x}, screws:[[x,y]] }
 * El frente mira a +Z, la base (conector) a -Y.
 */
export function buildCartridge(spec, ctx) {
  const { kit } = ctx;
  const { w, h, d } = spec;
  const g = new THREE.Group();
  const color = ctx.colors?.media ?? spec.color ?? 0x8a8d92;
  const plas = kit.plastic(color, { ageable: spec.ageable !== false, grain: 0.55 });

  const pts = (spec.shape ?? [[-.5, .5], [.5, .5], [.5, -.5], [-.5, -.5]]).map(([x, y]) => [x * w, y * h]);
  const body = new THREE.Mesh(extrudeShape(roundedPolyShape(pts, spec.corner ?? 0.35), d, spec.bevel ?? 0.08), plas);
  g.add(body);

  // Costillas / agarres
  (spec.ribs ?? []).forEach((r) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(r.w, r.h, 0.07), plas);
    m.position.set(r.x * w, r.y * h, d / 2 + 0.02);
    g.add(m);
  });
  (spec.ribsBack ?? []).forEach((r) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(r.w, r.h, 0.07), plas);
    m.position.set(r.x * w, r.y * h, -d / 2 - 0.02);
    g.add(m);
  });

  // Panel + etiqueta
  const L = spec.label;
  if (L) {
    const panelMat = kit.plastic(new THREE.Color(color).multiplyScalar(0.78), { ageable: true, grain: 0.3 });
    const panel = new THREE.Mesh(plateGeo(L.w + 0.34, L.h + 0.34, 0.06, 0.12, 0.012), panelMat);
    panel.position.set(L.x * w, L.y * h, d / 2 + 0.012);
    g.add(panel);
    const lab = artPlane(ctx, 'media', L.w, L.h, { varnish: 0.6, seed: 5, placeholderText: '' });
    lab.position.set(L.x * w, L.y * h, d / 2 + 0.05);
    g.add(lab);
  }

  // Sticker trasero
  if (spec.backLabel) {
    const B = spec.backLabel;
    const back = artPlane(ctx, 'backLabel', B.w, B.h, { varnish: 0.4, seed: 6 });
    back.rotation.y = Math.PI;
    back.position.set(B.x * w, B.y * h, -d / 2 - 0.02);
    g.add(back);
  }

  // Tornillos traseros
  const screwMat = kit.metal(0x2a2c30, 0.6);
  (spec.screws ?? []).forEach(([x, y]) => {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 20), screwMat);
    s.rotation.x = Math.PI / 2;
    s.position.set(x * w, y * h, -d / 2 - 0.01);
    g.add(s);
  });

  // Conector con pines dorados
  if (spec.connector) {
    const C = spec.connector, ch = C.h ?? 0.55;
    const pcb = new THREE.Mesh(new THREE.BoxGeometry(C.w, ch, 0.16), kit.matte(0x0f3d2a));
    pcb.position.set((C.x ?? 0) * w, -h / 2 - ch / 2 + 0.28, (C.z ?? 0));
    g.add(pcb);
    const pins = new THREE.Mesh(new THREE.PlaneGeometry(C.w - 0.15, ch - 0.12), new THREE.MeshStandardMaterial({
      map: pinsTexture(), metalness: 0.9, roughness: 0.28, color: 0xffffff
    }));
    pins.position.set(pcb.position.x, pcb.position.y, pcb.position.z + 0.085);
    g.add(pins);
    const pins2 = pins.clone(); pins2.rotation.y = Math.PI; pins2.position.z = pcb.position.z - 0.085; g.add(pins2);
  }

  g.userData.dims = { w, h, d };
  return g;
}
