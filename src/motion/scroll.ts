import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { smooth } from '@/lib/math';
import { CLOUD, JOBS, jobs, main, PARALLAX, PROJECT_STEP, SKILLS, skills, TOTAL, WORK, work } from './map';
import { S } from './state';

type TL = gsap.core.Timeline;
type Find = <T extends Element = HTMLElement>(selector: string, from?: Element) => T[];
const CUBIC = 'power2.inOut',
  SETTLE = 'power3.out';

/** Puts a tween on the page between two places of the scroll. */
const on = (tl: TL, from: number, to: number, target: gsap.TweenTarget, vars: gsap.TweenVars, start?: gsap.TweenVars) => {
  const v = { ease: smooth, ...vars, duration: to - from };
  return start ? tl.fromTo(target, { ...start }, { immediateRender: true, ...v }, from) : tl.to(target, v, from);
};

/** A section is only there, and only takes the pointer, between two places. */
const gate = (tl: TL, el: HTMLElement[], from: number, to?: number) => {
  gsap.set(el, { visibility: 'hidden' });
  tl.set(el, { visibility: 'inherit' }, from);
  if (to) tl.set(el, { visibility: 'hidden' }, to);
};

/** Hero: the words leave, the name turns to dust, the dust becomes the cube. */
function hero(tl: TL, $: Find) {
  on(tl, 0, 1900, S, { cube: 1, ease: 'none' });
  on(tl, 0, 140, $('.hint'), { autoAlpha: 0 }, { autoAlpha: 1 });
  on(tl, 23, 165, $('.hero-ui'), { autoAlpha: 0 }, { autoAlpha: 1 });
  on(tl, 85, 161, $('.name'), { autoAlpha: 0 }, { autoAlpha: 1 });
}

/** The three links flatten into lines, and the lines meet as the menu button. */
function menuFold(tl: TL, $: Find) {
  const HOME = [
      [-4.5, -6, 13],
      [0, 0, 22],
      [4.5, 6, 13],
    ],
    at = (u: number) => 90 + 620 * u,
    bars = $('.nb');
  gsap.set($('.menu-btn'), { pointerEvents: 'none' });
  tl.set($('.menu-btn'), { pointerEvents: 'auto' }, at(0.5));
  $('.nk').forEach((word, i) => {
    const a = word.parentElement!,
      x = a.offsetLeft + a.offsetWidth / 2 - 960,
      w = a.offsetWidth,
      d = 0.05 * i,
      [hx, hy, hw] = HOME[i];
    on(tl, at(d), at(d + 0.36), word, { scaleY: 0.03 });
    on(tl, at(d + 0.21), at(d + 0.33), word, { opacity: 0 }, { opacity: 1 });
    tl.set(a, { visibility: 'hidden' }, at(d + 0.35));
    on(tl, at(d + 0.17), at(d + 0.37), bars[i], { opacity: 1 }, { opacity: 0 });
    on(tl, at(d * 0.8 + 0.3), at(d * 0.8 + 0.92), bars[i], { x: hx - hw / 2, y: hy, width: hw }, { x: x - w / 2, y: 0, width: w });
  });
}

