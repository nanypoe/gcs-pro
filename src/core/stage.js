import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ArtStore, softBlobTexture } from './textures.js';
import { LIGHTING, buildEnvironment } from './lighting.js';
import { buildSurface, SURFACES } from './surfaces.js';
import { PostChain } from './post.js';
import { Item } from './item.js';
import { supportedPoses, POSE_ORDER, resolvePose } from './poses.js';

const TONEMAPS = {
  neutral: THREE.NeutralToneMapping, aces: THREE.ACESFilmicToneMapping, agx: THREE.AgXToneMapping, none: THREE.NoToneMapping
};

export const OUTPUTS = {
  window: { label: 'Ventana (libre)', w: 0, h: 0 },
  '1080p': { label: '1920×1080 (16:9)', w: 1920, h: 1080 },
  '1440p': { label: '2560×1440 (16:9)', w: 2560, h: 1440 },
  '4k': { label: '3840×2160 (4K)', w: 3840, h: 2160 },
  vertical: { label: '1080×1920 (9:16 Shorts/TikTok)', w: 1080, h: 1920 },
  square: { label: '1080×1080 (1:1)', w: 1080, h: 1080 },
  '4x5': { label: '1080×1350 (4:5 Instagram)', w: 1080, h: 1350 }
};

export class Stage {
  constructor(canvas, frame, labelsEl) {
    this.canvas = canvas; this.frame = frame; this.labelsEl = labelsEl;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    const r = this.renderer;
    r.setPixelRatio(1);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.VSMShadowMap;
    r.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(28, 16 / 9, 1, 1500);
    this.camera.position.set(0, 12, 70);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true; this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false; this.controls.enableZoom = false;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.02;
    this.controls.rotateSpeed = 0.7;

    this.art = new ArtStore(r);
    this.look = { gloss: 0.6, wear: 0.0, aging: 0.0 };
    this.items = [];
    this.layout = 'stand';
    this.poseId = 'front';
    this.activeIndex = 0;
    this.userZoom = 1;
    this.camSmooth = { dist: 70, target: new THREE.Vector3(0, 8, 0) };
    this.camTween = null;
    this.seq = null;
    this.dragMode = 'camera';

    this.s = {
      exposure: 1, env: 1, bloom: 0.12, vignette: 0.22, grain: 0.015, shadow: 0.85, shadowSoft: 7,
      tone: 'neutral', fov: 28, framing: 1.1, spacing: 3, turntable: 0, labels: true, post: true, output: 'window', quality: 1
    };

    this.itemsGroup = new THREE.Group(); this.scene.add(this.itemsGroup);
    this.blobTex = softBlobTexture();
    this.blobs = new Map();

    // luz clave
    this.key = new THREE.DirectionalLight(0xffffff, 1.5);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.04;
    this.key.shadow.blurSamples = 20;
    this.scene.add(this.key, this.key.target);

    this.surfaceId = 'dark';
    this.lightingId = 'studio';
    this.surface = null;
    this.out = { w: 1280, h: 720 };
    this.post = null;
    this.clock = new THREE.Clock();
    this.lastT = 0;
    this.shotReq = null;
    this.bounds = new THREE.Box3();
    this.tmpBox = new THREE.Box3();
    this.tmpV = new THREE.Vector3();

    this._bindPointer();
    this.setLighting('studio');
    this.setSurface('dark');
    this.applySettings();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.renderer.setAnimationLoop((t) => this.frame_(t));
  }

  // ---------- items ----------
  get active() { return this.items[this.activeIndex] ?? this.items[0]; }

  async addItem(presetId, opts) {
    const it = new Item(this, presetId, opts);
    this.items.push(it);
    this.itemsGroup.add(it.rig);
    this._mkLabel(it);
    await it.rebuild();
    it.goPose(this.poseId, this.layout, 0);
    this.activeIndex = this.items.length - 1;
    this.onItemsChanged?.();
    return it;
  }

  removeItem(it) {
    if (this.items.length <= 1) return;
    const i = this.items.indexOf(it);
    it.dispose(); it._labelEl?.remove();
    this.blobs.get(it)?.removeFromParent(); this.blobs.delete(it);
    this.items.splice(i, 1);
    this.activeIndex = Math.min(this.activeIndex, this.items.length - 1);
    this.onItemsChanged?.();
  }

  _mkLabel(it) {
    const el = document.createElement('div'); el.className = 'tag';
    el.innerHTML = '<b></b><span></span>';
    this.labelsEl.appendChild(el); it._labelEl = el;
  }

