import { site, type SectionId } from '@/content/site';
import { lerp } from '@/lib/math';

/**
 * The page is one timeline, and its unit is one pixel of scroll. This is where everything stands on it.
 */

/** The main stretch, hero to "How I work", is measured 0..1. Some of it runs faster than the rest: [part, scroll]. */
const ROAD = [
  [0.09, 1900],
  [0.24, 2700],
  [0.4, 3600],
  [0.505, 4650],
  [0.64, 5550],
  [1, 7550],
] as const;
export const main = (p: number) => {
  const i = Math.max(
      1,
      ROAD.findIndex(([q]) => p <= q),
    ),
    [p0, y0] = ROAD[i - 1],
    [p1, y1] = ROAD[i];
  return lerp(y0, y1, (p - p0) / (p1 - p0));
};

/** Projects: px since "How I work" ended. */
export const PROJECT_STEP = 700;
const projectsEnd = 1220 + 120 + (site.projects.length - 1) * PROJECT_STEP + 260 + 420;
/** How the pictures change: the old one leaves at this share of the speed, the next device starts this many px higher in its picture. */
export const PARALLAX = { LEAVE: 0.35, DEVICE: 200 };
export const WORK = { FIRST: 1340, END: projectsEnd };
export const work = (y: number) => (y < 1200 ? 7550 + (y * 700) / 1200 : 7050 + y);

/** Experience: where the second job comes in, and the scroll from one job to the next. */
const FIRST = 1130,
  STEP = 300;
export const JOBS = {
  FIRST,
  STEP,
  LAST: FIRST + (site.jobs.length - 1) * STEP,
  LENGTH: FIRST + (site.jobs.length - 1) * STEP + 960,
};
export const jobs = (x: number) => work(projectsEnd - 60 + x);

/** Skills: one px of scroll moves the list by one px. The heights follow the number of skills in each group. */
const PANEL = 240,
  LEGEND = PANEL + 216;
let at = LEGEND + 40;
const groups = site.skills.map((g) => {
  const rows = Math.ceil((g.now.length + g.before.length) / 4),
    height = Math.max(48 + rows * 44 - 8, 48 + 30 + g.usedIn.length * 20),
    top = at;
  at += height + 20;
  return { top, height };
});
export const SKILLS = { PANEL, LEGEND, groups, LENGTH: at - 20 + 100 };
export const skills = (y: number) => jobs(JOBS.LENGTH - 420 + y);

/** The cloud closes over the page, the footer takes its place, and the cloud opens on it. */
export const CLOUD = { from: skills(SKILLS.LENGTH), length: 1700 };
export const TOTAL = CLOUD.from + CLOUD.length;

const names = site.nav.sections;
/** The sections: where a link brings you, and from where its name is lit at the side. */
export const SECTIONS: { id: SectionId; name: string; to: number; from: number }[] = [
  { id: 'home', name: names.home, to: 0, from: 0 },
  { id: 'about', name: names.about, to: main(0.385), from: main(0.385) },
  { id: 'process', name: names.process, to: main(0.7), from: main(0.7) },
  { id: 'work', name: names.work, to: work(WORK.FIRST + 10), from: work(WORK.FIRST + 10) },
  { id: 'experience', name: names.experience, to: jobs(JOBS.LAST + 330), from: jobs(900) },
  { id: 'skills', name: names.skills, to: skills(1000), from: skills(760) },
  { id: 'contact', name: names.contact, to: TOTAL, from: TOTAL },
];
export type { SectionId };
