export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0..1 between a and b, held at both ends */
export const between = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
/** smoothstep: soft at both ends */
export const smooth = (v: number) => {
  const u = clamp(v);
  return u * u * (3 - 2 * u);
};
/** hardly moving at first, then quick, then a soft stop: the way the door opens */
export const swing = (v: number) => {
  const u = clamp(v),
    a = Math.pow(u, 3.2),
    b = Math.pow(1 - u, 2.4);
  return a / (a + b);
};
/** how much of the way to go this frame, the same at any frame rate */
export const follow = (speed: number, dt: number) => 1 - Math.exp(-dt * speed);
/** a small random generator that always gives the same row of numbers */
export const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
