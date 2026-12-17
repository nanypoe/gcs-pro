import * as THREE from 'three';
import { plateGeo, frameGeo } from '../core/geo.js';
import { artPlane, addTo } from './common.js';
import { buildDisc } from './disc.js';
import { buildCartridge } from './cartridge.js';

/**
 * Estuche con bisagra (DVD / Blu-ray / jewel CD / estuche de cartucho).
 * Origen = centro del estuche cerrado. Frente = +Z. Bisagra en el borde izquierdo.
 */
export function buildCase(spec, ctx) {
  const { kit } = ctx;
  const { w, h, d } = spec;
  const t = spec.wall ?? 0.14;
  const R = spec.radius ?? 0.3;
  const body = ctx.colors?.body ?? spec.color ?? 0x14171d;
  const trayC = ctx.colors?.body ? ctx.colors.body : (spec.trayColor ?? body);
  const plas = kit.plastic(body, { roughness: spec.roughness });
  const trayPlas = kit.plastic(trayC, { roughness: spec.roughness });

  const root = new THREE.Group();

  // ---------- LOMO ----------
  const spineMesh = new THREE.Mesh(plateGeo(d, h, t, 0.08, 0.03), plas);
  spineMesh.rotation.y = Math.PI / 2;
  addTo(root, spineMesh, -w / 2 + t / 2, 0, 0);
  const spineArt = artPlane(ctx, 'spine', Math.max(0.3, d - 0.14), h - 0.5, { seed: 1 });
  spineArt.rotation.y = -Math.PI / 2;
  addTo(root, spineArt, -w / 2 - 0.004, 0, 0);

  // ---------- BANDEJA TRASERA ----------
  const trayZ = -d / 2 + t / 2;
  addTo(root, new THREE.Mesh(plateGeo(w, h, t, R), trayPlas), 0, 0, trayZ);
  const rimH = d - 2 * t - 0.05;
  addTo(root, new THREE.Mesh(frameGeo(w, h, spec.rim ?? 0.3, rimH, R), trayPlas), 0, 0, -d / 2 + t + rimH / 2);

  const backArt = artPlane(ctx, 'back', w - 0.5, h - 0.5, { seed: 2 });
  backArt.rotation.y = Math.PI;
  addTo(root, backArt, 0, 0, -d / 2 - 0.004);

  // ---------- INTERIOR DE BANDEJA ----------
  const hub = spec.hub ?? { x: 0.4, y: 0 };
  const trayTopZ = -d / 2 + t;
  let mediaObj = null, mediaBase = new THREE.Vector3();
  const media = spec.media ?? { type: 'disc', spec: {} };

  if (media.type === 'disc') {
    const hubMat = kit.plastic(spec.hubColor ?? 0x2a2f38, { roughness: 0.35 });
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.12, 48), hubMat);
    ring.rotation.x = Math.PI / 2;
    addTo(root, ring, hub.x, hub.y, trayTopZ + 0.06);
    const mid = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.34, 48), hubMat);
    mid.rotation.x = Math.PI / 2;
    addTo(root, mid, hub.x, hub.y, trayTopZ + 0.17);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.5, 32), hubMat);
    cap.rotation.x = Math.PI / 2;
    addTo(root, cap, hub.x, hub.y, trayTopZ + 0.25);
    mediaObj = buildDisc(media.spec ?? {}, ctx);
    mediaBase.set(hub.x, hub.y, trayTopZ + 0.42);
  } else if (media.type === 'cart') {
    const p = media.pocket ?? { w: 6, h: 6, x: 0, y: 0 };
    const foam = kit.matte(0x090b0f, { bump: 0.4 });
    addTo(root, new THREE.Mesh(new THREE.BoxGeometry(p.w, p.h, 0.2), foam), p.x, p.y, trayTopZ + 0.1);
    mediaObj = buildCartridge(media.cart, ctx);
    mediaBase.set(p.x, p.y, trayTopZ + 0.2 + media.cart.d * 0.4);
  } else if (media.type === 'umd') {
    const p = media.pocket ?? { w: 7, h: 7, x: 0, y: 0 };
    addTo(root, new THREE.Mesh(new THREE.BoxGeometry(p.w, p.h, 0.2), kit.matte(0x0a0c10, { bump: 0.3 })), p.x, p.y, trayTopZ + 0.1);
    mediaObj = buildCartridge(media.cart, ctx);
    mediaBase.set(p.x, p.y, trayTopZ + 0.2 + media.cart.d * 0.5);
  }
  // soporte de manual / clips en bandeja (cartucho) opcional
  (spec.trayDetails ?? []).forEach((dt) => {
    addTo(root, new THREE.Mesh(new THREE.BoxGeometry(dt.w, dt.h, dt.d ?? 0.18), kit.plastic(dt.color ?? trayC)), dt.x, dt.y, trayTopZ + (dt.d ?? 0.18) / 2);
  });

  const mediaPivot = new THREE.Group();
  if (mediaObj) { mediaPivot.add(mediaObj); mediaPivot.position.copy(mediaBase); root.add(mediaPivot); }

  // ---------- TAPA FRONTAL ----------
  const pivot = new THREE.Group();
  pivot.position.set(-w / 2 + 0.08, 0, d / 2 - t / 2);
  root.add(pivot);
  const door = new THREE.Group();
  door.position.x = w / 2 - 0.08;
  pivot.add(door);

  const clearLid = spec.lid === 'clear';
  if (clearLid) {
    door.add(new THREE.Mesh(frameGeo(w, h, spec.frame ?? 0.45, t, R), plas));
    const clearPlate = new THREE.Mesh(plateGeo(w, h, t * 0.7, R, 0.03), kit.clear(spec.clearTint ?? 0xe6eefc, spec.clearOpacity ?? 0.14));
    clearPlate.position.z = t * 0.15;
    door.add(clearPlate);
  } else {
    door.add(new THREE.Mesh(plateGeo(w, h, t, R), plas));
  }
  const frame = spec.frame ?? 0.3;
  const front = artPlane(ctx, 'cover', w - frame * 2, h - frame * 2, { seed: 3 });
  addTo(door, front, 0, 0, clearLid ? -0.01 : t / 2 + 0.004);

  // interior de la tapa: labio + manual + clips
  addTo(door, new THREE.Mesh(frameGeo(w - 0.1, h - 0.1, 0.34, 0.26, 0.2), plas), 0, 0, -t / 2 - 0.13);
  const mw = w - 1.15, mh = h - 1.15;
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, 0.04), kit.paper(null));
  addTo(door, sheet, 0, 0, -t / 2 - 0.03);
  const manual = artPlane(ctx, 'manual', mw, mh, { varnish: 0.3, seed: 4 });
  manual.rotation.y = Math.PI;
  addTo(door, manual, 0, 0, -t / 2 - 0.054);
  [1, -1].forEach((s) => {
    addTo(door, new THREE.Mesh(new THREE.BoxGeometry(Math.min(3.0, w * 0.22), 0.45, 0.2), plas), 0, s * (h / 2 - 0.5), -t / 2 - 0.12);
  });

  root.userData.dims = { w, h, d };

  return {
    group: root,
    dims: { w, h, d },
    caps: { hinge: true, media: !!mediaObj, bottom: false },
    openAngle: THREE.MathUtils.degToRad(spec.openAngle ?? 165),
    mediaObj,
    apply(state, time) {
      pivot.rotation.y = -state.door;
      const m = state.media;
      if (mediaObj) {
        const sway = Math.sin(time * 0.9) * 0.05 * m;
        mediaPivot.position.set(mediaBase.x + m * (spec.mediaPull?.x ?? 0), mediaBase.y + m * (spec.mediaPull?.y ?? 0.6), mediaBase.z + m * (spec.mediaPull?.z ?? 9));
        mediaPivot.rotation.set(-0.12 * m + sway, 0.3 * m, 0);
      }
    }
  };
}
