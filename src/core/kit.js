import * as THREE from 'three';
import { plasticGrain, scratchMap, discGrooves, placeholderArt } from './textures.js';
import { rng } from './rng.js';

const lerp = (a, b, t) => a + (b - a) * t;
const AGE_TINT = new THREE.Color(0xcdbf8c);

/**
 * LookKit: fábrica de materiales PBR + control global de "look"
 * (brillo del plástico, desgaste, envejecimiento amarillento).
 */
export class LookKit {
  constructor(art) {
    this.art = art;
    this.items = [];
    this.look = { gloss: 0.6, wear: 0.0, aging: 0 };
    this._r = rng(123);
  }

  _reg(mat, kind, extra = {}) {
    mat.userData.kind = kind;
    Object.assign(mat.userData, extra);
    this.items.push(mat);
    this._apply(mat);
    return mat;
  }

  /** Plástico ABS / policarbonato opaco con grano. */
  plastic(color, { ageable = false, roughness = null, grain = 0.35 } = {}) {
    const m = new THREE.MeshPhysicalMaterial({
      color, roughness: 0.4, metalness: 0, clearcoat: 0.4, clearcoatRoughness: 0.2,
      bumpMap: plasticGrain(), bumpScale: grain
    });
    m.bumpMap.repeat.set(6, 6);
    return this._reg(m, 'plastic', { base: new THREE.Color(color), ageable, rough: roughness });
  }

  /** Plástico transparente (tapas tipo jewel / cubiertas). */
  clear(color = 0xffffff, opacity = 0.16) {
    const m = new THREE.MeshPhysicalMaterial({
      color, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03,
      transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, ior: 1.5, specularIntensity: 1
    });
    return this._reg(m, 'clear');
  }

  /** Impresión barnizada: portadas, etiquetas, discos (map). */
  print(map, { varnish = 1, color = 0xffffff, side = THREE.FrontSide } = {}) {
    const m = new THREE.MeshPhysicalMaterial({ map, color, roughness: 0.5, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.12, side });
    return this._reg(m, 'print', { varnish });
  }

  /** Papel mate (manuales, bandejas de cartón). */
  paper(map, color = 0xf2efe6) {
    const m = new THREE.MeshPhysicalMaterial({ map, color, roughness: 0.88, metalness: 0, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xffffff) });
    return this._reg(m, 'paper');
  }

  /** Cartón / foam. */
  matte(color, { map = null, bump = 0 } = {}) {
    const m = new THREE.MeshStandardMaterial({ color, map, roughness: 0.92, metalness: 0 });
    if (bump) { m.bumpMap = plasticGrain(); m.bumpScale = bump; }
    return this._reg(m, 'matte', { ageable: false });
  }

  metal(color = 0xcfd3da, roughness = 0.28) {
    return this._reg(new THREE.MeshStandardMaterial({ color, metalness: 1, roughness }), 'metal');
  }

  /** Cara espejo de un disco con iridiscencia. */
  discMirror(tint = 0xe9ecf2) {
    const m = new THREE.MeshPhysicalMaterial({
      color: tint, metalness: 1, roughness: 0.16, iridescence: 1, iridescenceIOR: 1.8,
      iridescenceThicknessRange: [220, 780], bumpMap: discGrooves(), bumpScale: 0.6, clearcoat: 0.3, clearcoatRoughness: 0.1
    });
    return this._reg(m, 'mirror');
  }

  /** Capa de rayones que se superpone a una superficie (plano). */
  wearPlane(w, h, { z = 0.004, seedKey = 0 } = {}) {
    const t = scratchMap().clone();
    t.userData.disposable = true;
    t.needsUpdate = true;
    const r = rng(1000 + seedKey);
    t.repeat.set(Math.max(0.2, w / 14), Math.max(0.2, h / 14));
    t.offset.set(r(), r());
    const m = new THREE.MeshStandardMaterial({
      color: 0xffffff, roughness: 0.75, metalness: 0, alphaMap: t, transparent: true, opacity: 0,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
    });
    this._reg(m, 'wear');
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    mesh.position.z = z;
    mesh.renderOrder = 3;
    mesh.userData.wear = true;
    return mesh;
  }

  /** Placeholder cuando falta una imagen. */
  placeholder(w, h, text) {
    return placeholderArt(Math.round(w * 40), Math.round(h * 40), text);
  }

  setLook(look) {
    Object.assign(this.look, look);
    this.items.forEach((m) => this._apply(m));
  }

  _apply(m) {
    const { gloss, wear, aging } = this.look;
    switch (m.userData.kind) {
      case 'plastic': {
        const rb = m.userData.rough ?? lerp(0.62, 0.14, gloss);
        m.roughness = Math.min(1, rb + wear * 0.18);
        m.clearcoat = gloss * 0.85 * (1 - wear * 0.35);
        m.clearcoatRoughness = lerp(0.5, 0.05, gloss) + wear * 0.12;
        if (m.userData.ageable) m.color.copy(m.userData.base).lerp(AGE_TINT, aging * 0.85).multiplyScalar(1 - aging * 0.08);
        break;
      }
      case 'print':
        m.roughness = lerp(0.82, 0.3, gloss * m.userData.varnish);
        m.clearcoat = gloss * 0.95 * m.userData.varnish;
        m.clearcoatRoughness = lerp(0.45, 0.035, gloss) + wear * 0.1;
        break;
      case 'clear':
        m.roughness = lerp(0.25, 0.04, gloss);
        m.clearcoatRoughness = lerp(0.3, 0.02, gloss);
        break;
      case 'wear':
        m.opacity = Math.min(0.85, wear * 0.62);
        m.visible = wear > 0.01;
        break;
      case 'mirror':
        m.roughness = lerp(0.3, 0.1, gloss) + wear * 0.1;
        break;
      default: break;
    }
  }
}

/** Recorre un objeto y marca castShadow/receiveShadow. */
export function shade(obj, { cast = true, receive = true } = {}) {
  obj.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = cast && !(o.material && o.material.transparent);
      o.receiveShadow = receive;
    }
  });
  return obj;
}
