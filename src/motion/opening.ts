import { gsap } from 'gsap';
import { smooth } from '@/lib/math';
import { S } from './state';

const LENGTH = 3.5;

/**
 * Loading and the reveal. The light falls as fast as things really load, never faster than a calm fall.
 * Then the name comes out of it, the door opens, and everything rises out of its own line.
 */
export function createOpening(root: HTMLElement, count: { move: HTMLElement; text: HTMLElement }, done: () => void) {
  let seen = false;
  try {
    seen = localStorage.getItem('sr-seen') === '1';
    localStorage.setItem('sr-seen', '1');
  } catch {
    /* a private window: treat it as a first visit */
  }
  const fall = S.still ? 0.001 : seen ? 1.5 : 3,
    length = S.still ? 0.4 : LENGTH;
  let ready = 0,
    time = 0,
    shown = -1;

  const tl = gsap.timeline({ paused: true, onComplete: done }),
    k = length / LENGTH;
  tl.to(S, { intro: 1, duration: length, ease: 'none' }, 0);
  root.querySelectorAll<HTMLElement>('.up').forEach((el) => {
    tl.fromTo(
      el,
      { yPercent: S.still ? 0 : 112, opacity: S.still ? 0 : 1, clipPath: 'inset(-12% -4% 112% -4%)' },
      {
        yPercent: 0,
        opacity: 1,
        clipPath: 'inset(-12% -4% -12% -4%)',
        duration: 0.89 * k,
        ease: 'power3.out',
        clearProps: 'clipPath,transform,opacity',
      },
      Number(el.dataset.at) * length,
    );
  });
  // the lines of the page draw in the order the light reaches them, each with a little violet at its tip
  const beams = [...root.querySelectorAll('.beam')];
  beams.forEach((beam, i) => {
    const from = Math.abs(i - (beams.length - 1) / 2),
      at = (0.54 + 0.04 * from) * length,
      d = 0.84 * k;
    tl.fromTo(beam, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: d, ease: smooth }, at);
    tl.fromTo(beam.firstElementChild, { top: '-6%' }, { top: '94%', duration: d, ease: smooth }, at);
    tl.fromTo(beam.firstElementChild, { opacity: 0 }, { opacity: 0.55, duration: d / 2, yoyo: true, repeat: 1, ease: 'sine.inOut' }, at);
  });
  // the lines across the hero run out from the middle
  root.querySelectorAll('.hline').forEach((line, i) => {
    tl.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 0.84 * k, ease: smooth }, (0.3 + 0.1 * i) * length);
  });
  tl.progress(1e-6).progress(0);

  return {
    /** share: how much of what the opening needs is there, 0..1 */
    ready: (share: number) => (ready = Math.max(ready, share)),
    tick(dt: number) {
      if (S.load >= 1) return;
      time += dt;
      const u = Math.min(1, time / fall),
        target = Math.min(0.25 + 0.75 * ready, smooth(u) * 0.35 + 0.65 * u);
      S.load += (target - S.load) * (1 - Math.exp(-dt * 6));
      if (target >= 1 && S.load > 0.994) S.load = 1;
      const pct = Math.round(S.load * 100);
      if (pct !== shown) count.text.textContent = String((shown = pct)).padStart(3, '0');
      gsap.set(count.move, { y: S.load * 840 });
      if (S.load >= 1) {
        gsap.to(count.move, { opacity: 0, duration: 0.5 });
        tl.play();
      }
    },
    kill: () => tl.kill(),
  };
}
