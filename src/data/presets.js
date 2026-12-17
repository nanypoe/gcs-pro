/**
 * BASE DE DATOS DE CONSOLAS / FORMATOS
 * ------------------------------------
 * Cada preset es solo datos: el motor (src/products) genera la geometría 3D.
 * Dimensiones en centímetros. Valores marcados con ≈ son aproximados;
 * edítalos aquí o usa los controles del panel (color de caja).
 *
 * Para añadir una consola nueva: copia un preset parecido, cambia nombre,
 * medidas, colores y `theme` (usado para generar arte de demostración).
 */

// ---------- Formas de cartucho (polígonos normalizados -0.5..0.5) ----------
const RECT = [[-.5, .5], [.5, .5], [.5, -.5], [-.5, -.5]];
const SHAPES = {
  rect: RECT,
  snes: [[-.5, .5], [.5, .5], [.5, -.12], [.44, -.2], [.44, -.5], [-.44, -.5], [-.44, -.2], [-.5, -.12]],
  n64: [[-.5, .5], [.5, .5], [.5, -.22], [.42, -.3], [.42, -.5], [-.42, -.5], [-.42, -.3], [-.5, -.22]],
  genesis: [[-.5, .5], [.5, .5], [.5, -.3], [.465, -.5], [-.465, -.5], [-.5, -.3]],
  gb: [[-.5, .5], [.42, .5], [.5, .42], [.5, -.5], [-.5, -.5]],
  gba: [[-.5, .5], [.5, .5], [.5, -.5], [-.5, -.5]],
  card: [[-.5, .5], [.3, .5], [.5, .3], [.5, -.5], [-.5, -.5]],
  atari: [[-.5, .5], [.5, .5], [.5, -.2], [.4, -.5], [-.4, -.5], [-.5, -.2]],
  famicom: [[-.5, .5], [.5, .5], [.5, -.5], [-.5, -.5]]
};

