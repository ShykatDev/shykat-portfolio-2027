import { gsap } from 'gsap';
import { smooth } from '@/lib/math';

/** The footer plays by itself: a light opens the glass, runs along its lower edge, and the name falls out of it. */
export function buildFooter(root: HTMLElement) {
  const $ = (s: string) => root.querySelectorAll(s),
    tl = gsap.timeline({ paused: true });
  tl.fromTo($('.fp'), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.25, ease: smooth }, 0.75);
  tl.fromTo($('.fp-c'), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1.3, ease: 'power3.out', stagger: 0.1 }, 1.25);
  tl.fromTo($('.fp-g'), { x: 0 }, { x: 1792, duration: 1.75, ease: smooth }, 1.9);
  tl.fromTo($('.fp-g'), { opacity: 0 }, { opacity: 1, duration: 0.22, ease: 'none' }, 1.9);
  tl.to($('.fp-g'), { opacity: 0, duration: 0.18, ease: 'none' }, 3.47);
  tl.fromTo($('.fx-b'), { opacity: 0 }, { opacity: 1, duration: 1.2, ease: smooth }, 2.2);
  return tl;
}
