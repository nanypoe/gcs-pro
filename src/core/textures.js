import * as THREE from 'three';
import { rng } from './rng.js';

function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function tex(c, { srgb = false, repeat = false, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso;
  return t;
}

const cache = new Map();
function memo(key, fn) {
  if (!cache.has(key)) cache.set(key, fn());
  return cache.get(key);
}

/** Grano fino de plástico (bump / rugosidad). Tileable. */
export function plasticGrain() {
  return memo('grain', () => {
    const c = canvas(256), ctx = c.getContext('2d');
    const img = ctx.createImageData(256, 256), r = rng(7);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (r() - 0.5) * 70;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return tex(c, { repeat: true });
  });
}

/** Rayones finos (usado como alphaMap: canal verde). Negro = sin rayón. */
export function scratchMap() {
  return memo('scratch', () => {
    const c = canvas(1024), ctx = c.getContext('2d'), r = rng(42);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1024, 1024);
    ctx.lineCap = 'round';
    const dirs = [0.35, 1.2, 2.1];
    for (let i = 0; i < 420; i++) {
      const base = dirs[Math.floor(r() * dirs.length)] + (r() - 0.5) * 0.35;
      const x = r() * 1024, y = r() * 1024, len = 12 + Math.pow(r(), 2.2) * 320;
      ctx.strokeStyle = `rgba(255,255,255,${0.12 + r() * 0.7})`;
      ctx.lineWidth = 0.4 + r() * 1.1;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(base) * len * 0.5 + (r() - 0.5) * 8, y + Math.sin(base) * len * 0.5 + (r() - 0.5) * 8,
        x + Math.cos(base) * len, y + Math.sin(base) * len);
      ctx.stroke();
    }
    // pequeñas marcas / golpecitos
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.5})`;
      ctx.beginPath(); ctx.arc(r() * 1024, r() * 1024, 0.6 + r() * 1.6, 0, 7); ctx.fill();
    }
    return tex(c, { repeat: true });
  });
}

/** Surcos concéntricos de un CD/DVD (bump). */
export function discGrooves() {
  return memo('grooves', () => {
    const S = 1024, c = canvas(S), ctx = c.getContext('2d'), r = rng(3);
    ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, S, S);
    for (let rad = 60; rad < S / 2; rad += 1.6) {
      const v = 110 + r() * 50;
      ctx.strokeStyle = `rgb(${v},${v},${v})`; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(S / 2, S / 2, rad, 0, Math.PI * 2); ctx.stroke();
    }
    return tex(c);
  });
}

/** Franja de pines dorados de un conector (color). */
export function pinsTexture() {
  return memo('pins', () => {
    const c = canvas(512, 64), ctx = c.getContext('2d');
    ctx.fillStyle = '#1a1208'; ctx.fillRect(0, 0, 512, 64);
    const g = ctx.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, '#f6d77a'); g.addColorStop(0.5, '#c99a2e'); g.addColorStop(1, '#8a6414');
    ctx.fillStyle = g;
    const n = 36, pw = 512 / n;
    for (let i = 0; i < n; i++) ctx.fillRect(i * pw + 2, 4, pw - 4, 56);
    return tex(c, { srgb: true });
  });
}

/** Cartón kraft (caja de cartón por fuera/dentro). */
export function kraftTexture(color = '#b58a5b') {
  return memo('kraft' + color, () => {
    const c = canvas(512), ctx = c.getContext('2d'), r = rng(11);
    ctx.fillStyle = color; ctx.fillRect(0, 0, 512, 512);
    const img = ctx.getImageData(0, 0, 512, 512);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = (r() - 0.5) * 26;
      img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
    ctx.globalAlpha = 0.06; ctx.strokeStyle = '#3b2412';
    for (let y = 0; y < 512; y += 6) { ctx.beginPath(); ctx.moveTo(0, y + r() * 2); ctx.lineTo(512, y + r() * 2); ctx.stroke(); }
    return tex(c, { srgb: true, repeat: true });
  });
}

/** Madera de tablones. */
export function woodTextures() {
  return memo('wood', () => {
    const S = 2048, c = canvas(S), ctx = c.getContext('2d'), r = rng(5);
    const planks = 8, ph = S / planks;
    const palette = ['#5b3a24', '#4e311d', '#6a4429', '#573621', '#63402a', '#49301d', '#6f4a2e', '#553622'];
    for (let p = 0; p < planks; p++) {
      ctx.fillStyle = palette[p % palette.length]; ctx.fillRect(0, p * ph, S, ph);
      const off = r() * 1000;
      for (let k = 0; k < 140; k++) {
        const y0 = p * ph + r() * ph, amp = 1 + r() * 5, f = 0.002 + r() * 0.006, ph0 = r() * 6;
        ctx.strokeStyle = r() > 0.5 ? `rgba(20,10,4,${0.05 + r() * 0.16})` : `rgba(210,160,110,${0.03 + r() * 0.08})`;
        ctx.lineWidth = 0.6 + r() * 2.2;
        ctx.beginPath();
        for (let x = 0; x <= S; x += 24) {
          const y = y0 + Math.sin((x + off) * f + ph0) * amp + Math.sin((x + off) * f * 3.1) * amp * 0.4;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // junta entre tablones y alguna veta de nudo
      ctx.fillStyle = 'rgba(8,4,2,0.85)'; ctx.fillRect(0, p * ph, S, 3);
      const seam = r() * S; ctx.fillRect(seam, p * ph, 3, ph);
    }
    const colorTex = tex(c, { srgb: true, repeat: true });
    // mapa de relieve = luminancia
    const b = canvas(S), bctx = b.getContext('2d');
    bctx.drawImage(c, 0, 0);
    bctx.globalCompositeOperation = 'saturation'; bctx.fillStyle = '#808080'; bctx.fillRect(0, 0, S, S);
    return { map: colorTex, bump: tex(b, { repeat: true }) };
  });
}

/** Concreto / microcemento. */
export function concreteTextures() {
  return memo('concrete', () => {
    const S = 1024, c = canvas(S), ctx = c.getContext('2d'), r = rng(9);
    ctx.fillStyle = '#6d6f72'; ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 380; i++) {
      const x = r() * S, y = r() * S, rad = 20 + r() * 160;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      const v = r() > 0.5 ? 255 : 0;
      g.addColorStop(0, `rgba(${v},${v},${v},${0.03 + r() * 0.05})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    const img = ctx.getImageData(0, 0, S, S);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = (r() - 0.5) * 34;
      img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
    for (let i = 0; i < 90; i++) { // pequeños poros
      ctx.fillStyle = 'rgba(20,20,22,0.35)'; ctx.beginPath(); ctx.arc(r() * S, r() * S, 0.8 + r() * 2.2, 0, 7); ctx.fill();
    }
    const colorTex = tex(c, { srgb: true, repeat: true });
    return { map: colorTex, bump: tex(c, { repeat: true }) };
  });
}

