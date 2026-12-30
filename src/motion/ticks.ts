import { clamp, smooth } from '@/lib/math';
import { site } from '@/content/site';
import { deviceDust } from '@/dust/deviceDust';
import { doorEye } from '@/gl/layers/door';
import { door } from './door';
import { PARALLAX } from './map';
import { S, view } from './state';

/**
 * The small drawings that sit inside the page, and the name in the hero.
 * Each returns a function to call once a frame.
 */

/** The canvas is made as sharp as this screen needs, and drawn in stage pixels. */
function sharp(cv: HTMLCanvasElement, w: number, h: number) {
  const k = Math.min(2, Math.max(0.5, view.scale * Math.min(window.devicePixelRatio || 1, 2))),
    W = Math.round(w * k),
    H = Math.round(h * k),
    x = cv.getContext('2d')!,
    fresh = cv.width !== W || cv.height !== H;
  if (fresh) {
    cv.width = W;
    cv.height = H;
  }
  x.setTransform(k, 0, 0, k, 0, 0);
  return { x, fresh };
}

/** The bars under the steps: calm while you read, a wave while the word changes. */
export function barsTick(cv: HTMLCanvasElement) {
  const W = 1280,
    UP = 700,
    GAP = 640 / 27,
    STEP = 41,
    last = site.process.steps.length - 1;
  let key = '';
  return () => {
    const now = `${S.step.toFixed(4)} ${S.bars.toFixed(4)} ${S.glow.x.toFixed(0)} ${view.scale} ${view.y}`;
    if (now === key) return;
    key = now;
    // the stage may be lower than the window: the bars run on to its edge, as --over in Desktop.tsx
    const H = UP + Math.ceil(-Math.min(0, view.y)) + 1,
      { x } = sharp(cv, W, H),
      sp = S.step,
      energy = Math.sin(Math.PI * (sp % 1)),
      away = Math.abs(S.glow.x - 960) > 1;
    x.clearRect(0, 0, W, H);
    if (S.bars < 0.002) return;
    for (let j = -42; j <= last * STEP + 42; j++) {
      const X = 640 + (j - sp * STEP) * GAP;
      if (X < -0.5 || X > W + 0.5) continue;
      const k = ((j % STEP) + STEP) % STEP,
        m = Math.min(k, STEP - k);
      if (m === 0 && away && Math.abs(X - 640) < 2) continue;
      const n = Math.abs(Math.sin(j * 12.9898 + 4.1) * 43758.5453) % 1,
        base = m === 0 ? 400 : m === 1 ? 268 + n * 26 : m === 2 ? 212 + n * 26 : 60 + 90 * Math.exp(-m / 7) + n * 66;
      const wave = Math.sin(j * 0.42 - sp * 16) * 0.5 + Math.sin(j * 1.3 + sp * 9 + n * 6) * 0.5;
      const h = (m === 0 ? base * (1 - 0.18 * energy) : base * (1 + energy * (0.3 + 0.55 * (wave + 1)) * (m <= 2 ? 0.35 : 1))) * S.bars;
      const a = (m === 0 ? 0.62 : m <= 2 ? 0.32 : 0.17) * (1 - 0.62 * Math.pow(Math.min(1, Math.abs(X - 640) / 640), 1.3));
      x.fillStyle = `rgba(232,246,247,${a.toFixed(3)})`;
      x.fillRect(clamp(Math.round(X), 0, W - 1), UP - h, 1, H - UP + h);
    }
  };
}