// ---------- Cartuchos reutilizables ----------
const CARTS = {
  nes: { kind: 'cart', w: 12.0, h: 13.3, d: 2.0, shape: SHAPES.rect, color: 0x8b8d92, corner: 0.5,
    label: { w: 8.6, h: 7.4, x: 0, y: 0.08 }, ribs: [-.4, -.32, .32, .4].map((x) => ({ x, y: -.33, w: 0.2, h: 2.6 })),
    backLabel: { w: 8.6, h: 5.2, x: 0, y: 0.13 }, screws: [[-.33, .38], [.33, .38]], connector: { w: 9.4 } },
  snes: { kind: 'cart', w: 13.3, h: 8.6, d: 1.9, shape: SHAPES.snes, color: 0x9a9ca1, corner: 0.45,
    label: { w: 9.6, h: 6.0, x: 0, y: 0.06 }, backLabel: { w: 8.5, h: 4.5, x: 0, y: 0.06 }, screws: [[-.4, -.3], [.4, -.3]], connector: { w: 8.6 } },
  n64: { kind: 'cart', w: 11.7, h: 8.9, d: 2.0, shape: SHAPES.n64, color: 0x6b6e73, corner: 0.5,
    label: { w: 8.4, h: 5.8, x: 0, y: 0.08 }, backLabel: { w: 7.0, h: 4.0, x: 0, y: 0.0 }, screws: [[-.4, -.32], [.4, -.32]], connector: { w: 7.4 } },
  genesis: { kind: 'cart', w: 10.9, h: 9.4, d: 1.7, shape: SHAPES.genesis, color: 0x15161a, corner: 0.4,
    label: { w: 7.6, h: 5.4, x: 0, y: -0.02 }, ribs: [-.3, -.2, -.1, 0, .1, .2, .3].map((x) => ({ x, y: .44, w: 0.4, h: 0.55 })),
    backLabel: { w: 6.8, h: 4.2, x: 0, y: -0.02 }, screws: [[-.38, -.3], [.38, -.3]], connector: { w: 7.2 } },
  gb: { kind: 'cart', w: 5.8, h: 6.5, d: 0.9, shape: SHAPES.gb, color: 0x9d9fa4, corner: 0.25, bevel: 0.05,
    label: { w: 4.2, h: 3.9, x: 0, y: 0.1 }, backLabel: { w: 3.8, h: 2.6, x: 0, y: 0.05 }, connector: { w: 4.0, h: 0.4 } },
  gbc: { kind: 'cart', w: 5.8, h: 6.5, d: 0.9, shape: SHAPES.rect, color: 0x2c2d33, corner: 0.25, bevel: 0.05,
    label: { w: 4.2, h: 3.9, x: 0, y: 0.1 }, backLabel: { w: 3.8, h: 2.6, x: 0, y: 0.05 }, connector: { w: 4.0, h: 0.4 } },
  gba: { kind: 'cart', w: 6.5, h: 3.5, d: 0.8, shape: SHAPES.gba, color: 0x8e9096, corner: 0.2, bevel: 0.05,
    label: { w: 5.0, h: 2.3, x: 0, y: 0.06 }, backLabel: { w: 4.6, h: 1.8, x: 0, y: 0.0 }, connector: { w: 4.6, h: 0.35 } },
  ds: { kind: 'cart', w: 3.3, h: 3.5, d: 0.38, shape: SHAPES.card, color: 0x1b1c20, corner: 0.15, bevel: 0.03,
    label: { w: 2.5, h: 2.1, x: 0, y: 0.08 }, connector: { w: 2.1, h: 0.18 } },
  switch: { kind: 'cart', w: 2.1, h: 3.1, d: 0.3, shape: SHAPES.card, color: 0x1f2024, corner: 0.12, bevel: 0.025,
    label: { w: 1.7, h: 2.2, x: 0, y: 0.1 }, connector: { w: 1.5, h: 0.14 } },
  vita: { kind: 'cart', w: 2.2, h: 3.2, d: 0.3, shape: SHAPES.card, color: 0x16171b, corner: 0.12, bevel: 0.025,
    label: { w: 1.8, h: 2.3, x: 0, y: 0.1 }, connector: { w: 1.4, h: 0.14 } },
  umd: { kind: 'cart', w: 6.4, h: 6.3, d: 0.42, shape: SHAPES.rect, color: 0xb9bcc4, corner: 0.35, bevel: 0.05,
    label: { w: 5.2, h: 5.2, x: 0, y: 0 } },
  famicom: { kind: 'cart', w: 10.8, h: 6.9, d: 1.7, shape: SHAPES.famicom, color: 0xcfc9b8, corner: 0.3,
    label: { w: 7.8, h: 4.2, x: 0, y: 0.06 }, backLabel: { w: 7.0, h: 3.4, x: 0, y: 0 }, connector: { w: 7.0 } },
  atari: { kind: 'cart', w: 8.7, h: 7.9, d: 1.7, shape: SHAPES.atari, color: 0x17181b, corner: 0.35,
    label: { w: 6.0, h: 3.6, x: 0, y: -0.02 }, ribs: [-.32, -.22, -.12, -.02, .08, .18, .28].map((x) => ({ x, y: .41, w: 0.3, h: 0.9 })),
    backLabel: { w: 6.0, h: 3.0, x: 0, y: 0 }, connector: { w: 6.0, h: 0.5 } }
};

// ---------- Discos ----------
const DISC = { dia: 12, hole: 1.5, hubClear: 3.6, thick: 0.12 };

// ---------- Tamaños de estuche ----------
const DVD = { w: 13.5, h: 19.0, d: 1.45 };
const BD = { w: 13.5, h: 17.15, d: 1.4 };
const JEWEL = { w: 14.2, h: 12.45, d: 1.0 };

const caseDisc = (size, color, opt = {}) => ({
  kind: 'case', ...size, color, media: { type: 'disc', spec: { ...DISC, ...(opt.disc ?? {}) } }, ...opt.extra
});
const jewel = (trayColor, opt = {}) => ({
  kind: 'case', ...JEWEL, color: 0xd9dde4, trayColor, lid: 'clear', clearOpacity: 0.16, rim: 0.5, frame: 0.5, wall: 0.1, radius: 0.12,
  hub: { x: 0.6, y: 0 }, hubColor: 0x14161a, media: { type: 'disc', spec: { ...DISC, ...(opt.disc ?? {}) } }, ...opt.extra
});

