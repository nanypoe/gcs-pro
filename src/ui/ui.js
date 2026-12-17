import { PRESETS, PRESET_MAP, BRANDS } from '../data/presets.js';
import { REGIONS } from '../data/demo.js';
import { LIGHTING } from '../core/lighting.js';
import { SURFACES } from '../core/surfaces.js';
import { OUTPUTS, download } from '../core/stage.js';
import { POSES } from '../core/poses.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const GUESS = [
  ['backLabel', /(trasera|rear|back.?label|cart.*back)/i], ['spine', /(lomo|spine|side)/i],
  ['back', /(contra|back|trasera|reverso|rear)/i], ['manual', /(manual|inser|book|map)/i],
  ['media', /(disc|disco|cart|label|etiq|media|cd|dvd|umd|cartucho)/i], ['cover', /(port|cover|front|frente|box|caja)/i]
];

export class UI {
  constructor(stage) {
    this.stage = stage;
    this.panel = $('#panel');
    this.toastEl = $('#toast');
    this.build();
    this.bind();
    stage.onItemsChanged = () => this.refresh();
    stage.onPose = () => this.hud();
    stage.onRec = (on) => $('#b-rec').classList.toggle('on', on);
    stage.onSeq = (on) => $('#b-seq').classList.toggle('on', on);
    this.refresh();
  }

  toast(msg) { this.toastEl.textContent = msg; this.toastEl.classList.add('show'); clearTimeout(this._t); this._t = setTimeout(() => this.toastEl.classList.remove('show'), 2600); }

  slider(id, label, min, max, step, val, fmt = (v) => v) {
    return `<div class="sl"><div class="t"><span>${label}</span><b id="${id}-v">${fmt(val)}</b></div><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"></div>`;
  }

