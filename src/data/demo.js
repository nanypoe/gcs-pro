import { getSlots, slotAspects } from './presets.js';
import { rng } from '../core/rng.js';

const TITLES = ['AETHER CHRONICLES', 'NEON DRIFTERS', 'IRON HORIZON', 'PIXEL QUEST', 'STARFALL LEGACY', 'TURBO RALLY'];

function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function hero(ctx, W, H, th, seed) {
  const r = rng(seed);
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, th.c1); g.addColorStop(1, th.c2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // rayos / formas
  ctx.save();
  ctx.globalAlpha = 0.16; ctx.fillStyle = th.accent;
  for (let i = 0; i < 9; i++) {
    const x = r() * W, w = 30 + r() * 120;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w - W * 0.5, H); ctx.lineTo(x - W * 0.5, H); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const cx = W * 0.5, cy = H * 0.46;
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = th.accent; ctx.globalAlpha = 0.5 - i * 0.07; ctx.lineWidth = 4 + i;
    ctx.beginPath(); ctx.arc(cx, cy, Math.min(W, H) * (0.12 + i * 0.065), 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * 0.2);
  rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.4, th.accent); rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(cx, cy, Math.min(W, H) * 0.2, 0, Math.PI * 2); ctx.fill();
}

function drawCover(W, H, th, title, region, seed) {
  const c = cv(W, H), ctx = c.getContext('2d');
  hero(ctx, W, H, th, seed);
  const bh = H * 0.085;
  ctx.fillStyle = th.banner; ctx.fillRect(0, 0, W, bh);
  ctx.fillStyle = th.accent; ctx.fillRect(0, bh, W, Math.max(3, H * 0.006));
  const light = th.style === 'wii' || th.banner === '#e9ebee';
  ctx.fillStyle = light ? '#222' : '#fff';
  ctx.font = `800 italic ${Math.round(bh * 0.5)}px sans-serif`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(th.platform, W * 0.05, bh / 2);
  // título
  ctx.textAlign = 'center';
  const parts = title.split(' ');
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18;
  ctx.fillStyle = '#fff';
  ctx.font = `900 ${Math.round(W * 0.115)}px sans-serif`;
  ctx.fillText(parts[0], W / 2, H * 0.72);
  ctx.fillStyle = th.accent;
  ctx.font = `800 ${Math.round(W * 0.075)}px sans-serif`;
  ctx.fillText(parts.slice(1).join(' '), W / 2, H * 0.79);
  ctx.shadowBlur = 0;
  // pie
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, H * 0.92, W, H * 0.08);
  ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(H * 0.026)}px sans-serif`;
  ctx.textAlign = 'left'; ctx.fillText(region, W * 0.05, H * 0.96);
  ctx.textAlign = 'right'; ctx.fillText('DEMO SHOWCASE EDITION', W * 0.95, H * 0.96);
  // rating
  const rs = Math.round(H * 0.075);
  ctx.fillStyle = '#111'; ctx.fillRect(W * 0.05, H * 0.92 - rs - 8, rs * 0.8, rs);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `900 ${Math.round(rs * 0.6)}px sans-serif`;
  ctx.fillText('T', W * 0.05 + rs * 0.4, H * 0.92 - rs / 2 - 8);
  return c.toDataURL('image/jpeg', 0.92);
}

function drawBack(W, H, th, title, region, seed) {
  const c = cv(W, H), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, th.c2); g.addColorStop(1, '#050608');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = th.banner; ctx.fillRect(0, 0, W, H * 0.07);
  ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.round(H * 0.03)}px sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(th.platform, W * 0.05, H * 0.035);
  ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.round(W * 0.06)}px sans-serif`; ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, W * 0.06, H * 0.14);
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = `${Math.round(W * 0.028)}px sans-serif`;
  const lines = ['Explora mundos enormes y descubre secretos', 'Modo cooperativo local y en línea', 'Soporta salida de video de alta definición', 'Guarda tu progreso automáticamente'];
  lines.forEach((l, i) => ctx.fillText('•  ' + l, W * 0.06, H * (0.2 + i * 0.045)));
  const shotW = (W - W * 0.18) / 2, shotH = H * 0.2;
  for (let i = 0; i < 2; i++) {
    const x = W * 0.06 + i * (shotW + W * 0.06);
    const gg = ctx.createLinearGradient(x, H * 0.42, x + shotW, H * 0.42 + shotH);
    gg.addColorStop(0, th.c1); gg.addColorStop(1, th.accent);
    ctx.fillStyle = gg; ctx.fillRect(x, H * 0.42, shotW, shotH);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(x, H * 0.42, shotW, shotH);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.font = `${Math.round(W * 0.022)}px sans-serif`;
  ctx.fillText('Región: ' + region + ' · Imágenes ilustrativas de demostración', W * 0.06, H * 0.7);
  // código de barras
  ctx.fillStyle = '#fff'; ctx.fillRect(W * 0.06, H * 0.84, W * 0.34, H * 0.1);
  ctx.fillStyle = '#000';
  for (let x = W * 0.07; x < W * 0.39; x += 6) ctx.fillRect(x, H * 0.85, (x * 7) % 11 < 4 ? 4 : 2, H * 0.08);
  return c.toDataURL('image/jpeg', 0.92);
}

