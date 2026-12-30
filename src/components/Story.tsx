'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Arrow, Out } from '@/components/bits';
import { site, type Project } from '@/content/site';
import './story.css';

/** "Read story": opens the story of a project in a panel over the page. A story that is an address stays a link. */
export function StoryLink({ project, children }: { project: Project; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  if (/^(https?:\/\/|\/)/.test(project.story)) return <Out href={project.story}>{children}</Out>;
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && <Panel project={project} done={() => setOpen(false)} />}
    </>
  );
}

/** A native dialog: it keeps the keyboard inside, closes with Escape, and gives the focus back to the button. */
function Panel({ project: p, done }: { project: Project; done: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null),
    leaving = useRef(0);
  useEffect(() => {
    const el = dialog.current!,
      html = document.documentElement;
    el.showModal();
    html.classList.add('locked');
    return () => {
      clearTimeout(leaving.current);
      html.classList.remove('locked');
      el.close();
    };
  }, []);
  const close = () => {
    const el = dialog.current!;
    if (el.dataset.leaving) return;
    el.dataset.leaving = 'true';
    leaving.current = window.setTimeout(() => el.close(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260);
  };
  // outside the page, so the stage neither scales it nor hides the arrow of the mouse
  return createPortal(
    <dialog
      ref={dialog}
      className="story"
      aria-labelledby="story-name"
      data-lenis-prevent
      onClose={done}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="story-in">
        <header>
          <div>
            <p className="label">{p.kind}</p>
            <h2 id="story-name">{p.name}</h2>
          </div>
          <button type="button" className="story-x" aria-label="Close story" onClick={close}>
            <i />
            <i />
          </button>
        </header>
        <div className="story-text">
          <p className="story-line">{p.line}</p>
          {p.story.split(/\n+/).map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
        {p.live && (
          <footer>
            <Out href={p.live} className="hero-cta">
              <span>{site.workLabels.live}</span>
              <i>
                <Arrow size={12} />
              </i>
            </Out>
          </footer>
        )}
      </div>
    </dialog>,
    document.body,
  );
}