  _blob(it) {
    let b = this.blobs.get(it);
    if (!b) {
      b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: this.blobTex, transparent: true, opacity: 0.5, depthWrite: false, fog: false }));
      b.rotation.x = -Math.PI / 2; b.renderOrder = 1;
      this.scene.add(b); this.blobs.set(it, b);
    }
    return b;
  }

  // ---------- configuración ----------
  setLook(p) { Object.assign(this.look, p); this.items.forEach((i) => i.kit?.setLook(this.look)); }

  setLighting(id) {
    this.lightingId = id;
    const L = LIGHTING[id];
    this.scene.environment = buildEnvironment(this.renderer, id);
    this.key.color.set(L.key.color);
    this._keyBase = L.key.i;
    this._keyDir = new THREE.Vector3(...L.key.dir).normalize();
    this.lightExposure = L.exposure;
    this.applySettings();
  }

  setSurface(id) {
    this.surfaceId = id;
    if (this.surface) { this.scene.remove(this.surface.group); this.surface.group.traverse((o) => { o.geometry?.dispose(); }); }
    this.surface = buildSurface(id);
    this.scene.add(this.surface.group);
    this.scene.fog = this.surface.fog;
    this.scene.background = this.surface.background;
    this.alpha = this.surface.alpha;
    this.renderer.setClearColor(0x000000, this.alpha ? 0 : 1);
    document.body.classList.toggle('is-transparent', !!this.alpha);
  }

  setLayout(l) { this.layout = l; this.items.forEach((i) => i.goPose(this.poseId, l)); }

  setPose(id, dur = 1.15) {
    this.poseId = id;
    this.items.forEach((i) => i.goPose(id, this.layout, dur));
    this.onPose?.(id);
  }

  poses() {
    const set = new Set();
    this.items.forEach((i) => i.product && supportedPoses(i.product).forEach((p) => set.add(p)));
    return POSE_ORDER.filter((p) => set.has(p));
  }

  stepPose(d) {
    const list = this.poses();
    if (!list.length) return;
    const cur = list.indexOf(this.poseId);
    this.setPose(list[(cur + d + list.length) % list.length]);
  }

  cameraPreset(name) {
    const P = { front: [0, 6], three: [0.45, 16], low: [0.0, 1.5], high: [0.3, 38], top: [0, 86], side: [1.2, 8] };
    const [az, el] = P[name] ?? P.front;
    const off = this.camera.position.clone().sub(this.controls.target);
    const from = { az: Math.atan2(off.x, off.z), el: Math.asin(off.y / off.length()) };
    this.camTween = { from, to: { az, el: THREE.MathUtils.degToRad(el) }, t0: performance.now() / 1000, dur: 1.2 };
    this.camTween.to.az = from.az + ((az - from.az + Math.PI * 3) % (Math.PI * 2) - Math.PI);
  }

  applySettings(patch = {}) {
    Object.assign(this.s, patch);
    const s = this.s, r = this.renderer;
    r.toneMapping = TONEMAPS[s.tone] ?? THREE.NeutralToneMapping;
    r.toneMappingExposure = s.exposure * (this.lightExposure ?? 1);
    this.scene.environmentIntensity = s.env;
    this.key.intensity = (this._keyBase ?? 1.5) * (this.s.shadow > 0 ? 1 : 0.6);
    this.key.shadow.intensity = s.shadow;
    this.key.shadow.radius = s.shadowSoft;
    this.camera.fov = s.fov; this.camera.updateProjectionMatrix();
    this.post?.set({ bloom: s.bloom, vignette: s.vignette, grain: s.grain });
    const q = s.quality;
    if (this._q !== q) { this._q = q; this.key.shadow.mapSize.set(q > 1 ? 4096 : 2048, q > 1 ? 4096 : 2048); this.key.shadow.map?.dispose(); this.key.shadow.map = null; }
  }

  // ---------- tamaño de salida ----------
  resize() {
    const o = OUTPUTS[this.s.output];
    const cw = this.frame.parentElement.clientWidth, ch = this.frame.parentElement.clientHeight;
    let W, H;
    if (!o.w) { W = Math.round(cw * Math.min(window.devicePixelRatio || 1, 2) * this.s.quality); H = Math.round(ch * Math.min(window.devicePixelRatio || 1, 2) * this.s.quality); this.frame.style.width = cw + 'px'; this.frame.style.height = ch + 'px'; }
    else {
      W = o.w; H = o.h;
      const sc = Math.min(cw / W, ch / H);
      this.frame.style.width = Math.floor(W * sc) + 'px'; this.frame.style.height = Math.floor(H * sc) + 'px';
    }
    this._setRenderSize(W, H);
    this.frame.style.setProperty('--s', (this.frame.clientHeight / 1080).toFixed(3));
  }

  _setRenderSize(W, H) {
    this.out = { w: W, h: H };
    this.renderer.setSize(W, H, false);
    this.camera.aspect = W / H; this.camera.updateProjectionMatrix();
    if (this.post) { this.post.dispose(); this.post = null; }
    this.post = new PostChain(this.renderer, this.scene, this.camera, W, H);
    this.post.set({ bloom: this.s.bloom, vignette: this.s.vignette, grain: this.s.grain });
  }

  setOutput(id) { this.s.output = id; this.resize(); }

  // ---------- interacción ----------
  _bindPointer() {
    const c = this.canvas;
    let drag = null;
    c.addEventListener('pointerdown', (e) => {
      if (this.dragMode !== 'object') return;
      drag = { x: e.clientX, y: e.clientY }; c.setPointerCapture(e.pointerId);
      this.items.forEach((i) => (i.user.ease = false));
    });
    c.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY };
      this.items.forEach((i) => { i.user.yaw += dx * 0.009; i.user.pitch = THREE.MathUtils.clamp(i.user.pitch + dy * 0.006, -1.2, 1.2); });
    });
    c.addEventListener('pointerup', () => { drag = null; });
    c.addEventListener('wheel', (e) => { e.preventDefault(); this.userZoom = THREE.MathUtils.clamp(this.userZoom * Math.exp(e.deltaY * 0.0012), 0.3, 2.6); }, { passive: false });
    c.addEventListener('dblclick', () => { this.userZoom = 1; this.items.forEach((i) => (i.user.ease = true)); this.cameraPreset('front'); });
  }

  setDragMode(m) { this.dragMode = m; this.controls.enabled = m === 'camera'; }

  // ---------- secuencia automática ----------
  playSequence(hold = 3, onDone) {
    const list = this.poses();
    this.seq = { list, i: 0, hold, next: 0, onDone };
    this.setPose(list[0]);
    this.seq.next = performance.now() / 1000 + hold + 1.15;
    this.onSeq?.(true);
  }
  stopSequence(done = false) { const cb = this.seq?.onDone; this.seq = null; this.onSeq?.(false); if (done) cb?.(); }

  // ---------- bucle ----------
  frame_(tms) {
    const now = tms / 1000, dt = Math.min(this.maxDt ?? 0.1, now - this.lastT || 0.016); this.lastT = now;
    const s = this.s;

    if (this.seq && now >= this.seq.next) {
      this.seq.i++;
      if (this.seq.i >= this.seq.list.length) { this.stopSequence(true); }
      else { this.setPose(this.seq.list[this.seq.i]); this.seq.next = now + this.seq.hold + 1.15; }
    }

    // animación y layout
    this.items.forEach((it) => { it.spin += (s.turntable * Math.PI / 180) * dt; it.update(now, dt); });
    this._layout(dt);
    this._camera(dt, now);
    this._labels();

    this.controls.update();
    if (s.post && !this.alpha) this.post.render(now);
    else this.renderer.render(this.scene, this.camera);

    if (this.shotReq) { const cb = this.shotReq; this.shotReq = null; cb(); }
  }

  _layout(dt) {
    const arr = [];
    this.bounds.makeEmpty();
    this.items.forEach((it) => {
      if (!it.product) return;
      it.rig.position.set(0, 0, 0); it.rig.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(it.rig);
      arr.push({ it, b, w: b.max.x - b.min.x, cx: (b.max.x + b.min.x) / 2 });
    });
    const total = arr.reduce((a, x) => a + x.w, 0) + s_(this.s.spacing) * (arr.length - 1);
    let cur = -total / 2;
    arr.forEach(({ it, b, w, cx }) => {
      const x = cur + w / 2 - cx;
      it.rig.position.set(x, -b.min.y + it.cur.lift, 0);
      cur += w + s_(this.s.spacing);
      const wb = b.clone().translate(it.rig.position);
      this.bounds.union(wb);
      // sombra de contacto
      const blob = this._blob(it);
      const gap = Math.max(0, wb.min.y);
      blob.position.set((wb.max.x + wb.min.x) / 2, 0.03, (wb.max.z + wb.min.z) / 2);
      blob.scale.set(w * 1.18 + 3.2, (wb.max.z - wb.min.z) * 1.4 + 3.2, 1);
      blob.material.opacity = 0.62 * Math.exp(-gap / 5) * (this.s.shadow > 0 ? 1 : 0.4);
      it._wb = wb;
    });
    // luz clave centrada
    if (!this.bounds.isEmpty()) {
      const c = this.bounds.getCenter(this.tmpV);
      this.key.position.copy(c).addScaledVector(this._keyDir, 120);
      this.key.target.position.set(c.x, 0, c.z); this.key.target.updateMatrixWorld();
      const ext = Math.max(this.bounds.max.x - this.bounds.min.x, 30) * 0.65 + 22;
      const sc = this.key.shadow.camera;
      if (Math.abs(sc.right - ext) > 1) { sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 10; sc.far = 320; sc.updateProjectionMatrix(); }
    }
  }

  _camera(dt, now) {
    if (this.bounds.isEmpty()) return;
    const b = this.bounds, size = b.getSize(new THREE.Vector3()), ctr = b.getCenter(new THREE.Vector3());
    const vf = THREE.MathUtils.degToRad(this.camera.fov) / 2;
    const hf = Math.atan(Math.tan(vf) * this.camera.aspect);
    const need = Math.max((size.y / 2) / Math.tan(vf), (size.x / 2) / Math.tan(hf)) * this.s.framing * 1.12 + size.z / 2;
    const want = need * this.userZoom;
    const k = 1 - Math.exp(-dt * 3.2);
    this.camSmooth.dist += (want - this.camSmooth.dist) * k;
    const tgt = new THREE.Vector3(ctr.x, ctr.y * 0.92, ctr.z);
    this.camSmooth.target.lerp(tgt, k);

    const off = this.camera.position.clone().sub(this.controls.target);
    if (this.camTween) {
      const t = Math.min(1, (now - this.camTween.t0) / this.camTween.dur);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const az = this.camTween.from.az + (this.camTween.to.az - this.camTween.from.az) * e;
      const el = this.camTween.from.el + (this.camTween.to.el - this.camTween.from.el) * e;
      off.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
      if (t >= 1) this.camTween = null;
    }
    off.setLength(this.camSmooth.dist);
    this.controls.target.copy(this.camSmooth.target);
    this.camera.position.copy(this.controls.target).add(off);
    this.camera.near = Math.max(1, this.camSmooth.dist * 0.05);
    this.camera.updateProjectionMatrix();
  }

  _labels() {
    const multi = this.items.length > 1;
    this.items.forEach((it, i) => {
      const el = it._labelEl; if (!el) return;
      const text = it.label || (multi ? it.preset.name.split(' (')[0] : '');
      const show = this.s.labels && it._wb && (text || it.caption);
      el.style.display = show ? '' : 'none';
      if (!show) return;
      el.firstChild.textContent = text; el.lastChild.textContent = it.caption;
      el.classList.toggle('active', multi && i === this.activeIndex);
      const wb = it._wb;
      this.tmpV.set((wb.max.x + wb.min.x) / 2, 0, wb.max.z + 1.5).project(this.camera);
      el.style.left = ((this.tmpV.x * 0.5 + 0.5) * 100).toFixed(2) + '%';
      el.style.top = ((-this.tmpV.y * 0.5 + 0.5) * 100).toFixed(2) + '%';
    });
  }

  // ---------- captura ----------
  photo(scale = 1, name = 'foto') {
    return new Promise((resolve) => {
      this.shotReq = async () => {
        const { w, h } = this.out;
        const big = scale > 1;
        if (big) this._setRenderSize(Math.round(w * scale), Math.round(h * scale));
        const now = performance.now() / 1000;
        if (this.s.post && !this.alpha) this.post.render(now); else this.renderer.render(this.scene, this.camera);
        const blob = await new Promise((r) => this.canvas.toBlob(r, 'image/png'));
        if (big) this._setRenderSize(w, h);
        download(blob, `${name}-${stamp()}.png`);
        resolve();
      };
    });
  }

  startRecording(fps = 60) {
    if (this.rec) return false;
    const stream = this.canvas.captureStream(fps);
    const types = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    const mime = types.find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
    if (!mime) return false;
    const px = this.out.w * this.out.h;
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: Math.min(60e6, Math.max(12e6, px * 8)) });
    const chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => { download(new Blob(chunks, { type: mime }), `case-studio-${stamp()}.${mime.includes('mp4') ? 'mp4' : 'webm'}`); this.rec = null; this.onRec?.(false); };
    rec.start(500);
    this.rec = rec; this.onRec?.(true);
    return true;
  }
  stopRecording() { this.rec?.stop(); }
}

const s_ = (v) => v;
function stamp() { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`; }
export function download(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
