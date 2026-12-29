import * as THREE from 'three';
import { seeded } from '@/lib/math';
import { pointer, S } from '@/motion/state';
import { grains, type Layer } from '../pass';
import { PHOTO_DUST_FRAG, PHOTO_DUST_VERT } from '../shaders/photoDust';

const BOX = { x: 576, y: 78, w: 768, h: 1002 },
  TOP = 158,
  END = 1000;

/** The portrait lets go grain by grain; a little of it becomes the light under "How I work". */
export function photoDustLayer(src: string): Layer {
  const N = S.slow ? 90000 : 170000,
    at = new Float32Array(N * 3),
    r4 = new Float32Array(N * 4),
    num = () => ({ value: 0 });
  const u = {
    uD: num(),
    uG: num(),
    uT: num(),
    uPix: num(),
    uMouse: { value: new THREE.Vector2(-999, 0) },
    uTip: { value: new THREE.Vector2(960, 676) },
  };
  const object = grains({ aP: [at, 3], aR: [r4, 4] }, PHOTO_DUST_VERT, PHOTO_DUST_FRAG, u);
  let ready = false;
  const image = new Image();
  image.onload = () => {
    const c = document.createElement('canvas');
    c.width = BOX.w;
    c.height = BOX.h;
    const x = c.getContext('2d', { willReadFrequently: true })!,
      k = Math.max(BOX.w / image.naturalWidth, BOX.h / image.naturalHeight),
      w = image.naturalWidth * k,
      h = image.naturalHeight * k;
    x.drawImage(image, (BOX.w - w) * 0.5, (BOX.h - h) * 0.22, w, h);
    const d = x.getImageData(0, 0, BOX.w, BOX.h).data,
      y0 = TOP - BOX.y,
      rows = END - TOP,
      sum = new Float32Array(BOX.w * rows),
      rnd = seeded(31);
    // more grains where the photo is brighter; the dark room and the card below give only a few
    const light = (i: number) => {
      const row = Math.floor(i / BOX.w),
        base = 1 - 0.86 * Math.min(1, Math.max(0, (row / rows - 0.4) / 0.34));
      return (d[((row + y0) * BOX.w + (i % BOX.w)) * 4] / 255) * base;
    };
    let all = 0;
    for (let i = 0; i < sum.length; i++) {
      const v = light(i);
      all += v < 0.05 ? v * 0.12 : Math.pow(v, 0.85);
      sum[i] = all;
    }
    for (let i = 0; i < N; i++) {
      const want = rnd() * all;
      let lo = 0,
        hi = sum.length - 1;
      while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (sum[m] < want) lo = m + 1;
        else hi = m;
      }
      at.set([BOX.x + (lo % BOX.w) + rnd(), TOP + Math.floor(lo / BOX.w) + rnd(), Math.min(1, light(lo) * 1.15 + 0.04)], i * 3);
    }
    for (let i = 0; i < N * 4; i++) r4[i] = rnd();
    object.geometry.getAttribute('aP').needsUpdate = object.geometry.getAttribute('aR').needsUpdate = true;
    ready = true;
  };
  image.src = src;
  return {
    object,
    update({ t, px }) {
      if (!ready || S.veil <= 0 || S.gather >= 1) return false;
      u.uD.value = S.veil;
      u.uG.value = S.gather;
      u.uT.value = S.still ? 40 : t + 40;
      u.uPix.value = px;
      u.uMouse.value.set(pointer.inside && pointer.mouse ? pointer.x : -9999, pointer.y);
      return true;
    },
  };
}
