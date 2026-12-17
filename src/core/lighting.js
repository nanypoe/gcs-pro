import * as THREE from 'three';
import { windowTexture } from './textures.js';

/**
 * Presets de iluminación. Cada preset describe un "estudio" HDR hecho de
 * paneles emisivos (softboxes) que se reflejan en el plástico, más una luz
 * direccional que proyecta las sombras.
 * pos = dirección desde el objeto (x derecha, y arriba, z hacia cámara).
 */
export const LIGHTING = {
  studio: {
    name: 'Estudio (softbox)', exposure: 1.0, dome: [0.07, 0.025, '#b8c4d8'],
    panels: [
      { pos: [-45, 52, 58], size: [52, 62], color: '#ffffff', i: 6.0 },
      { pos: [68, 18, 38], size: [16, 74], color: '#d4e3ff', i: 3.4 },
      { pos: [0, 82, -8], size: [96, 42], color: '#ffffff', i: 2.6 },
      { pos: [-72, 24, -42], size: [12, 78], color: '#ffe8cc', i: 4.2 },
      { pos: [30, 42, -70], size: [64, 12], color: '#ffffff', i: 3.0 }
    ],
    key: { dir: [-45, 62, 58], color: '#fff6ea', i: 1.5 }
  },
  window: {
    name: 'Ventana natural', exposure: 1.05, dome: [0.1, 0.03, '#b7c8e6'],
    panels: [
      { pos: [-62, 34, 42], size: [62, 74], color: '#fff0da', i: 8.0, window: true },
      { pos: [52, 12, 52], size: [54, 44], color: '#dfe8f6', i: 0.9 },
      { pos: [0, 80, 10], size: [80, 50], color: '#f5f7ff', i: 0.8 }
    ],
    key: { dir: [-62, 40, 44], color: '#fff0dc', i: 1.9 }
  },
  dramatic: {
    name: 'Dramático (contraluz)', exposure: 1.1, dome: [0.012, 0.004, '#8090b0'],
    panels: [
      { pos: [-64, 32, -34], size: [10, 94], color: '#ffffff', i: 11 },
      { pos: [62, 44, 42], size: [22, 26], color: '#ffd9b0', i: 2.6 },
      { pos: [10, 60, -60], size: [50, 10], color: '#cfe0ff', i: 5 }
    ],
    key: { dir: [62, 44, 42], color: '#ffe2c0', i: 1.3 }
  },
  neon: {
    name: 'Neón gamer', exposure: 1.0, dome: [0.02, 0.006, '#4a3a8a'],
    panels: [
      { pos: [-62, 20, 34], size: [14, 92], color: '#ff2d95', i: 7.0 },
      { pos: [62, 26, 36], size: [14, 92], color: '#19d3ff', i: 7.0 },
      { pos: [0, 82, 0], size: [64, 32], color: '#7a5cff', i: 1.8 },
      { pos: [0, 10, 76], size: [64, 30], color: '#ffffff', i: 0.7 }
    ],
    key: { dir: [-40, 58, 62], color: '#ffd8f4', i: 0.9 }
  },
  ring: {
    name: 'Ring light', exposure: 1.0, dome: [0.05, 0.02, '#b0bcd0'],
    panels: [
      { pos: [0, 9, 72], size: [24, 24], color: '#ffffff', i: 10, ring: true },
      { pos: [0, 78, 8], size: [84, 52], color: '#ffffff', i: 1.4 },
      { pos: [-70, 20, -30], size: [14, 70], color: '#dfe8ff', i: 2.2 }
    ],
    key: { dir: [0, 26, 74], color: '#fff8f0', i: 1.4 }
  },
  flat: {
    name: 'Plano (color fiel)', exposure: 1.0, dome: [0.9, 0.6, '#ffffff'],
    panels: [
      { pos: [0, 84, 42], size: [130, 120], color: '#ffffff', i: 2.2 },
      { pos: [0, 5, 80], size: [120, 60], color: '#ffffff', i: 0.8 }
    ],
    key: { dir: [-20, 80, 50], color: '#ffffff', i: 0.7 }
  }
};

const envCache = new Map();

export function buildEnvironment(renderer, id) {
  if (envCache.has(id)) return envCache.get(id);
  const L = LIGHTING[id];
  const sc = new THREE.Scene();

  // Domo con degradado vertical
  const geo = new THREE.SphereGeometry(100, 32, 16);
  const col = [];
  const top = new THREE.Color(L.dome[2]).multiplyScalar(L.dome[0]);
  const bot = new THREE.Color(L.dome[2]).multiplyScalar(L.dome[1]);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) / 100 + 1) / 2;
    const c = bot.clone().lerp(top, t);
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  sc.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));

  L.panels.forEach((pn) => {
    const dir = new THREE.Vector3(...pn.pos).normalize().multiplyScalar(70);
    const c = new THREE.Color(pn.color).multiplyScalar(pn.i);
    let g;
    if (pn.ring) g = new THREE.RingGeometry(pn.size[0] * 0.62, pn.size[0], 64);
    else g = new THREE.PlaneGeometry(pn.size[0], pn.size[1]);
    const mat = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
    if (pn.window) mat.map = windowTexture();
    const m = new THREE.Mesh(g, mat);
    m.position.copy(dir);
    m.lookAt(0, 0, 0);
    sc.add(m);
  });

  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(sc, 0.025, 0.1, 300);
  pm.dispose();
  sc.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  envCache.set(id, rt.texture);
  return rt.texture;
}
