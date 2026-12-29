import type { Device } from '@/content/site';

type Moved = { u: number; s: number; v: number; j: number; k: number };

// the outlines of the laptop and the phone in the picture, and how bright the room is around them (32 x 39 steps, 0..9)
const LAP = [
    [57.7, 414.9],
    [48.3, 193.2],
    [48.9, 185.0],
    [53.8, 179.0],
    [329.9, 201.5],
    [334.9, 205.4],
    [337.1, 213.6],
    [351.9, 408.3],
    [464.7, 428.7],
  ],
  PHONE = [
    [215.6, 190.7],
    [209.1, 220.4],
    [190.5, 291.4],
    [184.3, 321.1],
    [166.3, 392.1],
    [161.0, 421.8],
    [150.4, 466.3],
    [150.4, 480.1],
    [152.5, 487.5],
    [156.8, 493.3],
    [162.1, 496.5],
    [177.4, 501.8],
    [190.2, 501.8],
    [203.4, 500.2],
    [245.8, 493.9],
    [277.6, 487.5],
    [293.5, 480.1],
    [303.0, 469.0],
    [308.3, 453.1],
    [310.5, 439.8],
    [313.6, 421.8],
    [317.9, 392.1],
    [330.6, 321.1],
    [335.9, 291.4],
    [349.7, 215.1],
    [355.0, 185.4],
    [362.4, 145.7],
    [362.4, 136.6],
    [360.3, 128.2],
    [352.3, 122.3],
    [346.0, 117.6],
    [336.4, 115.7],
    [325.8, 118.6],
    [288.2, 130.6],
    [245.8, 144.1],
    [238.4, 148.3],
    [229.9, 155.7],
    [223.5, 166.9],
    [218.8, 179.0],
  ],
  SOLID = [
    [-109.0, 446.8],
    [-43.0, 420.4],
    [57.7, 414.9],
    [48.3, 193.2],
    [48.9, 185.0],
    [53.8, 179.0],
    [329.9, 201.5],
    [334.9, 205.4],
    [337.1, 213.6],
    [351.9, 408.3],
    [464.7, 428.7],
    [498.8, 446.2],
    [556.5, 476.5],
    [556.5, 702.0],
    [-109.0, 702.0],
  ],
  LIGHT_L =
    '122222222223344565433322222222111112232222222344444443332222211211122222232223333345444433222222111122223332222233345555433222331111112222222222233456654444444411111112222222222333456665565555111111112222222222334567656787541112221122222222233345667899863312222222222222233445678999954333122222222222333334579999995333342221122222233444556999995333333322232222333334566789999743333332222323333322113345799986544433112223223333211111000019865553331122222222221111100000076666654311222211222111110000000566688662222222111111110000000006888986422222221110000000000001179987521111223200000000000000111577522111102332000000000000011114862211111234430000000000000111147332222342555300000000000011121265434432107653000000000000112112555663311099850000000000001111114456443211999700000000000011001154454443325597000000000000100011754434565478994554323333334444599999997655566732124333333333344333322269980013200111122222222232232122499612210000001122332235555453111124421100000000011200026775323212246222000000000000000001245444445865421111000000000000012311458999554322100000001000000000111235895564321122211110000000000011223622234544432111111100000111011133033004455432112111101122110011330002000023443432211123442111133200011110001122464433466433322321',
  LIGHT_P =
    '974332221111111100000001111111119864322221111111000001111111111199753322211111111110111111111112897643222211111111111011111111126775432222111111111100011111212266654332111111111111100111112112566554332221111111111111111122224677763322211111111224111111223234579643322111113322156111112442334587533221224982221671111235423334568543222299743118511122343222334689853324985321193111233334222345778643369642111911123334412223335666544775311138112222441122223345655547542111571122233111222223345665564311116512223341101222322345666431111063222333311012232223344653211101832223333311222123333345321110026222334443212222223334443111001353333555422332222223345411100115534456443333532222223563110001254566665433325642222335610000112556788743322231132223444000001236677995322222111333333430000113558899953332221112333333200001256699876433333311213334441000123667966554455432011233344400001258589765667632120112333444000013686787777762211211233344530001235548899993222222134444445301234569778999722233214444234445546799997789963344332244444354444567899989765456654333555555444444556899986665432112218666655444444567777776321111111131576665554456544556622221111212465799877776655543332333322223330136469999999864332234432122344500001121158987544434432111234346';

