import * as THREE from 'three';
import { artPlane, addTo } from './common.js';
import { buildCartridge } from './cartridge.js';
import { kraftTexture } from '../core/textures.js';

/**
 * Caja de cartón con tapa articulada estilo libro (NES, SNES, N64, GB, Atari...).
 * Origen = centro de la caja cerrada. Frente = +Z.
 */
export function buildBox(spec, ctx) {
  const { kit, art, assets, fit } = ctx;
  const { w, h, d } = spec;
  const tb = spec.wall ?? 0.14;
  const dL = spec.lidDepth ?? d * 0.32;
  const dB = d - dL;
  const z0 = -d / 2 + dB; // plano de unión tapa / base
  const edge = ctx.colors?.body ?? spec.edgeColor ?? 0x2a2a2e;
  const edgeMat = kit.matte(edge, { bump: 0.2 });
  const innerKraft = kit.matte(0x9d7c58, { map: kraftTexture('#a98456'), bump: 0.25 });
  innerKraft.map.repeat.set(w / 10, h / 10);
  const innerGrey = kit.matte(0xb8b4aa, { map: kraftTexture('#bdb8ac'), bump: 0.2 });
  const foam = kit.matte(0x15171b, { bump: 0.5 });

  const root = new THREE.Group();

  // ---------- BASE (parte trasera) ----------
  const base = new THREE.Group(); root.add(base);
  const backPlate = new THREE.Mesh(new THREE.BoxGeometry(w, h, tb), edgeMat);
  addTo(base, backPlate, 0, 0, z0 - dB + tb / 2);
  const mkWalls = (parent, depth, zCenter) => {
    addTo(parent, new THREE.Mesh(new THREE.BoxGeometry(w, tb, depth), edgeMat), 0, h / 2 - tb / 2, zCenter);
    addTo(parent, new THREE.Mesh(new THREE.BoxGeometry(w, tb, depth), edgeMat), 0, -h / 2 + tb / 2, zCenter);
    addTo(parent, new THREE.Mesh(new THREE.BoxGeometry(tb, h - 2 * tb, depth), edgeMat), w / 2 - tb / 2, 0, zCenter);
    addTo(parent, new THREE.Mesh(new THREE.BoxGeometry(tb, h - 2 * tb, depth), edgeMat), -w / 2 + tb / 2, 0, zCenter);
  };
  mkWalls(base, dB - tb, z0 - dB + tb + (dB - tb) / 2);

  // bandeja interior (cartón gris con huecos)
  const floorZ = z0 - dB + tb + 0.08;
  addTo(base, new THREE.Mesh(new THREE.BoxGeometry(w - 2 * tb, h - 2 * tb, 0.16), innerKraft), 0, 0, floorZ);
  const cartSpec = spec.media?.cart;
  const pocket = spec.media?.pocket ?? { w: w * 0.4, h: h * 0.55, x: w * 0.2, y: 0 };
  addTo(base, new THREE.Mesh(new THREE.BoxGeometry(pocket.w, pocket.h, 0.1), foam), pocket.x, pocket.y, floorZ + 0.12);
  // manual dentro de la caja
  const mW = spec.manual?.w ?? w * 0.42, mH = spec.manual?.h ?? h * 0.8;
  const mx = spec.manual?.x ?? -w * 0.25, my = spec.manual?.y ?? 0;
  const mSheet = new THREE.Mesh(new THREE.BoxGeometry(mW, mH, 0.06), kit.paper(null));
  addTo(base, mSheet, mx, my, floorZ + 0.11);
  const manualArt = artPlane(ctx, 'manual', mW, mH, { varnish: 0.25, seed: 4 });
  addTo(base, manualArt, mx, my, floorZ + 0.145);

  // arte trasero y del lomo
  const backArt = artPlane(ctx, 'back', w - 0.1, h - 0.1, { seed: 2 });
  backArt.rotation.y = Math.PI;
  addTo(base, backArt, 0, 0, z0 - dB - 0.004);
  const spineBase = artPlane(ctx, 'spine', dB, h - 0.1, { region: [0, dB / d], seed: 1 });
  spineBase.rotation.y = -Math.PI / 2;
  addTo(base, spineBase, -w / 2 - 0.004, 0, z0 - dB / 2);

  // ---------- MEDIA (cartucho) ----------
  let mediaObj = null; const mediaPivot = new THREE.Group();
  const mediaBase = new THREE.Vector3(pocket.x, pocket.y, floorZ + 0.17 + (cartSpec ? cartSpec.d * 0.4 : 0));
  if (cartSpec) {
    mediaObj = buildCartridge(cartSpec, ctx);
    mediaPivot.add(mediaObj); mediaPivot.position.copy(mediaBase); root.add(mediaPivot);
  }

  // ---------- TAPA ----------
  const pivot = new THREE.Group(); pivot.position.set(-w / 2, 0, z0); root.add(pivot);
  const lid = new THREE.Group(); lid.position.x = w / 2; pivot.add(lid);
  addTo(lid, new THREE.Mesh(new THREE.BoxGeometry(w, h, tb), edgeMat), 0, 0, dL - tb / 2);
  mkWalls(lid, dL - tb, (dL - tb) / 2);
  // interior de tapa (cartón claro)
  addTo(lid, new THREE.Mesh(new THREE.BoxGeometry(w - 2 * tb, h - 2 * tb, 0.04), innerGrey), 0, 0, dL - tb - 0.02);
  const frontArt = artPlane(ctx, 'cover', w - 0.1, h - 0.1, { seed: 3 });
  addTo(lid, frontArt, 0, 0, dL + 0.004);
  const spineLid = artPlane(ctx, 'spine', dL, h - 0.1, { region: [dB / d, 1], seed: 7 });
  spineLid.rotation.y = -Math.PI / 2;
  addTo(lid, spineLid, -w / 2 - 0.004, 0, dL / 2);

  return {
    group: root,
    dims: { w, h, d },
    caps: { hinge: true, media: !!mediaObj, bottom: false },
    openAngle: THREE.MathUtils.degToRad(spec.openAngle ?? 162),
    mediaObj,
    apply(state, time) {
      pivot.rotation.y = -state.door;
      if (mediaObj) {
        const m = state.media;
        mediaPivot.position.set(mediaBase.x + m * (spec.pullX ?? 3.5), mediaBase.y + m * (spec.pullY ?? 6.5), mediaBase.z + m * (spec.pullZ ?? 7));
        mediaPivot.rotation.set(-0.15 * m + Math.sin(time * 0.9) * 0.05 * m, 0.32 * m, 0);
      }
    }
  };
}
