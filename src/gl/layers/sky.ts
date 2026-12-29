import * as THREE from 'three';
import { clamp, follow, lerp, smooth } from '@/lib/math';
import { pointer, S, storm, view } from '@/motion/state';
import { fullScreen, type Frame, type Layer } from '../pass';
import { SKY_FINAL, SKY_SCENE } from '../shaders/sky';

/** One sky for each section. x, y: where its light stands (y from the bottom). */
const SKIES = [
  { name: 'Hero', x: 0.5, y: 0.5, hard: 2.8, cover: 0.97, rays: 1.2, mist: 0.3, flash: 0.95, sky: 0.7, scrim: 0.25, clear: 0.45 },
  { name: 'About', x: 0.8, y: 0.8, hard: 2.4, cover: 0.88, rays: 0.9, mist: 0.6, flash: 0.85, sky: 0.65, scrim: 0.35, clear: 0.35 },
  { name: 'How I work', x: 0.5, y: 0.36, hard: 2.4, cover: 0.8, rays: 1.3, mist: 0.4, flash: 0.85, sky: 0.7, scrim: 0.35, clear: 0.35 },
  { name: 'Projects', x: 0.56, y: 0.6, hard: 2.4, cover: 0.9, rays: 1.0, mist: 0.45, flash: 0.85, sky: 0.66, scrim: 0.45, clear: 0.28 },
  { name: 'Experience', x: 0.5, y: 0.55, hard: 2.2, cover: 0.9, rays: 1.0, mist: 0.7, flash: 0.85, sky: 0.66, scrim: 0.45, clear: 0.25 },
  { name: 'Skills', x: 0.78, y: 0.82, hard: 2.1, cover: 0.78, rays: 0.8, mist: 0.5, flash: 0.85, sky: 0.7, scrim: 0.35, clear: 0.2 },
  { name: 'Footer', x: 0.52, y: 0.32, hard: 1.8, cover: 0.8, rays: 0.7, mist: 0.45, flash: 0.85, sky: 0.75, scrim: 0.2, clear: 0.2 },
];
type Sky = Omit<(typeof SKIES)[number], 'name'>;

function skyAt(s: number): Sky {
  const i = clamp(Math.floor(s), 0, SKIES.length - 1),
    a = SKIES[i],
    b = SKIES[Math.min(SKIES.length - 1, i + 1)],
    f = smooth(s - i);
  const mix = (k: keyof Sky) => lerp(a[k], b[k], f);
  return {
    x: mix('x'),
    y: mix('y'),
    hard: mix('hard'),
    cover: mix('cover'),
    rays: mix('rays'),
    mist: mix('mist'),
    flash: mix('flash'),
    sky: mix('sky'),
    scrim: mix('scrim'),
    clear: mix('clear'),
  };
}

const chance = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** The storm. The clouds are drawn at half size, the shafts and grain at full size. */
export function skyLayer(): Layer {
  const target = new THREE.WebGLRenderTarget(960, 540, { depthBuffer: false });
  const num = (value = 0) => ({ value });
  const light = { value: new THREE.Vector2(0.5, 0.5) },
    time = num(),
    aspect = num(16 / 9);
  const u = {
    u_time: time,
    u_aspect: aspect,
    u_light: light,
    u_scroll: num(),
    u_hard: num(),
    u_cover: num(),
    u_sky: num(),
    u_horizon: num(-1),
    u_mist: num(),
    u_clear: num(),
    u_fenv: num(),
    u_front: num(),
    u_fpos: { value: new THREE.Vector2() },
    u_drift: { value: new THREE.Vector2() },
  };
  const f = {
    u_scene: { value: target.texture },
    u_time: time,
    u_aspect: aspect,
    u_light: light,
    u_rays: num(),
    u_scrim: num(),
    u_grain: num(1),
    u_dark: num(),
  };
  const opaque = { depthTest: false, depthWrite: false };
  const clouds = new THREE.Scene().add(fullScreen(SKY_SCENE, u, opaque, true)),
    camera = new THREE.Camera(),
    object = fullScreen(SKY_FINAL, f, opaque, true);
  let seen = 0,
    menu = 0,
    mx = 0,
    my = 0,
    placed = false,
    pulse = 0,
    px = 0.5,
    py = 0.5;
  return {
    object,
    update({ t, dt }: Frame) {
      const k = follow(2.5, dt),
        slot = Math.floor(t * 0.25),
        ph = t * 0.25 - slot;
      seen = S.still ? S.sky : seen + (S.sky - seen) * k;
      menu += ((S.menu ? 1 : 0) - menu) * follow(3.6, dt);
      mx += (pointer.nx - mx) * follow(3, dt);
      my += (pointer.ny - my) * follow(3, dt);
      const P = skyAt(seen),
        power = 0.88 * (1 + 0.35 * menu);
      // the light leans to the pointer, and moves to stand above the open menu
      const tx = lerp(P.x + mx * 0.03, 0.5, menu),
        ty = lerp(P.y + my * 0.02, 1.02, menu);
      light.value.x += (tx - light.value.x) * (placed ? k : 1);
      light.value.y += (ty - light.value.y) * (placed ? k : 1);
      placed = true;
      // lightning: a short flash every few seconds with a flicker after it. A press answers where you pressed
      if (pointer.press > 0.95 && !S.still) {
        pulse = 1;
        px = (pointer.nx + 1) / 2;
        py = (pointer.ny + 1) / 2;
      }
      pulse *= Math.exp(-dt * 6.3);
      const on = !S.still && chance(slot * 3.1) > 0.3 ? P.flash : 0;
      let flash = (Math.exp(-ph * 24) + 0.7 * Math.exp(-Math.abs(ph - 0.06) * 60)) * on;
      u.u_fpos.value.set(0.12 + 0.76 * chance(slot * 1.7 + 5), 0.3 + 0.6 * chance(slot * 8.3 + 9));
      if (pulse > 0.02) {
        flash = Math.max(flash * 0.3, pulse);
        u.u_fpos.value.set(px, py);
      }
      time.value = S.still ? 30 : t;
      aspect.value = view.w / view.h;
      u.u_scroll.value = seen * 0.6;
      u.u_hard.value = P.hard;
      u.u_cover.value = P.cover;
      u.u_sky.value = P.sky * power;
      u.u_mist.value = P.mist;
      u.u_clear.value = P.clear;
      u.u_fenv.value = flash;
      const drift = smooth(seen - 2) + smooth(seen - 5);
      u.u_drift.value.set(-0.4 * drift, 0.12 * drift);
      f.u_rays.value = P.rays * power;
      f.u_scrim.value = P.scrim;
      f.u_dark.value = 0.9 * (1 - smooth((S.intro - 0.04) / 0.6)); // while the page loads there is only the falling light
      storm.x = view.x + light.value.x * view.w;
      storm.y = view.y + (1 - light.value.y) * view.h;
      storm.flash = Math.min(1, flash);
      return true;
    },
    before(renderer) {
      renderer.setRenderTarget(target);
      renderer.render(clouds, camera);
      renderer.setRenderTarget(null);
    },
    resize(w, h) {
      const k = Math.min(0.5, 960 / w);
      target.setSize(Math.round(w * k), Math.round(h * k));
    },
    dispose: () => target.dispose(),
  };
}
