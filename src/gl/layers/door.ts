import * as THREE from 'three';
import { clamp, follow, lerp, seeded, smooth } from '@/lib/math';
import { DOOR, door } from '@/motion/door';
import { pointer, S, storm, view } from '@/motion/state';
import { ADD, box, dataTexture, grains, OVER, type Frame, type Layer } from '../pass';
import { DOOR_WORLD } from '../shaders/door';
import { DOOR_AIR, DOOR_LINE, MOTE_FRAG, MOTE_VERT } from '../shaders/doorLight';

const eye = { x: 0, y: 0 };
/** Before the pointer comes in, the view drifts a little by itself. */
function look({ t, dt }: Frame) {
  const k = follow(2.4, dt);
  eye.x += ((S.still ? 0 : pointer.inside ? pointer.nx : 0.22 * Math.sin(t * 0.21)) - eye.x) * k;
  eye.y += ((S.still ? 0 : pointer.inside ? pointer.ny : 0.15 * Math.sin(t * 0.17)) - eye.y) * k;
}
export const doorEye = eye;
const hitNow = () => (door.land < 1 ? Math.sin(Math.PI * door.land) : 0);

function air(): Layer {
  const u = { room: { value: 0 }, glow: { value: 0 }, halo: { value: new THREE.Vector4() }, rect: { value: new THREE.Vector4() } },
    object = box(DOOR_AIR, u);
  return {
    object,
    update(f) {
      look(f);
      if (door.seen < 0.003) return false;
      const D = door,
        h = u.halo.value;
      u.rect.value.set(view.x, view.y, view.w, view.h);
      u.room.value = 0.5 * D.land * (1 - D.shrink) * D.seen;
      if (S.load < 1) {
        h.set(960, D.tip - 130, 90, 360);
        u.glow.value = 0.26 * Math.min(1, D.tip / 160);
      } else {
        h.set(960, 430 + 110 * D.shrink, (110 - 40 * D.land + 540 * D.open) * (1 - 0.35 * D.shrink), 640 - 260 * D.shrink);
        u.glow.value = (0.15 + 0.1 * D.open + 0.18 * hitNow()) * D.dim * D.seen;
      }
      return true;
    },
  };
}

function world(volume: THREE.Data3DTexture, onReady: () => void): Layer {
  const num = () => ({ value: 0 });
  const u = {
    t: num(),
    zoom: num(),
    flash: num(),
    beat: num(),
    on: num(),
    edge: num(),
    down: num(),
    eye: { value: new THREE.Vector2() },
    lamp: { value: new THREE.Vector3(0.9, 0.98, 1) },
    frame: { value: new THREE.Vector4() },
    rect: { value: new THREE.Vector4() },
    vol: { value: volume },
    land: { value: dataTexture('/img/door.webp', onReady) },
  };
  const object = box(DOOR_WORLD, u);
  return {
    object,
    update({ t }) {
      const D = door,
        on = D.seen * D.dim,
        c = DOOR.CENTER;
      if (D.open < 0.004 || on < 0.003 || S.load < 1) return false;
      u.t.value = t + 24;
      u.zoom.value = D.zoom;
      u.flash.value = storm.flash * smooth((S.intro - 0.5) / 0.4);
      u.beat.value = 0.5 + 0.5 * Math.sin(t * 0.9);
      u.on.value = on;
      u.edge.value = D.open;
      u.down.value = D.down;
      u.eye.value.set(eye.x, eye.y);
      u.frame.value.set(c - D.half, c + D.half, D.top, D.bottom);
      u.rect.value.set(c - D.half - 1, D.top - 1, D.half * 2 + 2, D.bottom - D.top + 2);
      return true;
    },
    dispose: () => u.land.value.dispose(),
  };
}

