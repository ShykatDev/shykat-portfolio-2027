// The name in the footer, falling out of the lower edge of the glass.
export const NAME_FALL_VERT = /* glsl */ `
uniform vec4 view;
vec4 onScreen(vec2 p){ vec2 q = (p - view.xy) / view.zw; return vec4(q.x * 2.0 - 1.0, 1.0 - q.y * 2.0, 0.0, 1.0); }

attribute vec2 aSnow, aName; attribute vec4 aR;
uniform float uT, uIn, uAir, uPix, uFlow;   // uT: seconds since the gust, uIn: how far the dusting has settled, uAir: running time
varying float vA, vS; varying vec3 vC;
float ease(float v){ v = clamp(v, 0.0, 1.0); return v * v * v * (v * (v * 6.0 - 15.0) + 10.0); }
// folding air: displacement shared by neighbours, large bends first, finer ones riding on them
vec2 air(vec2 p, float t){
  vec2 q = p * 0.0042, o = vec2(0.0);
  q += 0.55 * vec2(sin(q.y * 1.9 + t * 0.31), cos(q.x * 1.6 - t * 0.27));
  o += vec2(sin(q.y * 2.3 + t * 0.4) + 0.5 * cos(q.x * 3.1 - q.y * 1.7), cos(q.x * 2.1 - t * 0.35) + 0.5 * sin(q.y * 2.9 + q.x * 1.3));
  q = q * 2.6 + o * 0.7;
  o += 0.42 * vec2(sin(q.y * 1.8 - t * 0.6), cos(q.x * 2.2 + t * 0.5));
  q = q * 2.3 + o * 0.5;
  o += 0.18 * vec2(sin(q.y * 2.1 + t * 0.8), cos(q.x * 1.9 - t * 0.7));
  return o;
}
void main(){
  if (uFlow > 0.5) {
    vec2 q; float al, g0 = sqrt(-2.0 * log(max(0.0005, aR.w)));
    float f = fract(aR.z * 7.31 + uAir / (9.0 + 8.0 * aR.x)); q = aName + vec2(24.0 * g0 * sin(aR.w * 91.0), -60.0 - 190.0 * aR.x) * pow(f, 1.25); q += air(q, uAir * 0.7) * 26.0 * f;
    al = step(aR.y, 0.17) * (0.14 + 0.44 * aR.x) * smoothstep(0.0, 0.10, f) * pow(1.0 - f, 1.4) * smoothstep(4.8, 7.6, uT);
    float near = step(0.988, aR.x); vS = near; vA = al * mix(1.0, 0.5, near); vC = mix(vec3(0.66, 0.78, 0.81), vec3(0.96, 0.98, 0.97), aR.z * 0.5 + 0.35 * aR.x);
    gl_Position = onScreen(q); gl_PointSize = uPix * (1.0 + 0.9 * aR.x * aR.x + near * 5.0); return;
  }
  // every grain waits in the lower edge of the glass above its own letter. The light passes, it lets go, and falls like silk
  float g = sqrt(-2.0 * log(max(0.0005, aR.z))), an = aR.w * 6.28318, sx = aName.x + (aR.x - 0.5) * 210.0 + g * cos(an) * 26.0, xn = clamp((sx - 64.0) / 1792.0, 0.0, 1.0);
  float pass = 1.9 + 1.75 * (0.5 - sin(asin(1.0 - 2.0 * xn) / 3.0)), u = clamp((uT - pass - 0.75 * aR.y * aR.y) / (1.55 + 0.75 * aR.x), 0.0, 1.0);
  float t2 = u * u * (3.0 - 2.0 * u), away = 4.0 * u * (1.0 - u); t2 = mix(t2, ease(u), 0.45);
  vec2 from = vec2(sx, 501.0), p = vec2(mix(from.x, aName.x, ease(u)), mix(from.y, aName.y, t2));
  // the fall is one cloth: neighbours bend together, wide at first, and it straightens as it lands
  p += (air(vec2(aName.x * 0.9, p.y * 0.55 - uT * 70.0), uAir * 0.9 + uT * 0.35) * vec2(44.0, 20.0) + vec2(34.0 * sin(p.y * 0.021 + aName.x * 0.006 - uT * 1.5), 0.0)) * away * (1.0 - 0.45 * u);
  p += vec2(cos(an * 3.0), 0.7 * sin(an * 3.0)) * g * 9.0 * away;
  float free = away; gl_Position = onScreen(p);
  float a = smoothstep(0.0, 0.07, u) * mix(0.20 + 0.30 * aR.x, 0.40 + 0.22 * aR.z, smoothstep(0.55, 1.0, u));
  a *= 1.0 - smoothstep(5.0, 6.9, uT - aR.x * 0.5);                      // built: the grains sink into the real letters
  float glint = step(0.99, aR.y) * pow(max(0.0, sin(uAir * (0.6 + aR.x) + aR.z * 40.0)), 14.0) * smoothstep(0.0, 0.3, a);
  vA = a + glint * 0.35;
  vC = mix(vec3(0.72, 0.82, 0.84), vec3(0.97, 0.98, 0.97), aR.z * 0.6 + 0.4 * t2);
  float soft = step(0.985, aR.x) * free;                                 // a few are close and out of focus
  vS = soft; vA *= mix(1.0, 0.8, soft);
  gl_PointSize = uPix * (1.0 + 0.8 * aR.y * aR.y + 0.25 * t2 + soft * (3.0 + 5.0 * aR.z));
}
`;

export const NAME_FALL_FRAG = /* glsl */ `
precision mediump float; varying float vA, vS; varying vec3 vC;
void main(){ float d = length(gl_PointCoord - 0.5), a = mix(smoothstep(0.52, 0.18, d), smoothstep(0.5, 0.0, d), vS) * vA; gl_FragColor = vec4(vC * a, a); }
`;
