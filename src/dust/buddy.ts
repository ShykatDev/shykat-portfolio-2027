type Grain = { i: number; u: number; a: number; b: number; c: number; v: number; e: number; h: number; dx: number; dy: number };
type Mode = 'office' | 'learn' | 'relax' | 'sleep';

// ---- The liquid: one drop of dust that pours itself into whatever tells what I am doing, moves as that thing moves,
// then melts back into a drop and becomes the next. A scene gives every grain a point in space at a moment.
const S = Math.sin,
  C = Math.cos,
  TAU = 6.2832,
  abs = Math.abs,
  ex = Math.exp;
const cl = (v: number) => Math.max(0, Math.min(1, v)),
  ez = (v: number) => {
    v = cl(v);
    return v * v * (3 - 2 * v);
  },
  fr = (v: number) => v - Math.floor(v);
const ry = (p: number[], a: number) => [p[0] * C(a) + p[2] * S(a), p[1], p[2] * C(a) - p[0] * S(a)],
  rx = (p: number[], a: number) => [p[0], p[1] * C(a) + p[2] * S(a), p[2] * C(a) - p[1] * S(a)],
  rz = (p: number[], a: number) => [p[0] * C(a) - p[1] * S(a), p[0] * S(a) + p[1] * C(a), p[2]];
const ball = (g: { u: number; i: number }) => {
  const y = 1 - 2 * g.u,
    r = Math.sqrt(1 - y * y),
    a = g.i * 2.399963;
  return [r * C(a), y, r * S(a)];
};

const h1 = (n: number) => fr(S(n * 127.1 + 311.7) * 43758.5453),
  mixv = (a: number, b: number, k: number) => a + (b - a) * k;
