import { S } from '@/motion/state';
import { Canvas } from './canvas';
import { doorLayers, lightLayer } from './layers/door';
import { groundLayer } from './layers/ground';
import { skyLayer } from './layers/sky';
import { syncView } from './pass';
import { bakeVolume } from './volume';

/** On a phone: the storm, the door and the rock, on one canvas with fewer pixels. */
export function createPhoneWorld(element: HTMLCanvasElement, ready: () => void) {
  const canvas = new Canvas(element, false);
  let have = 0,
    quality = 0.85,
    ms = 16,
    calm = 0;
  const got = () => ++have === 3 && ready();
  syncView();
  canvas.add(skyLayer(), lightLayer(), ...doorLayers(bakeVolume(canvas.renderer).texture, got), groundLayer(got));
  canvas.resize(quality);
  canvas.warm().then(got, got);
  return {
    draw(t: number, dt: number, raw: number) {
      if (raw < 0.2 && S.intro >= 1 && S.cube < 0.59) ms += (raw * 1000 - ms) * 0.03;
      calm += raw;
      if (ms > 26 && quality > 0.4 && calm > 2) {
        canvas.resize((quality *= 0.75));
        calm = 0;
        ms = 16;
      }
      canvas.draw(t, dt);
    },
    resize() {
      syncView();
      canvas.resize();
    },
    dispose: () => canvas.dispose(),
  };
}
