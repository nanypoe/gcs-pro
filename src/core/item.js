import * as THREE from 'three';
import { PRESET_MAP, getSlots } from '../data/presets.js';
import { generateDemo } from '../data/demo.js';
import { buildProduct } from '../products/index.js';
import { disposeObject } from '../products/common.js';
import { LookKit } from './kit.js';
import { shade } from './kit.js';
import { resolvePose, poseTarget } from './poses.js';

let UID = 1;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // easeInOutCubic
const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

/** Un objeto en la escena (caja / cartucho / disco) con su propio arte y animación. */
export class Item {
  constructor(stage, presetId = 'ps2', { demo = true, region = 'NTSC-U', titleIndex = 0 } = {}) {
    this.id = UID++;
    this.stage = stage;
    this.presetId = presetId;
    this.assets = {};
    this.colors = { body: null, media: null };
    this.label = '';
    this.caption = '';
    this.fit = 'cover';
    this.rig = new THREE.Group();
    this.product = null;
    this.kit = null;
    this.cur = { yaw: -0.38, tilt: 0, door: 0, media: 0, lift: 0 };
    this.tw = null;
    this.user = { yaw: 0, pitch: 0, ease: false };
    this.spin = 0;
    this.poseId = 'front';
    this._building = 0;
    if (demo) this.assets = generateDemo(this.preset, { region, titleIndex });
    this.demoMeta = { region, titleIndex };
  }

  get preset() { return PRESET_MAP[this.presetId]; }
  get slots() { return getSlots(this.preset.spec); }

  setPreset(id, { keepAssets = false } = {}) {
    this.presetId = id;
    if (!keepAssets) this.assets = generateDemo(this.preset, this.demoMeta);
    return this.rebuild();
  }

  loadDemo(opts) {
    this.demoMeta = { ...this.demoMeta, ...opts };
    this.assets = generateDemo(this.preset, this.demoMeta);
    return this.rebuild();
  }

  clearAssets() { this.assets = {}; return this.rebuild(); }

  setAsset(slot, dataUrl) {
    if (dataUrl) this.assets[slot] = dataUrl; else delete this.assets[slot];
    return this.rebuild();
  }

  /** (Re)construye la geometría 3D. Asíncrono: espera a que carguen las imágenes. */
  async rebuild() {
    const token = ++this._building;
    const art = this.stage.art;
    await Promise.all(Object.values(this.assets).map((s) => art.load(s)));
    if (token !== this._building) return;

    const old = this.product;
    const kit = new LookKit(art);
    kit.setLook(this.stage.look);
    const ctx = { kit, art, assets: this.assets, fit: this.fit, colors: this.colors };
    const product = buildProduct(this.preset.spec, ctx);
    shade(product.group);
    // las tapas transparentes no proyectan sombra; resto sí
    this.rig.add(product.group);
    if (old) { this.rig.remove(old.group); disposeObject(old.group); }
    this.product = product;
    this.kit = kit;
    // pose válida para el nuevo producto
    this.goPose(this.poseId, this.stage.layout, 0);
    this.stage.onItemsChanged?.();
  }

  goPose(poseId, layout, duration = 1.15) {
    if (!this.product) { this.poseId = poseId; return; }
    const id = resolvePose(this.product, poseId);
    this.poseId = poseId;
    const to = poseTarget(this.product, id, layout);
    const from = { ...this.cur };
    to.yaw = from.yaw + wrap(to.yaw - from.yaw);
    this.tw = { from, to, t0: performance.now() / 1000, dur: Math.max(0.0001, duration) };
    this.user.ease = true;
    if (duration === 0) { this.cur = { ...to }; this.tw = null; }
  }

  update(now, dt) {
    if (this.tw) {
      const k = Math.min(1, (now - this.tw.t0) / this.tw.dur);
      const e = ease(k);
      for (const key of Object.keys(this.cur)) this.cur[key] = this.tw.from[key] + (this.tw.to[key] - this.tw.from[key]) * e;
      if (k >= 1) this.tw = null;
    }
    if (this.user.ease) {
      const a = 1 - Math.exp(-dt * 5);
      this.user.yaw -= this.user.yaw * a; this.user.pitch -= this.user.pitch * a;
    }
    if (this.product) this.product.apply({ door: this.cur.door, media: this.cur.media }, now);
    const e = new THREE.Euler(this.cur.tilt + this.user.pitch, this.cur.yaw + this.user.yaw + this.spin, 0, 'YXZ');
    this.rig.quaternion.setFromEuler(e);
  }

  dispose() {
    if (this.product) disposeObject(this.product.group);
    this.rig.removeFromParent();
  }

  serialize() {
    return { presetId: this.presetId, assets: this.assets, colors: this.colors, label: this.label, caption: this.caption, fit: this.fit, demoMeta: this.demoMeta };
  }
}