export const PRESETS = [
  // ===================== SONY =====================
  { id: 'ps1', brand: 'Sony', name: 'PlayStation 1 (Jewel Case CD)', note: 'CD jewel 142 × 124 mm',
    spec: jewel(0x0b0b0d, { disc: { labelColor: 0x2a2c33, mirror: 0xd6d9e0 } }),
    theme: { c1: '#2b2b30', c2: '#0a0a0c', accent: '#e60012', banner: '#0a0a0a', platform: 'PlayStation', style: 'ps1' } },
  { id: 'ps2', brand: 'Sony', name: 'PlayStation 2 (DVD Case)', note: 'DVD 135 × 190 mm',
    spec: caseDisc(DVD, 0x0c0e14, { disc: { labelColor: 0x1a3f9e } }),
    theme: { c1: '#13235c', c2: '#050818', accent: '#2f8bff', banner: '#07091c', platform: 'PlayStation 2', style: 'ps' } },
  { id: 'ps3', brand: 'Sony', name: 'PlayStation 3 (Blu-ray Case)', note: 'Blu-ray 135 × 171 mm',
    spec: caseDisc(BD, 0x0b0c0f, { disc: { labelColor: 0x14161c } }),
    theme: { c1: '#222831', c2: '#050608', accent: '#d9dee8', banner: '#0a0b0d', platform: 'PLAYSTATION 3', style: 'ps' } },
  { id: 'ps4', brand: 'Sony', name: 'PlayStation 4 (Blu-ray Case)', note: 'Blu-ray 135 × 171 mm · azul PS',
    spec: caseDisc(BD, 0x0a3fa8, { disc: { labelColor: 0x1450c8 } }),
    theme: { c1: '#0f3f9c', c2: '#05163f', accent: '#ffffff', banner: '#0a3fa8', platform: 'PlayStation 4', style: 'ps' } },
  { id: 'ps5', brand: 'Sony', name: 'PlayStation 5 (Blu-ray Case)', note: 'Blu-ray UHD 135 × 171 mm · ajusta el color si hace falta',
    spec: caseDisc(BD, 0x1747bd, { disc: { labelColor: 0xeeeeee } }),
    theme: { c1: '#1b57d6', c2: '#071a52', accent: '#ffffff', banner: '#1747bd', platform: 'PlayStation 5', style: 'ps' } },
  { id: 'psp', brand: 'Sony', name: 'PSP (UMD Case)', note: 'Estuche UMD ≈ 107 × 180 mm',
    spec: { kind: 'case', w: 10.8, h: 17.9, d: 1.45, color: 0x0e1014, media: { type: 'umd', cart: CARTS.umd, pocket: { w: 6.9, h: 6.8, x: 0.1, y: 0.2 } }, mediaPull: { z: 8 } },
    theme: { c1: '#1d2430', c2: '#07090d', accent: '#6bd5ff', banner: '#0a0c10', platform: 'PSP', style: 'ps' } },
  { id: 'vita', brand: 'Sony', name: 'PS Vita (Estuche + Tarjeta)', note: 'Estuche ≈ 106 × 170 mm',
    spec: { kind: 'case', w: 10.6, h: 17.0, d: 1.4, color: 0x0e1b3a, media: { type: 'cart', cart: CARTS.vita, pocket: { w: 3.0, h: 4.0, x: 0, y: -3.4 } }, mediaPull: { z: 8 } },
    theme: { c1: '#193a86', c2: '#06122e', accent: '#7fd0ff', banner: '#0e1b3a', platform: 'PS Vita', style: 'ps' } },

  // ===================== MICROSOFT =====================
  { id: 'xbox', brand: 'Microsoft', name: 'Xbox (DVD Case)', note: 'DVD 135 × 190 mm',
    spec: caseDisc(DVD, 0x0e1410, { disc: { labelColor: 0x1d7a2a } }),
    theme: { c1: '#1b5e20', c2: '#061208', accent: '#9bf00b', banner: '#0a0f0b', platform: 'XBOX', style: 'xbox' } },
  { id: 'x360', brand: 'Microsoft', name: 'Xbox 360 (DVD Case verde)', note: 'DVD 135 × 190 mm · verde',
    spec: caseDisc(DVD, 0x2c8a2a, { disc: { labelColor: 0x9bf00b } }),
    theme: { c1: '#2e7d32', c2: '#08200b', accent: '#c6ff3d', banner: '#2c8a2a', platform: 'XBOX 360', style: 'xbox' } },
  { id: 'xone', brand: 'Microsoft', name: 'Xbox One (Blu-ray Case)', note: 'Blu-ray 135 × 171 mm',
    spec: caseDisc(BD, 0x0a0d0b, { disc: { labelColor: 0x1d1f22 }, extra: { hubColor: 0x1a3d1a } }),
    theme: { c1: '#1c2a1c', c2: '#050805', accent: '#52b043', banner: '#0a0d0b', platform: 'XBOX ONE', style: 'xbox' } },
  { id: 'xsx', brand: 'Microsoft', name: 'Xbox Series X|S (UHD Case)', note: 'Blu-ray UHD 135 × 171 mm',
    spec: caseDisc(BD, 0x0a0c0a, { disc: { labelColor: 0x111214 }, extra: { hubColor: 0x25a31f } }),
    theme: { c1: '#16241a', c2: '#040604', accent: '#7ddb2e', banner: '#0a0c0a', platform: 'XBOX SERIES X|S', style: 'xbox' } },

  // ===================== NINTENDO — SOBREMESA =====================
  { id: 'nes', brand: 'Nintendo', name: 'NES (Caja + Cartucho)', note: 'Cartucho 120 × 133 mm (verificado) · caja ≈ 20 × 14.5 cm',
    spec: { kind: 'box', w: 20.0, h: 14.5, d: 4.8, edgeColor: 0x2b2b2e, media: { cart: CARTS.nes, pocket: { w: 12.4, h: 13.7, x: 3.4, y: 0 } },
      manual: { w: 6.8, h: 12.4, x: -6.4, y: 0 } },
    theme: { c1: '#9aa0a8', c2: '#23262b', accent: '#d52b1e', banner: '#d52b1e', platform: 'NES', style: 'nintendo' } },
  { id: 'famicom', brand: 'Nintendo', name: 'Famicom (Cartucho)', note: '108 × 69 mm (verificado)',
    spec: CARTS.famicom, theme: { c1: '#d0cab8', c2: '#8d8774', accent: '#c4161c', banner: '#c4161c', platform: 'FAMICOM', style: 'nintendo' } },
  { id: 'snes', brand: 'Nintendo', name: 'SNES (Caja + Cartucho)', note: 'Caja ≈ 20 × 14 cm',
    spec: { kind: 'box', w: 20.3, h: 14.0, d: 4.4, edgeColor: 0x2b2b30, media: { cart: CARTS.snes, pocket: { w: 13.9, h: 9.2, x: 2.7, y: -1.9 } },
      manual: { w: 17.6, h: 12.6, x: 0, y: 0 } },
    theme: { c1: '#b9bec9', c2: '#454a57', accent: '#6a3fa0', banner: '#3a3f4c', platform: 'Super Nintendo', style: 'nintendo' } },
  { id: 'n64', brand: 'Nintendo', name: 'Nintendo 64 (Caja + Cartucho)', note: 'Cartucho 117 × 89 mm (verificado) · caja ≈ 19 × 13.7 cm',
    spec: { kind: 'box', w: 19.0, h: 13.7, d: 4.6, edgeColor: 0x2a2a2d, media: { cart: CARTS.n64, pocket: { w: 12.3, h: 9.5, x: 2.6, y: -1.8 } },
      manual: { w: 16.8, h: 12.2, x: 0, y: 0 } },
    theme: { c1: '#1a3a8a', c2: '#06122e', accent: '#ffcf00', banner: '#d1181f', platform: 'NINTENDO 64', style: 'nintendo' } },
  { id: 'gc', brand: 'Nintendo', name: 'GameCube (Estuche + Mini DVD)', note: 'Estuche tipo DVD · mini disco 80 mm',
    spec: caseDisc(DVD, 0x15151c, { disc: { dia: 8, hole: 1.5, hubClear: 2.8, labelColor: 0x5a4bb5 } }),
    theme: { c1: '#4c3d9c', c2: '#150f38', accent: '#c9c2ff', banner: '#2c2470', platform: 'NINTENDO GAMECUBE', style: 'nintendo' } },
  { id: 'wii', brand: 'Nintendo', name: 'Wii (DVD Case blanco)', note: 'DVD 135 × 190 mm',
    spec: caseDisc(DVD, 0xe9ebee, { disc: { labelColor: 0xf2f2f4 }, extra: { hubColor: 0xc9ccd2 } }),
    theme: { c1: '#f4f6f9', c2: '#c5ccd6', accent: '#3aa7e6', banner: '#e9ebee', platform: 'Wii', style: 'wii' } },
  { id: 'wiiu', brand: 'Nintendo', name: 'Wii U (Estuche azul)', note: 'Estuche ≈ 135 × 171 mm',
    spec: caseDisc(BD, 0x1aa3dc, { disc: { labelColor: 0x1aa3dc } }),
    theme: { c1: '#17a6e0', c2: '#064a69', accent: '#ffffff', banner: '#1aa3dc', platform: 'Wii U', style: 'nintendo' } },
  { id: 'switch', brand: 'Nintendo', name: 'Nintendo Switch (Estuche + Tarjeta)', note: 'Estuche ≈ 104 × 170 mm · tarjeta 21 × 31 mm',
    spec: { kind: 'case', w: 10.4, h: 17.0, d: 1.4, color: 0x17181c, hub: null,
      media: { type: 'cart', cart: CARTS.switch, pocket: { w: 3.0, h: 4.2, x: 0.8, y: -3.6 } }, mediaPull: { z: 9 } },
    theme: { c1: '#d6232a', c2: '#5c070b', accent: '#ffffff', banner: '#e60012', platform: 'Nintendo Switch', style: 'nintendo' } },
  { id: 'switch2', brand: 'Nintendo', name: 'Nintendo Switch 2 (Estuche + Tarjeta)', note: 'Mismo formato que Switch ≈ · ajusta el color de la caja',
    spec: { kind: 'case', w: 10.4, h: 17.0, d: 1.4, color: 0x1b1c20, hub: null,
      media: { type: 'cart', cart: { ...CARTS.switch, color: 0x2a2b30 }, pocket: { w: 3.0, h: 4.2, x: 0.8, y: -3.6 } }, mediaPull: { z: 9 } },
    theme: { c1: '#2a2f38', c2: '#07080b', accent: '#ff4f4f', banner: '#e60012', platform: 'Nintendo Switch 2', style: 'nintendo' } },

  // ===================== NINTENDO — PORTÁTIL =====================
  { id: 'gb', brand: 'Nintendo', name: 'Game Boy (Cartucho)', note: '58 × 65 mm (verificado)',
    spec: CARTS.gb, theme: { c1: '#9aa09a', c2: '#4b504b', accent: '#2a3a8c', banner: '#2a3a8c', platform: 'GAME BOY', style: 'nintendo' } },
  { id: 'gbc', brand: 'Nintendo', name: 'Game Boy Color (Cartucho)', note: 'Mismo formato que GB, sin muesca',
    spec: CARTS.gbc, theme: { c1: '#2d2f38', c2: '#0b0c10', accent: '#b34aff', banner: '#2d2f38', platform: 'GAME BOY COLOR', style: 'nintendo' } },
  { id: 'gba', brand: 'Nintendo', name: 'Game Boy Advance (Cartucho)', note: '65 × 35 mm (verificado)',
    spec: CARTS.gba, theme: { c1: '#5a4ab8', c2: '#1a1442', accent: '#ffffff', banner: '#3d3290', platform: 'GAME BOY ADVANCE', style: 'nintendo' } },
  { id: 'ds', brand: 'Nintendo', name: 'DS / 3DS (Estuche + Tarjeta)', note: 'Estuche ≈ 104 × 135 mm · tarjeta 33 × 35 mm',
    spec: { kind: 'case', w: 10.4, h: 13.5, d: 1.35, color: 0x16181d, hub: null,
      media: { type: 'cart', cart: CARTS.ds, pocket: { w: 3.8, h: 4.0, x: 0.6, y: -2.6 } }, mediaPull: { z: 8 } },
    theme: { c1: '#2a63d6', c2: '#0a1c4d', accent: '#ffffff', banner: '#0a1c4d', platform: 'Nintendo DS', style: 'nintendo' } },

  // ===================== SEGA =====================
  { id: 'md', brand: 'Sega', name: 'Genesis / Mega Drive (Estuche + Cartucho)', note: 'Estuche tipo clamshell ≈ 13.4 × 19 cm',
    spec: { kind: 'case', w: 13.4, h: 19.0, d: 2.5, color: 0x101114, hub: null, rim: 0.4,
      media: { type: 'cart', cart: CARTS.genesis, pocket: { w: 11.3, h: 9.8, x: 0.1, y: -2.8 } }, mediaPull: { z: 10 } },
    theme: { c1: '#1a1c25', c2: '#050507', accent: '#2d8cff', banner: '#0a0a0e', platform: 'GENESIS', style: 'sega' } },
  { id: 'saturn', brand: 'Sega', name: 'Saturn (Jewel Case)', note: 'CD jewel 142 × 124 mm',
    spec: jewel(0x08090c, { disc: { labelColor: 0x2b2d35 } }),
    theme: { c1: '#1e2a46', c2: '#070a14', accent: '#ff9f1c', banner: '#0a0c14', platform: 'SEGA SATURN', style: 'sega' } },
  { id: 'dc', brand: 'Sega', name: 'Dreamcast (Jewel Case + GD-ROM)', note: 'Jewel ≈ 142 × 124 mm · GD-ROM 120 mm',
    spec: jewel(0x101e3a, { disc: { labelColor: 0xf1f1f1 } }),
    theme: { c1: '#f2f4f8', c2: '#bcc6d8', accent: '#ff6a00', banner: '#ff6a00', platform: 'Dreamcast', style: 'wii' } },

  // ===================== ATARI / OTROS =====================
  { id: 'a2600', brand: 'Atari', name: 'Atari 2600 (Cartucho)', note: '≈ 87 × 79 mm',
    spec: CARTS.atari, theme: { c1: '#3a2a1a', c2: '#0e0905', accent: '#e8a32a', banner: '#2a1c10', platform: 'ATARI 2600', style: 'sega' } },

  // ===================== PERSONALIZADO =====================
  { id: 'custom', brand: 'Personalizado', name: 'Estuche genérico (DVD)', note: 'Plantilla base para nuevos formatos',
    spec: caseDisc(DVD, 0x15181e), theme: { c1: '#27303f', c2: '#090b10', accent: '#4cc2ff', banner: '#0b0e14', platform: 'GAME', style: 'ps' } }
];

