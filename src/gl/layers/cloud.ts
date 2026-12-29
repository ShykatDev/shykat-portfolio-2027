import * as THREE from 'three';
import { follow } from '@/lib/math';
import { pointer, S, storm } from '@/motion/state';
import { fullScreen, viewUniform, type Layer } from '../pass';
import { CLOUD_FINAL, CLOUD_MARCH } from '../shaders/cloud';

/** Before the footer a cloud closes over the page. When nothing can be seen the footer takes its place, and the cloud opens on it. */
export function cloudLayer(volume: THREE.Data3DTexture): Layer {
  const make = () => new THREE.WebGLRenderTarget(864, 486, { depthBuffer: false });
  let from = make(),
    to = make(),
    was = -1,
    frame = 0,
    next = 0,
    struck = -9,
    fresh = true;
  const num = (value = 0) => ({ value }),
    t0 = num(),
    last = { value: from.texture },
    vol = { value: volume };
  const u = {
    view: viewUniform,
    t: t0,
    s: num(),
    flash: num(),
    keep: num(),
    frame: num(),
    eye: { value: new THREE.Vector2() },
    mouse: { value: new THREE.Vector2(960, 0) },
    orb: { value: new THREE.Vector2() },
    bolt: { value: new THREE.Vector3(0, 5, 9) },
    vol,
    p1: last,
  };
  const f = { t: t0, p1: { value: to.texture }, px: { value: new THREE.Vector2() } };
  const march = new THREE.Scene().add(fullScreen(CLOUD_MARCH, u, { depthTest: false, depthWrite: false })),
    camera = new THREE.Camera(),
    object = fullScreen(CLOUD_FINAL, f);
  return {
    object,
    update({ t, dt }) {
      const s = S.cloud;
      if (s <= 0 || s >= 0.998) {
        fresh = true;
        return false;
      }
      // lightning somewhere inside it: rare, a double flicker, each time in another place
      if (!next) next = t + 2.6;
      if (!S.still && t > next) {
        u.bolt.value.set((Math.random() - 0.5) * 13, 4.2 + Math.random() * 2.2, 5 + Math.random() * 9);
        struck = t;
        next = t + 6.5 + Math.random() * 8;
      }
      const e = t - struck,
        k = follow(3, dt),
        m = follow(9, dt);
      const flash = e > 1.6 ? 0 : 0.85 * (Math.exp(-e * 16) + 0.75 * (e > 0.13 ? Math.exp(-(e - 0.13) * 5) : 0)) * Math.min(1, e * 60);
      u.eye.value.x += (pointer.nx - u.eye.value.x) * k;
      u.eye.value.y += (pointer.ny - u.eye.value.y) * k;
      u.mouse.value.x += (pointer.x - u.mouse.value.x) * m;
      u.mouse.value.y += (pointer.y - u.mouse.value.y) * m;
      u.orb.value.set(storm.x, storm.y);
      t0.value = (S.still ? 0 : t) + 40;
      u.flash.value = flash;
      u.s.value = s;
      // still pictures are gathered over many frames; the more it moves, the fewer are kept
      u.keep.value = fresh ? 0 : Math.max(0.12, 0.88 - Math.abs(s - was) * 40 - flash * 0.5);
      u.frame.value = ++frame % 64;
      was = s;
      fresh = false;
      return true;
    },
    before(renderer) {
      [from, to] = [to, from];
      last.value = from.texture;
      renderer.setRenderTarget(to);
      renderer.render(march, camera);
      renderer.setRenderTarget(null);
      f.p1.value = to.texture;
      f.px.value.set(1 / to.width, 1 / to.height);
    },
    resize(w, h) {
      const k = Math.min(0.45, (S.slow ? 480 : 648) / w);
      from.setSize(Math.round(w * k), Math.round(h * k));
      to.setSize(Math.round(w * k), Math.round(h * k));
      fresh = true;
    },
    warm: (renderer) => renderer.compileAsync(march, camera),
    dispose() {
      from.dispose();
      to.dispose();
    },
  };
}
