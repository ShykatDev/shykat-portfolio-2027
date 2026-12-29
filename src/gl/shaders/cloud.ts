// The cloud before the footer, marched at a low size and gathered over several frames.
export const CLOUD_MARCH = /* glsl */ `
precision highp float; precision highp sampler3D; in vec2 v; uniform vec4 view; uniform float t, s, flash; uniform vec2 eye, mouse, orb; uniform vec3 bolt; uniform sampler3D vol;
const float F = 945.0, HZ = 560.0;
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
out vec4 o; uniform sampler2D p1; uniform float keep, frame;
float full(){ return smoothstep(0.30, 0.44, s) * smoothstep(0.64, 0.50, s); }
// where there is cloud: it closes in all round, you go through the middle of it, and it opens on the sky
float where(vec2 q){ float a = smoothstep(0.0, 0.42, s), b = smoothstep(0.52, 1.0, s), k;
  float e = s < 0.48 ? mix(1.70, -0.75, a) : mix(-0.75, 1.95, b); k = smoothstep(e - 0.55, e + 0.55, length(q * vec2(0.78, 1.10)));
  return k; }
float dens(vec3 p, float lod){ vec3 q = p + vec3(t * 0.085, -t * 0.010, s * 4.2 + t * 0.05 + 34.0); vec4 w = textureLod(vol, q * 0.040 + 0.2, 0.0), x = textureLod(vol, q * 0.105 + 0.6, 0.0); float k = where(p.xy / max(p.z, 0.4) + (vec2(w.a, w.b) - 0.5) * 1.5 + (vec2(x.a, x.b) - 0.5) * 0.9); if (k < 0.01) return 0.0; q += (vec3(w.a, w.b, w.g) - 0.5) * vec3(2.0, 1.1, 1.6);
  float b = textureLod(vol, q * vec3(0.115, 0.150, 0.115), lod).r, big = w.a * 0.5 + x.a * 0.5, d = b * (0.62 + 0.78 * big) - mix(1.05, 0.575, k); if (d < -0.10) return 0.0; vec4 f = textureLod(vol, q * vec3(0.31, 0.38, 0.31), lod); d -= (1.0 - f.g) * 0.22; if (lod < 1.0) d -= (1.0 - textureLod(vol, q * 0.86 + f.b * 0.05, 0.0).g) * 0.09; return clamp(d * 5.0, 0.0, 1.0); }
void main(){
  vec2 P = view.xy + vec2(v.x, 1.0 - v.y) * view.zw; vec3 rd = vec3((P.x - 960.0) / F, (HZ - P.y) / F, 1.0), ro = vec3(eye.x * 0.16, eye.y * 0.10, 0.0); float len = length(rd); vec3 LD = normalize(vec3((orb.x - 960.0) / F, (HZ - orb.y) / F, 1.0)); float mu = max(0.0, dot(rd / len, LD)), near = pow(mu, 34.0), wide = pow(mu, 5.0);
  vec3 col = vec3(0.0); float T = 1.0, jit = fract(h1(gl_FragCoord.xy) + frame * 0.61803), z = 0.9;
  for (int i = 0; i < 40; i++) { float dz = 0.13 + z * 0.062; vec3 p = ro + rd * (z + dz * jit); if (z > 11.0 || T < 0.012) break; float d = dens(p, 0.0);
    if (d > 0.004) { vec3 KL = normalize(LD * vec3(1.0, 1.0, 0.45) + vec3(0.0, 0.50, 0.10)); float o = dens(p + KL * 0.30, 1.0) * 0.35 + dens(p + KL * 0.80, 1.0) * 0.65 + dens(p + KL * 1.7, 2.0) * 1.0, up = dens(p + vec3(0.0, 0.42, -0.10), 1.0), e = exp(-o * 2.1), soft = exp(-o * 0.55), sky = exp(-up * 1.8), edge = 1.0 - exp(-d * 5.0) * 0.55;
      vec3 li = vec3(0.022, 0.048, 0.052) + vec3(0.078, 0.122, 0.124) * sky * soft + vec3(0.44, 0.585, 0.57) * (e * edge * (0.34 + 0.55 * wide + 0.55 * near) + soft * (0.05 + 0.16 * wide)); vec3 b = bolt - p; li += vec3(0.36, 0.32, 0.74) * flash * 3.0 / (1.6 + dot(b, b)); vec3 m = vec3((mouse.x - 960.0) / F * 3.0, (HZ - mouse.y) / F * 3.0, 3.0) - p; li += vec3(0.20, 0.27, 0.28) * 0.14 / (0.35 + dot(m, m) * 1.6);
      float a = 1.0 - exp(-d * dz * len * 2.4); col += T * a * li; T *= 1.0 - a; }
    z += dz; }
  float fl = full(); col += T * fl * (vec3(0.040, 0.078, 0.082) + vec3(0.17, 0.26, 0.255) * wide); T *= 1.0 - fl;
  o = mix(vec4(sqrt(col), T), texture(p1, v), keep); }
`;

// The gathered cloud, softened and grained, over the page.
export const CLOUD_FINAL = /* glsl */ `
precision highp float; precision highp sampler3D; in vec2 v; uniform float t;
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
out vec4 o; uniform sampler2D p1; uniform vec2 px;
vec4 cl(sampler2D x, vec2 q){ vec4 c = (texture(x, q + px * vec2(0.6, 0.25)) + texture(x, q + px * vec2(-0.25, 0.6)) + texture(x, q + px * vec2(-0.6, -0.25)) + texture(x, q + px * vec2(0.25, -0.6))) * 0.25; return vec4(c.rgb * c.rgb, c.a); }
void main(){
  vec4 all = cl(p1, v), acc = vec4(all.rgb, 1.0 - all.a);
  float gr = (h1(gl_FragCoord.xy + fract(t) * 91.0) - 0.5) * 0.045;
  acc.rgb = max(acc.rgb + gr * acc.a, 0.0);
  o = vec4(min(acc.rgb, 1.0), clamp(acc.a, 0.0, 1.0));
}
`;
