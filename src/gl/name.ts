import { site } from '@/content/site';
import { titleFont } from './pass';

/** Where the big name in the footer stands, shared by the dust, the sky and the plain text. */
export const NAME = { size: 164, track: -0.035, base: 846, gap: 26, mid: 1026.5 };

/** Writes the name into a picture whose corner lies at ox, oy on the stage. */
export function writeName(x: CanvasRenderingContext2D, ox: number, oy: number) {
  const [first, last] = site.name;
  x.font = titleFont(NAME.size);
  x.letterSpacing = `${NAME.size * NAME.track}px`;
  x.fillStyle = '#fff';
  x.textBaseline = 'alphabetic';
  x.fillText(first, NAME.mid - NAME.gap - x.measureText(first).width - ox, NAME.base - oy);
  x.fillText(last, NAME.mid + NAME.gap - ox, NAME.base - oy);
}

/** The bright pixels of a picture, as a list to pick grains from. */
export function brightPixels(x: CanvasRenderingContext2D, w: number, h: number, floor = 110) {
  const d = x.getImageData(0, 0, w, h).data,
    list: number[] = [];
  for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > floor) list.push(i);
  return list;
}