/** Tapete de corte (cutting mat) con cuadrícula en cm. */
export function cuttingMatTexture() {
  return memo('mat', () => {
    const W = 2048, H = 1366, c = canvas(W, H), ctx = c.getContext('2d');
    ctx.fillStyle = '#17503a'; ctx.fillRect(0, 0, W, H);
    const cell = 41; // ~ 1cm para un tapete de 50cm
    ctx.strokeStyle = 'rgba(210,240,225,0.16)'; ctx.lineWidth = 1.2;
    for (let x = 0; x <= W; x += cell) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += cell) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(235,250,240,0.34)'; ctx.lineWidth = 2.2;
    for (let x = 0; x <= W; x += cell * 5) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += cell * 5) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(235,250,240,0.5)'; ctx.lineWidth = 1.4;
    [30, 45, 60].forEach((deg) => {
      ctx.beginPath(); ctx.moveTo(0, 0); const a = (deg * Math.PI) / 180; ctx.lineTo(Math.cos(a) * 600, Math.sin(a) * 600); ctx.stroke();
    });
    ctx.fillStyle = 'rgba(235,250,240,0.7)'; ctx.font = 'bold 20px sans-serif';
    for (let i = 1; i * cell * 5 < W; i++) ctx.fillText(String(i * 5), i * cell * 5 + 4, 22);
    for (let i = 1; i * cell * 5 < H; i++) ctx.fillText(String(i * 5), 6, i * cell * 5 - 4);
    const r = rng(77), img = ctx.getImageData(0, 0, W, H);
    for (let i = 0; i < img.data.length; i += 4) { const n = (r() - 0.5) * 14; img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n; }
    ctx.putImageData(img, 0, 0);
    return tex(c, { srgb: true });
  });
}

