import type { MouseEvent } from 'react';
import { Arrow, Icon, Out, Stars } from '@/components/bits';
import { DeviceScene } from '@/components/DeviceScene';
import { site } from '@/content/site';
import { Letters } from '@/lib/text';
import { goTo, link } from '@/motion/go';
import { JOBS, PROJECT_STEP, SKILLS, WORK, work } from '@/motion/map';

export function Hero() {
  return (
    <section aria-label="Hello">
      <div className="name display">
        <h1 aria-label={site.name.join(' ')}>
          <Letters className="gl">{site.name[0]}</Letters>
        </h1>
        <div aria-hidden="true">
          <Letters className="gl">{site.name[1]}</Letters>
        </div>
      </div>
      <div className="hero-ui">
        <div className="sides">
          <p>
            {site.hero.map((line, i) => (
              <span key={line} className="up" data-at={0.6 + i * 0.035}>
                {line}
              </span>
            ))}
          </p>
          <div>
            <a {...link('work')} className="hero-cta solid up" data-at="0.615">
              See my work
            </a>
            <a {...link('contact')} className="hero-cta up" data-at="0.65">
              Get in touch
              <Arrow size={12} />
            </a>
          </div>
        </div>
        <div className="hero-links">
          {(
            [
              ['GitHub', site.links.github],
              ['LinkedIn', site.links.linkedin],
              ['HackerRank', site.links.hackerrank],
              ['LeetCode', site.links.leetcode],
            ] as const
          ).map(([name, href], i) => (
            <Out key={name} href={href} className="up" data-at={0.68 + i * 0.02}>
              {name}
            </Out>
          ))}
        </div>
        <Out href={site.links.hackerrank} className="hero-badge up" data-at="0.72">
          <b>React</b>
          <Stars />
          <span>HackerRank</span>
        </Out>
      </div>
      <div className="hint" aria-hidden="true">
        <span>Scroll</span>
        <i />
      </div>
    </section>
  );
}

