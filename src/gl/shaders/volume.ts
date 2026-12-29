// One slice of a 96 x 96 x 96 block of tiling noise. The door and the cloud before the footer both walk through it.
export const VOLUME_SLICE = /* glsl */ `
precision highp float; in vec2 v; out vec4 o; uniform float z;
vec3 h(vec3 p, float n){ p = mod(p, n); p = fract(p * vec3(0.1031, 0.1130, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float gr(vec3 p, float n){ vec3 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); float r = 0.0; for (int k = 0; k < 8; k++) { vec3 c = vec3(k & 1, (k >> 1) & 1, k >> 2), w = mix(1.0 - u, u, c); r += w.x * w.y * w.z * dot(h(i + c, n) * 2.0 - 1.0, f - c); } return r; }
float wo(vec3 p, float n){ vec3 i = floor(p), f = fract(p); float d = 1.0; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) for (int k = -1; k < 2; k++) { vec3 c = vec3(x, y, k), q = c + h(i + c + 7.0, n) - f; d = min(d, dot(q, q)); } return 1.0 - sqrt(d); }
void main(){ vec3 p = vec3(v, z); float g = 0.0, a = 0.6, n = 4.0; for (int i = 0; i < 4; i++) { g += a * gr(p * n + float(i) * 3.0, n); a *= 0.5; n *= 2.0; } g = clamp(g * 0.95 + 0.5, 0.0, 1.0);
  float w1 = wo(p * 4.0, 4.0) * 0.6 + wo(p * 8.0, 8.0) * 0.28 + wo(p * 16.0, 16.0) * 0.12, w2 = wo(p * 8.0, 8.0) * 0.6 + wo(p * 16.0, 16.0) * 0.28 + wo(p * 24.0, 24.0) * 0.12; o = vec4(clamp(mix(w1, 1.0, g) * 1.05 - 0.10, 0.0, 1.0), w2, clamp(gr(p * 8.0 + 11.0, 8.0) * 0.95 + 0.5, 0.0, 1.0), g); }
`;
