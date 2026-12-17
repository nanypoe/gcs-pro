import * as THREE from 'three';
import { woodTextures, concreteTextures, cuttingMatTexture, gradientBackground } from './textures.js';

/** Superficies / fondos. `bg` = degradado de fondo; `fog` = color de niebla del horizonte. */
export const SURFACES = {
  dark: { name: 'Acrílico negro', bg: ['#2c313c', '#07080b'], fog: '#0b0c10', swatch: '#14161b' },
  wood: { name: 'Madera', bg: ['#3a2a1d', '#0e0906'], fog: '#150e09', swatch: '#6a4429' },
  concrete: { name: 'Concreto', bg: ['#8a8d92', '#2e3035'], fog: '#3a3c41', swatch: '#767980' },
  mat: { name: 'Tapete de corte', bg: ['#262b33', '#08090c'], fog: '#0c0d11', swatch: '#17503a' },
  white: { name: 'Estudio blanco', bg: ['#ffffff', '#d7dbe2'], fog: '#e1e4ea', swatch: '#f1f3f6' },
  'chroma-green': { name: 'Chroma verde', chroma: '#00b140', swatch: '#00b140' },
  'chroma-blue': { name: 'Chroma azul', chroma: '#0047bb', swatch: '#0047bb' },
  transparent: { name: 'Transparente (OBS)', transparent: true, swatch: 'repeating-conic-gradient(#888 0% 25%, #ccc 0% 50%) 50% / 10px 10px' }
};

/**
 * Construye la superficie y devuelve { group, background, fog, shadowOnly }.
 */
export function buildSurface(id) {
  const S = SURFACES[id];
  const group = new THREE.Group();
  const out = { group, background: null, fog: null, alpha: false, shadowOnly: false };
  const floorGeo = new THREE.PlaneGeometry(700, 700);

  if (S.chroma || S.transparent) {
    const m = new THREE.Mesh(floorGeo, new THREE.ShadowMaterial({ opacity: 0.38, color: 0x000000 }));
    m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
    group.add(m);
    out.shadowOnly = true;
    if (S.chroma) out.background = new THREE.Color(S.chroma);
    else out.alpha = true;
    return out;
  }

  let floorMat;
  switch (id) {
    case 'wood': {
      const t = woodTextures();
      t.map.repeat.set(7, 7); t.bump.repeat.set(7, 7);
      floorMat = new THREE.MeshPhysicalMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 0.8, roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.4 });
      break;
    }
    case 'concrete': {
      const t = concreteTextures();
      t.map.repeat.set(9, 9); t.bump.repeat.set(9, 9);
      floorMat = new THREE.MeshStandardMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 1.2, roughness: 0.88, metalness: 0 });
      break;
    }
    case 'white':
      floorMat = new THREE.MeshStandardMaterial({ color: 0xeceef2, roughness: 0.55 });
      break;
    case 'mat':
      floorMat = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.8 });
      break;
    default: // dark acrylic
      floorMat = new THREE.MeshPhysicalMaterial({ color: 0x0a0c10, envMapIntensity: 0.5, roughness: 0.3, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.22, ior: 1.5 });
  }
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  if (id === 'mat') floor.position.y = -0.3;
  group.add(floor);

  if (id === 'mat') {
    const W = 110, D = 110 / 1.5;
    const top = new THREE.MeshStandardMaterial({ map: cuttingMatTexture(), roughness: 0.78 });
    const side = new THREE.MeshStandardMaterial({ color: 0x0f3a2a, roughness: 0.85 });
    const mat = new THREE.Mesh(new THREE.BoxGeometry(W, 0.3, D), [side, side, top, side, side, side]);
    mat.position.y = -0.15; mat.receiveShadow = true;
    group.add(mat);
  }

  out.background = gradientBackground(S.bg[0], S.bg[1]);
  out.fog = new THREE.Fog(new THREE.Color(S.fog), 120, 360);
  return out;
}