function drawSpine(W, H, th, title) {
  const c = cv(W, H), ctx = c.getContext('2d');
  ctx.fillStyle = th.banner; ctx.fillRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, th.c1); g.addColorStop(1, th.c2);
  ctx.fillStyle = g; ctx.fillRect(0, H * 0.085, W, H * 0.915);
  ctx.fillStyle = th.accent; ctx.fillRect(0, H * 0.085, W, Math.max(2, H * 0.006));
  ctx.save(); ctx.translate(W / 2, H * 0.5); ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.round(W * 0.55)}px sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(title, 0, 0);
  ctx.restore();
  return c.toDataURL('image/png');
}

function drawManual(W, H, th, title) {
  const c = cv(W, H), ctx = c.getContext('2d');
  ctx.fillStyle = '#f6f4ee'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = th.banner; ctx.fillRect(0, 0, W, H * 0.12);
  ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.round(H * 0.045)}px sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('MANUAL DE INSTRUCCIONES', W * 0.06, H * 0.06);
  ctx.fillStyle = '#d9d6cc'; ctx.fillRect(W * 0.06, H * 0.17, W * 0.88, H * 0.5);
  ctx.strokeStyle = th.accent; ctx.lineWidth = 6; ctx.beginPath();
  ctx.moveTo(W * 0.12, H * 0.6); ctx.bezierCurveTo(W * 0.3, H * 0.3, W * 0.55, H * 0.55, W * 0.88, H * 0.25); ctx.stroke();
  ctx.fillStyle = '#222'; ctx.font = `700 ${Math.round(H * 0.035)}px sans-serif`; ctx.textBaseline = 'alphabetic';
  ctx.fillText('MAPA · ' + title, W * 0.06, H * 0.74);
  ctx.fillStyle = '#777';
  for (let i = 0; i < 5; i++) ctx.fillRect(W * 0.06, H * (0.78 + i * 0.04), W * (0.88 - (i % 3) * 0.14), H * 0.012);
  return c.toDataURL('image/jpeg', 0.9);
}

function drawDiscLabel(S, th, title, mini) {
  const c = cv(S, S), ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(S / 2, S / 2, S * 0.1, S / 2, S / 2, S / 2);
  g.addColorStop(0, th.accent); g.addColorStop(0.35, th.c1); g.addColorStop(1, th.c2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.46, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `800 ${Math.round(S * 0.062)}px sans-serif`;
  ctx.fillText(title, S / 2, S * 0.22);
  ctx.font = `700 ${Math.round(S * 0.05)}px sans-serif`;
  ctx.fillText(th.platform, S / 2, S * 0.8);
  return c.toDataURL('image/jpeg', 0.92);
}

function drawCartLabel(W, H, th, title, region, seed) {
  const c = cv(W, H), ctx = c.getContext('2d');
  hero(ctx, W, H, th, seed + 3);
  ctx.fillStyle = th.banner; ctx.fillRect(0, 0, W, H * 0.16);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = `800 ${Math.round(H * 0.095)}px sans-serif`;
  ctx.fillText(th.platform, W * 0.05, H * 0.08);
  ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 10;
  const parts = title.split(' ');
  ctx.font = `900 ${Math.round(Math.min(H * 0.17, W * 0.12))}px sans-serif`; ctx.fillText(parts[0], W / 2, H * 0.66);
  ctx.fillStyle = th.accent; ctx.font = `800 ${Math.round(Math.min(H * 0.11, W * 0.08))}px sans-serif`; ctx.fillText(parts.slice(1).join(' '), W / 2, H * 0.82);
  ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = `700 ${Math.round(H * 0.06)}px sans-serif`;
  ctx.textAlign = 'right'; ctx.fillText(region, W * 0.96, H * 0.95);
  return c.toDataURL('image/jpeg', 0.92);
}

/** Genera un set de imágenes de demostración para un preset. */
export function generateDemo(preset, { region = 'NTSC-U', titleIndex = 0 } = {}) {
  const spec = preset.spec, th = preset.theme;
  const title = TITLES[titleIndex % TITLES.length];
  const slots = getSlots(spec), asp = slotAspects(spec);
  const seed = (preset.id.length * 97 + titleIndex * 13) | 0;
  const out = {};
  slots.forEach(({ id }) => {
    const a = asp[id] ?? 1;
    switch (id) {
      case 'cover': { const W = a >= 1 ? 1100 : 900; out.cover = drawCover(W, Math.round(W / a), th, title, region, seed); break; }
      case 'back': { const W = 900; out.back = drawBack(W, Math.round(W / a), th, title, region, seed); break; }
      case 'spine': { const H = 1100; out.spine = drawSpine(Math.max(30, Math.round(H * a)), H, th, title); break; }
      case 'manual': { const W = 800; out.manual = drawManual(W, Math.round(W / a), th, title); break; }
      case 'media': {
        const cart = spec.kind === 'cart' ? spec : spec.media?.cart;
        if (spec.kind === 'disc' || spec.media?.type === 'disc') out.media = drawDiscLabel(900, th, title, false);
        else { const W = 800; out.media = drawCartLabel(W, Math.round(W / a), th, title, region, seed); }
        break;
      }
      case 'backLabel': { const W = 640; out.backLabel = drawCartLabel(W, Math.round(W / a), { ...th, banner: '#222' }, title, region, seed + 9); break; }
      default: break;
    }
  });
  return out;
}

export const REGIONS = ['NTSC-U', 'PAL', 'NTSC-J', 'NTSC-K', 'Edición Coleccionista'];