  build() {
    const s = this.stage.s, brands = BRANDS.map((b) => `<optgroup label="${b}">${PRESETS.filter((p) => p.brand === b).map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</optgroup>`).join('');
    this.panel.innerHTML = `
      <div class="ph"><div><h1>Game Case Studio Pro</h1><small>Render PBR en tiempo real · WebGL</small></div><button class="btn" id="b-full" title="Pantalla completa (F)">⛶</button></div>

      <details open><summary>Objetos / Comparar</summary><div class="body">
        <div class="chips" id="chips"></div>
        <label class="f">Plataforma / formato<select id="preset">${brands}</select></label>
        <div class="note" id="pnote"></div>
        <div class="grid2">
          <label class="f">Etiqueta (ej. NTSC-U)<input type="text" id="lbl" placeholder="Región / edición"></label>
          <label class="f">Subtítulo<input type="text" id="cap" placeholder="Opcional"></label>
        </div>
        <div class="row"><label class="f" style="flex:1">Color de la caja<div class="row"><input type="color" id="c-body"><button class="btn" id="c-body-r">Auto</button></div></label>
          <label class="f" style="flex:1">Color del cartucho<div class="row"><input type="color" id="c-media"><button class="btn" id="c-media-r">Auto</button></div></label></div>
        <div class="row"><button class="btn" id="dup">Duplicar</button><button class="btn danger" id="del">Quitar</button></div>
      </div></details>

      <details open><summary>Imágenes del objeto</summary><div class="body">
        <div class="row"><button class="btn" id="demo">Arte demo</button><select id="region">${REGIONS.map((r) => `<option>${r}</option>`).join('')}</select><button class="btn danger" id="clear">Limpiar</button></div>
        <div id="slots" style="display:flex;flex-direction:column;gap:6px"></div>
        <label class="f">Ajuste de imagen<select id="fit"><option value="cover">Recortar para llenar (recomendado)</option><option value="stretch">Estirar al tamaño exacto</option></select></label>
        <div class="note">Tip: arrastra varias imágenes sobre la ventana; se asignan por el nombre del archivo.</div>
      </div></details>

      <details open><summary>Vista y cámara</summary><div class="body">
        <div class="grid2" id="poses"></div>
        <div class="grid2"><button class="btn on" id="l-stand">De pie</button><button class="btn" id="l-flat">Acostado</button></div>
        <div class="grid3">${[['front', 'Frontal'], ['three', '3/4'], ['low', 'Baja'], ['high', 'Alta'], ['top', 'Cenital'], ['side', 'Lateral']].map(([k, l]) => `<button class="btn cam" data-cam="${k}">${l}</button>`).join('')}</div>
        <div class="grid2"><button class="btn on" id="d-cam">Arrastrar: cámara</button><button class="btn" id="d-obj">Arrastrar: objeto</button></div>
        ${this.slider('turn', 'Giro continuo (°/s)', 0, 90, 1, s.turntable)}
        ${this.slider('fov', 'Lente (FOV)', 12, 55, 1, s.fov, (v) => v + '°')}
        ${this.slider('frame', 'Encuadre', 0.6, 1.8, 0.01, s.framing)}
        ${this.slider('space', 'Separación (cm)', 0, 14, 0.5, s.spacing)}
        <div class="note">Rueda: zoom · Doble clic: restablecer · Secuencia (S): recorre todas las vistas.</div>
      </div></details>

      <details><summary>Escena: mesa y luces</summary><div class="body">
        <div class="grid2" id="surfs">${Object.entries(SURFACES).map(([k, v]) => `<button class="btn sw ${k === 'dark' ? 'on' : ''}" data-surf="${k}"><i style="background:${v.swatch}"></i>${v.name}</button>`).join('')}</div>
        <label class="f">Iluminación<select id="light">${Object.entries(LIGHTING).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}</select></label>
        ${this.slider('expo', 'Exposición', 0.4, 2, 0.01, s.exposure)}
        ${this.slider('env', 'Intensidad de reflejos', 0, 2.5, 0.01, s.env)}
        ${this.slider('shd', 'Sombra', 0, 1, 0.01, s.shadow)}
        ${this.slider('shs', 'Suavidad de sombra', 1, 16, 0.5, s.shadowSoft)}
      </div></details>

      <details><summary>Realismo del material</summary><div class="body">
        ${this.slider('gloss', 'Brillo del plástico / barniz', 0, 1, 0.01, 0.6, (v) => Math.round(v * 100) + '%')}
        ${this.slider('wear', 'Desgaste (rayones)', 0, 1, 0.01, 0, (v) => Math.round(v * 100) + '%')}
        ${this.slider('aging', 'Amarillento (plástico retro)', 0, 1, 0.01, 0, (v) => Math.round(v * 100) + '%')}
        ${this.slider('bloom', 'Resplandor (bloom)', 0, 0.8, 0.01, s.bloom)}
        ${this.slider('vig', 'Viñeta', 0, 1, 0.01, s.vignette)}
        ${this.slider('grain', 'Grano de película', 0, 0.12, 0.002, s.grain)}
        <label class="f">Tonos<select id="tone"><option value="neutral">Neutral (colores fieles)</option><option value="aces">ACES (cine)</option><option value="agx">AgX</option><option value="none">Lineal</option></select></label>
        <label class="f">Calidad de render<select id="qual"><option value="1">Estándar</option><option value="1.5">Alta (supermuestreo)</option></select></label>
      </div></details>

      <details><summary>Salida y grabación</summary><div class="body">
        <label class="f">Resolución / formato<select id="out">${Object.entries(OUTPUTS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select></label>
        <label class="f">Segundos por vista en la secuencia<input type="range" id="hold" min="1" max="8" step="0.5" value="3"></label>
        <div class="grid2"><button class="btn prim" id="p-rec">● Grabar secuencia</button><button class="btn" id="p-photo4k">📷 PNG ×2</button></div>
        <label class="row" style="color:var(--mu);font-size:11px"><input type="checkbox" id="labels" checked style="flex:none"> Mostrar etiquetas bajo cada objeto</label>
        <div class="grid2"><button class="btn" id="save">Guardar sesión</button><label class="btn up" style="text-align:center">Cargar sesión<input type="file" id="load" accept=".json"></label></div>
        <div class="note">OBS: usa «Transparente» + URL con <code>?ui=0</code> como Browser Source, o graba directo aquí. Se graba exactamente el formato elegido.</div>
      </div></details>

      <details><summary>Atajos</summary><div class="body note">
        <kbd>←</kbd><kbd>→</kbd> vista · <kbd>1</kbd>-<kbd>7</kbd> vista directa · <kbd>Espacio</kbd> giro · <kbd>S</kbd> secuencia · <kbd>R</kbd> grabar · <kbd>P</kbd> foto · <kbd>H</kbd> ocultar UI · <kbd>F</kbd> pantalla completa · <kbd>Tab</kbd> siguiente objeto · <kbd>+</kbd> añadir objeto
      </div></details>`;
  }