/** Mancha de sombra suave para contacto con la mesa (alpha en canal verde/rojo). */
export function softBlobTexture() {
  return memo('blob', () => {
    const S = 256, c = canvas(S), ctx = c.getContext('2d');
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, S, S);
    ctx.filter = 'blur(26px)';
    ctx.fillStyle = '#fff';
    ctx.fillRect(70, 70, 116, 116);
    ctx.filter = 'none';
    return tex(c);
  });
}

/** Ventana con parteluces (para reflejos realistas en el plástico). */
export function windowTexture() {
  return memo('window', () => {
    const c = canvas(512), ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#10141a';
    ctx.fillRect(0, 0, 512, 16); ctx.fillRect(0, 496, 512, 16); ctx.fillRect(0, 0, 16, 512); ctx.fillRect(496, 0, 16, 512);
    ctx.fillRect(248, 0, 16, 512); ctx.fillRect(0, 248, 512, 16);
    return tex(c, { srgb: true });
  });
}

/** Fondo en degradado radial (CSS-like) como textura de escena. */
export function gradientBackground(inner, outer, cx = 0.5, cy = 0.42) {
  const w = 512, h = 512, c = canvas(w, h), ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(w * cx, h * cy, 0, w * cx, h * cy, w * 0.85);
  g.addColorStop(0, inner); g.addColorStop(1, outer);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  return tex(c, { srgb: true });
}

/** Cuadrícula de carga / textura de relleno para espacios sin imagen. */
export function placeholderArt(w, h, text = 'SIN IMAGEN') {
  const c = canvas(w, h), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#1a2233'); g.addColorStop(1, '#0c111b');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = 0; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.font = `600 ${Math.max(12, Math.min(w, h) * 0.05)}px sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2);
  const pt = tex(c, { srgb: true }); pt.userData.disposable = true; return pt;
}

/**
 * Gestor de imágenes subidas por el usuario → THREE.Texture.
 * Cachea por fuente y genera clones con ajuste (cover / stretch).
 */
export class ArtStore {
  constructor(renderer) {
    this.aniso = renderer ? Math.min(16, renderer.capabilities.getMaxAnisotropy()) : 8;
    this.images = new Map(); // src -> HTMLImageElement
    this.loading = new Map();
  }

  load(src) {
    if (!src) return Promise.resolve(null);
    if (this.images.has(src)) return Promise.resolve(this.images.get(src));
    if (this.loading.has(src)) return this.loading.get(src);
    const p = new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => { this.images.set(src, img); resolve(img); };
      img.onerror = () => resolve(null);
      img.src = src;
    });
    this.loading.set(src, p);
    return p;
  }

  has(src) { return this.images.has(src); }

  /**
   * @param {string} src dataURL / blob URL
   * @param {number} targetAspect ancho/alto del área a cubrir
   * @param {'cover'|'stretch'} fit
   */
  texture(src, targetAspect, fit = 'cover', region = null) {
    const img = this.images.get(src);
    if (!img) return null;
    const t = new THREE.Texture(img);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = this.aniso;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const imgAspect = img.naturalWidth / img.naturalHeight;
    if (fit === 'cover' && targetAspect) {
      if (imgAspect > targetAspect) {
        const rx = targetAspect / imgAspect; t.repeat.set(rx, 1); t.offset.set((1 - rx) / 2, 0);
      } else {
        const ry = imgAspect / targetAspect; t.repeat.set(1, ry); t.offset.set(0, (1 - ry) / 2);
      }
    }
    if (region) { // sub-ventana horizontal [u0,u1] de la textura ya ajustada
      const [u0, u1] = region;
      t.offset.x += t.repeat.x * u0;
      t.repeat.x *= (u1 - u0);
    }
    t.userData.disposable = true;
    t.needsUpdate = true;
    return t;
  }
}