function line(): Layer {
  const num = () => ({ value: 0 });
  const u = {
      t: num(),
      px: num(),
      beam: num(),
      tail: num(),
      tip: num(),
      edge: num(),
      shrink: num(),
      frame: { value: new THREE.Vector4() },
      rect: { value: new THREE.Vector4() },
    },
    object = box(DOOR_LINE, u, ADD);
  return {
    object,
    update({ t, px }) {
      const D = door,
        loading = S.load < 1,
        c = DOOR.CENTER;
      if (D.seen < 0.003) return false;
      const top = loading ? Math.min(0, view.y) : D.top + (D.land < 1 || D.top < 1 ? Math.min(0, view.y) * (1 - D.top / DOOR.TOP) : 0);
      u.t.value = t;
      u.px.value = px;
      u.beam.value = loading ? 1 : clamp(1 - D.open / 0.12) * D.seen * D.dim;
      u.tail.value = loading ? 0 : D.land;
      u.tip.value = loading ? 1 : 0;
      u.edge.value = D.open > 0.004 ? D.seen : 0;
      u.shrink.value = D.shrink;
      u.frame.value.set(c - D.half, c + D.half, top, D.bottom);
      u.rect.value.set(c - Math.max(72, D.half + 4), top - 4, 2 * Math.max(72, D.half + 4), D.bottom - top + 80);
      return true;
    },
  };
}