  refresh() {
    const st = this.stage, it = st.active;
    if (!it) return;
    $('#chips').innerHTML = st.items.map((x, i) => `<div class="chip ${i === st.activeIndex ? 'on' : ''}" data-i="${i}">${String.fromCharCode(65 + i)} <i>${esc(x.label || x.preset.name.split(' (')[0]).slice(0, 14)}</i></div>`).join('') +
      (st.items.length < 6 ? '<div class="chip" id="add">＋ Añadir</div>' : '');
    $('#preset').value = it.presetId;
    $('#pnote').textContent = it.preset.note || '';
    $('#lbl').value = it.label; $('#cap').value = it.caption; $('#fit').value = it.fit;
    $('#c-body').value = hex(it.colors.body ?? it.preset.spec.color ?? 0x222222);
    const mc = it.preset.spec.kind === 'cart' ? it.preset.spec.color : (it.preset.spec.media?.cart?.color ?? 0x888888);
    $('#c-media').value = hex(it.colors.media ?? mc);
    $('#slots').innerHTML = it.slots.map((sl) => {
      const src = it.assets[sl.id];
      return `<div class="slot" data-slot="${sl.id}"><img src="${src || ''}" style="visibility:${src ? 'visible' : 'hidden'}"><div class="n"><b>${sl.label}</b><span class="${src ? 'ok' : ''}">${src ? 'Cargada' : sl.required ? 'Requerida' : 'Opcional'}</span></div>
        <label class="btn up">Subir<input type="file" accept="image/*" data-up="${sl.id}"></label>${src ? `<button class="btn danger" data-rm="${sl.id}">×</button>` : ''}</div>`;
    }).join('');
    $('#poses').innerHTML = st.poses().map((p) => `<button class="btn ${p === st.poseId ? 'on' : ''}" data-pose="${p}">${POSES[p].label}</button>`).join('');
    $('#l-stand').classList.toggle('on', st.layout === 'stand'); $('#l-flat').classList.toggle('on', st.layout === 'flat');
    this.hud();
  }

  hud() {
    const st = this.stage, list = st.poses(), i = Math.max(0, list.indexOf(st.poseId));
    $('#v-count').textContent = `${i + 1} / ${list.length}`;
    $('#v-label').textContent = POSES[st.poseId]?.label ?? '';
    document.querySelectorAll('[data-pose]').forEach((b) => b.classList.toggle('on', b.dataset.pose === st.poseId));
  }

