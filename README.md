# Shykat Raha, portfolio

Next.js, TypeScript, GSAP and Three.js. The design is "Main V4" from the canvas.

    npm install
    npm run dev      # http://localhost:3000
    npm run build    # also lists what is still empty in the content

## Change the words, links and projects

Everything the site says is in **`src/content/site.ts`**.

Before launch, fill in there:

- `links`: GitHub, LinkedIn, HackerRank, LeetCode. An empty link can be seen but goes nowhere.
- `resume`: put the PDF in `public/` and write its address, for example `/shykat-raha-resume.pdf`.
- `email`: shown in the footer once it is set.
- `url`: the address of the finished site, used for sharing and search.
- `projects`: a real `screen` picture for Runway, Business suite and Runtime (they are made up now), and a `result` for each.
  `story` and `live` links appear only when they are set.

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
| `src/components/phone/` | The normal scrolling page for phones and tall screens |

To make a section slower or faster, change its numbers in `map.ts`; the links and side names follow.

## Good to know

- On a slow machine the canvases are drawn with fewer pixels by themselves. Add `?full` to the address to turn that off while you look at details.
- With "reduce motion" switched on, the page stays still and simply fades.
- The share picture is `public/img/share.jpg` (1200 x 630).
