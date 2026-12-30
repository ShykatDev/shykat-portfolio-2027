'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Arrow, Icon, Out, Stars } from '@/components/bits';
import { DeviceScene } from '@/components/DeviceScene';
import { Jobs } from '@/components/Jobs';
import { StoryLink } from '@/components/Story';
import { site } from '@/content/site';
import { statusNow, type Status } from '@/dust/status';
import { createPhoneWorld } from '@/gl/phone';
import { clamp, smooth } from '@/lib/math';
import { Letters } from '@/lib/text';
import { door, FRAME, setDoor } from '@/motion/door';
import { buildPhoneScenes, canPin } from '@/motion/phoneScroll';
import { measure, S, view } from '@/motion/state';
import { barsTick, glowTick } from '@/motion/ticks';
import './phone.css';

const Title = ({ lines }: { lines: string[] }) => (
  <h2 className="ph-title rise">
    {lines[0]}
    <br />
    <span>
      {lines[1]}
    </span>
  </h2>
);

/** Scrolls to where this project is open. The wrapper is one step long for each change of project. */
function showProject(cell: HTMLElement, i: number) {
  const wrap = cell.closest<HTMLElement>('.ph-wrap')!,
    q = wrap.getBoundingClientRect(),
    way = q.height - window.innerHeight;
  window.scrollTo({ top: q.top + window.scrollY + (way * i) / Math.max(1, site.projects.length - 1), behavior: 'smooth' });
}

/**
 * The same site for phones and tall screens: the scenes of the desktop, set for a narrow page, over the same storm and door.
 * Until the scripts run, on very short screens and with reduced motion it is a normal page that scrolls by itself.
 * It is also what search engines read, so it is always in the first HTML.
 */