/** The point of light on the long bar, with dust turning around it. It is the same light that opens the projects. */
export function glowTick(cv: HTMLCanvasElement) {
  const R = 260,
    ring = Array.from({ length: 220 }, () => ({
      a: Math.random() * 6.283,
      r: 8 + Math.pow(Math.random(), 1.4) * 70,
      w: (0.15 + Math.random() * 0.5) * (Math.random() < 0.85 ? 1 : -1),
      y: (Math.random() - 0.5) * 10,
      tw: Math.random() * 6.283,
      violet: Math.random() < 0.13,
    }));
  const sparks = Array.from({ length: 24 }, () => ({
    x: (Math.random() - 0.5) * 40,
    v: 10 + Math.random() * 26,
    ph: Math.random(),
    len: 60 + Math.random() * 80,
    violet: Math.random() < 0.13,
  }));
  let shown = false;
  return (t: number) => {
    const g = S.glow,
      off = Math.abs(S.step - Math.round(S.step)),
      L = g.on * g.dim * (1 - 0.88 * clamp(off / 0.22)) * (0.92 + 0.08 * Math.sin(t * 1.6));
    if (L < 0.004) {
      if (shown) cv.style.visibility = 'hidden';
      shown = false;
      return;
    }
    const { x } = sharp(cv, R * 2, R * 2);
    if (!shown) cv.style.visibility = 'inherit';
    shown = true;
    cv.style.transform = `translate(${(g.x - R).toFixed(1)}px,${(g.y - R).toFixed(1)}px)`;
    x.clearRect(0, 0, R * 2, R * 2);
    x.globalCompositeOperation = 'lighter';
    const radial = (r: number, stops: [number, number][], sx = 1, sy = 1) => {
      x.save();
      x.translate(R, R);
      x.scale(sx, sy);
      const f = x.createRadialGradient(0, 0, 0, 0, 0, r);
      stops.forEach(([o, a]) => f.addColorStop(o, `rgba(255,255,255,${(a * L).toFixed(4)})`));
      x.fillStyle = f;
      x.fillRect(-r, -r, r * 2, r * 2);
      x.restore();
    };
    radial(240, [
      [0, 0.07],
      [0.12, 0.04],
      [0.3, 0.015],
      [0.6, 0.004],
      [1, 0],
    ]);
    radial(46, [
      [0, 0.55],
      [0.15, 0.22],
      [0.45, 0.05],
      [1, 0],
    ]);
    radial(
      60,
      [
        [0, 0.35],
        [0.35, 0.09],
        [1, 0],
      ],
      0.03,
      1,
    );
    if (g.spill > 0.01) {
      const f = x.createLinearGradient(0, R, 0, R + 220);
      f.addColorStop(0, `rgba(255,255,255,${(0.7 * L * g.spill).toFixed(3)})`);
      f.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = f;
      x.fillRect(R, R, 1, 220);
    }
    const tint = (violet: boolean, a: number) => (x.fillStyle = `rgba(${violet ? '196,168,255' : '255,255,255'},${clamp(a).toFixed(3)})`);
    ring.forEach((q) => {
      const a = q.a + t * q.w,
        z = Math.sin(a),
        depth = 0.5 + 0.5 * z;
      tint(q.violet, L * (0.15 + 0.6 * depth) * (0.6 + 0.4 * Math.sin(t * 2.2 + q.tw)) * (1 - q.r / 90));
      x.fillRect(R + Math.cos(a) * q.r, R + z * q.r * 0.22 + q.y - Math.cos(a) * q.r * 0.08, 0.8 + depth, 0.8 + depth);
    });
    sparks.forEach((q) => {
      const ph = ((t * q.v) / q.len + q.ph) % 1;
      tint(q.violet, L * 0.5 * Math.sin(ph * Math.PI));
      x.fillRect(R + q.x * (0.4 + ph), R - ph * q.len, 1, 1);
    });
    radial(5, [
      [0, 1],
      [0.5, 0.6],
      [1, 0],
    ]);
    x.globalCompositeOperation = 'source-over';
  };
}