  readFile(file) { return new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(file); }); }

  async assign(files) {
    const it = this.stage.active, slots = it.slots.map((s) => s.id);
    let n = 0;
    for (const f of files) {
      if (!f.type.startsWith('image/')) continue;
      let slot = GUESS.find(([id, re]) => slots.includes(id) && re.test(f.name))?.[0];
      if (!slot) slot = slots.find((id) => !it.assets[id]);
      if (!slot) continue;
      it.assets[slot] = await this.readFile(f); n++;
    }
    await it.rebuild(); this.refresh();
    this.toast(n ? `${n} imagen(es) asignada(s)` : 'No se pudo asignar ninguna imagen');
  }

  bind() {
    const st = this.stage, P = this.panel;
    const on = (sel, ev, fn) => $(sel).addEventListener(ev, fn);
    const rng = (id, fn, fmt = (v) => v) => on('#' + id, 'input', (e) => { const v = +e.target.value; $('#' + id + '-v').textContent = fmt(v); fn(v); });

    P.addEventListener('click', async (e) => {
      const chip = e.target.closest('.chip');
      if (chip) {
        if (chip.id === 'add') { const a = st.active; const it = await st.addItem(a.presetId, { region: REGIONS[st.items.length % REGIONS.length], titleIndex: st.items.length }); it.label = REGIONS[(st.items.length - 1) % REGIONS.length]; this.refresh(); return; }
        st.activeIndex = +chip.dataset.i; this.refresh(); return;
      }
      const pose = e.target.closest('[data-pose]'); if (pose) st.setPose(pose.dataset.pose);
      const cam = e.target.closest('[data-cam]'); if (cam) st.cameraPreset(cam.dataset.cam);
      const surf = e.target.closest('[data-surf]'); if (surf) { st.setSurface(surf.dataset.surf); P.querySelectorAll('[data-surf]').forEach((b) => b.classList.toggle('on', b === surf)); }
      const rm = e.target.closest('[data-rm]'); if (rm) { await st.active.setAsset(rm.dataset.rm, null); this.refresh(); }
    });
    P.addEventListener('change', async (e) => {
      const up = e.target.closest('[data-up]');
      if (up && up.files[0]) { await st.active.setAsset(up.dataset.up, await this.readFile(up.files[0])); this.refresh(); }
    });
    on('#preset', 'change', async (e) => { await st.active.setPreset(e.target.value); this.refresh(); });
    on('#lbl', 'input', (e) => { st.active.label = e.target.value; });
    on('#lbl', 'change', () => this.refresh());
    on('#cap', 'input', (e) => { st.active.caption = e.target.value; });
    on('#fit', 'change', async (e) => { st.active.fit = e.target.value; await st.active.rebuild(); });
    on('#c-body', 'change', async (e) => { st.active.colors.body = parseInt(e.target.value.slice(1), 16); await st.active.rebuild(); });
    on('#c-media', 'change', async (e) => { st.active.colors.media = parseInt(e.target.value.slice(1), 16); await st.active.rebuild(); });
    on('#c-body-r', 'click', async () => { st.active.colors.body = null; await st.active.rebuild(); this.refresh(); });
    on('#c-media-r', 'click', async () => { st.active.colors.media = null; await st.active.rebuild(); this.refresh(); });
    on('#dup', 'click', async () => { const a = st.active; const it = await st.addItem(a.presetId, { demo: false }); Object.assign(it.assets, a.assets); it.colors = { ...a.colors }; it.fit = a.fit; it.label = a.label; await it.rebuild(); this.refresh(); });
    on('#del', 'click', () => st.removeItem(st.active));
    on('#demo', 'click', async () => { await st.active.loadDemo({ region: $('#region').value }); this.refresh(); });
    on('#clear', 'click', async () => { await st.active.clearAssets(); this.refresh(); });
    on('#l-stand', 'click', () => { st.setLayout('stand'); this.refresh(); });
    on('#l-flat', 'click', () => { st.setLayout('flat'); this.refresh(); });
    on('#d-cam', 'click', () => { st.setDragMode('camera'); $('#d-cam').classList.add('on'); $('#d-obj').classList.remove('on'); });
    on('#d-obj', 'click', () => { st.setDragMode('object'); $('#d-obj').classList.add('on'); $('#d-cam').classList.remove('on'); });

    rng('turn', (v) => st.applySettings({ turntable: v }), (v) => v);
    rng('fov', (v) => st.applySettings({ fov: v }), (v) => v + '°');
    rng('frame', (v) => st.applySettings({ framing: v }));
    rng('space', (v) => st.applySettings({ spacing: v }));
    rng('expo', (v) => st.applySettings({ exposure: v }));
    rng('env', (v) => st.applySettings({ env: v }));
    rng('shd', (v) => st.applySettings({ shadow: v }));
    rng('shs', (v) => st.applySettings({ shadowSoft: v }));
    rng('gloss', (v) => st.setLook({ gloss: v }), (v) => Math.round(v * 100) + '%');
    rng('wear', (v) => st.setLook({ wear: v }), (v) => Math.round(v * 100) + '%');
    rng('aging', (v) => st.setLook({ aging: v }), (v) => Math.round(v * 100) + '%');
    rng('bloom', (v) => st.applySettings({ bloom: v }));
    rng('vig', (v) => st.applySettings({ vignette: v }));
    rng('grain', (v) => st.applySettings({ grain: v }));
    on('#light', 'change', (e) => st.setLighting(e.target.value));
    on('#tone', 'change', (e) => st.applySettings({ tone: e.target.value }));
    on('#qual', 'change', (e) => { st.applySettings({ quality: +e.target.value }); st.resize(); });
    on('#out', 'change', (e) => st.setOutput(e.target.value));
    on('#labels', 'change', (e) => st.applySettings({ labels: e.target.checked }));
    on('#p-photo4k', 'click', () => st.photo(2).then(() => this.toast('PNG guardado')));
    on('#p-rec', 'click', () => this.recordSequence());
    on('#save', 'click', () => this.save());
    on('#load', 'change', (e) => e.target.files[0] && this.load(e.target.files[0]));
    on('#b-full', 'click', () => this.fullscreen());

    // HUD
    on('#b-prev', 'click', () => st.stepPose(-1)); on('#b-next', 'click', () => st.stepPose(1));
    on('#b-turn', 'click', () => this.toggleTurn());
    on('#b-seq', 'click', () => this.toggleSeq());
    on('#b-rec', 'click', () => this.toggleRec());
    on('#b-photo', 'click', () => st.photo(1).then(() => this.toast('PNG guardado')));
    on('#b-hide', 'click', () => this.toggleUI());

    // arrastrar y soltar
    let depth = 0;
    window.addEventListener('dragenter', (e) => { e.preventDefault(); depth++; document.body.classList.add('dragging'); });
    window.addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; document.body.classList.remove('dragging'); } });
    window.addEventListener('dragover', (e) => e.preventDefault());
    window.addEventListener('drop', (e) => { e.preventDefault(); depth = 0; document.body.classList.remove('dragging'); this.assign([...e.dataTransfer.files]); });
    window.addEventListener('paste', (e) => { const f = [...(e.clipboardData?.files ?? [])]; if (f.length) this.assign(f); });

    window.addEventListener('keydown', (e) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
      const k = e.key.toLowerCase();
      if (e.key === 'ArrowRight') { e.preventDefault(); st.stepPose(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); st.stepPose(-1); }
      else if (e.code === 'Space') { e.preventDefault(); this.toggleTurn(); }
      else if (k === 'h') this.toggleUI();
      else if (k === 'f') this.fullscreen();
      else if (k === 's') this.toggleSeq();
      else if (k === 'r') this.toggleRec();
      else if (k === 'p') st.photo(1).then(() => this.toast('PNG guardado'));
      else if (k === 'tab') { e.preventDefault(); st.activeIndex = (st.activeIndex + 1) % st.items.length; this.refresh(); }
      else if (k === '+') $('#add')?.click();
      else if (/^[1-7]$/.test(k)) { const id = Object.keys(POSES)[+k - 1]; if (st.poses().includes(id)) st.setPose(id); }
    });
  }

  toggleTurn() {
    const st = this.stage, on = st.s.turntable === 0;
    st.applySettings({ turntable: on ? 20 : 0 });
    $('#turn').value = st.s.turntable; $('#turn-v').textContent = st.s.turntable;
    $('#b-turn').classList.toggle('on', on);
  }
  toggleSeq() { const st = this.stage; if (st.seq) st.stopSequence(); else st.playSequence(+$('#hold').value); }
  toggleRec() { const st = this.stage; if (st.rec) st.stopRecording(); else if (!st.startRecording()) this.toast('Tu navegador no soporta grabación (usa Chrome/Edge)'); else this.toast('Grabando… pulsa R para detener'); }
  recordSequence() {
    const st = this.stage;
    if (!st.startRecording()) return this.toast('Tu navegador no soporta grabación (usa Chrome/Edge)');
    document.body.classList.add('ui-hidden');
    setTimeout(() => st.playSequence(+$('#hold').value, () => { setTimeout(() => { st.stopRecording(); document.body.classList.remove('ui-hidden'); }, 900); }), 600);
  }
  toggleUI() { document.body.classList.toggle('ui-hidden'); }
  fullscreen() { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {}); else document.exitFullscreen?.(); }

  save() {
    const st = this.stage;
    const data = { v: 2, layout: st.layout, light: st.lightingId, surface: st.surfaceId, look: st.look, settings: st.s, items: st.items.map((i) => i.serialize()) };
    download(new Blob([JSON.stringify(data)], { type: 'application/json' }), 'sesion-case-studio.json');
  }
  async load(file) {
    const st = this.stage, d = JSON.parse(await file.text());
    [...st.items].forEach((i) => { i.dispose(); i._labelEl?.remove(); }); st.items.length = 0;
    for (const o of d.items) {
      const it = await st.addItem(o.presetId, { demo: false });
      Object.assign(it, { assets: o.assets, colors: o.colors, label: o.label, caption: o.caption, fit: o.fit, demoMeta: o.demoMeta });
      await it.rebuild();
    }
    st.layout = d.layout; st.setLighting(d.light); st.setSurface(d.surface); st.setLook(d.look); st.applySettings(d.settings);
    st.setPose('front', 0.01); st.activeIndex = 0; this.refresh(); this.toast('Sesión cargada');
  }
}

function hex(n) { return '#' + (typeof n === 'number' ? n : 0x222222).toString(16).padStart(6, '0'); }
