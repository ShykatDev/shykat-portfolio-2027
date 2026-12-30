import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { smooth } from '@/lib/math';
import { PARALLAX } from './map';
import { S, view } from './state';

type Find = <T extends Element = HTMLElement>(selector: string, from?: Element) => T[];
const CUBIC = 'power2.inOut';

/** The scenes need this much height, and a browser that can line up the projects (subgrid). Otherwise the page just scrolls. */
export const canPin = (height: number) => !S.still && height >= 640 && CSS.supports('grid-template-rows', 'subgrid');

/**
 * The scenes of the desktop, on a phone. Each one stands still (position: sticky in phone.css, under .pins)
 * while its wrapper, .ph-wrap, scrolls past; the wrapper's height is how long the scene takes.
 */
export function buildPhoneScenes(root: HTMLElement) {
  const $: Find = (selector, from = root) => [...from.querySelectorAll<any>(selector)];
  const scene = (section: string, more: ScrollTrigger.Vars = {}) =>
    gsap.timeline({
      defaults: { ease: smooth },
      scrollTrigger: { trigger: $(`${section} .ph-wrap`)[0], start: 'top top', end: 'bottom bottom', scrub: 0.3, invalidateOnRefresh: true, ...more },
    });

  /* About: the photo appears in the box of light, opens to its full size, and the card rises over it. */
  {
    const tl = scene('.ph-about'),
      [photo] = $('.ph-photo'),
      frame = $('.ph-frame');
    // the box of light on this screen: 255 stage pixels, in the middle of the sky
    const box = () => {
      const side = 255 * view.scale;
      return { side, left: (photo.offsetWidth - side) / 2, top: 540 * view.scale - side / 2 - photo.offsetTop };
    };
    const inset = () => {
      const b = box();
      return `inset(${b.top}px ${b.left}px ${photo.offsetHeight - b.top - b.side}px ${b.left}px)`;
    };
    tl.fromTo([photo, frame], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.14 }, 0);
    tl.fromTo(photo, { clipPath: inset }, { clipPath: 'inset(0px 0px 0px 0px)', duration: 0.42, ease: CUBIC }, 0.16);
    tl.fromTo($('.ph-photo img'), { scale: 0.7 }, { scale: 1, duration: 0.42, ease: CUBIC }, 0.16);
    tl.fromTo(
      frame,
      { left: () => photo.offsetLeft + box().left, top: () => photo.offsetTop + box().top, width: () => box().side, height: () => box().side },
      {
        left: () => photo.offsetLeft,
        top: () => photo.offsetTop,
        width: () => photo.offsetWidth,
        height: () => photo.offsetHeight,
        duration: 0.42,
        ease: CUBIC,
      },
      0.16,
    );
    tl.to(frame, { autoAlpha: 0, duration: 0.1 }, 0.5);
    tl.fromTo($('.ph-card'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.16 }, 0.52);
    tl.fromTo($('.ph-card .in'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.18, stagger: 0.04 }, 0.56);
    tl.set({}, {}, 1);
  }

  /* How I work: one word leaves by the top, letter after letter, as the next comes up from below. */
  {
    const words = $('.ph-word'),
      last = words.length - 1,
      tl = scene('.ph-process');
    words.forEach((word, i) => {
      const letters = $('.ch', word),
        number = $('.ph-no span', word),
        text = $('p', word);
      if (i) {
        const from = i - 0.28;
        tl.fromTo(word, { visibility: 'hidden' }, { visibility: 'visible', duration: 0.001 }, from);
        tl.fromTo(letters, { yPercent: 108 }, { yPercent: 0, duration: 0.4, stagger: { amount: 0.16 }, ease: 'power1.inOut' }, from);
        tl.fromTo(number, { yPercent: 104 }, { yPercent: 0, duration: 0.4, ease: 'power1.inOut' }, from + 0.08);
        tl.fromTo(text, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.34 }, from + 0.22);
        if (i > 1) tl.to(S, { step: i - 1, duration: 0.56 }, from);
      }
      if (i < last) {
        const from = i + 0.72;
        tl.to(letters, { yPercent: -108, duration: 0.4, stagger: { amount: 0.16 }, ease: 'power1.inOut' }, from);
        tl.to(number, { yPercent: -104, duration: 0.4, ease: 'power1.inOut' }, from + 0.08);
        tl.to(text, { opacity: 0, y: -26, duration: 0.3 }, from);
        tl.to(word, { visibility: 'hidden', duration: 0.001 }, from + 0.56);
      }
    });
    tl.fromTo(S, { bars: 0 }, { bars: 1, duration: 0.6 }, 0.6);
    tl.fromTo(S.glow, { on: 0 }, { on: 1, duration: 0.4 }, 0.9);
    tl.set({}, {}, last + 0.5);
  }

  /* Projects: a line opens into a window; in it, the next picture glides over the old one. */
  {
    const [work] = $('.ph-work'),
      items = $('article', work),
      cells = $('.ph-tabs button', work),
      bars = $('.ph-tabs i', work),
      shots = $('.ph-shot', work),
      scenes = $('.ph-scene', work),
      texts = $('.ph-about-work', work),
      n = items.length;
    const light = (at: number) => cells.forEach((cell, i) => cell.setAttribute('aria-current', String(i === at)));
    light(0);
    gsap.fromTo(
      shots[0],
      { clipPath: 'inset(50% 0% 50% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', ease: smooth, scrollTrigger: { trigger: shots[0], start: 'top 80%', end: 'top 30%', scrub: 0.3 } },
    );
    if (n > 1) {
      const tl = scene('.ph-work', { onUpdate: (self) => light(Math.round(self.progress * (n - 1))) });
      gsap.set(bars, { scaleX: (i) => (i ? 0 : 1) });
      gsap.set(texts.slice(1), { autoAlpha: 0, y: 22 });
      gsap.set(scenes.slice(1), { autoAlpha: 0, yPercent: 100 });
      for (let i = 0; i < n - 1; i++) {
        const from = i + 0.2,
          d = 0.6;
        tl.set(scenes[i + 1], { autoAlpha: 1 }, from);
        tl.to(scenes[i], { yPercent: -100 * PARALLAX.LEAVE, scale: 1.1, duration: d }, from);
        tl.fromTo(scenes[i], { filter: 'brightness(1)' }, { filter: 'brightness(0.35)', duration: d, immediateRender: false }, from);
        tl.to(scenes[i + 1], { yPercent: 0, duration: d }, from);
        tl.fromTo($('.dv', scenes[i + 1]), { y: -PARALLAX.DEVICE / 2 }, { y: 0, duration: d }, from);
        tl.fromTo(scenes[i + 1], { '--soft': '90px' }, { '--soft': '0px', duration: d / 2 }, from + d / 2);
        tl.set(scenes[i], { autoAlpha: 0 }, from + d);
        tl.to(texts[i], { autoAlpha: 0, y: -22, duration: d * 0.42 }, from);
        tl.to(texts[i + 1], { autoAlpha: 1, y: 0, duration: d * 0.45 }, from + d * 0.55);
        tl.to(bars[i], { scaleX: 0, transformOrigin: '100% 50%', duration: d / 2 }, from);
        tl.fromTo(bars[i + 1], { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: d / 2, immediateRender: false }, from + d / 2);
      }
      tl.set({}, {}, n - 1);
    }
  }
}