/** Dust around the device in the open project. It rises in its own time and leaves quickly. */
export function projectDustTick(cv: HTMLCanvasElement, scenes: HTMLElement[]) {
  const draw = new Map<number, ReturnType<typeof deviceDust>>();
  let rise = 0,
    open = -1,
    shown = false,
    skip = 0;
  return (t: number, dt: number) => {
    if (S.projectDust < 0.004) {
      if (shown) cv.style.visibility = 'hidden';
      shown = false;
      return;
    }
    const n = clamp(Math.round(S.project), 0, scenes.length - 1),
      near = 1 - Math.min(1, Math.abs(S.project - n) * 2),
      want = smooth((near - 0.3) * 2.2) * S.projectDust;
    rise = open === n ? rise + (want - rise) * (1 - Math.exp(-dt * (want > rise ? 0.9 : 7))) : 0;
    open = n;
    // it moves with the device: slower than the scroll on the way out, and on the way in
    const off = n - S.project;
    cv.style.transform = S.still ? '' : `translateY(${(off * (off < 0 ? 618 * PARALLAX.LEAVE : 618 - PARALLAX.DEVICE)).toFixed(1)}px)`;
    if (skip++ % 2) return; // thirty frames a second are enough for still air
    if (!shown) cv.style.visibility = 'inherit';
    shown = true;
    if (!draw.has(n)) draw.set(n, deviceDust(cv, site.projects[n].device));
    const s = scenes[n].style,
      k = S.still ? want : rise;
    draw.get(n)!(S.still ? 9 : t, k, 0.35 + 0.65 * k, Number(s.getPropertyValue('--x')) || 0, Number(s.getPropertyValue('--y')) || 0);
  };
}

/** The door pushes the two halves of the name apart, and its light runs outward over the letters. */
export function nameTick(root: HTMLElement) {
  const halves = [...root.querySelectorAll<HTMLElement>('.name > *')],
    sides = [...root.querySelectorAll<HTMLElement>('.sides > *')],
    name = root.querySelector<HTMLElement>('.name')!;
  type Letter = { el: HTMLElement; dir: number; x: number; w: number; key: string };
  let letters: Letter[] | null = null,
    gap = -1,
    born = -1;
  const measure = () => {
    letters = halves.flatMap((half, k) => {
      const all = [...half.querySelectorAll<HTMLElement>('.gl')];
      if (!k) all.reverse();
      let x = 0;
      return all.map((el) => {
        const w = Math.max(10, el.offsetWidth - 108 * 0.315),
          l = { el, dir: k ? 1 : -1, x, w, key: '' };
        x += w;
        return l;
      });
    });
  };
  document.fonts.ready.then(measure);
  return (t: number) => {
    if (S.cube > 0.1) return;
    if (door.gap !== gap) {
      gap = door.gap;
      [halves, sides].forEach((pair, i) =>
        pair.forEach((el, k) => (el.style.transform = `translateX(${((k ? 1 : -1) * (gap + 6 * i)).toFixed(2)}px)`)),
      );
    }
    const ip = S.intro,
      seen = ip >= 1 ? 1 : smooth((ip - 0.43) / 0.1);
    if (seen !== born) {
      born = seen;
      name.style.setProperty('--born', seen.toFixed(3));
    }
    if (!letters || seen === 0) return;
    const front = -90 + 640 * (ip >= 1 ? 1 : Math.pow(clamp((ip - 0.53) / 0.27), 1.1)),
      calm = 0.94 + 0.06 * (0.5 + 0.5 * Math.sin(t * 0.9));
    const tone = (d: number) => {
      const n = Math.min(1, (0.34 + 0.72 * Math.exp(-Math.max(0, d) / 190)) * calm),
        on = smooth((front - d) / 90),
        edge = ip >= 1 ? 0 : Math.exp(-Math.pow((d - front + 34) / 44, 2));
      return `rgb(${[
        [120, 104],
        [142, 126],
        [146, 130],
      ].map(([shade, dark]) => {
        const base = dark + (shade + (255 - shade) * n - dark) * on;
        return Math.round(Math.min(255, base + (255 - base) * edge));
      })})`;
    };
    letters.forEach((l) => {
      const lean = 1 + 0.16 * doorEye.x * l.dir,
        key = [0, 0.34, 0.67, 1].map((u) => tone((l.x + 8 + l.w * u) * lean)).join(',');
      if (l.key === key) return;
      l.key = key;
      l.el.style.backgroundImage = `linear-gradient(${l.dir > 0 ? 90 : 270}deg,${key})`;
    });
  };
}
