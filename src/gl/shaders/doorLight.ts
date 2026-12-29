// The light before the door: the page goes dark around it, and a soft halo stands in it.
export const DOOR_AIR = /* glsl */ `
precision highp float; in vec2 vP; out vec4 o; uniform float room; uniform vec4 halo; uniform float glow;
void main(){
  float d = length((vP - halo.xy) / halo.zw), a = glow * (d < 0.4 ? mix(1.0, 0.36, d / 0.4) : 0.36 * max(0.0, 1.0 - (d - 0.4) / 0.6));
  vec3 c = mix(vec3(0.47, 0.643, 0.675), vec3(0.32, 0.49, 0.53), clamp(d, 0.0, 1.0));
  o = vec4(vec3(0.024, 0.043, 0.051) * room + c * a, room);
}
`;

// The line of light, never even, and the frame it opens into.
export const DOOR_LINE = /* glsl */ `
precision highp float; in vec2 vP; out vec4 o; uniform vec4 frame; uniform float t, px, beam, tail, tip, edge, shrink;
const vec3 HOT = vec3(0.925, 0.976, 0.98), SOFT = vec3(0.81, 0.918, 0.933);
float g(float v){ return exp(-v * v); }
float power(float y){
  float w = 0.5 + 0.5 * sin(y * 0.0125 - t * 1.7 + 1.3 * sin(y * 0.0041 + t * 0.6)), f = 0.5 + 0.5 * sin(y * 0.047 - t * 3.1 + 2.0 * sin(y * 0.013 - t)), run = mod(t * 430.0, 1900.0) - 160.0;
  return (0.10 + 0.72 * g((y - 470.0) / 210.0) + 0.34 * g((y - 840.0) / 110.0)) * (0.55 + 0.45 * w) * (0.84 + 0.16 * f) + 0.62 * g((y - run) / 95.0);
}
// a line w stage pixels wide that never breaks up, however small the screen
float line(float d, float w){ return clamp((w * 0.5 - abs(d)) * px + 0.5, 0.0, 1.0) * min(1.0, w * px); }
void main(){
  float dx = vP.x - 959.5, y = vP.y, l = frame.x, r = frame.y, top = frame.z, foot = frame.w; vec3 col = vec3(0.0);
  if (beam > 0.003 && y > top - 1.0 && y < foot + 1.0) {
    float p = power(y); p = tail * p + (1.0 - tail) * (0.05 + 0.32 * p + 0.95 * exp(-(foot - y) / 120.0)); p = min(1.25, p) * beam;
    float q = p * (1.0 - (1.0 - tail) * pow(1.0 - min(1.0, (foot - y) / 90.0), 1.5)), u = dx / (8.0 + 48.0 * q);
    col += SOFT * min(1.0, 0.55 * q * q) * (exp(-u * u * 9.0) * 0.55 + exp(-u * u * 90.0) * 0.45) * step(abs(u), 1.0);
    col += HOT * (line(dx, 1.3) * min(1.0, 0.10 * beam + 1.05 * p) + line(dx, 3.2) * 0.62 * p * p * p);
  }
  if (tip > 0.0) { float d = length(vec2(dx, y - foot)) / 70.0; col += vec3(0.80, 0.89, 0.90) * tip * (0.40 * g(d / 0.05) + 0.14 * g(d / 0.18) + 0.07 * max(0.0, 1.0 - d)); }
  if (edge > 0.003) {
    float k = (y - top) / max(1.0, foot - top), side = k < 0.55 ? mix(0.22 + 0.5 * shrink, 0.50 + 0.3 * shrink, k / 0.55) : mix(0.50 + 0.3 * shrink, 0.85, (k - 0.55) / 0.45);
    float inY = step(top - 0.6, y) * step(y, foot + 0.6), inX = step(l - 0.6, vP.x) * step(vP.x, r + 0.6);
    float a = max(max(line(vP.x - l, 1.2), line(vP.x - r, 1.2)) * side * inY, max(line(y - top, 1.2) * (0.22 + 0.5 * shrink), line(y - foot, 1.2) * 0.85 * min(1.0, shrink * 2.0)) * inX);
    col += vec3(0.88, 0.95, 0.957) * a * edge;
  }
  o = vec4(col, 0.0);
}
`;

// Grains that are moved by the page, not by the card.
export const MOTE_VERT = /* glsl */ `
attribute vec4 aAt; attribute vec3 aTint; uniform vec4 view; uniform float px; varying vec4 vC; varying float vSoft;
void main(){
  vec2 q = (aAt.xy - view.xy) / view.zw; gl_Position = vec4(q.x * 2.0 - 1.0, 1.0 - q.y * 2.0, 0.0, aAt.w > 0.01 ? 1.0 : 0.0);
  vSoft = step(1.25, aAt.z); float size = aAt.z * px * mix(1.0, 3.0, vSoft);
  vC = vec4(aTint, 1.0) * min(1.0, aAt.w) * min(1.0, size * size); gl_PointSize = max(1.0, size);
}
`;
export const MOTE_FRAG = /* glsl */ `
varying vec4 vC; varying float vSoft;
void main(){ float d = length(gl_PointCoord - 0.5) * 2.0, a = mix(1.0, max(0.0, exp(-d * d * 5.0) - 0.007), vSoft); gl_FragColor = vec4(vC.rgb * a, vC.a * a); }
`;
