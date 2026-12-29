// The storm: sky, three layers of cloud lit from the light, lightning inside them. Alpha holds the cloud cover for the light shafts.
export const SKY_SCENE = /* glsl */ `
precision highp float; varying vec2 v_uv;
uniform float u_time, u_scroll, u_hard, u_cover, u_aspect, u_sky, u_horizon, u_mist, u_clear, u_fenv, u_front; uniform vec2 u_light, u_fpos, u_drift;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a * noise(p); p = p * 2.02 + vec2(17.1, 9.2); a *= 0.5; } return v; }
float fbm5(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return v; }
// teal grade: deep blue-green black -> sea mist
vec3 grade(float v){ return mix(mix(vec3(0.006, 0.014, 0.017), vec3(0.13, 0.23, 0.24), smoothstep(0.0, 0.5, v)), vec3(0.80, 0.89, 0.87), smoothstep(0.5, 1.05, v)); }
float dens(vec2 q, float t, float z){
  // slow, constant life: the clouds curl (w) and drift sideways, near layers a little faster than far ones
  vec2 w = vec2(fbm(q * 0.45 + vec2(0.0, t * 0.028 + z)), fbm(q * 0.45 + vec2(5.2, -t * 0.022)));
  vec2 p = q + w * 0.8 + vec2(t * (0.02 + z * 0.012), t * 0.004);
  return fbm(p * 0.32 + vec2(z * 3.1, 0.0)) * 0.95 + (fbm5(p * 1.5) - 0.5) * 0.85;
}
void main(){
  vec2 uv = v_uv, A = vec2(u_aspect, 1.0); float t = u_time;
  vec2 pp = uv * A, lp = u_light * A;
  float lm = exp(-(length(vec3(pp - lp, 0.20)) - 0.20) * u_hard) * 0.86;
  float wide = exp(-distance(pp, lp) * 0.9);
  vec2 L = normalize(lp - pp + 1e-4);
  float hz = u_horizon, above = 1.0;
  // sky
  float skyV = 0.04 + 0.22 * wide * u_sky + 0.85 * pow(lm, 1.6) * u_sky ;
  vec3 col = grade(skyV);
  // lightning: a short flash somewhere inside the clouds every few seconds
  // timing and position come from the page, so the seed can catch the same flash
  float env = u_fenv;
  vec2 fp = u_fpos * A;
  float cov = 0.0;
  for (int i = 0; i < 3; i++) {
    float z = float(i) / 2.0, sc = 1.0 + z * 0.8;
    vec2 q = pp * vec2(1.0, 1.5) * sc * 1.15 + vec2(z * 7.3, u_scroll * (0.45 + z * 0.8)) + u_drift * (1.0 + z * 0.7);   // near layers sweep faster
    float d0 = dens(q, t, z), d1 = dens(q + L * vec2(1.0, 1.5) * 0.07 * sc, t, z);
    float th = 0.62 - u_cover * 0.42 - z * 0.03 + u_clear * exp(-pow(distance(pp, lp) * (2.2 + z), 2.0)) - u_front * 0.2;   // the break in the clouds; thicker as it comes forward
    float d = smoothstep(th, th + 0.32, d0) * above;
    float edge = clamp((d0 - d1) * 7.0 + 0.15, 0.0, 1.0);
    float thick = smoothstep(th, th + 0.55, d0);
    float lit = edge * lm * (1.0 - thick * 0.5) * (0.55 + 0.45 * z) * smoothstep(0.0, 0.6, d);
    float body = mix(0.05, 0.27, clamp(uv.y * 0.7 + 0.15, 0.0, 1.0)) * (0.4 + 0.6 * wide) * (1.0 - thick * 0.6);
    float v = body + 0.30 * (1.0 - exp(-(lit * 0.9 + pow(edge, 3.0) * lm * 0.3) / 0.30));      // lit edges stay cloud, never white paper
    float fl = env * exp(-distance(pp, fp) * 4.0) * (0.4 + edge);
    v += fl * 0.35;
    vec3 cc = grade(v) + vec3(0.46, 0.26, 0.82) * fl * 0.42;      // the flash glows violet inside the cloud
    col = mix(col, cc, d * (0.75 + 0.25 * z));
    cov = max(cov, d);
  }
  // mist: low drifting bands that catch the light
  float mb = fbm(vec2(pp.x * 0.9 - t * 0.03, uv.y * 3.0 + t * 0.01));
  float mist = smoothstep(0.35, 0.8, mb) * u_mist * (0.35 + 0.65 * smoothstep(0.75, 0.15, abs(uv.y - max(hz, 0.2) - 0.08)));
  col = mix(col, grade(0.22 + 0.5 * lm), mist * 0.45);
  col += vec3(0.24, 0.12, 0.42) * env * (0.035 + 0.1 * exp(-distance(pp, fp) * 2.5));   // violet glow around the flash, even in open sky                       // a faint violet sheet across the sky
  if (u_front > 0.0) {   // the same clouds, drawn in front of the page: lighter over the content column, fuller at the sides
    float side = smoothstep(0.12, 0.42, abs(uv.x - 0.5));
    float a = smoothstep(0.15, 0.75, cov) * min(1.0, u_front * 1.4) * mix(0.7, 0.95, side);
    gl_FragColor = vec4(col * a, a); return;
  }
  gl_FragColor = vec4(col, cov);
}
`;

// Light shafts through the gaps, a darker middle behind the text, vignette and grain.
export const SKY_FINAL = /* glsl */ `
precision highp float; varying vec2 v_uv;
uniform sampler2D u_scene; uniform float u_dark, u_time, u_rays, u_scrim, u_aspect, u_grain; uniform vec2 u_light;
void main(){
  vec2 uv = v_uv; vec4 sc = texture2D(u_scene, uv); vec3 col = sc.rgb;
  // god rays: march toward the light, collecting open sky
  vec2 dlt = (uv - u_light) / 30.0; vec2 p = uv; float acc = 0.0, w = 1.0;
  for (int i = 0; i < 30; i++) { p -= dlt; vec4 s = texture2D(u_scene, p); acc += (1.0 - s.a) * w * smoothstep(0.03, 0.45, dot(s.rgb, vec3(0.333))); w *= 0.955; }
  acc /= 30.0;
  col += vec3(0.62, 0.78, 0.76) * acc * u_rays * 0.7 * (1.0 - smoothstep(0.0, 1.2, distance(uv, u_light))) * mix(0.30, 1.0, smoothstep(0.0, 0.26, distance(uv * vec2(u_aspect, 1.0), u_light * vec2(u_aspect, 1.0))));
  col *= 1.0 - u_scrim * 0.5 * exp(-pow((uv.x - 0.5) / 0.2, 2.0));
  vec2 vg = uv - 0.5; col *= 1.0 - dot(vg * vec2(0.95, 1.35), vg * vec2(0.95, 1.35)) * 1.05;
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + fract(u_time * 7.0) * 61.0) * 43758.5453) - 0.5;
  col += g * u_grain * (0.03 + 0.14 * smoothstep(0.015, 0.25, lum) * (1.0 - smoothstep(0.55, 1.0, lum)));
  gl_FragColor = vec4(mix(col, vec3(0.008, 0.016, 0.020), u_dark), 1.0);
}
`;