/** About: the photo appears in the cube, opens to its full size, the card rises; then it lets go from the left. */
function about(tl: TL, $: Find) {
  gate(tl, $('.about'), 1640, main(0.53));
  const photo = $('.photo'),
    frame = $('.photo-frame');
  on(tl, 1653, 1805, [photo, frame], { autoAlpha: 1 }, { autoAlpha: 0 });
  on(tl, main(0.12), main(0.24), photo, { clipPath: 'inset(80px 0px 80px 0px)', ease: CUBIC }, { clipPath: 'inset(334px 256px 412px 255px)' });
  on(tl, main(0.12), main(0.24), $('.photo img'), { x: 0, y: 0, scale: 1, ease: CUBIC }, { x: 170.4, y: 286.8, scale: 0.6 });
  on(
    tl,
    main(0.12),
    main(0.24),
    frame,
    { left: 576, top: 158, width: 768, height: 842, ease: CUBIC },
    { left: 831, top: 412, width: 257, height: 256 },
  );
  on(tl, main(0.2), main(0.26), frame, { autoAlpha: 0, immediateRender: false });
  const from = main(0.25),
    length = main(0.39) - from,
    at = (u: number) => from + length * u;
  gsap.set($('.card'), { autoAlpha: 0 });
  tl.set($('.card'), { autoAlpha: 1 }, from);
  on(tl, at(0), at(0.45), $('.photo-shade'), { autoAlpha: 1, ease: CUBIC }, { autoAlpha: 0 });
  on(tl, at(0.05), at(0.4), $('.card-glass'), { opacity: 1, ease: CUBIC }, { opacity: 0 });
  on(tl, at(0.15), at(0.45), $('.rule-1'), { scaleY: 1, ease: CUBIC }, { scaleY: 0 });
  on(tl, at(0.22), at(0.52), $('.rule-2'), { scaleY: 1, ease: CUBIC }, { scaleY: 0 });
  $('.card .in').forEach((el) => {
    const u = Number(el.dataset.in);
    on(tl, at(u), at(u + 0.28), el, { opacity: 1, y: 0, filter: 'blur(0px)', ease: CUBIC }, { opacity: 0, y: 28, filter: 'blur(8px)' });
  });
  // the edge of the mask runs across the photo while the same photo lets go as dust
  const a = main(0.4),
    b = main(0.505),
    d = b - a,
    fading = $('.photo, .photo-shade, .card');
  on(tl, a, b, S, { veil: 1, ease: 'none' });
  gsap.set(fading, { '--rest': 1, '--edge': '-15%' });
  tl.fromTo(fading, { '--edge': '-15%' }, { '--edge': '243%', duration: d, ease: 'none', immediateRender: false }, a);
  tl.fromTo(fading, { '--rest': 1 }, { '--rest': 0, duration: d * 0.2, ease: 'none', immediateRender: false }, a);
  on(tl, a + d * 0.19, a + d * 0.34, fading, { autoAlpha: 0 });
  on(tl, main(0.515), main(0.655), S, { gather: 1, ease: 'none' });
}

/** How I work: one word leaves by the top, letter after letter, as the next comes up from below. */
function process(tl: TL, $: Find) {
  gate(tl, $('.process'), main(0.475), work(420));
  const words = $('.hw'),
    step = main(0.8) - main(0.732),
    center = (i: number) => main(0.66 + 0.068 * (i + 0.5));
  // when each word comes, and when it goes
  const turns: [number, number][] = [
    [main(0.48), main(0.535)],
    [main(0.565), main(0.635)],
  ];
  for (let i = 0; i < words.length - 2; i++) turns.push([center(i) + step * 0.2, center(i) + step * 0.8]);
  turns.push([work(0), work(330)]);
  words.forEach((word, i) => {
    const letters = $('.ch', word),
      move = [letters, $('.hw-i span', word), $('.hw-p', word)] as const;
    const pass = (from: number, to: number, a: number, b: number) => {
      const d = to - from,
        seen = b ? 0 : 1;
      if (S.still) {
        on(tl, from + d / 2 - 1, from + d / 2, word, { opacity: seen }, { opacity: 1 - seen });
        return;
      }
      const stay = { immediateRender: a > 0 };
      tl.fromTo(
        letters,
        { yPercent: a * 108 },
        { yPercent: b * 108, duration: d * 0.72, stagger: { amount: d * 0.28 }, ease: 'power1.inOut', ...stay },
        from,
      );
      tl.fromTo(move[1], { yPercent: a * 104 }, { yPercent: b * 104, duration: d * 0.72, ease: 'power1.inOut', ...stay }, from + d * 0.14);
      tl.fromTo(
        move[2],
        { opacity: 1 - seen, y: a * 34 },
        { opacity: seen, y: b * 34, duration: d * 0.6, ease: smooth, ...stay },
        seen ? from + d * 0.4 : from,
      );
    };
    gsap.set(word, { visibility: 'hidden' });
    tl.set(word, { visibility: 'inherit' }, turns[i][0]);
    pass(...turns[i], 1, 0);
    pass(...turns[i + 1], 0, -1);
    tl.set(word, { visibility: 'hidden' }, turns[i + 1][1]);
  });
  // the bars under it
  on(tl, main(0.565), main(0.635), S, { bars: 1 });
  for (let i = 0; i < words.length - 2; i++) on(tl, center(i) + step * 0.2, center(i) + step * 0.8, S, { step: i + 1 });
  on(tl, work(0), work(400), S, { bars: 0 });
  // the light grows while the dust of the portrait pours into it
  on(tl, main(0.595), main(0.65), S.glow, { on: 1 });
}