/** All the small grains in and around the door, in one cloud. */
function motes(): Layer {
  const make = <T>(n: number, seed: number, f: (r: () => number) => T) => {
    const r = seeded(seed);
    return Array.from({ length: n }, () => f(r));
  };
  const TAU = 6.2832;
  const TIP = make(130, 41, (r) => ({
    x: (r() + r() + r() - 1.5) * 1.3,
    y: Math.pow(r(), 1.7),
    v: 0.25 + r() * 0.6,
    o: r(),
    z: 0.7 + r() * 0.9,
    a: r(),
  }));
  const MIST = make(150, 57, (r) => ({ a: r() * TAU, r: Math.pow(r(), 0.7), v: 0.05 + 0.1 * r(), b: r(), f: r() * TAU }));
  const AIR = make(90, 63, (r) => ({ x: r(), y: r(), v: 8 + 26 * r(), d: r(), f: r() * TAU }));
  const FACE = make(1500, 71, (r) => ({
    x: r() * 2 - 1,
    y: r() * 2 - 1,
    v: 0.05 + 0.09 * r(),
    o: r(),
    z: 0.75 + 0.75 * r() * r(),
    b: 0.35 + 0.65 * r(),
    violet: r() < 0.1,
  }));
  const LOOSE = make(420, 83, (r) => ({
    x: r() * 2 - 1,
    v: 0.06 + 0.11 * r(),
    o: r(),
    f: r() * TAU,
    h: Math.pow(r(), 1.6),
    z: 0.7 + 0.8 * r() * r(),
    b: r(),
    violet: r() < 0.13,
    side: r() < 0.2,
  }));
  const DRIFT = make(620, 9, (r) => ({ s: r() * 2 - 1, y: r(), v: 0.03 + r() * 0.07, o: r(), a: r() * r(), z: 0.7 + r(), f: r() * TAU }));
  const N = TIP.length + MIST.length + AIR.length + FACE.length + LOOSE.length + DRIFT.length;
  const at = new Float32Array(N * 4),
    tint = new Float32Array(N * 3),
    px = { value: 1 };
  const object = grains({ aAt: [at, 4], aTint: [tint, 3] }, MOTE_VERT, MOTE_FRAG, { px }, ADD);
  const where = object.geometry.getAttribute('aAt') as THREE.BufferAttribute,
    colour = object.geometry.getAttribute('aTint') as THREE.BufferAttribute;
  where.setUsage(THREE.DynamicDrawUsage);
  colour.setUsage(THREE.DynamicDrawUsage);
  let n = 0;
  const put = (x: number, y: number, size: number, alpha: number, violet = false) => {
    if (alpha < 0.012 || n >= N) return;
    at.set([x, y, size, alpha], n * 4);
    tint.set(violet ? [0.77, 0.66, 1] : [0.93, 0.98, 0.98], n * 3);
    n++;
  };
  const flow = (a: number, b: number, t: number) =>
    Math.sin(a * 2.3 + 1.7 * Math.sin(b * 1.9 + t * 0.31) + t * 0.23) + 0.6 * Math.sin(b * 3.9 - a * 2.1 - t * 0.41 + 1.3);
  const { sin, cos, pow, min, max, PI } = Math;
  return {
    object,
    update({ t, px: k }) {
      const D = door,
        on = D.seen * D.dim,
        c = DOOR.CENTER;
      if (D.seen < 0.003) return false;
      n = 0;
      px.value = k;
      if (S.load < 1) {
        // a little dust around the tip of the falling light
        for (const d of TIP) {
          const u = (d.o + t * d.v * 0.5) % 1;
          put(c + d.x * (16 + 70 * u), D.tip - 30 - d.y * 260 + u * 110, d.z, sin(PI * u) * (0.15 + 0.7 * d.a) * (1 - d.y * 0.7));
        }
      } else {
        const l = c - D.half,
          r = c + D.half,
          inside = (x: number, y: number) => x > l && x < r && y > D.top && y < D.bottom;
        const inn = (x: number, y: number, size: number, alpha: number, violet = false) => {
          if (inside(x, y)) put(x, y, size, alpha, violet);
        };
        const X0 = 959.5,
          Y0 = DOOR.TOP + D.down + (DOOR.SILL - DOOR.TOP) * 0.5144,
          z = 1 + 1.4 * D.zoom;
        if (D.open > 0.004) {
          for (const d of MIST) {
            const R = (16 + 210 * d.r) * z,
              A = d.a + t * d.v;
            inn(
              X0 + cos(A) * R * 0.62 + 5 * sin(t * 0.5 + d.f),
              Y0 + sin(A) * R - 6 * sin(t * 0.33 + d.f),
              0.7 + d.b * 0.5,
              on * (0.03 + 0.22 * d.b) * pow(1 - d.r, 0.8) * (0.55 + 0.45 * sin(t * (0.6 + d.b) + d.f)),
            );
          }
          for (const d of AIR) {
            const x = 832 + ((((d.x * 300 + t * d.v - eye.x * (14 + 46 * d.d)) % 300) + 300) % 300) - 22,
              y = DOOR.TOP + ((((d.y * 762 - t * d.v * 0.32 + eye.y * (8 + 26 * d.d)) % 762) + 762) % 762) + 5 * sin(t * 0.8 + d.f);
            inn(x, y, 0.7 + d.d * 0.5, on * (0.1 + 0.34 * d.d) * (0.6 + 0.4 * sin(t + d.f)));
          }
          // the box of light: grains drift over its face in slow clumps; the ones that reach the top come loose and rise
          const Z = lerp(1.045, 3.95, D.zoom),
            h = 34 * Z,
            bx = X0 - eye.x * 2 * (1 - D.zoom) * Z,
            by = Y0 + eye.y * (1 - D.zoom) * Z,
            big = 1 + 0.55 * D.zoom;
          const foot = 0.64 + 0.36 * smooth((D.zoom - 0.84) / 0.155),
            many = (S.slow ? 0.6 : 1) * (0.42 + 0.58 * D.zoom) * FACE.length;
          for (let i = 0; i < many; i++) {
            const d = FACE[i],
              u = (d.o + t * d.v) % 1,
              x = d.x + 0.16 * flow(d.y, d.x, t) * u,
              y = d.y - 0.62 * u + 0.1 * flow(d.x, d.y, t * 0.8 + 4) * u;
            if (x < -0.985 || x > 0.985 || y < -0.985 || y > foot) continue;
            const clump = 0.5 + 0.31 * flow(x * 1.5 + 0.4, y * 1.4 + t * 0.1, t * 0.7);
            inn(bx + x * h, by + y * h, d.z * big, on * d.b * sin(PI * u) * (0.12 + 1.25 * clump * clump), d.violet);
          }
          for (const d of LOOSE) {
            const u = (d.o + t * d.v) % 1,
              up = (0.25 + 1.55 * d.h) * pow(u, 0.85),
              x = d.x + 0.13 * flow(d.x * 1.6, up * 2.2 + d.f * 0.2, t) * (0.2 + up);
            inn(
              d.side ? bx + (d.x > 0 ? 1 : -1) * h * (1 + 0.42 * up * d.b) : bx + x * h,
              d.side ? by + (d.h * 1.4 - 0.7 - up * 0.9) * h : by - h * (1 + up),
              d.z * big * 0.92,
              on * min(1, u * 9) * pow(1 - u, 1.35) * (0.3 + 0.75 * d.b) * (0.75 + 0.25 * sin(t * 2.1 + d.f)),
              d.violet,
            );
          }
        }
        // and what the light shows in the air outside
        const out = (0.1 + 0.55 * D.open) * D.land * on * (1 - D.shrink);
        if (out > 0.01)
          for (const d of DRIFT) {
            const u = (d.o + t * d.v) % 1,
              x = 960 + d.s * (D.half + 560 * u * u) + 10 * sin(t * 0.5 + d.f),
              y = DOOR.TOP + 60 + d.y * 702 + u * u * 230 * (1 - 0.3 * d.y) + 7 * sin(t * 0.7 + d.f);
            put(x, y, max(0.7, d.z * 0.8), out * (0.15 + 0.85 * d.a) * min(1, u * 6) * pow(1 - u, 1.7));
          }
      }
      object.geometry.setDrawRange(0, n);
      where.needsUpdate = colour.needsUpdate = true;
      return n > 0;
    },
  };
}

