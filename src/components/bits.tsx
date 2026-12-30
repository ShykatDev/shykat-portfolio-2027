import type { ComponentProps } from 'react';
import { ICONS } from '@/content/icons';

/** Letters for tools whose icon may not be used. */
const MARKS: Record<string, string> = { Illustrator: 'Ai', Photoshop: 'Ps' };

export function Icon({ name, size = 16 }: { name: string; size?: number }) {
  const icon = ICONS[name];
  if (!icon) return <b className="letter-mark">{MARKS[name] ?? name.slice(0, 2)}</b>;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={icon.line ? 'none' : 'currentColor'}
      stroke={icon.line ? 'currentColor' : 'none'}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icon.d} />
    </svg>
  );
}

const PATHS = { out: 'M7 17L17 7M8 7h9v9', up: 'M12 19V5M5 12l7-7 7 7', down: 'M12 5v14M5 12l7 7 7-7' };
export const Arrow = ({ to = 'out', size = 11 }: { to?: keyof typeof PATHS; size?: number }) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={PATHS[to]} />
  </svg>
);

/** A link to another site. While its address is empty in data/general.json it can be seen, but goes nowhere. */
export function Out({ href, ...rest }: ComponentProps<'a'>) {
  const own = href?.startsWith('/') || href?.startsWith('mailto:');
  return href ? (
    <a href={href} {...(own ? {} : { target: '_blank', rel: 'noopener noreferrer' })} {...rest} />
  ) : (
    <a role="link" aria-disabled="true" {...rest} />
  );
}

export const Stars = () => (
  <span role="img" aria-label="5 stars" className="stars">
    {[0, 1, 2, 3, 4].map((i) => (
      <svg key={i} aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="#EDEDED">
        <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
      </svg>
    ))}
  </span>
);
