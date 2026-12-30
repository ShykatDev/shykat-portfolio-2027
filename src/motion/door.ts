import { smooth, swing } from '@/lib/math';
import { S } from './state';

/** The doorway: half its width when open, the top of the room behind it, and the floor it stands on. */
export const DOOR = { SHUT: 14, HALF: 127.5, TOP: 78, SILL: 840, CENTER: 959.5 };
const BOX = { top: 412.5, bottom: 667.5 },
  DROP = 70;

/** Where the frame begins, in stage pixels. On desktop it leaves a gap of 24 under the navbar. */
export const FRAME = { desktop: 102, phone: DOOR.TOP };

/** The door at this moment, worked out from the opening and the scroll. frame: one of FRAME, set by the page that is shown. */
export const door = { frame: FRAME.desktop, open: 0, shrink: 0, seen: 1, dim: 1, zoom: 0, land: 0, half: 1.2, top: 0, bottom: 0, tip: 0, down: 0, gap: 14 };

export function setDoor() {
  const { load, intro, cube: c } = S,
    D = door;
  // the frame is a perfect square before the dust in nameCube.ts has built the cube in it
  D.shrink = smooth((c - 0.1) / 0.2);
  D.open = Math.max(S.still && intro >= 1 ? 1 : swing((intro - 0.44) / 0.33), intro >= 1 ? smooth(c / 0.05) : 0, D.shrink);
  D.seen = 1 - smooth((c - 0.49) / 0.09);
  D.dim = 1 - smooth((c - 0.39) / 0.12);
  D.zoom = smooth((c - 0.06) / 0.235);
  D.land = load >= 1 ? smooth(intro / 0.22) : 0;
  D.half = 1.2 + (DOOR.HALF - 1.2) * D.open;
  D.tip = DOOR.SILL * load;
  D.down = DROP * D.shrink;
  D.top = D.frame * smooth((intro - 0.27) / 0.21) * (1 - D.shrink) + BOX.top * D.shrink;
  D.bottom = load < 1 ? D.tip : DOOR.SILL * (1 - D.shrink) + BOX.bottom * D.shrink;
  D.gap = DOOR.SHUT + (DOOR.HALF + 24 - DOOR.SHUT) * D.open;
}
