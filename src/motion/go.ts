import { SECTIONS, type SectionId } from './map';
import { glide } from './smooth';

/** Glides to a place on the page. Longer ways take a little longer, never very long. */
export function goTo(where: number | SectionId) {
  const y = typeof where === 'number' ? where : SECTIONS.find((s) => s.id === where)!.to,
    far = Math.abs(y - window.scrollY);
  glide(y, Math.min(2.8, 0.7 + far / 5200));
}
export const link = (where: SectionId) => ({
  href: `#${where}`,
  onClick: (e: { preventDefault(): void }) => {
    e.preventDefault();
    goTo(where);
  },
});