// ---- Dust in still air around a device: slow silk folds, lit by the scene behind it, sharp only near the device
const air = (cv: HTMLCanvasElement, path: number[][], closed: boolean, light: string, mirror: boolean) => {
  const W = 512,
    H = 618,
    M = 260,
    x = cv.getContext('2d')!;
  let z = mirror ? 7717 : closed ? 9173 : 4241;
  const R = () => {
      z = (z * 16807) % 2147483647;
      return z / 2147483647;
    },
    P = 6.2832;
  // outline: even steps, rounded off, with a direction pointing outward
  const pt = path.map((p) => [mirror ? W - p[0] : p[0], p[1]]);
  const seg: [number[], number[], number][] = [],
    n0 = pt.length,
    last = closed ? n0 : n0 - 1;
  let tot = 0;
  for (let i = 0; i < last; i++) {
    const a = pt[i],
      b = pt[(i + 1) % n0],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    seg.push([a, b, l]);
    tot += l;
  }
  const L: number[][] = [];
  for (let k = 0; k < M; k++) {
    let d = (k / (closed ? M : M - 1)) * tot,
      i = 0;
    while (i < seg.length - 1 && d > seg[i][2]) d -= seg[i++][2];
    const [a, b, l] = seg[i],
      f = Math.min(1, d / l);
    L.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
  }
  const at = (A: number[][], i: number) => A[closed ? (i + M) % M : Math.max(0, Math.min(M - 1, i))];
  let Q = L;
  for (let r = 0; r < 26; r++)
    Q = Q.map((_, i) => {
      const a = at(Q, i - 2),
        b = at(Q, i),
        c = at(Q, i + 2);
      return [(a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4];
    });
  const cx = Q.reduce((s, p) => s + p[0], 0) / M,
    cy = Q.reduce((s, p) => s + p[1], 0) / M + (closed ? 0 : 60),
    Nn = Q.map((_, i) => {
      const a = at(Q, i - 3),
        b = at(Q, i + 3),
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        l = Math.hypot(dx, dy) || 1;
      let nx = dy / l,
        ny = -dx / l;
      if (nx * (Q[i][0] - cx) + ny * (Q[i][1] - cy) < 0) {
        nx = -nx;
        ny = -ny;
      }
      return [nx, ny];
    });
  const lum = (X: number, Y: number) => {
    const i = Math.min(31, Math.max(0, (X / 16) | 0)),
      j = Math.min(38, Math.max(0, (Y / 16) | 0));
    return +light[j * 32 + (mirror ? 31 - i : i)] / 9;
  };
  const g: (Moved & { a: number; z: number; tw: number; tv: number; c: boolean; front: boolean })[] = [];
  for (let i = 0; i < 5400; i++) {
    const s = Math.pow(R(), 1.35);
    g.push({
      u: R(),
      s,
      v: 0.0016 + R() * 0.0026,
      j: (R() + R() + R() - 1.5) * (R() < 0.2 ? 26 : 5),
      k: (R() + R() + R() - 1.5) * (R() < 0.2 ? 26 : 5),
      a: 0.26 + Math.pow(R(), 2) * 0.95,
      z: 0.46 + R() * 0.44,
      tw: R() * P,
      tv: 0.3 + R() * 0.9,
      c: R() > 0.94,
      front: R() < 0.08,
    });
  }
  // soft round grains: a few that catch the light, and fewer still that float out of focus near the lens
  const dot = document.createElement('canvas');
  dot.width = dot.height = 32;
  {
    const d = dot.getContext('2d')!,
      h = d.createRadialGradient(16, 16, 0, 16, 16, 16);
    h.addColorStop(0, 'rgba(226,240,240,1)');
    h.addColorStop(0.25, 'rgba(214,232,232,.55)');
    h.addColorStop(1, 'rgba(200,222,224,0)');
    d.fillStyle = h;
    d.fillRect(0, 0, 32, 32);
  }
  const spark = Array.from({ length: 70 }, () => ({
      u: R(),
      s: R() * 0.8,
      v: 0.002 + R() * 0.003,
      j: (R() - 0.5) * 50,
      k: (R() - 0.5) * 50,
      r: 0.9 + R() * 1.1,
      a: 0.35 + R() * 0.65,
      tw: R() * P,
      tv: 0.35 + R() * 0.7,
    })),
    lens = Array.from({ length: 10 }, () => ({ x: R() * W, y: R() * H, r: 4 + R() * 9, v: 1.5 + R() * 3, a: 0.035 + R() * 0.05, p: R() * P }));
  let mx = 0,
    my = 0;
  const place = (q: Moved, t: number, rise: number) => {
    const u = closed ? (q.u + t * q.v) % 1 : (q.u + t * q.v) % 1,
      F = u * (closed ? M : M - 1),
      i = F | 0,
      f = F - i,
      a = at(Q, i),
      b = at(Q, i + 1),
      na = at(Nn, i),
      nb = at(Nn, i + 1),
      th = u * P;
    const reach = 84 + 34 * Math.sin(th * 2 - t * 0.11) + 22 * Math.sin(th * 3 + t * 0.07 + 1.3),
      s = q.s,
      fold =
        s +
        0.13 * Math.sin(P * 1.5 * s + th * 3 - t * 0.17) * Math.min(1, s * 5) +
        0.06 * Math.sin(P * 3.2 * s - th * 5 + t * 0.13) * Math.min(1, s * 5),
      d = Math.max(0, fold) * reach * rise,
      far = d / 70;
    let X = a[0] + (b[0] - a[0]) * f + (na[0] + (nb[0] - na[0]) * f) * d + q.j * Math.min(1, s * 3 + 0.15) + 24 * far * far,
      Y = a[1] + (b[1] - a[1]) * f + (na[1] + (nb[1] - na[1]) * f) * d + q.k * Math.min(1, s * 3 + 0.15) - 13 * far * far;
    X += (7 * Math.sin(Y * 0.017 + t * 0.19) + 4 * Math.sin(Y * 0.041 - t * 0.27)) * (0.3 + far);
    Y += (6 * Math.sin(X * 0.015 - t * 0.16) + 4 * Math.sin(X * 0.037 + t * 0.23)) * (0.3 + far);
    return [X - mx * (4 + 7 * far), Y - my * (3 + 5 * far), u, th, s];
  };
  const powder = (t: number, k: number, rise: number, front: boolean) => {
    const buf: number[][] = Array.from({ length: 20 }, () => []);
    for (const q of g) {
      if (q.front !== front) continue;
      const [X, Y, u, th, s] = place(q, t, rise);
      if (X < 1 || Y < 1 || X > W - 1 || Y > H - 1) continue;
      const cloud = 0.5 + 0.32 * Math.sin(th * 2 + t * 0.09 + 0.6) + 0.26 * Math.sin(th * 5 - t * 0.12 + s * 3),
        end = closed ? 1 : Math.min(1, Math.min(u, 1 - u) * 9),
        a =
          q.a *
          k *
          Math.pow(1 - s, 0.8) *
          Math.max(0.08, cloud) *
          (0.34 + 1.15 * lum(X, Y)) *
          (0.72 + 0.28 * Math.sin(t * q.tv + q.tw)) *
          end *
          Math.min(1, Math.min(X, W - X, Y, H - Y) / 36);
      if (a < 0.02) continue;
      buf[Math.min(9, (a * 10) | 0) + (q.c ? 10 : 0)].push(X, Y, q.z);
    }
    buf.forEach((b, i) => {
      if (!b.length) return;
      x.fillStyle = (i < 10 ? 'rgba(214,230,230,' : 'rgba(200,176,255,') + ((i % 10) + 0.5) / 10 + ')';
      for (let j = 0; j < b.length; j += 3) x.fillRect(b[j], b[j + 1], b[j + 2], b[j + 2]);
    });
  };
  return (t: number, k: number, rise: number, px: number, py: number) => {
    mx += (px - mx) * 0.04;
    my += (py - my) * 0.04;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== W * dpr) {
      cv.width = W * dpr;
      cv.height = H * dpr;
    }
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, W, H);
    if (k <= 0.003) return;
    powder(t, k, rise, false);
    for (const q of spark) {
      const [X, Y, u] = place(q, t, rise),
        tw = Math.pow(0.5 + 0.5 * Math.sin(t * q.tv + q.tw), 3),
        a = q.a * k * tw * (0.25 + lum(X, Y)) * (closed ? 1 : Math.min(1, Math.min(u, 1 - u) * 9));
      if (a < 0.02) continue;
      x.globalAlpha = Math.min(0.85, a);
      const r = q.r * 1.5;
      x.drawImage(dot, X - r, Y - r, r * 2, r * 2);
    }
    x.globalAlpha = 1;
    // the device hides what floats behind it
    x.globalCompositeOperation = 'destination-out';
    x.beginPath();
    const solid = closed ? path : SOLID;
    solid.forEach((p, i) => {
      const X = mirror ? W - p[0] : p[0];
      if (i) x.lineTo(X, p[1]);
      else x.moveTo(X, p[1]);
    });
    x.closePath();
    x.fillStyle = '#000';
    x.fill();
    x.globalCompositeOperation = 'source-over';
    powder(t, k * 0.55, rise, true);
    for (const q of lens) {
      const X = ((q.x + t * q.v) % (W + 60)) - 30 - mx * 16,
        Y = q.y + Math.sin(t * 0.16 + q.p) * 16 - my * 11;
      x.globalAlpha = q.a * k * (0.4 + lum(X, Y));
      x.drawImage(dot, X - q.r, Y - q.r, q.r * 2, q.r * 2);
    }
    x.globalAlpha = 1;
  };
};

/** Dust for one project's picture. Call the result every frame: time, how much, how far it has risen, and the pointer over it. */
export const deviceDust = (cv: HTMLCanvasElement, d: Device) =>
  air(cv, d === 'phone' ? PHONE : LAP, d === 'phone', d === 'phone' ? LIGHT_P : LIGHT_L, d === 'laptop-mirrored');
