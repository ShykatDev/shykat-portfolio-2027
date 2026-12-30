// The name parts, breaks into dust, falls into the middle of the door and comes back as a solid cube that turns once.
export const NAME_CUBE_VERT = /* glsl */ `
attribute vec3 aName, aCube; attribute vec4 aRnd; attribute float aMote;
uniform vec4 view; uniform float uTime, uBurst, uSize, uPix, uSplit, uK, uAng, uTilt, uShow; uniform vec4 uBox;
varying vec3 vCol; varying float vAlpha, vBlur;
const float FLYING = 0.18;   // the share of the grains that is seen between the name and the cube
float hash1(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
vec4 permute4(vec4 x){ return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec3 v){
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0); const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy)); vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz); vec3 l = 1.0 - g; vec3 i1 = min(g.xyz, l.zxy); vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx; vec3 x2 = x0 - i2 + C.yyy; vec3 x3 = x0 - D.yyy;
  i = mod(i, 289.0);
  vec4 p = permute4(permute4(permute4(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  vec3 ns = 0.142857142857 * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z); vec4 x_ = floor(j * ns.z); vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy; vec4 y = y_ * ns.x + ns.yyyy; vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy); vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0; vec4 s1 = floor(b1) * 2.0 + 1.0; vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy; vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x); vec3 p1 = vec3(a0.zw, h.y); vec3 p2 = vec3(a1.xy, h.z); vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = 1.79284291400159 - 0.85373472095314 * vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0); m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
// curl noise: a swirling, divergence-free wind, so particles flow like smoke instead of jittering
vec3 curl(vec3 p){
  const float e = 0.12; vec3 dx = vec3(e, 0.0, 0.0), dy = vec3(0.0, e, 0.0), dz = vec3(0.0, 0.0, e);
  vec3 o1 = vec3(31.4, 17.2, 4.7), o2 = vec3(-11.3, 52.9, 23.1);
  float a = snoise(p + dy + o2) - snoise(p - dy + o2), b = snoise(p + dz + o1) - snoise(p - dz + o1);
  float c = snoise(p + dz) - snoise(p - dz), d = snoise(p + dx + o2) - snoise(p - dx + o2);
  float f = snoise(p + dx + o1) - snoise(p - dx + o1), g = snoise(p + dy) - snoise(p - dy);
  return vec3(a - b, c - d, f - g) / (2.0 * e);
}
void main(){
  float t = uTime, hA = aRnd.x, hB = aRnd.y, hC = aRnd.z;
  vec3 p = aName;
  float lit = 1.0, k = 0.0;
  if (uSplit > 0.0 || uK > 0.0) {
    vec3 nm = p; nm.x += sign(aName.x) * uSplit;
    k = clamp(uK * 1.75 - (0.45 * min(1.0, abs(nm.x) / 2.2) + 0.30 * hB), 0.0, 1.0); float a1 = clamp(k / 0.60, 0.0, 1.0), s1 = a1 * a1 * (0.6 + 0.4 * a1), b1 = smoothstep(0.56, 1.0, k);   // the nearest letters go first
    float ek = sin(3.14159 * k), ca = cos(uAng), sa = sin(uAng), ct = cos(uTilt), st = sin(uTilt);
    vec3 ab = abs(aCube), n = step(max(max(ab.x, ab.y), ab.z) - 0.0001, ab) * sign(aCube);
    vec3 q = vec3(aCube.x * ca + aCube.z * sa, aCube.y, aCube.z * ca - aCube.x * sa); q = vec3(q.x, q.y * ct - q.z * st, q.y * st + q.z * ct);
    n = vec3(n.x * ca + n.z * sa, n.y, n.z * ca - n.x * sa); n = normalize(vec3(n.x, n.y * ct - n.z * st, n.y * st + n.z * ct));
    // the grains that build the cube are the ones that move: they slide over its sides and run along its edges like blown
    // sand, never leaving the shape, so its lines stay sharp; a few let go, lift off the side they were on and drift away
    float h1 = hash1(hA * 93.1 + hC * 17.3), h2 = hash1(hB * 51.7 + aRnd.w * 29.9), h3 = hash1(hC * 77.7 + hB * 11.1), h4 = hash1(hA * 41.3 + hB * 63.7);
    vec3 aX = vec3(ca, sa * st, -sa * ct), aY = vec3(0.0, ct, st), aZ = vec3(sa, -ca * st, ca * ct), fast = step(0.9999, ab), slow = 1.0 - fast;
    float rim = step(1.5, fast.x + fast.y + fast.z), go = step(0.885, h1), life = 5.0 + 5.0 * h4, fl = fract(h3 + t / life);
    vec3 cc = mix(mod(aCube + vec3(-1.0, 0.55, 0.8) * t * (0.07 + 0.20 * h2 * h2) + 1.0, 2.0) - 1.0, aCube, fast);
    vec3 wv = vec3(snoise(cc * 1.15 + vec3(0.0, 0.0, t * 0.22)), snoise(cc * 1.15 + vec3(9.0, 0.0, t * 0.22)), snoise(cc * 1.15 + vec3(0.0, 17.0, t * 0.22)));
    cc += slow * wv * 0.055 * (1.0 - cc * cc);
    cc += go * fast * sign(aCube) * fl * (0.12 + 1.6 * hC * hC);
    q = aX * cc.x + aY * cc.y + aZ * cc.z;
    q += go * fl * (vec3(-0.62, 0.26, 0.10) * (0.2 + hA) * fl + curl(q * 0.6 + vec3(0.0, -t * 0.1, hC * 0.8)) * 0.10);
    float sand = (1.0 + 0.38 * wv.x) * mix(1.0, 1.55 * smoothstep(0.0, 0.10, fl) * (1.0 - fl * fl), go);
    // a grain is pulled toward the middle of the door, faster and faster, turning as it goes; far inside it stops, and returns as part of the cube
    vec2 cd = nm.xy - uBox.xy; float th = 1.5 * s1 * s1 * (0.5 + hA), cs = cos(th), sn = sin(th); cd = vec2(cd.x * cs - cd.y * sn, cd.x * sn + cd.y * cs) * (1.0 - s1); cd.y += (hC - 0.5) * 0.42 * sin(3.14159 * s1);
    p = mix(vec3(uBox.xy + cd, nm.z - 6.5 * s1 * s1), uBox.xyz + q * uBox.w, b1);
    if (ek > 0.004) p += curl(p * 0.8 + vec3(t * 0.08, 0.0, hC * 0.6)) * ek * 0.05;
    float edge = step(1.99, ab.x + ab.y) + step(1.99, ab.y + ab.z) + step(1.99, ab.x + ab.z);
    // an edge is drawn when either of its two sides is turned to you, so the outline is always complete
    vec3 cam = normalize(vec3(0.0, 0.0, 10.0) - (uBox.xyz + q * uBox.w)), on = step(0.9999, ab), sg = sign(aCube);
    float vis = max(max(mix(-1.0, sg.x * dot(vec3(ca, sa * st, -sa * ct), cam), on.x), mix(-1.0, sg.y * dot(vec3(0.0, ct, st), cam), on.y)), mix(-1.0, sg.z * dot(vec3(sa, -ca * st, ca * ct), cam), on.z));
    float face = smoothstep(0.0, 0.05, vis);   // solid: only the sides turned to you are seen
    lit = mix(1.0 + 0.3 * ek, face * sand * mix(0.62 + 1.5 * max(0.0, dot(n, normalize(vec3(-0.55, 0.55, 0.65)))), 0.95, rim), smoothstep(0.35, 1.0, b1));
    // on the way only some of the grains are seen, so the dust stays light; the rest come back as the cube closes
    float flying = smoothstep(0.04, 0.30, k) * (1.0 - smoothstep(0.30, 0.95, b1));
    lit *= mix(1.0, step(hash1(hA * 23.9 + hC * 61.3), FLYING), flying);
  }

  // a click blows through all of it with one gust
  if (uBurst > 0.004) {
    p += curl(p * 0.85 + vec3(t * 0.06, 0.0, aRnd.z)) * uBurst * 0.29;
    p += (normalize(p + vec3(0.0, 0.0, 0.4)) * (0.25 + 0.7 * aRnd.x) + (aRnd.xyz - 0.5) * 0.7) * uBurst;
  }
  // a camera ten units away, in the page's own pixels
  float away = 10.0 - p.z, near = 201.5250 * 10.0 / away;
  vec2 at = vec2(960.0 + p.x * near, 540.0 - p.y * near), q2 = (at - view.xy) / view.zw;
  gl_Position = vec4(q2.x * 2.0 - 1.0, 1.0 - q2.y * 2.0, 0.0, 1.0);
  vec3 c = mix(vec3(1.0, 0.97, 0.93), vec3(0.80, 0.89, 0.95), aRnd.w);
  c = mix(c, vec3(0.72, 0.62, 1.0), uBurst * 0.6);
  float sweep = exp(-pow(p.x - sin(t * 0.13) * 1.8, 2.0) * 2.5) * (1.0 - aMote);
  float glint = step(0.94, aRnd.z) * pow(max(0.0, sin(t * (0.6 + aRnd.x) + aRnd.y * 40.0)), 24.0);
  vCol = c * (1.0 + sweep * 0.45 + glint * 2.2);
  vBlur = clamp(abs(away - 10.0) * 0.45, 0.0, 1.0) * (1.0 - 0.85 * k);
  float depth = clamp(1.0 - (away - 7.0) / 9.0, 0.15, 1.0), mote = (0.3 + 0.45 * hB) * (0.6 + 0.4 * sin(t * (0.4 + hA) + hC * 6.28)) * 2.2;
  vAlpha = mix(depth * mix(0.72, 0.65, k), mote, aMote) * lit * uShow;
  vAlpha *= (0.9 + 0.1 * sin(t * 1.7 + aRnd.x * 40.0)) / (1.0 + vBlur * 2.0);
  float size = uSize * uPix * mix(0.55 + aRnd.w * 0.9, (0.5 + aRnd.w * 0.8) * 30.0 / uSize, aMote) * (1.0 + vBlur * 1.6) / away;
  // the letters are thin: while the grains still are the name they stay small and faint, or it would look bolder than the real one
  float rest = (1.0 - smoothstep(0.0, 0.35, k)) * (1.0 - aMote); size *= mix(1.0, 0.6, rest); vAlpha *= mix(1.0, 0.14, rest);
  vAlpha *= min(1.0, size / 1.6); gl_PointSize = max(1.6, size);
}
`;

export const NAME_CUBE_FRAG = /* glsl */ `
precision highp float; varying vec3 vCol; varying float vAlpha, vBlur;
void main(){
  vec2 q = gl_PointCoord - 0.5; float d = dot(q, q), shape = mix(exp(-d * 16.0), smoothstep(0.25, 0.12, d) * 0.55, vBlur);
  if (shape < 0.003) discard;
  float a = shape * vAlpha; gl_FragColor = vec4(vCol * a, a);
}
`;
