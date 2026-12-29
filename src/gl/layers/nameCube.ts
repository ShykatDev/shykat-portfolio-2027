import * as THREE from 'three';
import { site } from '@/content/site';
import { clamp, seeded, smooth } from '@/lib/math';
import { DOOR, door } from '@/motion/door';
import { pointer, S } from '@/motion/state';
import { ADD, grains, titleFont, withTitleFont, type Layer } from '../pass';
import { brightPixels } from '../name';
import { NAME_CUBE_FRAG, NAME_CUBE_VERT } from '../shaders/nameCube';

const UNIT = 540 / (10 * Math.tan(Math.PI / 12)),
  LEFT = 831.5,
  RIGHT = 1087.5;

/** The size and place at which the cube, turned and tilted, reaches exactly from one centre line to the other. */
function fitCube(turn: number, tilt: number, out: THREE.Vector4) {
  const ca = Math.cos(turn),
    sa = Math.sin(turn),
    ct = Math.cos(tilt),
    st = Math.sin(tilt);
  const corners = Array.from({ length: 8 }, (_, i) => {
    const x = i & 1 ? 1 : -1,
      y = i & 2 ? 1 : -1,
      z = i & 4 ? 1 : -1,
      X = x * ca + z * sa,
      Z = z * ca - x * sa;
    return [X, y * ct - Z * st, y * st + Z * ct];
  });
  let h = 0.6,
    cx = 0,
    cy = 0.3;
  for (let n = 0; n < 14; n++) {
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    for (const q of corners) {
      const k = (10 * UNIT) / (10 - q[2] * h),
        X = 960 + (cx + q[0] * h) * k,
        Y = 540 - (cy + q[1] * h) * k;
      x0 = Math.min(x0, X);
      x1 = Math.max(x1, X);
      y0 = Math.min(y0, Y);
      y1 = Math.max(y1, Y);
    }
    h *= (RIGHT - LEFT) / (x1 - x0);
    cx += ((LEFT + RIGHT) / 2 - (x0 + x1) / 2) / UNIT;
    cy -= (540 - (y0 + y1) / 2) / UNIT;
  }
  out.set(cx, cy, 0, h);
}

/** The name becomes dust, the dust becomes a cube, and the cube holds the photo. */
export function nameCubeLayer(onReady: () => void): Layer {
  const N = S.slow ? 92000 : 162000,
    MOTES = 2200,
    rnd = seeded(7);
  const name = new Float32Array(N * 3),
    cube = new Float32Array(N * 3),
    r4 = new Float32Array(N * 4),
    mote = new Float32Array(N);
  for (let i = 0; i < N * 4; i++) r4[i] = rnd();
  for (let i = N - MOTES; i < N; i++) mote[i] = 1;
  for (let i = 0; i < N; i++) {
    // plain sand on every side, denser along the edges so the shape is crisp
    const a = rnd() * 2 - 1,
      b = rnd() * 2 - 1,
      sign = (bit: number, k: number) => (k & bit ? 1 : -1);
    if (rnd() < 0.13) {
      const e = Math.floor(rnd() * 12),
        s1 = sign(1, e),
        s2 = sign(2, e),
        axis = e >> 2;
      cube.set(axis === 0 ? [a, s1, s2] : axis === 1 ? [s1, a, s2] : [s1, s2, a], i * 3);
    } else {
      const f = Math.floor(rnd() * 6),
        g = sign(1, f);
      cube.set(f < 2 ? [g, a, b] : f < 4 ? [a, g, b] : [a, b, g], i * 3);
    }
  }
  const num = (value = 0) => ({ value });
  const u = {
    uTime: num(),
    uBurst: num(),
    uSize: num(30 * Math.sqrt(110000 / N)),
    uPix: num(1),
    uSplit: num(),
    uK: num(),
    uAng: num(),
    uTilt: num(),
    uShow: num(),
    uBox: { value: new THREE.Vector4(0, 0.3334, 0, 0.4001) },
  };
  const object = grains({ aName: [name, 3], aCube: [cube, 3], aRnd: [r4, 4], aMote: [mote, 1] }, NAME_CUBE_VERT, NAME_CUBE_FRAG, u, ADD);
  let ready = false;
  withTitleFont(() => {
    // the grains lie exactly on the letters of the real name
    const c = document.createElement('canvas'),
      w = 1920,
      h = 420,
      top = 260;
    c.width = w;
    c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true })!,
      size = 108, // as .name in desktop.css
      base = 515 - top;
    x.font = titleFont(size);
    x.fillStyle = '#fff';
    x.textBaseline = 'alphabetic';
    x.letterSpacing = `${size * -0.035}px`;
    x.fontKerning = 'none'; // the letters on the page stand alone, so they have no kerning
    const [first, last] = site.name;
    x.fillText(first, 960 - DOOR.SHUT - x.measureText(first).width, base);
    x.fillText(last, 960 + DOOR.SHUT, base);
    const on = brightPixels(x, w, h, 100);
    for (let i = 0; i < N; i++) {
      const k = on[Math.floor(rnd() * on.length)] ?? 0;
      name[i * 3] = ((k % w) + rnd() - 960) / UNIT;
      name[i * 3 + 1] = (540 - (Math.floor(k / w) + top + rnd())) / UNIT;
      name[i * 3 + 2] = (rnd() - 0.5) * 0.04;
    }
    object.geometry.getAttribute('aName').needsUpdate = true;
    ready = true;
    onReady();
  });
  let burst = 0;
  return {
    object,
    update({ t, dt, px }) {
      const c = S.cube,
        ip = S.intro;
      if (pointer.press > 0.95 && c > 0.03 && c < 0.9 && !S.still) burst = 0.5;
      burst *= Math.exp(-dt * 1.8);
      // on the way in the grains bring the name; on the way out they take it
      const show =
        S.load < 1
          ? 0
          : ip < 1
            ? smooth((ip - 0.01) / 0.07) * (1 - smooth((ip - 0.475) / 0.1))
            : smooth((c - 0.02) / 0.035) * (1 - smooth((c - 0.93) / 0.06));
      if (!ready || show < 0.003) return false;
      const turn = smooth((c - 0.5) / 0.36);
      u.uTime.value = S.still ? 0 : t;
      u.uBurst.value = burst;
      u.uPix.value = px;
      u.uShow.value = show;
      u.uSplit.value = (door.gap - DOOR.SHUT) / UNIT;
      u.uK.value = ip < 1 ? (S.still ? 0 : 0.64 * Math.pow(1 - clamp((ip - 0.015) / 0.47), 2.1)) : Math.pow(clamp((c - 0.05) / 0.39), 1.12);
      u.uAng.value = (-Math.PI / 2) * turn;
      u.uTilt.value = 0.34 * Math.sin(Math.PI * turn);
      if (c > 0 && c < 1) fitCube(u.uAng.value, u.uTilt.value, u.uBox.value);
      return true;
    },
  };
}
