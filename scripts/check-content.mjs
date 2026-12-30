// Runs before every build and lists what is still missing or wrong in src/data. It never stops the build.
import { readFileSync } from 'node:fs';

const DEVICES = ['laptop', 'laptop-mirrored', 'phone'];
const read = (name) => JSON.parse(readFileSync(new URL(`../src/data/${name}.json`, import.meta.url), 'utf8'));
const list = (title, lines) => lines.length && console.log(`\n${title}:\n${lines.map((l) => `  - ${l}`).join('\n')}\n`);

try {
  const general = read('general'),
    nav = read('navigation'),
    { projects } = read('work'),
    { badge } = read('hero'),
    pageLinks = { top: nav.top, menu: nav.menu, phoneMenu: nav.phoneMenu, 'footer pages': read('footer').pages };
  list('Still empty in src/data', [
    ...general.links.filter((l) => !l.url).map((l) => `general.json: the url of ${l.name}`),
    ...['resume', 'email'].filter((k) => !general[k]).map((k) => `general.json: ${k}`),
    ...projects.filter((p) => !p.result).map((p) => `work.json: the result of ${p.name}`),
  ]);
  list('Wrong in src/data', [
    ...projects
      .filter((p) => !DEVICES.includes(p.device))
      .map((p) => `work.json: the device of ${p.name} is "${p.device}", use ${DEVICES.join(', ')}`),
    ...Object.entries(pageLinks).flatMap(([where, links]) =>
      links
        .filter((l) => !Object.hasOwn(nav.sections, l.to))
        .map((l) => `${where}: "${l.name}" goes to "${l.to}", use ${Object.keys(nav.sections).join(', ')}`),
    ),
    ...(general.links.some((l) => l.name === badge.site)
      ? []
      : [`hero.json: the badge site "${badge.site}" is not a name in the links of general.json`]),
  ]);
} catch (error) {
  // the build itself will stop on a file it cannot read
  console.warn(`\nCould not check src/data: ${error.message}\n`);
}