export const PRESET_MAP = Object.fromEntries(PRESETS.map((p) => [p.id, p]));

export const BRANDS = [...new Set(PRESETS.map((p) => p.brand))];

/** Slots de imagen aceptados por un preset. */
export function getSlots(spec) {
  const slots = [];
  const cartLike = spec.kind === 'cart';
  const hasCase = spec.kind === 'case' || spec.kind === 'box';
  if (hasCase) {
    slots.push({ id: 'cover', label: 'Portada (frente)', required: true });
    slots.push({ id: 'back', label: 'Contraportada' });
    slots.push({ id: 'spine', label: 'Lomo' });
    slots.push({ id: 'manual', label: 'Manual / Inserto interior' });
  }
  const mType = spec.media?.type;
  if (spec.kind === 'disc' || mType === 'disc') slots.push({ id: 'media', label: 'Disco (cara impresa)' });
  else if (cartLike || mType === 'cart' || mType === 'umd' || spec.kind === 'box') slots.push({ id: 'media', label: mType === 'umd' ? 'UMD (etiqueta)' : 'Cartucho (etiqueta frontal)' });
  const cart = cartLike ? spec : spec.media?.cart;
  if (cart?.backLabel) slots.push({ id: 'backLabel', label: 'Cartucho (etiqueta trasera)' });
  return slots;
}

