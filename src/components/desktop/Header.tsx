import { Arrow, Out } from '@/components/bits';
import { site } from '@/content/site';
import { goTo, link } from '@/motion/go';
import type { SectionId } from '@/motion/map';

const MENU: [string, SectionId][] = [
  ['Home', 'home'],
  ['About', 'about'],
  ['Work', 'work'],
  ['Experience', 'experience'],
  ['Contact', 'contact'],
];

export function Header({ open, setOpen, time }: { open: boolean; setOpen: (v: boolean) => void; time: string }) {
  return (
    <>
      <div className="menu-shade" aria-hidden="true" onClick={() => setOpen(false)} />
      <div className="menu-panel" data-over>
        <nav id="site-menu" aria-label="Menu" inert={!open}>
          {MENU.map(([name, id]) => (
            <button
              key={id}
              type="button"
              className="menu-item"
              onClick={() => {
                setOpen(false);
                goTo(id);
              }}
            >
              <span className="display">{name}</span>
              <span aria-hidden="true" className="menu-arrow">
                →
              </span>
            </button>
          ))}
          <p className="menu-time">
            <span>Dhaka</span>
            <span>{time}</span>
          </p>
        </nav>
      </div>
      <header>
        <a {...link('home')} aria-label="Shykat Raha, home" className="logo-mark glass up" data-at="0.30">
          <span aria-hidden="true">S</span>
          <i aria-hidden="true" />
        </a>
        <nav className="top-links" aria-label="Main">
          {(
            [
              ['About', 'about', '0.33'],
              ['Work', 'work', '0.355'],
              ['Contact', 'contact', '0.38'],
            ] as const
          ).map(([name, id, at]) => (
            <a key={id} {...link(id)} className="up" data-at={at}>
              <span className="nk">{name}</span>
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="menu-btn"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="site-menu"
        >
          <span className="mb-f" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          {[1, 2, 3].map((n) => (
            <span key={n} className={`nb nb${n}`} aria-hidden="true">
              <b />
            </span>
          ))}
          <span className="nv nv1" aria-hidden="true" />
          <span className="nv nv2" aria-hidden="true" />
        </button>
        <Out href={site.resume} className="resume-btn glass up" data-at="0.42">
          Resume
          <Arrow size={10} />
        </Out>
      </header>
    </>
  );
}
