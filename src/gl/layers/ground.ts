import * as THREE from 'three';
import { follow, smooth } from '@/lib/math';
import { DOOR, door } from '@/motion/door';
import { pointer, S, storm } from '@/motion/state';
import { dataTexture, fullScreen, viewUniform, withTitleFont, type Layer } from '../pass';
import { GROUND } from '../shaders/ground';
import { writeName } from '../name';

/** At the top the ground the door stands on; at the end the name in the open sky. */
export function groundLayer(onReady: () => void): Layer {
  const num = () => ({ value: 0 });
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 700;
  const word = new THREE.CanvasTexture(canvas);
  word.flipY = false;
  word.generateMipmaps = true;
  word.minFilter = THREE.LinearMipmapLinearFilter;
  withTitleFont(() => {
    writeName(canvas.getContext('2d')!, 0, 400);
    word.needsUpdate = true;
  });
  const u = {
    view: viewUniform,
    t: num(),
    place: num(),
    a1: num(),
    a2: num(),
    line: num(),
    open: num(),
    hw: num(),
    sink: num(),
    foot: num(),
    night: num(),
    flash: num(),
    eye: { value: new THREE.Vector2() },
    mouse: { value: new THREE.Vector2(960, 0) },
    orb: { value: new THREE.Vector2() },
    g: { value: dataTexture('/img/ground.webp', onReady) },
    w: { value: word },
  };
  const object = fullScreen(GROUND, u);
  let lit = 0;
  return {
    object,
    update({ t, dt }) {
      const hero = !S.landed && S.cube < 0.42 && S.load >= 1;
      // one word lights, then the other
      lit = S.landed && S.foot > 4.6 ? Math.min(6, S.still ? 6 : lit + dt) : 0;
      if (!hero && !lit) return false;
      const k = follow(5, dt),
        lamp = (a: number) => (a <= 0 ? 0 : smooth(a / 1.4) * (1 + 0.02 * Math.sin(t * 1.7) + 0.012 * Math.sin(t * 4.3)));
      u.eye.value.x += (pointer.nx - u.eye.value.x) * k * 0.6;
      u.eye.value.y += (pointer.ny - u.eye.value.y) * k * 0.6;
      u.mouse.value.x += (pointer.x - u.mouse.value.x) * k;
      u.mouse.value.y += (pointer.y - u.mouse.value.y) * k;
      u.t.value = t + 30;
      u.place.value = S.landed ? 1 : 0;
      u.a1.value = lamp(lit);
      u.a2.value = lamp(lit - 0.36);
      u.line.value = smooth((S.intro + 0.02) / 0.2) * (0.94 + 0.06 * Math.sin(t * 0.9));
      u.open.value = door.open;
      u.hw.value = door.open > 0.004 ? door.half : 1.6;
      u.sink.value = door.shrink;
      u.foot.value = DOOR.SILL * (1 - door.shrink) + 667.5 * door.shrink;
      u.night.value = smooth((S.intro + 0.01) / 0.42);
      u.flash.value = storm.flash * 0.4 * smooth((S.intro - 0.5) / 0.4);
      return true;
    },
    dispose() {
      word.dispose();
      u.g.value.dispose();
    },
  };
}
