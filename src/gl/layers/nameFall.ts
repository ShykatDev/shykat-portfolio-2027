import { seeded } from '@/lib/math';
import { S } from '@/motion/state';
import { grains, withTitleFont, type Layer } from '../pass';
import { brightPixels, writeName } from '../name';
import { NAME_FALL_FRAG, NAME_FALL_VERT } from '../shaders/nameFall';

/** The light runs along the glass, and the name falls out of its edge like silk. */
export function nameFallLayers(): Layer[] {
  const N = S.slow ? 48000 : 80000,
    name = new Float32Array(N * 2),
    r4 = new Float32Array(N * 4),
    rnd = seeded(11);
  for (let i = 0; i < N * 4; i++) r4[i] = rnd();
  let ready = false;
  const make = (flow: number): Layer => {
    const num = (value = 0) => ({ value }),
      u = { uT: num(), uAir: num(), uPix: num(), uFlow: num(flow) };
    const object = grains({ aName: [name, 2], aR: [r4, 4] }, NAME_FALL_VERT, NAME_FALL_FRAG, u);
    if (flow) object.geometry.setDrawRange(0, Math.round(N / 3)); // a third of the grains keep the air moving
    return {
      object,
      update({ t, px }) {
        if (!ready || !S.landed || (flow ? S.foot < 3.4 || S.still : S.foot > 8 || S.foot <= 0)) return false;
        u.uT.value = S.foot;
        u.uAir.value = t;
        u.uPix.value = px;
        return true;
      },
    };
  };
  const layers = [make(0), make(1)];
  withTitleFont(() => {
    const c = document.createElement('canvas'),
      top = 620;
    c.width = 1920;
    c.height = 340;
    const x = c.getContext('2d', { willReadFrequently: true })!;
    writeName(x, 0, top);
    const on = brightPixels(x, 1920, 340);
    for (let i = 0; i < N; i++) {
      const k = on[Math.floor(rnd() * on.length)] ?? 0;
      name[i * 2] = (k % 1920) + rnd();
      name[i * 2 + 1] = top + Math.floor(k / 1920) + rnd();
    }
    layers.forEach((l) => ((l.object as ReturnType<typeof grains>).geometry.getAttribute('aName').needsUpdate = true));
    ready = true;
  });
  return layers;
}
