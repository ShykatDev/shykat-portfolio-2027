// The same ground goes on behind the door, with one lit square standing on it, far off. On scroll it comes closer until it fills the door and is the cube.
export const DOOR_WORLD = /* glsl */ `
precision highp float; precision highp sampler3D; in vec2 vP; out vec4 o; uniform float t, zoom, flash, beat, on, edge, down; uniform vec4 frame; uniform vec2 eye; uniform vec3 lamp; uniform sampler3D vol; uniform sampler2D land;
// the same ground goes on behind the door: dark, and one lit square standing on it, far off. On scroll it comes closer until it fills the door and is the cube
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float lay(float k, vec2 q){ return texture(land, vec2((k + clamp(q.x, 0.004, 0.996)) / 3.0, clamp(q.y, 0.002, 0.998))).r; }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + vec2(1.0, 1.0)), f.x), f.y); }
vec3 world(vec2 q){ vec2 C = vec2(0.5, 0.5144), a = vec2(255.0, 762.0); float Z = mix(1.045, 3.95, zoom); vec2 p = (q - C) * a / Z; float near = clamp(p.y / 370.0, 0.0, 1.0), sink = smoothstep(0.84, 0.995, zoom) * 12.4; vec2 e = vec2(eye.x * (2.0 + 9.0 * near), -eye.y * (1.0 + 4.0 * near)) * (1.0 - zoom); float gx = p.x + e.x; vec2 rough = vec2(0.0, (vn(vec2(gx * 0.075, 3.0)) - 0.5) * 3.4 + (vn(vec2(gx * 0.31, 9.0)) - 0.5) * 0.9) * smoothstep(0.05, 0.6, zoom) * smoothstep(14.0, 20.0, p.y - sink) * (1.0 - smoothstep(24.0, 38.0, p.y - sink)); vec2 r = C + (p + e - vec2(0.0, sink) + rough) / a, ps = p + vec2(eye.x * 2.0, -eye.y) * (1.0 - zoom);
  vec3 W = mix(lamp, vec3(0.88, 1.0, 1.0), 0.60), cool = vec3(0.68, 0.94, 0.97); vec2 b = abs(ps) - 34.8; float sd = length(max(b, 0.0)) + min(max(b.x, b.y), 0.0), br = 1.0 + 0.05 * (beat - 0.5);
  float A = lay(0.0, r), G = lay(1.0, r), M = smoothstep(0.35, 0.65, lay(2.0, r)); float raw = A; A = A * A * 4.0; G = G * G * 1.6; float lit = min(A, 2.2) * 1.5; lit = pow(lit, 0.82) * 1.7 / (1.0 + lit * 0.60);
  // night air: a little of the storm, and the light hanging in it
  float n = textureLod(vol, vec3(q.x * 0.10 + t * 0.0020, q.y * 0.30, 0.2 + t * 0.0012), 0.0).a * 0.6 + textureLod(vol, vec3(q.x * 0.24 - t * 0.0030, q.y * 0.66, 0.6), 0.0).a * 0.4; float gl = exp(-max(sd, 0.0) / 15.0) * 0.36 + exp(-max(sd, 0.0) / 62.0) * 0.30 + exp(-max(sd, 0.0) / 210.0) * 0.20;
  vec3 sky = vec3(0.014, 0.033, 0.038) + vec3(0.032, 0.064, 0.069) * smoothstep(0.42, 0.62, n) + W * gl * 0.62 * (0.80 + 0.5 * (n - 0.4)) * br + vec3(0.16, 0.13, 0.34) * flash;
  vec3 gd = cool * G * 0.30 + W * lit * br + vec3(0.40, 0.38, 0.8) * G * flash * 0.6; float far = exp(-max(0.0, p.y + 8.0) / 24.0); gd = mix(gd, sky * 1.05, far * 0.62); gd = mix(gd, vec3(0.030, 0.048, 0.052), 0.55 * smoothstep(0.60, 1.0, near));
  vec3 col = mix(sky, gd, M); col += W * exp(-max(sd, 0.0) / 9.0) * 0.12 * step(0.0, sd) * (1.0 - smoothstep(18.0, 24.0, ps.y - sink)); float low = 19.0 + sink, lw = 2.0, hid = (1.0 - smoothstep(0.74, 0.90, raw)) * M * smoothstep(low - lw, low + lw, ps.y); vec2 f = ps / 34.0; float cloud = textureLod(vol, vec3(f * vec2(0.115, 0.10) + vec2(0.31, 0.2 + t * 0.012), 0.4 + t * 0.008), 0.0).a, heart = exp(-dot(f - vec2(0.0, 0.06), f - vec2(0.0, 0.06)) * 1.1), rim = exp(sd / 3.2) * 0.30 + exp(sd / 10.0) * 0.16; float far2 = 1.0 - smoothstep(0.0, 0.8, zoom); vec3 face = vec3(0.125, 0.180, 0.188) + mix(vec3(0.80, 0.94, 0.95), vec3(0.97, 1.0, 1.0), 0.35 + 0.65 * heart) * ((0.46 + 0.16 * far2) * heart + (0.20 + 0.10 * far2) * smoothstep(0.34, 0.68, cloud) + 0.12 * far2 + rim) * br; face = mix(face, 1.10 * (1.0 - exp(-face * 1.25)), far2);
  face = mix(vec3(0.915, 0.985, 0.985) * (0.80 + 0.17 * heart + 0.10 * (cloud - 0.5)) * br, face, smoothstep(0.86, 1.0, zoom));      // no outline of its own: the frame of the door closes on it and becomes the cube's
  col = mix(col, min(face, 1.0), smoothstep(0.7 / Z, -0.7 / Z, sd) * (1.0 - hid));
  return max(col, 0.0); }
void main(){
  vec2 q = vec2((vP.x - 832.0) / 255.0, (vP.y - down - 78.0) / 762.0);
  if (vP.x < frame.x || vP.x > frame.y || vP.y < frame.z || vP.y > frame.w) discard;
  vec3 col = world(q);
  col += (h1(gl_FragCoord.xy + fract(t) * 91.0) - 0.5) * 0.030;
  float u = (vP.x - frame.x) / max(1.0, frame.y - frame.x), side = 0.20 * edge * smoothstep(0.06, 0.0, min(u, 1.0 - u));
  col = mix(col, vec3(0.012, 0.031, 0.039), side);
  o = vec4(col * on, on);
}
`;