const seg = (P: number[][], k: number) => {
  const f = k * (P.length - 1),
    i = Math.min(P.length - 2, Math.floor(f)),
    s = f - i;
  return [mixv(P[i][0], P[i + 1][0], s), mixv(P[i][1], P[i + 1][1], s)];
};
const curve = (P: number[][], u: number) => {
  const n = P.length,
    f = u * n,
    i = Math.floor(f) % n,
    s = f - Math.floor(f),
    a = P[(i + n - 1) % n],
    b = P[i],
    c = P[(i + 1) % n],
    d = P[(i + 2) % n],
    q = (k: number) =>
      0.5 * (2 * b[k] + (c[k] - a[k]) * s + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * s * s + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * s * s * s);
  return [q(0), q(1)];
}; // closed
const rrect = (u: number, w: number, h: number, r: number): number[] => {
  const a = 2 * (w - 2 * r),
    b = 2 * (h - 2 * r),
    c = TAU * r,
    L = a + b + c;
  let s = u * L;
  const W = w / 2,
    H = h / 2,
    sides: [number, (k: number) => number[]][] = [
      [w - 2 * r, (k) => [-W + r + k, -H]],
      [c / 4, (k) => [W - r + r * S(k / r), -H + r - r * C(k / r)]],
      [h - 2 * r, (k) => [W, -H + r + k]],
      [c / 4, (k) => [W - r + r * C(k / r), H - r + r * S(k / r)]],
      [w - 2 * r, (k) => [W - r - k, H]],
      [c / 4, (k) => [-W + r - r * S(k / r), H - r + r * C(k / r)]],
      [h - 2 * r, (k) => [-W, H - r - k]],
      [c / 4, (k) => [-W + r - r * C(k / r), -H + r - r * S(k / r)]],
    ];
  for (const [l, f] of sides) {
    if (s <= l) return f(s);
    s -= l;
  }
  return [-W + r, -H];
};
// which key goes down now: about seven a second, with short rests; returns 0..1 for key k of n
const press = (t: number, k: number, n: number, sp = 7) => {
  let v = 0;
  for (let j = 0; j < 2; j++) {
    const s = Math.floor(t * sp) - j,
      f = t * sp - s;
    if (h1(s * 0.37) > 0.12 && Math.floor(h1(s) * n) === k) v = Math.max(v, f < 0.25 ? f * 4 : Math.max(0, 1 - (f - 0.25) / 1.3));
  }
  return v;
};
const drop = (t: number, g: Grain, amp = 1) => {
  const d = ball(g),
    w = S(d[0] * 3.4 + t * 2.4) * 0.5 + S(d[1] * 4.1 - t * 1.9 + 1) * 0.5 + S(d[2] * 3.1 + t * 1.6 + 2) * 0.5,
    r = 13.4 * (1 + 0.13 * amp * w),
    q = ry([d[0] * r, d[1] * r, d[2] * r], t * 0.5);
  return [q[0], q[1], q[2], 0, g.v < 0.08 ? 1 : 0, 1];
};
// each scene: [x, y, z, light, violet, seen]; y grows downward, the ground is at 21
const SC: Record<string, (t: number, g: Grain) => number[]> = {
  laptop(t, g) {
    const u = g.u,
      yaw = 0.42 + S(t * 0.5) * 0.08;
    let q,
      l = 0.1,
      v = 0,
      a = 1;
    const scr = (x: number, y: number) => [x, -y * C(0.24), -11 - y * S(0.24)]; // the lid leans back
    if (u < 0.17) {
      const p = rrect(u / 0.17, 36, 23, 2);
      q = scr(p[0], p[1] + 12.4);
      l = 0.35;
    } else if (u < 0.33) {
      const p = rrect((u - 0.17) / 0.16, 37, 22, 2);
      q = [p[0], 1, p[1] + 1];
      l = 0.35;
    } else if (u < 0.63) {
      const k = Math.floor(((u - 0.33) / 0.3) * 40),
        r = Math.floor(k / 10),
        c = k % 10,
        d = press(t, k, 40),
        e = press(t + 0.05, (k * 7) % 40, 40);
      q = [(c - 4.5) * 3.2 + (g.a - 0.5) * 2 + r * 0.3, 0.4 + d * 1.3, -7 + r * 2.9 + (g.b - 0.5) * 1.5];
      v = d > 0.15 ? 1 : 0;
      l = 0.7 * d - 0.05;
      if (e < -1) l = 0;
    } else if (u < 0.67) {
      const p = rrect((u - 0.63) / 0.04, 9, 4.4, 1);
      q = [p[0], 0.8, p[1] + 8];
      l = 0;
    } else {
      // lines of code write themselves on the screen
      const LN = [
          [0, 13],
          [2, 19],
          [4, 14],
          [4, 21],
          [2, 9],
          [0, 6],
        ],
        k = ((u - 0.67) / 0.33) * 6,
        i = Math.min(5, Math.floor(k)),
        s = k - i,
        T = fr(t / 7.5) * 7.4,
        done = cl(T - i),
        on = s <= done,
        x = -14.5 + LN[i][0] + LN[i][1] * (on ? s : done);
      q = scr(x, 20.4 - i * 3.1 + (g.b - 0.5) * 0.7);
      v = i === 1 || i === 3 ? (s < 0.4 ? 1 : 0) : 0;
      l = 0.25;
      a = on ? 1 : 0;
      if (T > 6.9) a *= 1 - (T - 6.9) * 2;
      if (!on && i === Math.floor(T) && s > 0.75) {
        a = fr(t * 1.6) < 0.6 ? 1 : 0;
        q = scr(x + 0.8, 20.4 - i * 3.1 + (g.b - 0.5) * 2.2);
        v = 1;
      }
    }
    q = rx(ry(q, yaw), 0.5);
    return [q[0], q[1] + 9, q[2], l, v, a];
  },
  keyboard(t, g) {
    const ROW = [7, 6, 5],
      rs = [0, 7, 13];
    let q,
      l = 0,
      v = 0;
    const wave = (x: number, z: number) => {
      const f = fr(t / 3.6) * 3.6,
        r = Math.hypot(x, z - 8.5);
      return f < 1.6 ? S(r * 0.55 - f * 11) * 1.5 * ex(-Math.pow(r - f * 20, 2) * 0.012) : 0;
    };
    if (g.u < 0.2) {
      const p = rrect(g.u / 0.2, 46, 24, 3);
      q = [p[0], 2, p[1]];
      l = 0.15;
    } else if (g.u < 0.9) {
      const kk = ((g.u - 0.2) / 0.7) * 18,
        k = Math.floor(kk),
        r = k < 7 ? 0 : k < 13 ? 1 : 2,
        c = k - rs[r],
        d = press(t, k, 18, 6),
        p = rrect(fr(kk), 4.1, 3.2, 0.8).map((e) => e * (g.b < 0.12 ? 0.3 + g.c * 0.5 : 1)),
        x = (c - (ROW[r] - 1) / 2) * 6.1 + p[0],
        z = -7.6 + r * 5.1 + p[1];
      q = [x, 0.4 + d * 1.9 + wave(x, z), z];
      v = d > 0.12 ? 1 : 0;
      l = (g.b < 0.3 ? -0.2 : 0.1) + 0.8 * d;
    } else {
      const p = rrect((g.u - 0.9) / 0.1, 20, 3.4, 1),
        f = fr(t / 3.6) * 3.6,
        d = f < 0.5 ? S((f / 0.5) * Math.PI) : 0;
      q = [p[0], 0.4 + d * 2, 7.8 + p[1]];
      v = d > 0.2 ? 1 : 0;
      l = 0.2 + 0.6 * d;
    }
    q = rx(ry(q, -0.28 + S(t * 0.5) * 0.07), 0.82);
    return [q[0], q[1] + 2, q[2], l, v, 1];
  },
  code(t, g) {
    const o = 1.4 * S(t * 1.5),
      w = 0.9;
    let p,
      l = 0.2,
      v = 0,
      a = 1;
    const L = [
        [-13 - o, -9],
        [-21 - o, 0],
        [-13 - o, 9],
      ],
      R = [
        [13 + o, -9],
        [21 + o, 0],
        [13 + o, 9],
      ];
    if (g.u < 0.27) p = seg(L, g.u / 0.27);
    else if (g.u < 0.54) p = seg(R, (g.u - 0.27) / 0.27);
    else {
      const LN = [
          [-8.5, 9],
          [-5.5, 12],
          [-8.5, 6],
        ],
        k = ((g.u - 0.54) / 0.46) * 3,
        i = Math.min(2, Math.floor(k)),
        s = k - i,
        T = fr(t / 5) * 4.4,
        d = cl(T - i),
        on = s <= d;
      p = [LN[i][0] + LN[i][1] * (on ? s : d), -5.4 + i * 5.4];
      v = i === 1 ? 1 : 0;
      a = on ? 1 : 0;
      if (T > 3.9) a *= 1 - (T - 3.9) * 2;
      if (!on && i === Math.floor(T) && s > 0.7) {
        a = fr(t * 1.6) < 0.6 ? 1 : 0;
        p = [p[0] + 1, p[1] + (g.b - 0.5) * 3.6];
        v = 1;
      }
    }
    return [p[0] + g.dx * 0.5 * w, p[1] + g.dy * 0.5 * w, (g.c - 0.5) * 3, l, v, a];
  },
  book(t, g) {
    const pg = (s: number, z: number, side: number, lift = 0) => {
        const x = s * 19;
        return [side * x * C(lift), -3.6 * S(Math.PI * Math.pow(s, 0.6)) - x * S(lift), z];
      },
      u = g.u;
    let q,
      l = 0.1,
      v = 0,
      a = 1;
    if (u < 0.34) {
      const side = g.i % 2 ? 1 : -1,
        k = (u / 0.34) * 3,
        i = Math.floor(k),
        s = k - i;
      q = i === 0 ? pg(s, -12, side) : i === 1 ? pg(1, -12 + 24 * s, side) : pg(1 - s, 12, side);
      if (g.v < 0.3 && i === 2) q[1] += 1.4;
      l = 0.35;
    } else if (u < 0.4) {
      q = [0, 0.4, -12 + (24 * (u - 0.34)) / 0.06];
      l = 0.2;
    } else if (u < 0.7) {
      const side = g.i % 2 ? 1 : -1,
        n = Math.floor(((u - 0.4) / 0.3) * 6),
        s = 0.16 + g.a * (n === 5 ? 0.35 : 0.66),
        z = -8.5 + n * 3.4,
        read = fr(t / 6.4) * 12,
        me = (side < 0 ? 0 : 6) + n + (s - 0.16) / 0.66;
      q = pg(s, z + (g.b - 0.5) * 0.5, side);
      v = abs(me - read) < 0.55 ? 1 : 0;
      l = v ? 0.6 : -0.05;
    } else {
      const f = ez(fr(t / 3.2) * 1.9),
        s = g.a,
        z = g.b < 0.75 ? -12 + 24 * g.c : g.v < 0.5 ? -12 : 12,
        an = Math.PI * f,
        bend = S(an) * 0.7 * s,
        x = (g.b < 0.4 ? 1 : s) * 19;
      q = [x * C(an - bend), -3.2 * S(Math.PI * s) * (1 - S(an)) - x * S(an - bend) * 0.86, z];
      l = 0.15;
      a = S(an) > 0.03 ? 0.9 : 0.35;
    }
    q = rx(ry(q, 0.3 + S(t * 0.4) * 0.08), 0.72);
    return [q[0], q[1] + 5, q[2], l, v, a];
  },
  bulb(t, g) {
    const f = fr(t / 4.2) * 4.2,
      lit = f < 0.25 ? f * 4 : f < 0.4 ? 0.4 : f < 3.2 ? 1 : Math.max(0, 1 - (f - 3.2) * 1.5);
    let q,
      l = 0,
      v = 0,
      a = 1;
    if (g.u < 0.56) {
      const d = ball({ u: g.u / 0.56, i: g.i }),
        w = 1 + 0.03 * S(d[0] * 4 + t * 2),
        nk = d[1] > 0.45 ? 1 - (d[1] - 0.45) * 0.75 : 1;
      q = [d[0] * 12.4 * nk * w, -6 + d[1] * 12.4 * w + (d[1] > 0.45 ? (d[1] - 0.45) * 6 : 0), d[2] * 12.4 * nk];
      q = ry(q, t * 0.3);
      l = 0.55 * lit * 0.5 + (Math.hypot(d[0], d[1]) > 0.86 ? 0.35 : -0.12);
      v = lit > 0.5 && g.v < 0.3 ? 1 : 0;
    } else if (g.u < 0.72) {
      const n = g.i % 4,
        A = g.a * TAU,
        r = [5.2, 5.2, 5, 2.8][n];
      q = [r * C(A), 11.4 + n * 2.3, r * S(A) * 0.5];
      l = 0.2;
    } else if (g.u < 0.84) {
      const s = (g.u - 0.72) / 0.12,
        x = (s - 0.5) * 9;
      q = [x, s < 0.12 || s > 0.88 ? 2 + (0.5 - abs(s - 0.5)) * 10 : -4 + S(s * 32) * 2, 0];
      v = 1;
      l = 0.2 + 0.8 * lit;
    } else {
      const n = Math.floor(g.a * 9),
        A = Math.PI + (n / 8) * Math.PI,
        r = 16.5 + fr(g.b + t * 0.4) * 5.5;
      q = [r * C(A), -6 + r * S(A), 0];
      a = lit * S(Math.PI * fr(g.b + t * 0.4));
      v = 1;
      l = 0.3;
    }
    return [q[0], q[1], q[2], l, v, a];
  },
  pen(t, g) {
    const P = fr(t / 6) * 1.25,
      y = (s: number) => 11 - C(s * 40) * 3.1 * (0.62 + 0.38 * S(s * 9 + 1)),
      x = (s: number) => -20 + 38 * s - S(s * 40) * 2.3,
      tip = Math.min(1, P);
    let q,
      l = 0.2,
      v = 0,
      a = 1;
    if (g.u < 0.42) {
      const s = g.u / 0.42,
        on = s < tip;
      q = on ? [x(s), y(s), 0] : [x(tip), y(tip), 0];
      v = 1;
      a = on ? (P > 1 ? 1 - (P - 1) * 4 : 1) : 0;
      l = 0.4 * ex(-(tip - s) * 9);
    } else {
      const s = (g.u - 0.42) / 0.58,
        L = 27 * s,
        r = s < 0.16 ? (2.6 * s) / 0.16 : 2.6,
        A = g.a * TAU,
        up = P > 1 ? S((P - 1) * 4 * Math.PI) * 6 : 0,
        tx = x(P > 1 ? 1 - ez((P - 1) * 4) : tip),
        ty = y(P > 1 ? 1 - ez((P - 1) * 4) : tip);
      const e = g.b < 0.5 ? (g.a < 0.5 ? 0 : Math.PI) : A;
      q = [tx + L * 0.62 + r * C(e) * 0.8, ty - up - L * 0.8 + r * C(e) * 0.62, r * S(e)];
      l = s > 0.93 || abs(s - 0.8) < 0.02 || abs(s - 0.16) < 0.02 ? 0.5 : 0.08;
    }
    return [q[0] - 2, q[1] + 1, q[2], l, v, a];
  },
  phones(t, g) {
    const bt = Math.pow(0.5 + 0.5 * S(t * 5.2), 3),
      n = S(t * 2.6) * 0.1;
    let q,
      l = 0.15,
      v = 0,
      a = 1;
    if (g.u < 0.3) {
      const A = Math.PI + (g.u / 0.3) * Math.PI,
        r = 15.5 + (g.b < 0.5 ? 1.3 : 0);
      q = [r * C(A), 2 + r * S(A) * 1.12, (g.c - 0.5) * 3.4];
      l = 0.25;
    } else if (g.u < 0.74) {
      const s = g.i % 2 ? 1 : -1,
        d = ball({ u: (g.u - 0.3) / 0.44, i: g.i >> 1 });
      q = [s * 15.2 + d[0] * 4.2 * (1 + 0.14 * bt), 7 + d[1] * 8.2 * (1 + 0.05 * bt), d[2] * 6.4];
      l = 0.12 + 0.2 * bt;
      v = d[0] * s < -0.25 && g.v < 0.6 ? 1 : 0;
    } else {
      const s = g.i % 2 ? 1 : -1,
        w = fr(g.b + t * 0.83),
        r = 4 + w * 9,
        A = (g.a - 0.5) * 1.7;
      q = [s * (17.5 + r * C(A) * 0.62), 7 + r * S(A) * 1.3, 0];
      const k = Math.floor(g.b * 3) / 3,
        w2 = fr(k + t * 0.83),
        r2 = 3 + w2 * 9;
      q = [s * (18 + r2 * C(A) * 0.6), 7 + r2 * S(A) * 1.4, 0];
      a = S(Math.PI * w2) * 0.9;
      v = 1;
      l = 0.1;
    }
    q = rz(ry(q, 0.32 + S(t * 0.6) * 0.12), n);
    return [q[0], q[1], q[2], l, v, a];
  },
  pad(t, g) {
    const B = [
        [-10, -9],
        [0, -7.6],
        [10, -9],
        [18, -7],
        [22, 2],
        [23.4, 11.4],
        [18.4, 13.6],
        [12, 6],
        [0, 5],
        [-12, 6],
        [-18.4, 13.6],
        [-23.4, 11.4],
        [-22, 2],
        [-18, -7],
      ],
      u = g.u,
      st = (k: number) => [S(t * 2.3 + k * 2) * 1.7, C(t * 1.7 + k) * 1.5];
    let p,
      z = 0,
      l = 0.15,
      v = 0;
    if (u < 0.44) {
      const w = 1 + 0.012 * S(t * 2 + u * 40);
      p = curve(B, u / 0.44);
      p = [p[0] * w, p[1] * w];
      z = (g.c - 0.5) * 5;
      l = 0.3;
    } else if (u < 0.56) {
      p = curve(B, g.a);
      const k = Math.sqrt(g.b) * 0.9;
      p = [p[0] * k, p[1] * k - 0.6];
      l = -0.22;
      z = 2;
    } else if (u < 0.68) {
      const h = g.a < 0.5,
        dir = Math.floor(fr(t * 0.7) * 4),
        arm = h ? (g.b < 0.5 ? 0 : 1) : g.b < 0.5 ? 2 : 3,
        s = (g.b * 2 - 1) * 3.6;
      p = h ? [-13 + s, -2.6 + (g.c - 0.5) * 2] : [-13 + (g.c - 0.5) * 2, -2.6 + s];
      v = arm === dir ? 1 : 0;
      l = v ? 0.6 : 0.15;
      z = 3;
    } else if (u < 0.84) {
      const n = g.i % 4,
        d = press(t, n, 5, 3.4),
        A = g.a * TAU,
        r = 1.5 * (g.b < 0.7 ? 1 : 0.5) * (1 + d * 0.3),
        c = [
          [13, -6.2],
          [16.7, -2.6],
          [13, 1],
          [9.3, -2.6],
        ][n];
      p = [c[0] + r * C(A), c[1] + r * S(A)];
      v = d > 0.12 ? 1 : 0;
      l = 0.2 + 0.7 * d;
      z = 3 - d * 2;
    } else {
      const s = g.i % 2,
        o = st(s),
        A = g.a * TAU,
        r = g.b < 0.6 ? 3 : 1.9;
      p = [(s ? 5.4 : -5.4) + r * C(A) + (r < 2.5 ? o[0] : o[0] * 0.35), 1.4 + r * S(A) + (r < 2.5 ? o[1] : o[1] * 0.35)];
      l = 0.2;
      z = 3.5;
    }
    const q = rx(rz([p[0], p[1], z], S(t * 1.1) * 0.1), -0.32);
    return [q[0], q[1] - 1, q[2], l, v, 1];
  },
  cup(t, g) {
    const u = g.u,
      A = g.a * TAU,
      R = (y: number) => 11.2 - 2.6 * Math.pow(cl(y), 2.2);
    let q,
      l = 0.1,
      v = 0,
      a = 1;
    if (u < 0.16) {
      q = [11.2 * C(A), -3, 11.2 * S(A)];
      l = 0.35;
    } else if (u < 0.46) {
      const y = g.b,
        e = g.c < 0.42 ? (g.v < 0.5 ? 0 : Math.PI) : A;
      q = [R(y) * C(e), -3 + 17 * y, R(y) * S(e)];
      l = g.c < 0.42 ? 0.3 : -0.12;
    } else if (u < 0.52) {
      q = [R(1) * C(A), 14, R(1) * S(A)];
      l = 0.2;
    } else if (u < 0.6) {
      const h = -1.35 + ((u - 0.52) / 0.08) * 2.7;
      q = [10.2 + 6 * C(h), 4.6 + 5.2 * S(h), (g.c - 0.5) * 1.6];
      l = 0.3;
    } else if (u < 0.72) {
      const r = 10 * Math.sqrt(g.b);
      q = [r * C(A), -1.8 + S(r * 0.8 - t * 2.2) * 0.35, r * S(A)];
      v = 1;
      l = 0.1;
    } else if (u < 0.82) {
      q = [17 * C(A), 15.6, 17 * S(A) * 0.9];
      l = 0.05;
    } else {
      const n = g.i % 3,
        f = fr(g.b + t / 3.6 + n * 0.3),
        y = -5 - f * 17;
      q = [(n - 1) * 4.6 + S(f * 6.5 + t * 0.9 + n * 2) * (1 + 2.6 * f), y, g.dx];
      a = Math.min(1, f * 5) * (1 - f) * 0.9;
      l = 0;
    }
    q = rx(q, 0.42);
    return [q[0] - 1.5, q[1] + 2, q[2], l, v, a];
  },
  pool(t, g) {
    const b = S(t * 0.95);
    if (g.u < 0.8) {
      const d = ball({ u: g.u / 0.8, i: g.i }),
        r = 17 + 0.4 * b;
      return [d[0] * r * (1.1 - 0.02 * b), 14.5 + d[1] * r * (0.33 + 0.045 * b), d[2] * r, 0, g.v < 0.08 ? 1 : 0, 1];
    }
    const n = g.i % 3,
      f = fr(t / 6.5 + n / 3),
      sz = 1.6 + f * 2.6,
      p = seg(
        [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ],
        g.a,
      );
    return [6 + f * 15 + S(f * 6 + n) * 1.8 + p[0] * sz, 5 - f * 25 + p[1] * sz, 0, 0.35, 1, S(Math.PI * f)];
  },
  moon(t, g) {
    const sw = S(t * 0.6) * 0.09;
    if (g.u < 0.86) {
      let x, y, l;
      if (g.u < 0.52) {
        const k = (g.u / 0.52) * 2;
        if (k < 1) {
          const A = 0.95 + k * (TAU - 1.9);
          x = 15 * C(A);
          y = 15 * S(A);
        } else {
          const A = 1.62 + (k - 1) * (TAU - 3.24);
          x = 8.75 + 12.2 * C(A);
          y = 12.2 * S(A);
        }
        l = 0.3;
      } else {
        const A = 0.95 + g.a * (TAU - 1.9),
          ro = 15,
          cx = C(A),
          sy = S(A),
          ix = 8.75,
          B = cx * ix,
          D = B * B - (ix * ix - 12.2 * 12.2),
          ri = D > 0 ? Math.max(0, B + Math.sqrt(D)) : 0,
          r = Math.max(ri, 0) + (ro - Math.max(ri, 0)) * Math.sqrt(g.b);
        x = r * cx;
        y = r * sy;
        l = -0.12 + 0.16 * -cx;
      }
      const q = rz([x, y, 0], 0.42 + sw);
      return [q[0] - 2, q[1] - 1 + S(t * 0.6 + 1) * 0.8, (g.c - 0.5) * 4, l, 0, 1];
    }
    const n = g.i % 5,
      c = [
        [13, -14],
        [19, -3],
        [8, -1.5],
        [15, 9],
        [-21, -15],
      ][n],
      k = Math.pow(0.5 + 0.5 * S(t * (0.8 + n * 0.17) + n * 2), 2),
      arm = g.a < 0.5,
      s = (g.b * 2 - 1) * (1.2 + 1.6 * k);
    return [c[0] + (arm ? s : 0), c[1] + (arm ? 0 : s), 0, 0.3, 1, 0.25 + 0.75 * k];
  },
  sheep(t, g) {
    const n = 5.4,
      f = fr(t / n),
      x0 = -31 + f * 62,
      j = cl((x0 + 15) / 30),
      jump = j > 0 && j < 1 ? S(Math.PI * j) : 0,
      hop = jump * 17,
      step = jump ? 0 : S(t * 9),
      tilt = jump ? -C(Math.PI * j) * 0.38 : 0,
      seen = cl((31 - abs(x0)) / 6);
    let p,
      l = 0.1,
      v = 0;
    if (g.u < 0.28) {
      const k = g.u / 0.28;
      if (k < 0.62) {
        const r = Math.floor(k / 0.31),
          s = fr(k / 0.31);
        return [-10 + 20 * s, 8.5 + r * 5, 0, 0.1, 1, 1];
      }
      const m = Math.floor(((k - 0.62) / 0.38) * 3);
      return [-8 + m * 8 + (g.a - 0.5) * 1, 5 + 16 * g.b, 0, 0.15, 1, 1];
    }
    if (g.u < 0.74) {
      const A = g.a * TAU,
        k = g.b < 0.62 ? 1 : Math.sqrt(g.c),
        w = 1 + 0.09 * abs(S(A * 4.5 + 0.4));
      p = [8.6 * C(A) * w * k, 5.6 * S(A) * w * k];
      l = k === 1 ? 0.3 : -0.05;
    } else if (g.u < 0.86) {
      const A = g.a * TAU,
        k = Math.sqrt(g.b);
      p = [10.6 + 2.9 * C(A) * k, -2.2 + 2.3 * S(A) * k];
      if (g.c < 0.16) p = [8.6 - g.b * 2, -3.8 + g.b * 1.2];
      l = 0.25;
    } else {
      const m = g.i % 4,
        o = jump ? (m < 2 ? -0.7 : 0.7) * jump : (m % 2 ? 1 : -1) * step * 0.35,
        bx = [-5, -2.8, 3, 5.2][m],
        s = g.b * 5.6;
      p = [bx + S(o) * s, 4.6 + C(o) * s];
      l = 0.2;
    }
    const q = rz([p[0], p[1], 0], tilt);
    return [x0 + q[0], 10.8 - hop + q[1] - abs(step) * 0.5, g.dx * 0.4, l, v, seen];
  },
};

