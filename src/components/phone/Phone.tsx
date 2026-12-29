'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Arrow, Icon, Out, Stars } from '@/components/bits';
import { DeviceScene } from '@/components/DeviceScene';
import { site } from '@/content/site';
import { statusNow, type Status } from '@/dust/status';
import { createPhoneWorld } from '@/gl/phone';
import { smooth } from '@/lib/math';
import { setDoor } from '@/motion/door';
import { measure, S } from '@/motion/state';
import './phone.css';

const MENU = [
  ['About', 'about'],
  ['How I work', 'process'],
  ['Work', 'work'],
  ['Experience', 'experience'],
  ['Skills', 'skills'],
  ['Contact', 'contact'],
];

const Title = ({ lines }: { lines: string[] }) => (
  <h2 className="ph-title display rise">
    {lines[0]}
    <br />
    <span>
      {lines[1]}
    </span>
  </h2>
);

/**
 * The same site for phones and tall screens: a normal page that scrolls by itself, over the same storm and door.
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
    Object.assign(S, { load: 0, intro: 0, cube: 0, sky: 0, landed: false, foot: 0, menu: false, still, slow: true });
    const place = () => measure(canvas.clientWidth, canvas.clientHeight, true);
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
      // the box of light comes nearer and goes, as the photo arrives
      gsap.to(S, { cube: 1, ease: 'none', scrollTrigger: { trigger: '.ph-hero', start: 'top top', end: 'bottom top', scrub: 0.4 } });
      gsap.to('.ph-hero .fade', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.ph-hero', start: 'top top', end: '55% top', scrub: true } });
      const skies = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
      ['.ph-about', '.ph-process', '.ph-work', '.ph-exp', '.ph-skills', '.ph-foot'].forEach((_, i) =>
        skies.to(S, { sky: i + 1, duration: 1, ease: 'none' }),
      );
      if (still) return;
      el.querySelectorAll('.rise').forEach((x) =>
        gsap.from(x, { opacity: 0, y: 34, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: x, start: 'top 88%' } }),
      );
    }, el);
    const tick = () => {
      const now = performance.now(),
        raw = (now - last) / 1000;
      last = now;
      if (document.hidden || !world) return;
      t += Math.min(0.05, raw);
      // past the hero only the slow sky is left: thirty frames a second are enough
      awake = S.intro < 1 || S.cube < 0.59 || !awake;
      if (!awake) return;
      setDoor();
      world.draw(t, Math.min(0.1, raw), raw);
    };
    gsap.ticker.add(tick);
    const resize = () => {
      place();
      world?.resize();
    };
    window.addEventListener('resize', resize);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('resize', resize);
      context.revert();
      world?.dispose();
    };
  }, [live]);

  return (
    <div ref={root} className="phone" id="top">
      <canvas className="ph-sky" aria-hidden="true" />
      <header className="ph-head">
        <a href="#top" className="ph-logo glass" aria-label="Shykat Raha, home">
          <span aria-hidden="true">S</span>
          <i aria-hidden="true" />
        </a>
        <button
          type="button"
          className="ph-burger glass"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="ph-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          <i />
          <i />
          <i />
        </button>
      </header>
      <nav id="ph-menu" className="ph-menu" data-open={open} aria-label="Menu" inert={!open}>
        {MENU.map(([name, id]) => (
          <a key={id} href={`#${id}`} className="display" onClick={() => setOpen(false)}>
            {name}
          </a>
        ))}
        <p>
          <span>Dhaka</span>
          <span suppressHydrationWarning>{status?.time}</span>
        </p>
      </nav>
      <main>
        <section className="ph-hero" aria-label="Hello">
          <h1 className="display in fade">
            {site.name[0]}
            <br />
            {site.name[1]}
          </h1>
          <div className="fade">
            <p className="in">{site.hero.join(' ')}</p>
            <div className="ph-cta in">
              <a href="#work" className="hero-cta solid">
                See my work
              </a>
              <a href="#contact" className="hero-cta">
                Get in touch
                <Arrow size={12} />
              </a>
            </div>
          </div>
        </section>

        <section className="ph-about" id="about" aria-label="About">
          <div className="ph-photo rise">
            <img src={site.portrait} alt="Portrait of Shykat Raha" width={1160} height={1513} loading="lazy" />
          </div>
          <div className="ph-card rise">
            <div className="glass-sheet" aria-hidden="true" />
            <div className="ph-two">
              <div>
                <span className="label">(01) Role</span>
                <strong>{a.role}</strong>
                <span className="soft">{a.place}</span>
              </div>
              <div className="ph-years">
                <b>{a.years}</b>
                <span className="soft">years building</span>
              </div>
            </div>
            <div>
              <span className="label">(02) Approach</span>
              <p>{a.approach}</p>
              <span className="soft">{a.focus}</span>
            </div>
            <div>
              <span className="label">(03) Skills</span>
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
        </section>

        <section className="ph-process" id="process" aria-label="How I work">
          <Title lines={[site.process.title, site.process.text]} />
          <ol>
            {site.process.steps.map((s, i) => (
              <li key={s.name}>
                <span className="ph-no">0{i + 1}</span>
                <div className="rise">
                  <h3 className="display">
                    {s.name}
                  </h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="ph-work" id="work" aria-label="Selected work">
          <Title lines={site.work} />
          {site.projects.map((p, i) => (
            <article key={p.name}>
              <div className="ph-shot rise">
                <div>
                  <DeviceScene project={p} />
                </div>
              </div>
              <div className="rise">
                <h3 className="display">
                  <span className="ph-no">0{i + 1}</span>
                  <span>
                    {p.name}
                  </span>
                </h3>
                <p className="ph-hd display">
                  {p.line}
                </p>
                <p>{p.text}</p>
                {p.result && <p className="bright">{p.result}</p>}
                <dl>
                  <div>
                    <dt>What it is</dt>
                    <dd>{p.kind}</dd>
                  </div>
                  <div>
                    <dt>My part</dt>
                    <dd>{p.part}</dd>
                  </div>
                </dl>
                <ul className="ph-tools" aria-label="Built with">
                  {p.tools.map((x) => (
                    <li key={x}>
                      <Icon name={x} size={18} />
                      {x}
                    </li>
                  ))}
                </ul>
                {(p.story || p.live) && (
                  <p className="ph-links">
                    {p.story && (
                      <Out href={p.story}>
                        Read story
                        <Arrow />
                      </Out>
                    )}
                    {p.live && (
                      <Out href={p.live}>
                        Live site
                        <Arrow />
                      </Out>
                    )}
                  </p>
                )}
              </div>
            </article>
          ))}
        </section>

        <section className="ph-exp" id="experience" aria-label="Experience">
          <Title lines={site.experience} />
          {site.jobs.map((j) => (
            <article key={j.from}>
              <div className="rise">
                <p className="ph-date">
                  {j.from} <span className={j.to === 'to now' ? 'now-dot' : undefined}>{j.to}</span>
                </p>
                <h3 className="display">
                  {j.role}
                </h3>
                <p className="ph-org">{j.company}</p>
                <p>{j.text}</p>
                <p className="faint ph-small">{j.tools}</p>
              </div>
            </article>
          ))}
        </section>

        <section className="ph-skills" id="skills" aria-label="Skills">
          <Title lines={site.skillsTitle} />
          <div className="ph-facts rise">
            <div>
              <b className="big">{facts.badge.value}</b>
              <span className="soft">{facts.badge.text}</span>
            </div>
            <div>
              <b className="big">{facts.years.value}</b>
              <span className="soft">{facts.years.text}</span>
            </div>
          </div>
          {site.skills.map((g, i) => (
            <article key={g.name} className="rise">
              <div className="glass-sheet" aria-hidden="true" />
              <h3 className="label">
                <b>(0{i + 1})</b> {g.name}
              </h3>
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
          <h2 className="display">
            {f.title[0]}
            <br />
            <span className="faint">
              {f.title[1]}
            </span>
          </h2>
          <p className="ph-open">
            <i />
            {f.status}
          </p>
          <div className="ph-ways">
            {site.email && (
              <Out className="display" href={`mailto:${site.email}`}>
                {site.email}
              </Out>
            )}
            {(
              [
                ['GitHub', site.links.github],
                ['LinkedIn', site.links.linkedin],
                ['HackerRank', site.links.hackerrank],
                ['LeetCode', site.links.leetcode],
                ['My resume', site.resume],
              ] as const
            ).map(([name, href]) => (
              <Out key={name} className="display" href={href}>
                <span>
                  {name}
                </span>
                <Arrow />
              </Out>
            ))}
          </div>
          <p className="soft">
            {f.place}
            {status && `, ${status.time} GMT+6`}
            <br />
            {status && `${status.name}. ${status.left}`}
          </p>
        </div>
        <p className="ph-name display rise" aria-hidden="true">
          {site.name.join(' ')}
        </p>
        <div className="ph-badge">
          <span>React</span>
          <Stars />
          <span className="faint">HackerRank</span>
        </div>
        <p className="ph-small faint">
          © 2027 {site.name.join(' ')}
          <br />
          {f.made}
        </p>
      </footer>
    </div>
  );
}
