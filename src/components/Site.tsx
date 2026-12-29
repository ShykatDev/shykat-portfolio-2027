'use client';

import dynamic from 'next/dynamic';
import { useSyncExternalStore } from 'react';
import Phone from './phone/Phone';

const Desktop = dynamic(() => import('./desktop/Desktop'), { ssr: false });
/** The same line is drawn in phone.css. */
const WIDE = '(min-width: 1000px) and (min-aspect-ratio: 5/4)';

const watch = (tell: () => void) => {
  const m = matchMedia(WIDE);
  m.addEventListener('change', tell);
  return () => m.removeEventListener('change', tell);
};

/** Wide screens get the full stage, everything else the phone page. */
export function Site() {
  const wide = useSyncExternalStore<boolean | null>(
    watch,
    () => matchMedia(WIDE).matches,
    () => null,
  );
  return wide ? <Desktop /> : <Phone live={wide === false} />;
}