/** The doorway, back to front. */
export const doorLayers = (volume: THREE.Data3DTexture, onReady: () => void): Layer[] => [air(), world(volume, onReady), motes(), line()];

const LIGHT = `precision highp float; in vec2 vP; out vec4 o; uniform vec4 rect; uniform float a, core;
void main(){
  float d = length(vP - rect.xy - rect.zw * 0.5), r = d / 800.0, q = d / 200.0;
  float w = r < 0.12 ? mix(0.17, 0.135, r / 0.12) : r < 0.28 ? mix(0.135, 0.085, (r - 0.12) / 0.16) : r < 0.56 ? mix(0.085, 0.030, (r - 0.28) / 0.28) : 0.030 * max(0.0, 1.0 - (r - 0.56) / 0.44);
  float h = q < 0.10 ? mix(0.5, 0.18, q / 0.10) : q < 0.32 ? mix(0.18, 0.05, (q - 0.10) / 0.22) : 0.05 * max(0.0, 1.0 - (q - 0.32) / 0.68);
  o = vec4((mix(vec3(0.59, 0.784, 0.816), vec3(0.29, 0.50, 0.55), min(1.0, r * 1.6)) * w + vec3(0.82, 0.93, 0.95) * h * core) * a, 0.0);
}`;

/** The light leaves the door with the first scroll and crosses the page to where the storm's own light stands. */
export function lightLayer(): Layer {
  const u = { a: { value: 0 }, core: { value: 1 }, rect: { value: new THREE.Vector4(0, 0, 1600, 1600) } },
    object = box(LIGHT, u, { ...OVER, blendDst: THREE.OneMinusSrcColorFactor });
  return {
    object,
    update({ t }) {
      const c = S.cube,
        a = smooth((c - 0.42) / 0.16) * (S.landed ? 1 - clamp(S.foot - 4.6) : 1);
      if (a < 0.004) return false;
      const k = smooth((c - 0.44) / 0.42);
      u.a.value = a * (0.92 + 0.08 * Math.sin(t / 1.3));
      u.core.value = 1 - smooth((c - 0.84) / 0.14);
      u.rect.value.set(lerp(960, storm.x, k) - 800, lerp(540, storm.y, k) - 800, 1600, 1600);
      return true;
    },
  };
}
