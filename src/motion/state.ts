/**
 * Everything the drawings need to know. GSAP writes it, the canvases read it once a frame.
 * Nothing here goes through React, so scrolling never makes the page render again.
 */
export const S = {
  /** 0..1: how far the light has fallen while the page loads */
  load: 0,
  /** 0..1: the hero coming together after the light has landed */
  intro: 0,
  /** 0..1: name to dust to cube, over the first part of the scroll */
  cube: 0,
  /** which sky: 0 hero, 1 about, 2 how I work, 3 projects, 4 experience, 5 skills, 6 footer */
  sky: 0,
  /** the portrait's dust: how much of the photo has let go, and how far it has gathered in the light */
  veil: 0,
  gather: 0,
  /** the ruler under the steps: which long bar is in the middle, how high they stand */
  step: 0,
  bars: 0,
  /** the point of light that joins the sections */
  glow: { x: 960, y: 676, spill: 1, on: 0, dim: 1 },
  /** the open project, and how much dust is around it */
  project: 0,
  projectDust: 0,
  /** 0..1: the cloud before the footer */
  cloud: 0,
  /** the footer has taken the page's place */
  landed: false,
  /** seconds since the footer's light began to run */
  foot: 0,
  menu: false,
  still: false,
  slow: false,
};

/** The 1920 x 1080 stage as it lies on this screen. x, y, w, h: the whole window, in stage pixels. */
export const view = { scale: 1, left: 0, top: 0, x: 0, y: 0, w: 1920, h: 1080 };

/** fill: the stage is as tall as the window and runs out at its sides, as on a phone. */
export function measure(vw = document.documentElement.clientWidth, vh = window.innerHeight, fill = false) {
  const scale = fill ? vh / 1080 : Math.min(vw / 1920, vh / 1080);
  view.scale = scale;
  view.left = (vw - 1920 * scale) / 2;
  view.top = (vh - 1080 * scale) / 2;
  view.x = -view.left / scale;
  view.y = -view.top / scale;
  view.w = vw / scale;
  view.h = vh / scale;
}

/** The pointer, in stage pixels (x, y) and as -1..1 over the window (nx, ny; up is positive). */
export const pointer = { x: 960, y: 540, nx: 0, ny: 0, inside: false, mouse: false, press: 0 };

/** What the storm is doing now: where its light stands, and its lightning. */
export const storm = { x: 960, y: 540, flash: 0 };