/** Projects: a point of light becomes a line, the line opens into a window, and closes again at the end. */
function projects(tl: TL, $: Find) {
  gate(tl, $('.work'), work(280), work(WORK.END + 60));
  const n = $('.wk-row').length,
    OPEN = 618 - (n - 1) * 64,
    end = WORK.END;
  const at = (a: number, b: number, target: gsap.TweenTarget, to: gsap.TweenVars, from?: gsap.TweenVars) =>
    on(tl, work(a), work(b), target, to, from);
  at(290, 560, $('.work > .title'), { autoAlpha: 1, filter: 'blur(0px)', ease: CUBIC }, { autoAlpha: 0, filter: 'blur(10px)' });
  at(560, 1040, $('.work > .title'), { y: 40, ease: CUBIC }, { y: 448 });
  at(end - 330, end - 170, $('.work > .title'), { autoAlpha: 0, ease: CUBIC });
  // the light under the last step goes to the middle of the window
  at(60, 320, S.glow, { dim: 0.1, ease: 'none' });
  at(420, 860, S.glow, { x: 1087.5, y: 595, spill: 0, ease: CUBIC });
  at(860, 940, S.glow, { dim: 1, ease: 'none' });
  at(1000, 1220, S.glow, { dim: 0, ease: 'none' });
  const [top, bottom] = $('.wk-e'),
    window_ = $('.wk-op'),
    edges = [top, bottom];
  gsap.set(edges, { opacity: 0 });
  tl.set(edges, { opacity: 1 }, work(875));
  gsap.set(top, { y: 309 });
  gsap.set(bottom, { y: 308 });
  at(880, 1070, edges, { scaleX: 1 }, { scaleX: 0 });
  at(1030, 1320, window_, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(50% 0% 50% 0%)' });
  at(1030, 1320, top, { y: 0 });
  at(1030, 1320, bottom, { y: 617 });
  at(1240, 1320, edges, { opacity: 0 });

  const rows = $('.wk-row'),
    scenes = $('.wk-sc'),
    facts = $('.wk-dt');
  const row = (i: number) => ({ name: $('.wk-nm', rows[i]), number: $('.wk-no', rows[i]), text: $('.wk-tx', rows[i]) });
  rows.forEach((el, i) => {
    const r = row(i),
      first = i === 0;
    gsap.set(el, { height: first ? OPEN : 64, top: first ? 0 : OPEN + (i - 1) * 64 });
    gsap.set(r.name, { y: first ? 32 : -4, scale: first ? 1 : 0.5, opacity: first ? 1 : 0.5 });
    gsap.set(r.number, { y: first ? 62 : 23 });
    gsap.set(r.text, { autoAlpha: first ? 1 : 0, y: first ? 0 : 18 });
    at(1010 + 55 * i, 1340 + 55 * i, el, { autoAlpha: 1, y: 0, ease: SETTLE }, { autoAlpha: 0, y: S.still ? 0 : 34 });
    gsap.set(scenes[i], { autoAlpha: first ? 1 : 0, yPercent: first || S.still ? 0 : 100 });
    if (first) at(1170, 1370, facts[i], { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: 24 });
    else gsap.set(facts[i], { autoAlpha: 0, y: 24 });
  });
  for (let i = 0; i < n - 1; i++) {
    const y0 = WORK.FIRST + PROJECT_STEP * (i + 0.2),
      y1 = WORK.FIRST + PROJECT_STEP * (i + 0.8),
      d = y1 - y0,
      A = row(i),
      B = row(i + 1);
    at(y0, y1, S, { project: i + 1 });
    // the names on the left make room
    at(y0, y1, rows[i], { height: 64 });
    at(y0, y1, rows[i + 1], { height: OPEN, top: (i + 1) * 64 });
    at(y0, y1, A.name, { y: -4, scale: 0.5, opacity: 0.5 });
    at(y0, y1, B.name, { y: 32, scale: 1, opacity: 1 });
    at(y0, y1, A.number, { y: 23 });
    at(y0, y1, B.number, { y: 62 });
    at(y0, y0 + d * 0.5, A.text, { autoAlpha: 0, y: 18 });
    at(y0 + d * 0.5, y1, B.text, { autoAlpha: 1, y: 0 });
    // the old picture sinks back, slower, blurred and darker, while the next one glides over it with a soft upper edge
    if (S.still) {
      at(y0, y1, scenes[i], { autoAlpha: 0 });
      at(y0, y1, scenes[i + 1], { autoAlpha: 1 });
    } else {
      tl.set(scenes[i + 1], { autoAlpha: 1 }, work(y0));
      at(y0, y1, scenes[i], { yPercent: -100 * PARALLAX.LEAVE, scale: 1.1 });
      at(y0, y1, scenes[i], { filter: 'blur(14px) brightness(0.4)' }, { filter: 'blur(0px) brightness(1)' });
      at(y0, y1, scenes[i + 1], { yPercent: 0 });
      at(y0, y1, $('.dv', scenes[i + 1]), { y: 0 }, { y: -PARALLAX.DEVICE });
      at(y0, y0 + d * 0.5, scenes[i + 1], { '--soft': '170px' }, { '--soft': '0px' });
      at(y0 + d * 0.5, y1, scenes[i + 1], { '--soft': '0px' });
      tl.set(scenes[i], { autoAlpha: 0 }, work(y1));
    }
    at(y0, y0 + d * 0.42, facts[i], { autoAlpha: 0, y: -24 });
    at(y0 + d * 0.55, y0 + d * 0.97, facts[i + 1], { autoAlpha: 1, y: 0 });
  }
  at(1220, 1340, S, { projectDust: 1 });
  at(end - 420, end - 330, S, { projectDust: 0 });
  // and it closes: window, line, point
  at(end - 440, end - 290, [...rows, facts[n - 1]], { autoAlpha: 0 });
  at(end - 430, end - 360, edges, { opacity: 1 });
  at(end - 430, end - 190, window_, { clipPath: 'inset(50% 0% 50% 0%)' });
  at(end - 430, end - 190, top, { y: 309 });
  at(end - 430, end - 190, bottom, { y: 308 });
  at(end - 205, end - 30, edges, { scaleX: 0 });
  tl.set(edges, { opacity: 0 }, work(end - 30));
  at(end - 170, end - 60, S.glow, { dim: 1, ease: CUBIC });
  at(end - 150, end + 360, S.glow, { x: 960, y: 676, ease: CUBIC });
  at(end + 410, end + 510, S.glow, { dim: 0, ease: CUBIC });
}

/** Experience: the light flies to the logo of the current job and lights it; then the jobs before it come in, one by one. */
function experience(tl: TL, $: Find) {
  gate(tl, $('.experience'), jobs(-20), skills(260));
  const { FIRST, STEP, LAST } = JOBS,
    LEAVE = LAST + 420,
    spark = $('.spark'),
    title = $('.experience > .title'),
    now = $('.experience .xj-in'),
    line = $('.experience .xj-line'),
    label = $('.experience .xj-label'),
    before = $('.experience .xj-job');
  const at = (a: number, b: number, target: gsap.TweenTarget, to: gsap.TweenVars, from?: gsap.TweenVars) =>
    on(tl, jobs(a), jobs(b), target, to, from);
  const rise = S.still ? 0 : 60;
  at(0, 300, title, { autoAlpha: 1, filter: 'blur(0px)', ease: CUBIC }, { autoAlpha: 0, filter: 'blur(10px)' });
  at(0, 300, title, { y: 448, ease: CUBIC }, { y: 488 });
  at(420, 820, title, { y: 40, ease: CUBIC, immediateRender: false });
  gsap.set(spark, { x: 960, y: 676, opacity: 0 });
  at(480, 560, spark, { opacity: S.still ? 0 : 1 });
  at(490, FIRST - STEP, spark, { x: 396, y: 360 }); // the middle of the logo
  at(FIRST - STEP - 20, FIRST - STEP + 120, spark, { opacity: 0 });
  now.forEach((el, k) => {
    const from = FIRST - STEP - 40 + 60 * k;
    // the logo does not move: it lights up where the light has landed
    at(from, from + 220, el, { autoAlpha: 1, y: 0, ease: SETTLE }, { autoAlpha: 0, y: k ? rise : 0 });
  });
  if (before.length) {
    at(FIRST - 40, LAST + 200, line, { scaleY: 1, ease: 'none' }, { scaleY: 0 });
    at(FIRST - 40, FIRST + 120, label, { autoAlpha: 1, y: 0, ease: SETTLE }, { autoAlpha: 0, y: rise / 3 });
  }
  before.forEach((job, i) => {
    const from = FIRST + i * STEP;
    at(from, from + STEP * 0.75, job, { autoAlpha: 1, y: 0, ease: SETTLE }, { autoAlpha: 0, y: rise });
  });
  // everything leaves, the title too, before the title of the skills comes up from below
  at(LEAVE, LEAVE + 150, title, { autoAlpha: 0, y: S.still ? 40 : 0, ease: CUBIC, immediateRender: false });
  [...now, ...label, ...before].forEach((el, i) => at(LEAVE + 12 * i, LEAVE + 140 + 12 * i, el, { autoAlpha: 0, y: S.still ? 0 : -34 }));
  at(LEAVE, LEAVE + 160, line, { opacity: 0 });
}

/** Skills: the title comes first, then the panels pass by like a normal page. */
function skillList(tl: TL, $: Find) {
  gate(tl, $('.skills'), skills(0));
  const title = $('.skills > .title'),
    at = (a: number, b: number, target: gsap.TweenTarget, to: gsap.TweenVars, from?: gsap.TweenVars) =>
      on(tl, skills(a), skills(b), target, to, from);
  at(0, SKILLS.LENGTH, $('.track'), { y: 1002 - SKILLS.LENGTH, ease: 'none' }, { y: 1002 });
  at(60, 360, title, { autoAlpha: 1, filter: 'blur(0px)', ease: CUBIC }, { autoAlpha: 0, filter: 'blur(10px)' });
  at(60, 1022, title, { y: 40, ease: 'none' }, { y: 1002 });
  at(762, 1022, title, { scale: 0.4, ease: CUBIC }, { scale: 1 });
  const arrive = (el: Element, top: number, height: number) => {
    at(top, top + 240, el, { autoAlpha: 1, filter: 'blur(0px)', ease: CUBIC }, { autoAlpha: 0, filter: 'blur(8px)' });
    const gone = 1002 + top + height - 130;
    if (gone < SKILLS.LENGTH) at(gone - 160, gone, el, { autoAlpha: 0, ease: 'none' });
  };
  const [facts, ...panels] = $('.panel');
  arrive(facts, SKILLS.PANEL, 200);
  arrive($('.legend')[0], SKILLS.LEGEND, 24);
  panels.forEach((panel, i) => {
    const { top, height } = SKILLS.groups[i];
    arrive(panel, top, height);
    $('.chip', panel).forEach((chip, k) =>
      at(
        top + 40 + (k % 4) * 14 + Math.floor(k / 4) * 19,
        top + 150 + (k % 4) * 14 + Math.floor(k / 4) * 19,
        chip,
        { opacity: 1, y: 0, ease: CUBIC },
        { opacity: 0, y: 8 },
      ),
    );
  });
}

/** Which sky is over each section, and the cloud at the end. */
function sky(tl: TL) {
  on(tl, 1672, 2593, S, { sky: 1, ease: 'none' });
  on(tl, 4100, 5050, S, { sky: 2, ease: 'none' });
  on(tl, work(0), work(600), S, { sky: 3, ease: 'none' });
  on(tl, jobs(0), jobs(600), S, { sky: 4, ease: 'none' });
  on(tl, skills(60), skills(760), S, { sky: 5, ease: 'none' });
  on(tl, CLOUD.from - 300, CLOUD.from + 880, S, { sky: 6, ease: 'none' });
  on(tl, CLOUD.from, TOTAL, S, { cloud: 1, ease: 'none' });
}

/** Builds the whole page as one timeline and ties it to the scroll. */
export function buildScroll(root: HTMLElement, spacer: HTMLElement) {
  gsap.registerPlugin(ScrollTrigger);
  const $: Find = (selector, from = root) => [...from.querySelectorAll<any>(selector)];
  const tl = gsap.timeline({
    defaults: { overwrite: false },
    scrollTrigger: { trigger: spacer, start: 0, end: TOTAL, scrub: S.still ? true : 0.15, invalidateOnRefresh: false },
  });
  hero(tl, $);
  menuFold(tl, $);
  about(tl, $);
  process(tl, $);
  projects(tl, $);
  experience(tl, $);
  skillList(tl, $);
  sky(tl);
  tl.set({}, {}, TOTAL); // the timeline is exactly as long as the page
  return tl;
}
