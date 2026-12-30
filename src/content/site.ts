/**
 * Loads what the site says from src/data, one JSON file for each section. Change the words there, not here.
 * When a backend comes, only this file has to change: the rest of the site reads `site`.
 */
import about from '@/data/about.json';
import experience from '@/data/experience.json';
import footer from '@/data/footer.json';
import general from '@/data/general.json';
import hero from '@/data/hero.json';
import navigation from '@/data/navigation.json';
import process from '@/data/process.json';
import skills from '@/data/skills.json';
import status from '@/data/status.json';
import work from '@/data/work.json';

/** a section of the page, as named in navigation.json */
export type SectionId = keyof typeof navigation.sections;
export type PageLink = { name: string; to: SectionId };
export type Job = { from: string; to: string; role: string; company: string; /** a picture in public/logos; empty: the first letter */ logo: string; /** a black logo: shown in white */ darkLogo?: boolean; text: string; tools: string };
export type SkillGroup = { name: string; usedIn: string[]; now: string[]; before: string[] };
export type Device = 'laptop' | 'laptop-mirrored' | 'phone';
export type Project = {
  name: string;
  kind: string;
  line: string;
  text: string;
  /** my part in it */
  part: string;
  /** names from icons.ts */
  tools: string[];
  device: Device;
  /** a picture of the screen, in public/work: 1600 x 1000 for a laptop, 264 x 572 (or larger) for a phone */
  screen: string;
  /** one sentence on what changed because of it; empty: not shown */
  result: string;
  /** an address; empty: not shown */
  live: string;
  /** the story itself, opened in a panel, or an address; a line break starts a paragraph; empty: not shown */
  story: string;
};

// JSON knows `to` and `device` only as text; scripts/check-content.mjs checks their values before a build
export const site = {
  ...general,
  fullName: general.name.join(' '),
  nav: {
    ...navigation,
    top: navigation.top as PageLink[],
    menu: navigation.menu as PageLink[],
    phoneMenu: navigation.phoneMenu as PageLink[],
  },
  status,
  hero,
  /** where the badge in the hero leads: the link of the same name */
  badgeUrl: general.links.find((l) => l.name === hero.badge.site)?.url,
  about,
  process,
  work: work.title,
  projects: work.projects as Project[],
  workLabels: work.labels,
  experience: experience.title,
  experienceLabels: experience.labels,
  jobs: experience.jobs satisfies Job[] as Job[],
  skillsTitle: skills.title,
  facts: skills.facts,
  skills: skills.groups satisfies SkillGroup[] as SkillGroup[],
  skillLabels: skills.labels,
  footer: { ...footer, pages: footer.pages as PageLink[] },
};