const grains = (n: number, seed: number): Grain[] => {
  let s = seed * 977 + 23;
  const r = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  return Array.from({ length: n }, (_, i) => {
    const an = r() * TAU,
      m = -Math.log(1 - r() * 0.98);
    return { i, u: (i + 0.5) / n, a: r(), b: r(), c: r(), v: r(), e: r(), h: r(), dx: C(an) * m, dy: S(an) * m };
  });
};
const SETS: Record<Mode, string[]> = {
  office: ['laptop', 'keyboard', 'code'],
  learn: ['book', 'pen', 'bulb'],
  relax: ['phones', 'pad', 'cup'],
  sleep: ['pool', 'moon', 'sheep'],
};
const OF: Record<string, Mode> = { 'At the office': 'office', Working: 'office', Learning: 'learn', Relaxing: 'relax', Asleep: 'sleep' };
const N = 1000,
  W = 200,
  H = 142,
  CX = 100,
  CY = 84,
  ZOOM = 1.78,
  LD = [-0.62, -0.62],
  SH = [0.36, 0.52, 0.55],
  HI = [0.95, 0.98, 0.96],
  VI = [0.76, 0.65, 1];
// it rests as a drop, pours, stays, melts; long rests keep it calm beside the page
const HOLD = 3,
  POUR = 2.7,
  STAY = 11,
  MELT = 2.1,
  END = HOLD + POUR + STAY;
