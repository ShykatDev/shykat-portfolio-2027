// The portrait lets go from the left, grain by grain. Most of it blows away; a little stays and becomes the light.
export const PHOTO_DUST_VERT = /* glsl */ `
uniform vec4 view;
vec4 onScreen(vec2 p){ vec2 q = (p - view.xy) / view.zw; return vec4(q.x * 2.0 - 1.0, 1.0 - q.y * 2.0, 0.0, 1.0); }

attribute vec3 aP; attribute vec4 aR; uniform float uD, uG, uT, uPix; uniform vec2 uMouse, uTip; varying float vA, vS; varying vec3 vC;
vec2 air(vec2 p, float t){ vec2 q = p * 0.0040, o = vec2(0.0); q += 0.55 * vec2(sin(q.y * 1.9 + t * 0.31), cos(q.x * 1.6 - t * 0.27)); o += vec2(sin(q.y * 2.3 + t * 0.4) + 0.5 * cos(q.x * 3.1 - q.y * 1.7), cos(q.x * 2.1 - t * 0.35) + 0.5 * sin(q.y * 2.9 + q.x * 1.3)); q = q * 2.6 + o * 0.7; o += 0.42 * vec2(sin(q.y * 1.8 - t * 0.6), cos(q.x * 2.2 + t * 0.5)); q = q * 2.3 + o * 0.5; o += 0.18 * vec2(sin(q.y * 2.1 + t * 0.8), cos(q.x * 1.9 - t * 0.7)); return o; }
float ez(float v){ v = clamp(v, 0.0, 1.0); return v * v * v * (v * (v * 6.0 - 15.0) + 10.0); }
void main(){
  float g = sqrt(-2.0 * log(max(0.0005, aR.z))), an = aR.w * 6.28318, xn = (aP.x - 576.0) / 768.0, go = uD * 2.45 - xn - 0.30 * aR.y; vec2 far = vec2(cos(an), sin(an) * 0.7) * g;
  float t = ez(go / 1.15), b = 4.0 * t * (1.0 - t);
  // up and away over the whole screen, no walls anywhere
  vec2 sky = aP.xy + vec2(-330.0 + 760.0 * aR.x, 40.0 - 260.0 * aR.y) + far * vec2(330.0, 215.0), wait = vec2(960.0, 650.0) + far * vec2(250.0, 78.0) + vec2(0.0, 46.0 * aR.y); float keep = step(fract(aR.w * 53.17), 0.085); sky = mix(sky + vec2(420.0 + 520.0 * aR.x, -330.0 - 300.0 * aR.y), wait, keep); vec2 p = mix(aP.xy, sky, t);
  p += air(mix(aP.xy, sky, 0.5) + vec2(0.0, 260.0 * t), uT * 0.8) * (46.0 * smoothstep(0.0, 0.35, t) + (96.0 + 60.0 * aR.x) * b) + far * vec2(74.0, 60.0) * b;
  // then it turns, falls together in long folds, and pours into the tip of the bar
  float t2 = ez(uG * 1.75 - 0.35 * aR.x - 0.40 * aR.w), c = 4.0 * t2 * (1.0 - t2); vec2 bend = vec2(mix(sky.x, uTip.x, 0.35) - 150.0 + 300.0 * aR.z, uTip.y - 210.0 - 150.0 * aR.y); p = mix(mix(p, bend, t2), mix(bend, uTip + far * vec2(2.4, 3.4), t2), t2); p += air(p, uT * 0.8) * 52.0 * c + far * 20.0 * c;
  // the pointer moves only the grains that are still in the air
  vec2 mv = p - uMouse; float near = exp(-dot(mv, mv) / 16000.0) * smoothstep(0.0, 0.3, t) * (1.0 - smoothstep(0.45, 0.85, t2)); p += normalize(mv + 0.01) * near * 16.0 * (0.4 + aR.x);
  float here = max(smoothstep(-0.20, -0.02, uD * 2.45 - xn - 0.02), smoothstep(0.17, 0.31, uD)), lum = aP.z, fly = smoothstep(0.02, 0.45, t), stay = step(fract(aR.w * 53.17), 0.085), off = smoothstep(0.30 + 0.35 * fract(aR.x * 91.7), 0.62 + 0.38 * fract(aR.x * 91.7), t);
  float a = mix(lum * 0.95, 0.30 + 0.62 * aR.x * (0.35 + 0.65 * lum), fly) * mix(1.0 - off, 1.0, stay); vA = here * a * (1.0 - smoothstep(0.90, 0.995, t2)) + near * 0.25 * here;
  vS = step(0.988, aR.y) * max(b, c); vC = fract(aR.z * 37.71) > 0.93 ? vec3(0.77, 0.66, 1.0) : mix(vec3(0.74, 0.87, 0.89), vec3(0.98, 1.0, 0.998), clamp(0.35 + 0.65 * aR.x, 0.0, 1.0));
  gl_Position = onScreen(p); gl_PointSize = uPix * (mix(1.7, 1.20 + 0.95 * aR.x * aR.x, fly) + vS * 5.0);
}
`;

export const PHOTO_DUST_FRAG = /* glsl */ `
precision mediump float; varying float vA, vS; varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5), a = mix(smoothstep(0.55, 0.18, d), smoothstep(0.5, 0.0, d) * 0.6, vS) * vA; gl_FragColor = vec4(vC * a, a); }
`;
