import * as THREE from 'three';

export const SLOT_PLACEHOLDER = {
  cover: 'PORTADA', back: 'CONTRAPORTADA', spine: 'LOMO', manual: 'MANUAL', media: '', backLabel: 'TRASERA CARTUCHO'
};

/**
 * Plano impreso (imagen subida o placeholder) con capa opcional de rayones.
 * ctx: { kit, art, assets, fit }
 */
export function artPlane(ctx, slot, w, h, { region = null, varnish = 1, placeholder = true, seed = 0, wear = true, flat = null } = {}) {
  const { kit, art, assets, fit } = ctx;
  const src = assets[slot];
  let map = null;
  if (src && art.has(src)) map = art.texture(src, w / h, fit, region);
  else if (placeholder) map = kit.placeholder(w, h, SLOT_PLACEHOLDER[slot] ?? '');
  const mat = kit.print(map, { varnish, color: flat ?? 0xffffff });
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  g.add(m);
  if (wear) g.add(kit.wearPlane(w, h, { z: 0.003, seedKey: seed }));
  g.userData.hasImage = !!map && !!(src && art.has(src));
  return g;
}

export function disposeObject(obj) {
  obj.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    mats.forEach((m) => {
      ['map', 'alphaMap'].forEach((k) => { if (m[k]?.userData?.disposable) m[k].dispose(); });
      m.dispose();
    });
  });
}

export function addTo(parent, child, x = 0, y = 0, z = 0) {
  child.position.set(x, y, z);
  parent.add(child);
  return child;
}