let G: Grain[] | null = null,
  st: { mode: Mode; n: number; f: number; k: number } | null = null;
const stamps: Record<number, HTMLCanvasElement> = {};
const stamp = (r: number, g: number, b: number) => {
  const q = (v: number) => Math.round(cl(v) * 7),
    key = q(r) * 64 + q(g) * 8 + q(b);
  if (stamps[key]) return stamps[key];
  const o = document.createElement('canvas');
  o.width = o.height = 16;
  const x = o.getContext('2d')!,
    gr = x.createRadialGradient(8, 8, 0, 8, 8, 8),
    c = [r, g, b].map((v) => Math.round((q(v) / 7) * 255)).join();
  gr.addColorStop(0, 'rgba(' + c + ',1)');
  gr.addColorStop(0.45, 'rgba(' + c + ',0.9)');
  gr.addColorStop(1, 'rgba(' + c + ',0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 16, 16);
  return (stamps[key] = o);
};
// on to the next scene, now
export const nextScene = () => {
  if (st && st.f >= HOLD && st.f < END) st.f = END + (1 - st.k) * MELT;
  else if (st && st.f < HOLD) st.f = HOLD;
};
// born: 0..1, how far it has gathered out of the loose dust it first appears as
export const resetBuddy = () => {
  st = null;
};
export const paintBuddy = (ctx: CanvasRenderingContext2D, name: string, t: number, dt: number, still: boolean, born = 1) => {
  const mode = OF[name] || 'relax';
  if (!G) G = grains(N, 5);
  if (!st) st = { mode, n: 0, f: 0, k: 0 };
  if (st.mode !== mode) {
    if (still || st.f < HOLD) {
      st.mode = mode;
      st.n = 0;
    } else nextScene();
  } // a new mode: melt first
  st.f += dt;
  if (still) st.f = HOLD + POUR + 1;
  if (st.f > END + MELT) {
    st.f = 0;
    if (st.mode !== mode) {
      st.mode = mode;
      st.n = 0;
    } else st.n = (st.n + 1) % 3;
  }
  const f0 = st.f,
    k = (st.k = f0 < HOLD ? 0 : f0 < HOLD + POUR ? (f0 - HOLD) / POUR : f0 < END ? 1 : Math.max(0, 1 - (f0 - END) / MELT)),
    sc = SC[SETS[st.mode][st.n]],
    swell = S(Math.PI * k);
  ctx.clearRect(0, 0, W, H);
  for (const g of G) {
    let q = sc(t, g);
    q[0] += S(q[1] * 0.2 - t * 1.2) * 0.26;
    q[1] += S(q[0] * 0.17 + t * 1.4) * 0.26;
    if (k < 1) {
      const e = ez(k * 1.8 - (0.45 * cl(0.5 - q[1] / 44) + 0.35 * g.e)),
        d = drop(t * 0.7, g, 0.9 + 1.5 * swell),
        w = S(Math.PI * e);
      q = [
        mixv(d[0], q[0], e) + S(d[1] * 0.28 + t * 2.2) * 2.4 * w,
        mixv(d[1], q[1], e) + w * 3.4,
        mixv(d[2], q[2], e),
        mixv(d[3], q[3], e),
        e > 0.5 ? q[4] : d[4],
        mixv(1, q[5], e),
      ];
    }
    if (q[5] < 0.02) continue;
    const p = 105 / (105 - q[2]);
    let x = q[0] + g.dx * 0.15,
      y = q[1] + g.dy * 0.15,
      al = q[5],
      fly = 0;
    if (!still && g.h > 0.82) {
      // some let go, lift off where they were and feather out
      const f = fr(t / (6.5 + 6.5 * g.e) + g.a),
        far = 3 + 34 * g.b * g.b,
        len = Math.hypot(x, y) + 6,
        go = Math.pow(f, 1.25),
        ax = S(y * 0.11 + t * 0.32) + 0.5 * S(x * 0.09 - t * 0.21 + 1),
        ay = C(x * 0.1 - t * 0.27) + 0.5 * S(y * 0.13 + t * 0.19 + 2);
      x += ((x / len) * 0.42 - 0.62) * far * go + ax * 5 * f;
      y += ((y / len) * 0.36 - 0.44) * far * go + ay * 3.6 * f;
      fly = f;
      al *= Math.min(1, f * 9) * (1 - f * f) * 0.85;
    }
    if (born < 1) {
      const b = ez(born * 1.7 - g.e * 0.7),
        o = 1 - b,
        th = g.a * TAU + o * 1.8;
      x += C(th) * o * (12 + 30 * g.b) + S(y * 0.1 + t) * 4 * o;
      y += S(th) * o * (8 + 20 * g.b) - 8 * o;
      al *= b;
    }
    const lit = cl(0.52 + (x * LD[0] + y * LD[1]) * 0.022 + q[2] * 0.014 + (g.v - 0.5) * 0.2 + 0.14 * fly),
      v = Math.min(1, lit * 1.1 + Math.max(0, q[3]) * 0.45),
      m = q[4];
    al *= (0.42 + 0.66 * lit * lit + Math.max(-0.12, q[3] * 0.5) + (m ? 0.16 : 0)) * (0.5 + 0.6 * g.h);
    if (al < 0.015) continue;
    const z = (0.95 + 0.6 * g.e * g.e) * p;
    ctx.globalAlpha = Math.min(1, al);
    ctx.drawImage(
      m ? stamp(VI[0] * (0.8 + 0.3 * v), VI[1] * (0.8 + 0.3 * v), 1) : stamp(mixv(SH[0], HI[0], v), mixv(SH[1], HI[1], v), mixv(SH[2], HI[2], v)),
      CX + x * p * ZOOM - z / 2,
      CY + y * p * ZOOM - z / 2,
      z,
      z,
    );
  }
  ctx.globalAlpha = 1;
};
