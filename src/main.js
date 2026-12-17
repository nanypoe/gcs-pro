import { Stage } from './core/stage.js';
import { UI } from './ui/ui.js';
import { PRESET_MAP } from './data/presets.js';

const q = new URLSearchParams(location.search);
const stage = new Stage(document.getElementById('gl'), document.getElementById('frame'), document.getElementById('labels'));
window.__stage = stage;

(async () => {
const first = PRESET_MAP[q.get('preset')] ? q.get('preset') : 'ps2';
await stage.addItem(first);
stage.setPose('front', 0.01);
const ui = new UI(stage);
window.__ui = ui;

if (q.get('light')) stage.setLighting(q.get('light'));
if (q.get('bg')) stage.setSurface(q.get('bg'));
if (q.get('out')) stage.setOutput(q.get('out'));
if (q.get('ui') === '0') document.body.classList.add('ui-hidden');
if (q.get('turn')) stage.applySettings({ turntable: +q.get('turn') });
if (q.get('seq')) setTimeout(() => stage.playSequence(+q.get('seq') || 3), 800);

})();
