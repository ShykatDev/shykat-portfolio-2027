# Shykat Raha, portfolio

Next.js, TypeScript, GSAP and Three.js. The design is "Main V4" from the canvas.

    npm install
    npm run dev      # http://localhost:3000
    npm run build    # also lists what is still empty in the content

## Change the words, links and projects

The content is in **`src/data/`**, one JSON file for each section:

| File | What it holds |
| --- | --- |
| `general.json` | Name, page title and description, site address, portrait, resume, email, links, city |
| `navigation.json` | The menus, and the section names at the side |
| `status.json` | Office hours, and the words of the small status |
| `hero.json` | The two lines under the name, the buttons and the badge |
| `about.json` | Role, years, approach, focus and the short skill list |
| `process.json` | "How I work" and its steps |
| `work.json` | The projects |
| `experience.json` | The jobs, newest first: the first is shown large, the others as a list beside it (about four fit) |
| `skills.json` | The facts, and the skill groups |
| `footer.json` | The closing title, status, place, page links and copyright line |

Before launch, fill in there:

- `general.json`, `links`: the `url` of GitHub, LinkedIn, HackerRank, LeetCode. An empty link can be seen but goes nowhere.
- `general.json`, `resume`: put the PDF in `public/` and write its address, for example `/shykat-raha-resume.pdf`.
- `general.json`, `email`: shown in the footer once it is set.
- `general.json`, `url`: the address of the finished site, used for sharing and search.
- `work.json`: a `result` for each project.
  `story` and `live` links appear only when they are set.
- `story` of a project is the text itself: it opens in a panel on the site. Write `\n` in it to start a new paragraph. An address (`https://...`) is opened as a link instead.

Good to know while editing:

- `device` in `work.json` is `laptop`, `laptop-mirrored` or `phone`. `screen` is a picture in `public/work`: 1600 x 1000 for a laptop, 264 x 572 or larger for a phone.
- Tools and skills get their icon by name from `src/content/icons.ts`; a name that is not there shows its first two letters.
- Jobs: write months as `Nov 2025`, and `to now` for the current one; the lengths are counted from them. Jobs at the same company, one after the other, share one heading.
- `logo` of a job is a picture in `public/logos`, for example `/logos/repliq.svg`. It is grey until you point at it. Empty: the first letter of the company. Add `"darkLogo": true` for a black logo, so it is always shown in white.
- `to` in a menu is one of the names on the left in `sections` of `navigation.json`: `home`, `about`, `process`, `work`, `experience`, `skills`, `contact`.
- `{time}`, `{hour}` and `{day}` in `status.json` are filled in by the site.
- The badge in `hero.json` leads to the link in `general.json` with the same name as its `site`.
- Small headings and button words are under `labels` or `buttons` in the file of their section.
- Lists of two lines (`title`, `name`, `fundamentals`) need both lines.

`src/content/site.ts` loads these files for the rest of the site. A backend can later take their place there.

## Put it on Vercel

Push the folder to a Git repository, import it on vercel.com, and deploy. No settings are needed.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/motion/map.ts` | Where every section stands on the scroll, in pixels |
| `src/motion/scroll.ts` | The whole page as one GSAP timeline tied to the scroll |
| `src/motion/smooth.ts` | Smooth wheel scrolling on desktop (Lenis) |
| `src/motion/opening.ts`, `footer.ts` | The loading, and the footer; both play by themselves |
| `src/motion/state.ts` | The numbers GSAP writes and the drawings read |
| `src/gl/` | Two Three.js canvases, one behind the page and one in front; one file for each layer |
| `src/gl/shaders/` | The GLSL |
| `src/dust/` | The dust around the devices, and the small drop beside the status |
| `src/components/desktop/` | The full stage: 1920 x 1080, scaled to the window |
| `src/components/phone/` | The page for phones and tall screens: the desktop scenes, set for a narrow page |
| `src/motion/phoneScroll.ts` | How those scenes move. Under 640 px of height, or with reduced motion, the page just scrolls |

To make a section slower or faster, change its numbers in `map.ts`; the links and side names follow.

## Good to know

- On a slow machine the canvases are drawn with fewer pixels by themselves. Add `?full` to the address to turn that off while you look at details.
- With "reduce motion" switched on, the page stays still and simply fades.
- The share picture is `public/img/share.jpg` (1200 x 630).
