import * as THREE from 'three';
import { buildCase } from './case.js';
import { buildBox } from './box.js';
import { buildCartridge } from './cartridge.js';
import { buildDisc } from './disc.js';

/** Construye un "producto" 3D a partir de la especificación de un preset. */
export function buildProduct(spec, ctx) {
  switch (spec.kind) {
    case 'case': return buildCase(spec, ctx);
    case 'box': return buildBox(spec, ctx);
    case 'cart': {
      const g = new THREE.Group();
      const cart = buildCartridge(spec, ctx);
      g.add(cart);
      const { w, h, d } = spec;
      return {
        group: g, dims: { w, h, d },
        caps: { hinge: false, media: true, bottom: true }, openAngle: 0, mediaObj: cart,
        apply(state, time) { cart.rotation.set(Math.sin(time * 0.9) * 0.04 * state.media, 0, 0); }
      };
    }
    case 'disc': {
      const g = new THREE.Group();
      const disc = buildDisc(spec, ctx);
      g.add(disc);
      const dia = spec.dia ?? 12;
      return {
        group: g, dims: { w: dia, h: dia, d: 0.2 },
        caps: { hinge: false, media: false, bottom: true }, openAngle: 0, mediaObj: disc,
        apply() {}
      };
    }
    default: throw new Error('kind desconocido: ' + spec.kind);
  }
}