export function About() {
  const a = site.about;
  return (
    <section aria-label="About" className="about">
      <div className="photo">
        <img src={site.portrait} alt="Portrait of Shykat Raha" />
      </div>
      <i aria-hidden="true" className="photo-frame" />
      <div aria-hidden="true" className="photo-shade" />
      <div className="card">
        <div className="card-glass" aria-hidden="true" />
        <i className="rule rule-1" aria-hidden="true" />
        <i className="rule rule-2" aria-hidden="true" />
        <div className="card-col">
          <div className="in" data-in="0.30">
            <span className="label">(01) Role</span>
            <strong>{a.role}</strong>
            <span className="soft">{a.place}</span>
          </div>
          <div className="in years" data-in="0.42">
            <b>{a.years}</b>
            <span className="soft">years building</span>
          </div>
        </div>
        <div className="card-col">
          <div className="in" data-in="0.36">
            <span className="label">(02) Approach</span>
            <p>{a.approach}</p>
          </div>
          <div className="in" data-in="0.48">
            <span className="label">Focus</span>
            <span className="bright">{a.focus}</span>
          </div>
        </div>
        <div className="card-col">
          <span className="label in" data-in="0.42">
            (03) Skills
          </span>
          <ul>
            {a.skills.map((s, i) => (
              <li key={s} className="in" data-in={0.48 + i * 0.05}>
                <span>{s}</span>
                <span className="faint">0{i + 1}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Process() {
  const words = [{ name: site.process.title, text: site.process.text }, ...site.process.steps];
  return (
    <section aria-label="How I work" className="process">
      <canvas className="bars" aria-hidden="true" />
      {words.map((w, i) => (
        <div className="hw" key={w.name}>
          <p className="hw-i" aria-hidden="true">
            <span>{i ? `0${i}` : ''}</span>
          </p>
          <h2 className="hw-w display" aria-label={w.name}>
            <Letters className="ch">{w.name}</Letters>
          </h2>
          <p className="hw-p">{w.text}</p>
        </div>
      ))}
    </section>
  );
}

const tilt = (e: MouseEvent<HTMLElement>, rest = false) => {
  const el = e.currentTarget,
    r = el.getBoundingClientRect();
  el.style.setProperty('--x', rest ? '0' : (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
  el.style.setProperty('--y', rest ? '0' : (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
};

export function Work() {
  return (
    <section aria-label="Selected work" className="work">
      <h2 className="title display">
        {site.work[0]}
        <br />
        <span>
          {site.work[1]}
        </span>
      </h2>
      <div className="wk">
        <div className="wk-list">
          {site.projects.map((p, i) => (
            <article className="wk-row" key={p.name}>
              <button
                type="button"
                className="wk-bt"
                onClick={() => goTo(work(WORK.FIRST + i * PROJECT_STEP))}
                aria-label={`Open ${p.name}`}
              />
              <span className="wk-no" aria-hidden="true">
                0{i + 1}
              </span>
              <h3 className="wk-nm display">
                {p.name}
              </h3>
              <div className="wk-tx">
                <p className="wk-hd display">
                  {p.line}
                </p>
                <p className="wk-ds">{p.text}</p>
                {p.result && <p className="wk-ds bright">{p.result}</p>}
              </div>
            </article>
          ))}
        </div>
        <div className="wk-win">
          <div className="wk-op">
            {site.projects.map((p) => (
              <div className="wk-sc" key={p.name} onMouseMove={tilt} onMouseLeave={(e) => tilt(e, true)}>
                <DeviceScene project={p} />
              </div>
            ))}
            <canvas className="wk-dust" aria-hidden="true" />
          </div>
          <i aria-hidden="true" className="wk-e" />
          <i aria-hidden="true" className="wk-e" />
        </div>
        <div className="wk-side">
          {site.projects.map((p) => (
            <div className="wk-dt" key={p.name}>
              <dl>
                <dt>What it is</dt>
                <dd>{p.kind}</dd>
                <dt>My part</dt>
                <dd>{p.part}</dd>
                <dt>Built with</dt>
              </dl>
              <ul className="tools">
                {p.tools.map((t) => (
                  <li key={t} tabIndex={0} aria-label={t}>
                    <Icon name={t} size={22} />
                    <span aria-hidden="true">{t}</span>
                  </li>
                ))}
              </ul>
              {(p.story || p.live) && (
                <nav aria-label={`${p.name} links`}>
                  {p.story && (
                    <Out href={p.story}>
                      Read story
                      <i className="long-arrow" aria-hidden="true" />
                    </Out>
                  )}
                  {p.live && (
                    <Out href={p.live} className="live">
                      Live site
                      <Arrow />
                    </Out>
                  )}
                </nav>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Experience() {
  return (
    <section aria-label="Experience" className="experience">
      <h2 className="title display">
        {site.experience[0]}
        <br />
        <span>
          {site.experience[1]}
        </span>
      </h2>
      <div className="xl">
        {site.jobs.map((j, i) => (
          <article className="xp" key={j.from} style={{ top: JOBS.TOP + i * JOBS.ROW, height: JOBS.ROW }}>
            <div className="xp-g">
              <p className="xp-d">
                <span>{j.from}</span>
                <span className={j.to === 'to now' ? 'now-dot' : undefined}>{j.to}</span>
              </p>
              <div>
                <h3 className="display">
                  {j.role}
                </h3>
                <p className="xp-o">{j.company}</p>
              </div>
              <div>
                <p className="xp-t">{j.text}</p>
                <p className="xp-k">{j.tools}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
      <i aria-hidden="true" className="spark" />
    </section>
  );
}

const Skill = ({ name, now }: { name: string; now: boolean }) => (
  <li className={now ? 'chip now' : 'chip'}>
    <span className="chip-i" aria-hidden="true">
      <Icon name={name} />
    </span>
    {name}
  </li>
);

export function Skills() {
  const f = site.facts;
  return (
    <section aria-label="Skills" className="skills">
      <h2 className="title display">
        {site.skillsTitle[0]}
        <br />
        <span>
          {site.skillsTitle[1]}
        </span>
      </h2>
      <div className="track-window">
        <div className="track">
          <div className="panel facts" style={{ top: SKILLS.PANEL, height: 200 }}>
            <div className="glass-sheet" aria-hidden="true" />
            <div className="panel-in">
              <div>
                <span className="label">
                  <b>(01)</b> Fundamentals
                </span>
                <p className="with-icon">
                  <span className="chip-i" aria-hidden="true">
                    <Icon name="C++" />
                  </span>
                  <span>
                    {f.fundamentals[0]}
                    <br />
                    {f.fundamentals[1]}
                  </span>
                </p>
              </div>
              <div>
                <b className="big">{f.badge.value}</b>
                <span className="soft">{f.badge.text}</span>
              </div>
              <div>
                <b className="big">{f.years.value}</b>
                <span className="soft">{f.years.text}</span>
              </div>
            </div>
          </div>
          <p className="legend" style={{ top: SKILLS.LEGEND }}>
            <span>
              <i className="on" />
              Using now
            </span>
            <span>
              <i />
              Used before
            </span>
          </p>
          {site.skills.map((g, i) => (
            <article className="panel" key={g.name} aria-label={g.name} style={SKILLS.groups[i]}>
              <div className="glass-sheet" aria-hidden="true" />
              <div className="panel-in">
                <div className="panel-side">
                  <h3 className="label">
                    <b>(0{i + 2})</b> {g.name}
                  </h3>
                  {g.usedIn.length > 0 && (
                    <div className="used">
                      <span>Used in</span>
                      {g.usedIn.map((u) => (
                        <span key={u}>{u}</span>
                      ))}
                    </div>
                  )}
                </div>
                <ul>
                  {g.now.map((s) => (
                    <Skill key={s} name={s} now />
                  ))}
                  {g.before.map((s) => (
                    <Skill key={s} name={s} now={false} />
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer({ time }: { time: string }) {
  const f = site.footer;
  const ways = [
    ['GitHub', site.links.github],
    ['LinkedIn', site.links.linkedin],
    ['HackerRank', site.links.hackerrank],
    ['LeetCode', site.links.leetcode],
  ];
  return (
    <footer aria-label="Contact" className="foot">
      <div className="fp">
        <div className="fp-in">
          <div className="fp-c fp-a">
            <h2 className="display">
              {f.title[0]}
              <br />
              <span>
                {f.title[1]}
              </span>
            </h2>
            <p>
              <i />
              {f.status}
            </p>
          </div>
          <nav className="fp-c" aria-label="Footer">
            <span>Page</span>
            {(
              [
                ['Work', 'work'],
                ['How I work', 'process'],
                ['Experience', 'experience'],
                ['Skills', 'skills'],
              ] as const
            ).map(([name, id]) => (
              <a key={id} className="fx-r display" {...link(id)}>
                {name}
              </a>
            ))}
          </nav>
          <nav className="fp-c" aria-label="Elsewhere">
            <span>Elsewhere</span>
            {ways.map(([name, href]) => (
              <Out key={name} className="fx-r display" href={href}>
                {name}
                <Arrow />
              </Out>
            ))}
          </nav>
          <div className="fp-c">
            <span>Say hello</span>
            {site.email && (
              <Out className="fx-r display mail" href={`mailto:${site.email}`}>
                {site.email}
              </Out>
            )}
            <Out className="fx-r display" href={site.resume}>
              My resume
              <Arrow />
            </Out>
            <p className="fp-w">
              {f.place}
              <br />
              {time}, GMT+6
            </p>
          </div>
        </div>
      </div>
      <i aria-hidden="true" className="fp-g" />
      <div className="fx-b">
        <span>© 2027 Shykat Raha</span>
        <span>{f.made}</span>
        <button type="button" onClick={() => goTo('home')}>
          Back to top
          <Arrow to="up" size={12} />
        </button>
      </div>
    </footer>
  );
}
