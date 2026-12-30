import { follow, seeded } from '@/lib/math';
import { pointer, view } from './state';

type Held = { el: Element; x: number; y: number; w: number; h: number };
type Grain = { x: number; y: number; vx: number; vy: number; t: number; life: number; size: number; a: number; violet: boolean; f: number };
const MAX = 760;

/**
 * The pointer: a drop of light that stretches as it moves, takes the shape of small things you can press,
 * and leaves a wake of dust in the air. Only for a real mouse; the normal arrow comes back when the page is slow.
 */
export function createCursor(root: HTMLElement, el: HTMLElement, cv: HTMLCanvasElement) {
  const drop = { x: 0, y: 0, ox: 0, oy: 0, tx: 0, ty: 0, w: 10, h: 10, r: 5, k: 0, live: false, on: null as Element | null },
    v = { x: 0, y: 0, px: 0, py: 0 };
  const o = { cx: 0, cy: 0, hit: 0, kick: false, seen: 0, slow: 0, under: null as Element | null, look: 0, ok: false };
  const ctx = cv.getContext('2d')!,
    R = seeded(77);
  let wake: Grain[] = [],
    lx: number | null = null,
    ly = 0,
    owe = 0;

  const move = (e: PointerEvent) => {
    pointer.mouse = e.pointerType === 'mouse';
    pointer.inside = true;
    pointer.x = view.x + e.clientX / view.scale;
    pointer.y = view.y + e.clientY / view.scale;
    pointer.nx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ny = 1 - (e.clientY / window.innerHeight) * 2;
    o.cx = e.clientX;
    o.cy = e.clientY;
    o.under = (e.target as Element).closest?.('a,button') ?? null;
  };
  const leave = () => (pointer.inside = false);
  const down = (e: PointerEvent) => {
    move(e);
    pointer.press = 1;
    o.hit = 1;
    o.kick = true;
  };
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerdown', down, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);

  const held = (): { box: Held | null; big: boolean; mute: boolean } => {
    const u = o.under;
    if (!u?.isConnected) return { box: null, big: false, mute: false };
    if (u.classList.contains('menu-btn')) return { box: null, big: false, mute: true }; // it has a frame of its own
    const q = u.getBoundingClientRect(),
      s = view.scale,
      w = q.width / s,
      h = q.height / s;
    if (w > 420 || h > 130 || w < 2) return { box: null, big: true, mute: false };
    const own = u.matches('.resume-btn,.hero-cta,.logo-mark');
    return {
      box: {
        el: u,
        x: q.left + q.width / 2,
        y: q.top + q.height / 2,
        w: q.width + (own ? 10 : 20) * s,
        h: own ? q.height + 10 * s : Math.min(q.height, 34 * s) + 4 * s,
      },
      big: false,
      mute: false,
    };
  };

  const shed = (x: number, y: number, vx: number, vy: number, longer = 0) => {
    if (wake.length >= MAX) wake.shift();
    const c = R();
    wake.push({
      x,
      y,
      vx,
      vy,
      t: 0,
      life: 0.6 + 2 * R() * R() + longer,
      size: c > 0.95 ? 3 : 1 + 0.8 * R(),
      a: 0.3 + 0.7 * R(),
      violet: R() < 0.08,
      f: R() * 6.28,
    });
  };

  function paintDrop(dt: number, H: Held | null, big: boolean, mute: boolean) {
    const e = (k: number) => follow(k, dt),
      b = drop,
      X0 = o.cx,
      Y0 = o.cy,
      tx = H ? H.x + (X0 - H.x) * 0.05 : X0,
      ty = H ? H.y + (Y0 - H.y) * 0.08 : Y0;
    if (!b.live || o.seen < 0.02) {
      Object.assign(b, { ox: 0, oy: 0, live: true });
      Object.assign(v, { x: 0, y: 0, px: X0, py: Y0 });
    } else if ((H?.el ?? null) !== b.on) {
      // it leaves from where it is, never jumps
      b.ox += b.tx - tx;
      b.oy += b.ty - ty;
    }
    b.on = H?.el ?? null;
    b.tx = tx;
    b.ty = ty;
    b.ox *= 1 - e(15);
    b.oy *= 1 - e(15);
    b.x = tx + b.ox;
    b.y = ty + b.oy;
    v.x += ((X0 - v.px) / Math.max(dt, 0.004) - v.x) * e(16);
    v.y += ((Y0 - v.py) / Math.max(dt, 0.004) - v.y) * e(16);
    v.px = X0;
    v.py = Y0;
    b.k += ((H ? 1 : 0) - b.k) * e(13);
    const rest = mute ? 5 : big ? 28 : 9,
      q = e(H ? 14 : 17),
      pull = Math.min(15, Math.hypot(v.x, v.y) * 0.01) * (1 - b.k);
    b.w += ((H ? H.w : rest) - b.w) * q;
    b.h += ((H ? H.h : rest) - b.h) * q;
    b.r += ((H ? 3 : rest / 2) - b.r) * q;
    // moving, the drop is drawn out behind the point and gets thinner; it always holds the same amount of light
    const w = b.w + pull,
      h = b.h * (1 - (0.3 * pull) / 15),
      an = pull > 0.4 ? Math.atan2(v.y, v.x) : 0,
      press = 1 - 0.07 * o.hit * b.k - 0.3 * o.hit * (1 - b.k),
      x = b.x - (Math.cos(an) * pull) / 2,
      y = b.y - (Math.sin(an) * pull) / 2;
    const s = el.style,
      solid = Math.pow(1 - b.k, 2) * (big ? 0.92 : 1);
    s.width = `${w.toFixed(2)}px`;
    s.height = `${h.toFixed(2)}px`;
    s.borderRadius = `${Math.min(b.r, h / 2).toFixed(2)}px`;
    s.transform = `translate(${(x - w / 2).toFixed(2)}px,${(y - h / 2).toFixed(2)}px) rotate(${an.toFixed(3)}rad) scale(${press.toFixed(3)})`;
    // it inverts what is under it: a button that fills itself keeps its clean colours
    const tint = H?.el.matches('.hero-cta') ? 0 : 0.085;
    s.backgroundColor = `rgba(255,255,255,${(tint + (1 - tint) * solid).toFixed(3)})`;
    s.boxShadow = `inset 0 0 0 1px rgba(255,255,255,${(0.42 * b.k).toFixed(3)}),0 0 ${(14 - 8 * b.k).toFixed(1)}px rgba(255,255,255,${(0.28 * (1 - b.k)).toFixed(3)})`;
    s.opacity = o.seen.toFixed(3);
  }

  function paintWake(t: number, dt: number, H: Held | null, big: boolean) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2),
      W = window.innerWidth,
      HH = window.innerHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(HH * dpr)) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(HH * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, HH);
    const step = Math.max(dt, 0.008);
    if (o.seen > 0.3) {
      if (lx === null) [lx, ly] = [o.cx, o.cy];
      const dx = o.cx - lx,
        dy = o.cy - ly,
        l = Math.hypot(dx, dy);
      if (l > 500) owe = 0;
      else if (!H) {
        for (owe += Math.min(l / 1.7, 40) + dt * 13; owe >= 1; owe--) {
          const u = R(),
            an = R() * 6.28,
            r = 4 * Math.sqrt(R()) * (big ? 3 : 1),
            k = 0.04 + 0.3 * R() * R(),
            n = (R() + R() - 1) * Math.min(46, (l / step) * 0.07);
          shed(
            lx + dx * u + Math.cos(an) * r,
            ly + dy * u + Math.sin(an) * r,
            (dx / step) * k + Math.cos(an) * 12 - (dy / (l || 1)) * n,
            (dy / step) * k + Math.sin(an) * 12 + (dx / (l || 1)) * n,
          );
        }
      } else {
        const { x, y, w, h } = drop;
        for (owe += dt * 60; owe >= 1; owe--) {
          const e = R() * (w + 2 * h);
          if (e < w) shed(x - w / 2 + e, y - h / 2, 0, -8 - 10 * R(), 0.3);
          else {
            const side = e < w + h ? -1 : 1;
            shed(x + (side * w) / 2, y - h / 2 + R() * h, side * (4 + 6 * R()), -7 - 8 * R(), 0.3);
          }
        }
      }
      if (o.kick)
        for (let i = 0; i < 34; i++) {
          const an = (i / 34) * 6.28 + R() * 0.4,
            k = 40 + 90 * R();
          shed(o.cx + Math.cos(an) * 5, o.cy + Math.sin(an) * 5, Math.cos(an) * k, Math.sin(an) * k);
        }
      [lx, ly] = [o.cx, o.cy];
    } else lx = null;
    o.kick = false;
    const drag = Math.exp(-dt * 2.6);
    wake = wake.filter((g) => (g.t += dt) < g.life);
    for (const g of wake) {
      // one slow air for all of them, so neighbours turn together
      const u = g.t / g.life,
        qx = g.x * 0.011,
        qy = g.y * 0.011;
      g.vx = g.vx * drag + (Math.sin(qy * 1.9 + t * 0.7) + 0.6 * Math.sin(qx * 2.3 - qy * 1.4 + t * 0.5)) * 120 * dt;
      g.vy = g.vy * drag + ((Math.cos(qx * 1.7 - t * 0.6) + 0.6 * Math.cos(qy * 2.1 + qx * 1.2 - t * 0.4)) * 100 - 26) * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      ctx.globalAlpha = g.a * Math.min(1, u * 9) * Math.pow(1 - u, 1.4) * (0.85 + 0.15 * Math.sin(t * 5 + g.f)) * (g.size > 2 ? 0.55 : 1);
      ctx.fillStyle = g.violet ? '#c4a8ff' : '#f0fcfc';
      if (g.size > 2) {
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.size / 2, 0, 6.2832);
        ctx.fill();
      } else ctx.fillRect(g.x - g.size / 2, g.y - g.size / 2, g.size, g.size);
    }
    ctx.globalAlpha = 1;
  }

  const enabled = matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let busy = false;
  return {
    tick(t: number, dt: number, raw: number) {
      if (!enabled) return;
      o.slow += ((raw > 0.05 ? 1 : 0) - o.slow) * 0.02;
      const ok = pointer.inside && pointer.mouse && o.slow < 0.6;
      if (ok !== o.ok) root.classList.toggle('no-arrow', (o.ok = ok));
      if (!ok && o.seen < 0.01 && !wake.length) {
        if (busy) el.style.opacity = '0';
        busy = false;
        return;
      }
      busy = true;
      // things also move under a resting pointer
      if (t - o.look > 0.16) {
        o.look = t;
        o.under = document.elementFromPoint(o.cx, o.cy)?.closest('a,button') ?? null;
      }
      o.seen += ((ok ? 1 : 0) - o.seen) * follow(10, dt);
      o.hit *= Math.exp(-dt * 7);
      const { box, big, mute } = held();
      paintDrop(dt, box, big, mute);
      paintWake(t, dt, box, big);
    },
    kill() {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      document.documentElement.removeEventListener('pointerleave', leave);
    },
  };
}
