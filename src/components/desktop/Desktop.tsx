'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { site } from '@/content/site';
import { nextScene, paintBuddy, resetBuddy } from '@/dust/buddy';
import { BUDDY_SAYS, statusNow, type Status } from '@/dust/status';
import { createWorld, type World } from '@/gl/world';
import { createCursor } from '@/motion/cursor';
import { door, FRAME, setDoor } from '@/motion/door';
import { buildFooter } from '@/motion/footer';
import { goTo } from '@/motion/go';
import { SECTIONS, TOTAL, type SectionId } from '@/motion/map';
import { createOpening } from '@/motion/opening';
import { buildScroll } from '@/motion/scroll';
import { createSmooth } from '@/motion/smooth';
import { measure, pointer, S, view } from '@/motion/state';
import { barsTick, glowTick, nameTick, projectDustTick } from '@/motion/ticks';
import { Header } from './Header';
import { About, Experience, Footer, Hero, Process, Skills, Work } from './Sections';

const FRESH = {
  load: 0,
  intro: 0,
  cube: 0,
  sky: 0,
  veil: 0,
  gather: 0,
  step: 0,
  bars: 0,
  project: 0,
  projectDust: 0,
  cloud: 0,
  landed: false,
  foot: 0,
  menu: false,
};

/** The full experience, for screens wide enough to hold it. */
export default function Desktop() {
  const root = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState(false);
  const [at, setAt] = useState(0);
  const [far, setFar] = useState(0);
  const [side, setSide] = useState(false);
  const [status, setStatus] = useState<Status>(statusNow);
  const mode = useRef(status.mode);
  mode.current = status.mode;

  useEffect(() => {
    const id = setInterval(() => setStatus(statusNow()), 20000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    S.menu = menu;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [menu]);

  useLayoutEffect(() => {
    const el = root.current!,
      one = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!,
      html = document.documentElement;
    door.frame = FRAME.desktop;
    Object.assign(S, FRESH, {
      glow: { x: 960, y: 676, spill: 1, on: 0, dim: 1 },
      still: matchMedia('(prefers-reduced-motion: reduce)').matches,
      slow: (navigator.hardwareConcurrency || 8) <= 4,
    });
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    html.classList.add('locked'); // scrolling starts once the hero is complete

    const place = () => {
      measure();
      const s = el.style;
      s.setProperty('--s', view.scale.toFixed(5));
      s.setProperty('--left', `${view.left}px`);
      s.setProperty('--top', `${view.top}px`);
      s.setProperty('--over', `${Math.ceil(-Math.min(0, view.y)) + 1}px`); // how far lines run on above and below the stage
      s.setProperty('--wide', `${Math.ceil(-Math.min(0, view.x)) + 1}px`);
    };
    place();

    const page = one('.page'),
      foot = one('.foot'),
      footer = buildFooter(foot);
    gsap.set(foot, { visibility: 'hidden' });
    const opening = createOpening(el, { move: one('.count'), text: one('.count b') }, () => {
      html.classList.remove('locked');
      smooth?.start();
      scroll.scrollTrigger?.refresh();
      setSide(true);
      world?.prepareCloud();
      const id = location.hash.slice(1);
      if (SECTIONS.some((x) => x.id === id && id !== 'home')) goTo(id as SectionId);
    });
    const scroll = buildScroll(el, one('.spacer'));
    const smooth = createSmooth();
    let world: World | null = null;
    try {
      world = createWorld(one<HTMLCanvasElement>('.gl-back'), one<HTMLCanvasElement>('.gl-front'), site.portrait, opening.ready);
    } catch (error) {
      // no WebGL: the page still works, on a plain sky
      console.warn('WebGL is not available here.', error);
      el.classList.add('no-gl');
      opening.ready(1);
    }
    const cursor = createCursor(el, one('.drop'), one<HTMLCanvasElement>('.wake'));
    const parts = [
      barsTick(one<HTMLCanvasElement>('.bars')),
      glowTick(one<HTMLCanvasElement>('.glow')),
      nameTick(el),
      projectDustTick(one<HTMLCanvasElement>('.wk-dust'), [...el.querySelectorAll<HTMLElement>('.wk-sc')]),
    ];
    const buddy = one<HTMLCanvasElement>('.buddy').getContext('2d')!;
    let buddyAge = 0,
      buddySkip = 0,
      section = 0,
      t = 0,
      last = performance.now();

    const tick = () => {
      const now = performance.now(),
        raw = (now - last) / 1000,
        dt = Math.min(0.05, raw);
      last = now;
      if (document.hidden) return;
      smooth?.tick(now);
      t += dt;
      opening.tick(dt);
      setDoor();
      // when nothing can be seen through the cloud, the footer takes the page's place
      const landed = S.cloud > 0.47;
      if (landed !== S.landed) {
        S.landed = landed;
        page.style.visibility = landed ? 'hidden' : '';
        foot.style.visibility = landed ? 'visible' : 'hidden';
        setSide(!landed);
        if (landed) setMenu(false);
      }
      if (!landed) S.foot = 0;
      else if (S.still) S.foot = 60;
      else if (S.foot || S.cloud > 0.8) S.foot += dt;
      footer.time(Math.min(footer.duration(), S.foot));
      world?.draw(t, dt, raw);
      parts.forEach((p) => p(t, dt));
      cursor.tick(t, dt, raw);
      pointer.press *= Math.exp(-dt * 7);
      // which section is this
      const y = window.scrollY;
      let here = 0;
      SECTIONS.forEach((x, i) => {
        if (y >= x.from - 420) here = i;
      });
      if (here !== section) {
        section = here;
        setAt(here);
        setFar((v) => Math.max(v, here));
      }
      // the drop of dust beside the status, thirty frames a second
      if (S.intro >= 1 && !landed) {
        buddyAge += dt;
        if (buddySkip++ % 2 === 0) {
          buddy.setTransform(2, 0, 0, 2, 0, 0);
          paintBuddy(buddy, mode.current, S.still ? 3.3 : t, dt * 2, S.still, S.still ? 1 : Math.min(1, buddyAge / 2.6));
        }
      } else if (buddyAge) {
        buddyAge = 0;
        resetBuddy();
      }
    };
    gsap.ticker.lagSmoothing(0);
    gsap.ticker.add(tick);
    const resize = () => {
      place();
      world?.resize();
    };
    window.addEventListener('resize', resize);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('resize', resize);
      html.classList.remove('locked');
      cursor.kill();
      opening.kill();
      smooth?.kill();
      footer.kill();
      scroll.scrollTrigger?.kill();
      scroll.kill();
      ScrollTrigger.getAll().forEach((x) => x.kill());
      world?.dispose();
    };
  }, []);

  return (
    <div ref={root} className="desk" data-menu={menu}>
      <canvas className="gl-back" aria-hidden="true" />
      <div className="stage">
        <div className="page">
          <div aria-hidden="true" className="beams">
            {[63, 319, 575, 831, 1087, 1343, 1599, 1855].map((x) => (
              <i key={x} className={`beam beam-${x}`} style={{ left: x }}>
                <b />
              </i>
            ))}
          </div>
          <Hero />
          <About />
          <Process />
          <Work />
          <Experience />
          <Skills />
          <canvas className="glow" aria-hidden="true" />
          <Header open={menu} setOpen={setMenu} time={status.time} />
        </div>
        <Footer time={status.time} />
      </div>
      <canvas className="gl-front" aria-hidden="true" />
      <div className="stage over">
        <div className="count" aria-hidden="true">
          <b>000</b>
          <span>%</span>
        </div>
        <nav className="rail" aria-label="Sections" data-on={side} inert={!side}>
          <i aria-hidden="true" className="mark" />
          <div className="reel" style={{ transform: `translateY(${-at * 34}px)` }}>
            {SECTIONS.map((s, i) => (
              // a section you have not reached yet stays unnamed
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(s.id)}
                aria-current={i === at}
                style={{ opacity: i > far ? 0 : i === at ? 1 : 0.7, visibility: i > far ? 'hidden' : 'inherit' }}
              >
                {s.name}
              </button>
            ))}
          </div>
        </nav>
        <aside className="status" aria-label="Right now" data-on={side} inert={!side}>
          <canvas
            className="buddy"
            width={400}
            height={284}
            role="img"
            aria-label={`A drop of dust that becomes ${BUDDY_SAYS[status.mode]}`}
            onClick={nextScene}
          />
          {status.working && (
            <div
              className="day"
              role="progressbar"
              aria-label="Office day"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(status.share * 100)}
              aria-valuetext={status.left}
            >
              <b style={{ transform: `scaleY(${status.share.toFixed(3)})` }} />
            </div>
          )}
          <p className="st">{status.name}</p>
          <p>{status.left}</p>
        </aside>
      </div>
      <canvas className="wake" aria-hidden="true" />
      <div className="drop" aria-hidden="true" />
      <div className="spacer" style={{ height: `calc(${TOTAL}px + 100vh)` }} aria-hidden="true" />
    </div>
  );
}
