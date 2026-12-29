import * as THREE from 'three';
import { view } from '@/motion/state';
import type { Frame, Layer } from './pass';

/** One canvas over the whole window, with its layers drawn back to front. */
export class Canvas {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.Camera();
  private layers: Layer[] = [];
  private quality = 1;
  private empty = false;

  constructor(
    private element: HTMLCanvasElement,
    alpha: boolean,
  ) {
    this.renderer = new THREE.WebGLRenderer({
      canvas: element,
      alpha,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x000000, alpha ? 0 : 1);
  }

  add(...layers: Layer[]) {
    layers.forEach((layer) => {
      layer.object.renderOrder = this.layers.length;
      layer.object.visible = false;
      this.layers.push(layer);
      this.scene.add(layer.object);
    });
    this.resize();
  }

  /** quality: 1, or less for a slower machine. It gets a softer picture, never a slower page. */
  resize(quality = this.quality) {
    this.quality = quality;
    const w = view.w * view.scale,
      h = view.h * view.scale;
    // sharp on good screens, but never more than about three million pixels
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(3.0e6 / (w * h))) * quality;
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.layers.forEach((l) => l.resize?.(this.element.width, this.element.height));
  }

  draw(t: number, dt: number) {
    const f: Frame = { t, dt, px: this.element.width / view.w };
    const live = this.layers.filter((l) => (l.object.visible = l.update(f)));
    if (!live.length && this.empty) return;
    live.forEach((l) => l.before?.(this.renderer));
    this.renderer.render(this.scene, this.camera);
    this.empty = !live.length;
  }

  /** Prepares every shader before it is needed, so nothing stops the scroll later. */
  async warm() {
    this.layers.forEach((l) => (l.object.visible = true));
    await Promise.all([this.renderer.compileAsync(this.scene, this.camera), ...this.layers.map((l) => l.warm?.(this.renderer))]);
  }

  dispose() {
    this.layers.forEach((l) => l.dispose?.());
    this.renderer.dispose();
  }
}
