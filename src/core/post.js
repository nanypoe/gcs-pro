import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const FinishShader = {
  uniforms: { tDiffuse: { value: null }, vignette: { value: 0.25 }, grain: { value: 0.02 }, time: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float vignette; uniform float grain; uniform float time; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec2 d = vUv - 0.5; d.x *= 1.0;
      float v = smoothstep(0.85, 0.2, length(d) * 1.15);
      c.rgb *= mix(1.0, v, vignette);
      c.rgb += (hash(vUv * 1000.0) - 0.5) * grain;
      gl_FragColor = c;
    }`
};

/** Cadena de post-proceso con MSAA: Render → Bloom → Salida (tone mapping) → Viñeta/grano. */
export class PostChain {
  constructor(renderer, scene, camera, w, h) {
    this.renderer = renderer;
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(renderer, rt);
    this.composer.setPixelRatio(1);
    this.renderPass = new RenderPass(scene, camera);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.12, 0.55, 0.92);
    this.output = new OutputPass();
    this.finish = new ShaderPass(FinishShader);
    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.bloom);
    this.composer.addPass(this.output);
    this.composer.addPass(this.finish);
    this.composer.setSize(w, h);
  }
  setSize(w, h) { this.composer.setSize(w, h); }
  set({ bloom, vignette, grain }) {
    if (bloom !== undefined) { this.bloom.strength = bloom; this.bloom.enabled = bloom > 0.001; }
    if (vignette !== undefined) this.finish.uniforms.vignette.value = vignette;
    if (grain !== undefined) this.finish.uniforms.grain.value = grain;
  }
  render(time) { this.finish.uniforms.time.value = time % 10; this.composer.render(); }
  dispose() { this.composer.dispose(); }
}
