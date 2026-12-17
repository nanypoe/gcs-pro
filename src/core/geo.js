import * as THREE from 'three';

/** Rectángulo con esquinas redondeadas (centrado en 0,0). */
export function roundedRectShape(w, h, r) {
  r = Math.max(0.0001, Math.min(r, w / 2 - 0.001, h / 2 - 0.001));
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** Placa con bisel suave (grosor total = t, centrada en z). */
export function plateGeo(w, h, t, r = 0.25, bevel = 0.04) {
  bevel = Math.min(bevel, t / 2 - 0.001);
  const g = new THREE.ExtrudeGeometry(roundedRectShape(w - 2 * bevel, h - 2 * bevel, Math.max(0.01, r - bevel)), {
    depth: Math.max(0.001, t - 2 * bevel),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 10
  });
  g.translate(0, 0, -(t - 2 * bevel) / 2);
  return g;
}

/** Marco hueco (rectángulo con agujero), grosor t en z, centrado. */
export function frameGeo(w, h, border, t, r = 0.2) {
  const s = roundedRectShape(w, h, r);
  const hole = new THREE.Path();
  const iw = w - 2 * border, ih = h - 2 * border, ir = Math.max(0.02, r - border * 0.5);
  const x = -iw / 2, y = -ih / 2;
  hole.moveTo(x + ir, y);
  hole.lineTo(x + iw - ir, y);
  hole.absarc(x + iw - ir, y + ir, ir, -Math.PI / 2, 0, false);
  hole.lineTo(x + iw, y + ih - ir);
  hole.absarc(x + iw - ir, y + ih - ir, ir, 0, Math.PI / 2, false);
  hole.lineTo(x + ir, y + ih);
  hole.absarc(x + ir, y + ih - ir, ir, Math.PI / 2, Math.PI, false);
  hole.lineTo(x, y + ir);
  hole.absarc(x + ir, y + ir, ir, Math.PI, Math.PI * 1.5, false);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 8 });
  g.translate(0, 0, -t / 2);
  return g;
}

/** Polígono con esquinas redondeadas a partir de una lista de puntos [x,y]. */
export function roundedPolyShape(points, r = 0.3) {
  const s = new THREE.Shape();
  const n = points.length;
  const P = points.map((p) => new THREE.Vector2(p[0], p[1]));
  for (let i = 0; i < n; i++) {
    const prev = P[(i + n - 1) % n], cur = P[i], next = P[(i + 1) % n];
    const v1 = prev.clone().sub(cur), v2 = next.clone().sub(cur);
    const rr = Math.min(r, v1.length() / 2.1, v2.length() / 2.1);
    const a = cur.clone().add(v1.normalize().multiplyScalar(rr));
    const b = cur.clone().add(v2.normalize().multiplyScalar(rr));
    if (i === 0) s.moveTo(a.x, a.y); else s.lineTo(a.x, a.y);
    s.quadraticCurveTo(cur.x, cur.y, b.x, b.y);
  }
  s.closePath();
  return s;
}

/** Extrusión con bisel centrada en z=0 (grosor total = t). */
export function extrudeShape(shape, t, bevel = 0.06) {
  bevel = Math.min(bevel, t / 2 - 0.001);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.001, t - 2 * bevel),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 8
  });
  g.translate(0, 0, -(t - 2 * bevel) / 2);
  return g;
}

/** Plano con UV 0..1 (para imágenes). */
export function planeGeo(w, h) {
  return new THREE.PlaneGeometry(w, h);
}

/** Anillo plano con UV proyectadas 0..1 (para etiquetas de disco). */
export function ringGeoUV(inner, outer, seg = 128) {
  const g = new THREE.RingGeometry(inner, outer, seg, 1);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) / outer + 1) / 2, (pos.getY(i) / outer + 1) / 2);
  }
  uv.needsUpdate = true;
  return g;
}