/** Relación de aspecto de cada slot para generar arte de demostración. */
export function slotAspects(spec) {
  const cart = spec.kind === 'cart' ? spec : spec.media?.cart;
  const frame = spec.frame ?? 0.3;
  const out = {};
  if (spec.kind === 'case') {
    out.cover = (spec.w - frame * 2) / (spec.h - frame * 2);
    out.back = (spec.w - 0.5) / (spec.h - 0.5);
    out.spine = Math.max(0.3, spec.d - 0.14) / (spec.h - 0.5);
    out.manual = (spec.w - 1.15) / (spec.h - 1.15);
  } else if (spec.kind === 'box') {
    out.cover = (spec.w - 0.1) / (spec.h - 0.1);
    out.back = out.cover;
    out.spine = spec.d / (spec.h - 0.1);
    out.manual = (spec.manual?.w ?? spec.w * 0.42) / (spec.manual?.h ?? spec.h * 0.8);
  }
  if (cart?.label) out.media = spec.media?.type === 'umd' || cart === spec ? cart.label.w / cart.label.h : cart.label.w / cart.label.h;
  if (cart?.backLabel) out.backLabel = cart.backLabel.w / cart.backLabel.h;
  if (spec.kind === 'disc' || spec.media?.type === 'disc') out.media = 1;
  return out;
}
