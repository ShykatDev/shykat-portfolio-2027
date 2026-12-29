import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { S } from './state';

let lenis: Lenis | null = null;

/** Smooths the wheel on desktop. It starts stopped, and stays off when the visitor asks for less motion. */
export function createSmooth() {
  if (S.still) return null;
  const mine = new Lenis({ autoRaf: false });
  mine.on('scroll', ScrollTrigger.update);
  mine.stop();
  lenis = mine;
  return {
    start: () => mine.start(),
    tick: (now: number) => mine.raf(now), // milliseconds
    kill() {
      mine.destroy();
      if (lenis === mine) lenis = null;
    },
  };
}

/** Moves the page to y. The wheel can take over at any time. */
export function glide(y: number, duration: number) {
  if (lenis) lenis.scrollTo(y, { duration, easing: gsap.parseEase('power2.inOut') });
  else window.scrollTo(0, y);
}