export default function Phone({ live }: { live: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);
  const a = site.about,
    f = site.footer,
    facts = site.facts;

  useEffect(() => {
    setStatus(statusNow());
    const id = setInterval(() => setStatus(statusNow()), 20000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('locked', open);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', key);
    return () => {
      document.documentElement.classList.remove('locked');
      window.removeEventListener('keydown', key);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!live) return;
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current!,
      canvas = el.querySelector<HTMLCanvasElement>('.ph-sky')!,
      still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    door.frame = FRAME.phone;
    Object.assign(S, { load: 0, intro: 0, cube: 0, sky: 0, landed: false, foot: 0, menu: false, still, slow: true });
    Object.assign(S, { step: 0, bars: 0, project: 0, projectDust: 0, glow: { x: 960, y: 676, spill: 1, on: 0, dim: 1 } });
    const place = () => {
      measure(canvas.clientWidth, canvas.clientHeight, true);
      el.style.setProperty('--s', view.scale.toFixed(5));
    };
    place();
    let world: ReturnType<typeof createPhoneWorld> | null = null,
      t = 0,
      last = performance.now(),
      awake = true;
    const context = gsap.context(() => {
      const opening = gsap.timeline({ paused: true });
      if (still) opening.set(S, { load: 1, intro: 1 });
      else
        opening
          .to(S, { load: 1, duration: 1.1, ease: smooth })
          .to(S, { intro: 1, duration: 3, ease: 'none' })
          .from('.ph-hero .in', { opacity: 0, y: 26, duration: 1.1, stagger: 0.09, ease: 'power3.out' }, 1.5);
      try {
        world = createPhoneWorld(canvas, () => opening.play());
      } catch {
        canvas.style.display = 'none';
        opening.play();
      }
      gsap.to('.ph-hero .fade', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.ph-hero', start: 'top top', end: '55% top', scrub: true } });
      if (still) return;
      el.querySelectorAll('.rise').forEach((x) =>
        gsap.from(x, { opacity: 0, y: 34, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: x, start: 'top 88%' } }),
      );
    }, el);
    // the scenes are laid out for the height with the address bar shown, and only again when the width changes
    let scenes: gsap.Context | null = null,
      width = 0;
    const stage = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      scenes?.revert();
      const hero = el.querySelector<HTMLElement>('.ph-hero')!,
        pins = canPin(hero.offsetHeight);
      el.classList.toggle('pins', pins);
      el.classList.toggle('short', pins && hero.offsetHeight < 740);
      scenes = gsap.context(() => {
        // the box of light comes nearer and goes, as the photo arrives
        gsap.fromTo(
          S,
          { cube: 0 },
          { cube: 1, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: () => `+=${hero.offsetHeight * (pins ? 1.5 : 1)}`, scrub: 0.4 } },
        );
        if (pins) buildPhoneScenes(el);
      }, el);
      ScrollTrigger.refresh();
    };
    ScrollTrigger.config({ ignoreMobileResize: true });
    stage();
    const parts = [barsTick(el.querySelector<HTMLCanvasElement>('.ph-bars')!), glowTick(el.querySelector<HTMLCanvasElement>('.ph-glow')!)],
      process = el.querySelector<HTMLElement>('.ph-process')!,
      places = [...el.querySelectorAll<HTMLElement>('.ph-about, .ph-process, .ph-work, .ph-exp, .ph-skills, .ph-foot')];
    const tick = () => {
      const now = performance.now(),
        raw = (now - last) / 1000;
      last = now;
      if (document.hidden) return;
      t += Math.min(0.05, raw);
      // each section brings its own sky as it comes up
      const h = window.innerHeight;
      S.sky = places.reduce((sum, x) => sum + clamp((h * 0.9 - x.getBoundingClientRect().top) / (h * 0.7)), 0);
      if (el.classList.contains('pins')) {
        const at = process.getBoundingClientRect();
        if (at.top < h && at.bottom > 0) parts.forEach((p) => p(t));
      }
      if (!world) return;
      // past the hero only the slow sky is left: thirty frames a second are enough
      awake = S.intro < 1 || S.cube < 0.59 || !awake;
      if (!awake) return;
      setDoor();
      world.draw(t, Math.min(0.1, raw), raw);
    };
    gsap.ticker.add(tick);
    const resize = () => {
      place();
      stage();
      world?.resize();
    };
    window.addEventListener('resize', resize);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('resize', resize);
      scenes?.revert();
      el.classList.remove('pins', 'short');
      context.revert();
      world?.dispose();
    };
  }, [live]);

  return (
    <div ref={root} className="phone" id="top">
      <canvas className="ph-sky" aria-hidden="true" />
      {/* the lines the page stands on */}
      <div className="ph-beams" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <header className="ph-head">
        <a href="#top" className="ph-logo glass" aria-label={`${site.fullName}, home`}>
          <span aria-hidden="true">{site.name[0][0]}</span>
          <i aria-hidden="true" />
        </a>
        <button
          type="button"
          className="ph-burger"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="ph-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          <i />
          <i />
          <i />
        </button>
        <Out href={site.resume} className="ph-resume hero-cta">
          <span>{site.nav.resume}</span>
          <i>
            <Arrow size={11} />
          </i>
        </Out>
      </header>
      <nav id="ph-menu" className="ph-menu" data-open={open} aria-label="Menu" inert={!open}>
        {site.nav.phoneMenu.map(({ name, to: id }) => (
          <a key={id} href={id === 'home' ? '#top' : `#${id}`} onClick={() => setOpen(false)}>
            {name}
          </a>
        ))}
        <p>
          <span>{site.city}</span>
          <span suppressHydrationWarning>{status?.time}</span>
        </p>
      </nav>
      <main>
        <section className="ph-hero" aria-label="Hello">
          <h1 className="in fade">
            {site.name[0]}
            <br />
            {site.name[1]}
          </h1>
          <div className="fade">
            <p className="in">{site.hero.lines.join(' ')}</p>
            <div className="ph-cta in">
              <a href="#work" className="hero-cta solid">
                <span>{site.hero.buttons.work}</span>
                <i>
                  <Arrow to="down" size={12} />
                </i>
              </a>
              <a href="#contact" className="hero-cta">
                <span>{site.hero.buttons.contact}</span>
                <i>
                  <Arrow size={12} />
                </i>
              </a>
            </div>
          </div>
          <div className="ph-hero-foot fade">
            <p className="in">
              {site.links.map(({ name, url }) => (
                <Out key={name} href={url}>
                  {name}
                </Out>
              ))}
            </p>
            <Out href={site.badgeUrl} className="in">
              <b>{site.hero.badge.skill}</b>
              <Stars />
              <span>{site.hero.badge.site}</span>
            </Out>
          </div>
        </section>

        <section className="ph-about" id="about" aria-label="About">
          <div className="ph-wrap">
            <div className="ph-pin">
              <div className="ph-photo">
                <img src={site.portrait} alt={`Portrait of ${site.fullName}`} width={1160} height={1513} loading="lazy" />
              </div>
              <i className="ph-frame" aria-hidden="true" />
              <div className="ph-card">
                <div className="glass-sheet" aria-hidden="true" />
                <div className="in">
                  <span className="label">{a.labels.role}</span>
                  <strong>{a.role}</strong>
                  <span className="soft">{a.place}</span>
                </div>
                <div className="in ph-years">
                  <b>{a.years}</b>
                  <span className="soft">{a.labels.years}</span>
                </div>
                <div className="in">
                  <span className="label">{a.labels.approach}</span>
                  <p>{a.approach}</p>
                  <span className="label ph-focus">{a.labels.focus}</span>
                  <span className="bright">{a.focus}</span>
                </div>
                <div className="in">
                  <span className="label">{a.labels.skills}</span>
                  <ul>
                    {a.skills.map((s, i) => (
                      <li key={s}>
                        <span>{s}</span>
                        <span className="faint">0{i + 1}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="ph-process" id="process" aria-label={site.process.title}>
          <div className="ph-wrap" style={{ '--steps': site.process.steps.length + 0.5 } as CSSProperties}>
            <div className="ph-pin">
              {/* drawn in the pixels of the desktop stage, like the sky behind it */}
              <div className="ph-stage" aria-hidden="true">
                <canvas className="ph-bars" />
                <canvas className="ph-glow" />
              </div>
              {[{ name: site.process.title, text: site.process.text }, ...site.process.steps].map((w, i) => {
                const Name = i ? 'h3' : 'h2';
                return (
                  <div className="ph-word" key={w.name}>
                    <div className="ph-no" aria-hidden="true">
                      <span>{i ? `0${i}` : ''}</span>
                    </div>
                    <Name aria-label={w.name}>
                      <Letters className="ch">{w.name}</Letters>
                    </Name>
                    <p>{w.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="ph-work" id="work" aria-label="Selected work">
          <Title lines={site.work} />
          <div className="ph-wrap" style={{ '--steps': site.projects.length - 1 } as CSSProperties}>
            <div className="ph-pin">
              <div className="ph-tabs">
                {site.projects.map((p, i) => (
                  <button key={p.name} type="button" aria-label={`Show ${p.name}`} onClick={(e) => showProject(e.currentTarget, i)}>
                    <i aria-hidden="true" />0{i + 1}
                  </button>
                ))}
              </div>
              {site.projects.map((p, i) => (
                <article key={p.name}>
                  <div className="ph-shot">
                    <div className="ph-scene">
                      <div>
                        <DeviceScene project={p} />
                      </div>
                    </div>
                  </div>
                  <div className="ph-about-work">
                    <h3>
                      <span className="ph-no">0{i + 1}</span>
                      {p.name}
                    </h3>
                    <p className="ph-hd">{p.line}</p>
                    <p className="ph-ds">{p.text}</p>
                    {p.result && <p className="ph-ds bright">{p.result}</p>}
                    <dl>
                      <div>
                        <dt>{site.workLabels.kind}</dt>
                        <dd>{p.kind}</dd>
                      </div>
                      <div>
                        <dt>{site.workLabels.part}</dt>
                        <dd>{p.part}</dd>
                      </div>
                    </dl>
                    <div className="ph-last">
                      <ul className="ph-tools" aria-label={site.workLabels.tools}>
                        {p.tools.map((x) => (
                          <li key={x} aria-label={x}>
                            <Icon name={x} size={20} />
                          </li>
                        ))}
                      </ul>
                      {(p.story || p.live) && (
                        <p className="ph-links">
                          {p.story && (
                            <StoryLink project={p}>{site.workLabels.story}</StoryLink>
                          )}
                          {p.live && (
                            <Out href={p.live}>
                              {site.workLabels.live}
                              <Arrow />
                            </Out>
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="ph-exp" id="experience" aria-label="Experience">
          <Title lines={site.experience} />
          <Jobs rise="rise" />
        </section>

        <section className="ph-skills" id="skills" aria-label="Skills">
          <Title lines={site.skillsTitle} />
          <div className="ph-panel ph-facts rise">
            <div className="glass-sheet" aria-hidden="true" />
            <div>
              <h3 className="label">
                <b>(01)</b> {site.skillLabels.fundamentals}
              </h3>
              <p className="with-icon">
                <span className="chip-i" aria-hidden="true">
                  <Icon name="C++" />
                </span>
                <span>{facts.fundamentals.join(' ')}</span>
              </p>
            </div>
            <div>
              <b className="big">{facts.badge.value}</b>
              <span className="soft">{facts.badge.text}</span>
            </div>
            <div>
              <b className="big">{facts.years.value}</b>
              <span className="soft">{facts.years.text}</span>
            </div>
          </div>
          <p className="ph-legend rise">
            <span>
              <i className="on" />
              {site.skillLabels.now}
            </span>
            <span>
              <i />
              {site.skillLabels.before}
            </span>
          </p>
          {site.skills.map((g, i) => (
            <article key={g.name} className="ph-panel rise">
              <div className="glass-sheet" aria-hidden="true" />
              <h3 className="label">
                <b>(0{i + 2})</b> {g.name}
              </h3>
              {g.usedIn.length > 0 && (
                <p className="ph-used">
                  <span>{site.skillLabels.usedIn}</span> {g.usedIn.join(', ')}
                </p>
              )}
              <ul>
                {[...g.now, ...g.before].map((s) => (
                  <li key={s} className={g.now.includes(s) ? 'chip now' : 'chip'}>
                    <span className="chip-i" aria-hidden="true">
                      <Icon name={s} />
                    </span>
                    {s}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>
      </main>
      <footer className="ph-foot" id="contact" aria-label="Contact">
        <div className="ph-end rise">
          <div className="glass-sheet" aria-hidden="true" />
          <div className="ph-end-a">
            <h2>
              {f.title[0]}
              <br />
              <span className="faint">{f.title[1]}</span>
            </h2>
            <p>
              <i />
              {f.status}
            </p>
          </div>
          <nav aria-label="Footer">
            <span>{f.labels.pages}</span>
            {f.pages.map(({ name, to: id }) => (
              <a key={id} href={`#${id}`}>
                {name}
              </a>
            ))}
          </nav>
          <nav aria-label="Elsewhere">
            <span>{f.labels.links}</span>
            {site.links.map(({ name, url }) => (
              <Out key={name} href={url}>
                {name}
                <Arrow />
              </Out>
            ))}
          </nav>
          <div className="ph-hello">
            <span>{f.labels.contact}</span>
            {site.email && <Out href={`mailto:${site.email}`}>{site.email}</Out>}
            <Out href={site.resume}>
              {f.labels.resume}
              <Arrow />
            </Out>
            <p>
              {f.place}
              {status && `, ${status.time} ${f.timezone}`}
              <br />
              {status && `${status.name}. ${status.left}`}
            </p>
          </div>
        </div>
        <p className="ph-name display rise" aria-hidden="true">
          {site.fullName}
        </p>
        <div className="ph-base">
          <span>{f.copyright}</span>
          <a href="#top">
            {f.labels.top}
            <Arrow to="up" size={12} />
          </a>
          <span>{f.made}</span>
        </div>
      </footer>
    </div>
  );
}
