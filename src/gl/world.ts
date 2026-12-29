import { S } from '@/motion/state';
import { Canvas } from './canvas';
import { syncView } from './pass';
import { bakeVolume } from './volume';
import { skyLayer } from './layers/sky';
import { doorLayers, lightLayer } from './layers/door';
import { groundLayer } from './layers/ground';
import { nameCubeLayer } from './layers/nameCube';
import { photoDustLayer } from './layers/photoDust';
import { nameFallLayers } from './layers/nameFall';
import { cloudLayer } from './layers/cloud';

/**
 * The drawings, on two canvases: one behind the page, one in front of it.
 * ready(share) says how much of what the opening needs is there.
 */
export function createWorld(back: HTMLCanvasElement, front: HTMLCanvasElement, portrait: string, ready: (share: number) => void) {
  const B = new Canvas(back, false),
    F = new Canvas(front, true);
  let have = 0;
  const got = () => ready(++have / 4);
  syncView();
  B.add(skyLayer(), lightLayer(), ...doorLayers(bakeVolume(B.renderer).texture, got), groundLayer(got), nameCubeLayer(got));
  B.warm().then(got, got);
  F.add(photoDustLayer(portrait), ...nameFallLayers());
  F.warm();

  // add ?full to the address to keep full quality on any machine, for looking at details
  const fixed = new URLSearchParams(location.search).has('full');
  let cloud = false,
    quality = 1,
    ms = 16,
    calm = 0;
  return {
    /** the cloud is only made once the hero is over, so it never slows the opening */
    prepareCloud() {
      if (cloud) return;
      cloud = true;
      F.add(cloudLayer(bakeVolume(F.renderer).texture));
      F.warm();
    },
    resize() {
      syncView();
      B.resize();
      F.resize();
    },
    draw(t: number, dt: number, raw: number) {
      // if frames stay slow, draw with fewer pixels
      if (raw < 0.2 && S.intro >= 1) ms += (raw * 1000 - ms) * 0.03;
      calm += raw;
      if (!fixed && ms > 24 && quality > 0.65 && calm > 2.5) {
        quality *= 0.8;
        calm = 0;
        ms = 16;
        B.resize(quality);
        F.resize(quality);
      }
      B.draw(t, dt);
      F.draw(t, dt);
    },
    dispose() {
      B.dispose();
      F.dispose();
    },
  };
}
export type World = ReturnType<typeof createWorld>;
