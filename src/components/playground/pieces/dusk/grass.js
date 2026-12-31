import { BufferGeometry, Float32BufferAttribute } from "three";

// Coordinates are on a 1600 × 900 film gate, measured from the lower left.
// Each group is projected at a different distance from the lens.
export const planes = ["distant", "middle", "sharp", "nearField"];

const stems = {
  sharp: [
    // Root x, tip x/y, sideways bow, head length, scale
    [445, 505, 688, -26, 195, 0.92],
    [510, 1065, 437, -65, 222, 0.99],
    [140, 368, 387, -14, 132, 0.7],
    [1300, 1630, 570, -56, 183, 0.85],
  ],
  middle: [
    [470, 699, 369, -20, 148, 0.92],
    [900, 1265, 567, -60, 292, 1.35],
    [897, 1452, 398, -120, 221, 1.05],
    [270, 297, 563, -59, 212, 1.1],
    [82, 452, 306, -35, 205, 1.18],
    [428, 174, 410, 67, 198, 0.99],
  ],
  distant: [
    [103, 481, 446, -40, 200, 1.8],
    [200, 175, 726, 63, 270, 2.1],
    [70, 283, 484, -15, 271, 1.75],
    [820, 1100, 380, -70, 155, 1.35],
    [1001, 1310, 640, -55, 341, 2.1],
    [1050, 1607, 626, -105, 305, 1.74],
    [1435, 1670, 785, -43, 330, 2.23],
    [432, 669, 349, -19, 186, 1.3],
  ],
  nearField: [
    [-150, 195, 1120, -45, 460, 5.3],
    [10, 318, 572, -96, 338, 3.7],
    [1240, 1747, 595, -137, 467, 3.1],
    [810, 1497, 290, -87, 263, 2.35],
  ],
};

const point = (p, angle, length) => [p[0] + Math.sin(angle) * length, p[1] + Math.cos(angle) * length];

// A loose panicle in silhouette. The branches break in different directions
// at the joints, with room for the sun to show between the hanging seeds.
function centralGrass(strip, soft) {
  const twig = (a, control, end, width = 0.76, tip = 0.44) =>
    strip(a, control, end, width, tip, 8);
  function cluster([x, y], ...seeds) {
    for (const [dx, dy, width] of seeds) {
      const base = [x + dx * 0.11, y + dy * 0.11];
      const middle = [x + dx * 0.56 - dy * 0.1, y + dy * 0.56 + dx * 0.1];
      strip([x, y], [x + dx * 0.06, y + dy * 0.06], base, 0.65, 0.5, 1);
      strip(base, middle, [x + dx, y + dy], width, 0, 8, true);
    }
  }

  if (soft) {
    twig([415, -110], [702, 393], [804, 730], 4, 0.93);
    twig([804, 730], [813, 762], [839, 790]);
    cluster([804, 730], [-20, 5, 3.7], [18, -3, 3], [-5, -13, 2.8], [9, -9, 3.5]);
    cluster([814, 757], [-25, 20, 4.1], [-19, 5, 2.5]);
    twig([804, 730], [815, 698], [832, 665], 0.4, 0.26);
    cluster([832, 665], [24, 9, 5], [-14, 7, 4]);
    return;
  }

  const lower = [745, 414], fork = [808, 496], top = [856, 545], tip = [901, 570];
  strip([445, -110], [567, 175], lower, 4, 1.04, 24);
  twig(lower, [776, 458], fork, 1.04, 0.85);
  twig(fork, [830, 523], top, 0.85, 0.77);
  twig(top, [875, 557], tip);
  twig(tip, [921, 577], [940, 586]);
  cluster(tip, [-9, 20, 2.8], [19, 36, 3.7], [19, 18, 2.9], [20, 3, 3]);
  cluster([929, 582], [21, 15, 3.7], [19, -4, 3]);
  cluster([940, 586], [25, 8, 4.2], [21, -3, 4], [14, -11, 3]);
  twig([887, 562], [901, 553], [917, 549]);
  cluster([917, 549], [19, 1, 3.2], [25, -14, 4.5], [10, -21, 2.6], [-9, -24, 2.1]);

  twig(top, [846, 550], [845, 565]);
  cluster([845, 565], [-18, 3, 3.6], [-8, 21, 3.5], [0, 27, 3.2], [12, 5, 3], [-14, 12, 3.4]);
  cluster(top, [-32, 1, 4], [-23, 10, 3.7], [11, 16, 3], [6, -11, 3.6]);
  twig([831, 521], [863, 522], [896, 510]);
  cluster([849, 521], [-17, -19, 3.4], [2, -23, 4], [10, -14, 3], [-12, 6, 3]);
  cluster([843, 534], [16, 6, 3], [-12, -10, 3]);
  cluster([878, 515], [14, 8, 2.7], [14, -16, 2.7], [20, -2, 3]);
  cluster([896, 510], [21, 8, 3.1], [31, -10, 3.7], [13, -21, 2.6]);

  twig(fork, [798, 520], [787, 534]);
  cluster([787, 534], [-12, -22, 3.3], [-15, 6, 3.1], [-9, 20, 3.4], [0, 24, 3.2], [7, 15, 3], [-7, -11, 4]);
  cluster([792, 525], [-13, 14, 3], [-6, 18, 2.8]);
  cluster(fork, [-22, -3, 3.5], [0, -21, 3.7], [13, -19, 3.1]);
  twig([784, 466], [828, 462], [862, 469]);
  cluster([820, 465], [-5, -15, 2.7], [11, -23, 2.2]);
  cluster([862, 469], [30, 10, 3.2], [23, -6, 2.9], [13, -15, 2.5]);
  twig(lower, [735, 426], [721, 431]);
  cluster([721, 431], [-13, 16, 2.8], [-23, -1, 3.1], [-17, -13, 2.7], [1, -14, 3]);
  twig(lower, [764, 407], [776, 395]);
  cluster([776, 395], [-6, -13, 2.5], [5, -18, 2.8], [16, -14, 2.7]);
}

export function makeGrass(plane) {
  let seed = 61287 + planes.indexOf(plane) * 719;
  const rand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const positions = [],
    motion = [],
    leaves = [],
    visibility = [],
    depth = [],
    indices = [];
  let root, phase, threshold;
  let fadeHeight = 0;
  let mainSprig = false;

  // Resting distance in metres. The diagonal seed head leans through the
  // focus plane. The other stalks curve back and forth at different heights.
  function distanceAt(x, y) {
    if (mainSprig) {
      return 2 + 0.00085 * (y - 515) + 0.00042 * (x - 835);
    }
    const curve = Math.sin(y * 0.026 + (x - root) * 0.012 + phase);
    if (plane === "sharp") return 2.16 + 0.13 * curve;
    if (plane === "middle") return 2.45 + 0.19 * curve;
    return plane === "distant" ? 4.8 : 0.68;
  }

  // Connected strips sampled along quadratic stems. Seeds swell into pointed
  // husks, then taper into awns finer than a pixel.
  function strip(a, control, b, base, tip, steps, spindle = false, pivot = null) {
    const start = positions.length / 3;
    // A fine awn shares the pivot and axis of the seed it grows from.
    const joint = pivot || a;
    const end = pivot ? a : b;
    const leaf = plane === "sharp" && (spindle || pivot);
    const axis = leaf ? Math.atan2(end[0] - joint[0], end[1] - joint[1]) : 0;
    const nx = leaf ? Math.cos(axis) : 0;
    const ny = leaf ? -Math.sin(axis) : 0;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        s = 1 - t;
      const x = s * s * a[0] + 2 * s * t * control[0] + t * t * b[0];
      const y = s * s * a[1] + 2 * s * t * control[1] + t * t * b[1];
      const dx = s * (control[0] - a[0]) + t * (b[0] - control[0]);
      const dy = s * (control[1] - a[1]) + t * (b[1] - control[1]);
      const w =
        (spindle ? base * Math.pow(Math.sin(t * Math.PI), 0.74) * (1.3 - 0.6 * t) : s * base + t * tip) /
        Math.max(0.01, Math.hypot(dx, dy));
      // Tie the fade to each stalk's resting height so it travels with the gust.
      const fade = fadeHeight ? Math.max(0, Math.min(1, (y / fadeHeight - 0.34) / 0.66)) : 0;
      const opacity = 1 - fade * fade * (3 - 2 * fade);
      const distance = distanceAt(x, y);
      for (const side of [-1, 1]) {
        positions.push(x + dy * w * side, y - dx * w * side, side);
        motion.push(root, phase, threshold, spindle ? t : 0);
        leaves.push(joint[0], joint[1], nx, ny);
        visibility.push(opacity);
        depth.push(distance, mainSprig ? 1 : 0);
      }
      if (i) {
        const k = start + i * 2;
        indices.push(k - 2, k - 1, k, k, k - 1, k + 1);
      }
    }
  }

  function seedHead(origin, angle, size) {
    const count = 3 + Math.floor(rand() * 4);
    for (let i = 0; i < count; i++) {
      const sign = i % 2 ? -1 : 1;
      const theta = angle + sign * (0.12 + rand() * 0.58);
      const base = point(origin, angle, i * 3.6 * size);
      if (i)
        strip(
          point(origin, angle, (i - 1) * 3.6 * size),
          point(origin, angle, (i - 0.5) * 3.6 * size),
          base,
          0.5 * size,
          0.38 * size,
          1,
        );
      const length = (9 + rand() * 11) * size;
      const end = point(base, theta, length);
      strip(
        base,
        point(base, theta + sign * 0.21, length * 0.58),
        end,
        (1.1 + rand() * 1.5) * size,
        0,
        5,
        true,
      );
      if (rand() > 0.25)
        strip(
          end,
          point(end, theta, 4 * size),
          point(end, theta - sign * 0.09, (6 + rand() * 12) * size),
          0.38 * size,
          0.06 * size,
          2,
          false,
          base,
        );
    }
  }

  function grow([x, tx, ty, bow, len, size], order) {
    root = x;
    phase = rand() * 6.28;
    threshold = order;
    const start = [x, -110],
      tip = [tx, ty],
      ctrl = [(x + tx) / 2 + bow, (ty - 110) * 0.5];
    const length = Math.hypot(tx - x, ty + 110);
    const angle = Math.atan2(tx - ctrl[0], ty - ctrl[1]);
    strip(start, ctrl, tip, 3.4 * size, 0.62 * size, 26);
    for (let i = 0; i < 10; i++) {
      const t = (i + rand() * 0.7) / 10;
      const f = 1 - ((1 - t) * len) / length;
      const joint = [x + (tx - x) * f + 2 * f * (1 - f) * bow, -110 + (ty + 110) * f];
      const sign = i % 2 ? -1 : 1;
      const theta = angle + sign * (0.37 + rand() * 0.94);
      const reach = len * (0.07 + 0.19 * rand()) * (1 - 0.62 * t);
      const mid = point(joint, theta, reach * 0.6);
      const end = point(mid, theta * 0.48 + angle * 0.52, reach * 0.56);
      strip(joint, mid, end, 0.88 * size, 0.5 * size, 6);
      seedHead(end, theta * 0.58 + angle * 0.42, size * (0.65 + rand() * 0.45));
      if (i < 6) {
        const junction = [(joint[0] + 2 * mid[0] + end[0]) * 0.25, (joint[1] + 2 * mid[1] + end[1]) * 0.25];
        const fork = point(junction, theta + sign * 0.52, reach * 0.45);
        strip(junction, point(junction, theta, reach * 0.2), fork, 0.45 * size, 0.27 * size, 3);
        seedHead(fork, theta + sign * 0.46, size * 0.72);
      }
    }
    seedHead(tip, angle, size * 0.8);
  }
  // Draw fading stems first so their transparent tips cannot erase a
  // crossing stem in the same layer.
  if (plane === "middle") {
    root = 401;
    phase = 4.1;
    threshold = 0.6;
    fadeHeight = 576;
    strip([root, -110], [592, 311], [664, 598], 6.2, 1.5, 32);

    fadeHeight = 0;
  }
  // Two low, out-of-focus blades behind the diagonal seed head.
  if (plane === "distant") {
    root = 595;
    phase = 1.4;
    threshold = 0.7;
    fadeHeight = 415;
    strip([root, -110], [681, 201], [805, 375], 9, 1.2, 20);

    root = 754;
    phase = 3.7;
    threshold = 0.55;
    fadeHeight = 386;
    strip([root, -110], [838, 182], [1014, 333], 11, 1.3, 20);
    fadeHeight = 0;
  }
  const central = plane === "sharp" || plane === "middle";
  const total = stems[plane].length + Number(central);
  if (central) {
    root = plane === "sharp" ? 445 : 415;
    phase = rand() * 6.28;
    threshold = 0.25 / total;
    mainSprig = plane === "sharp";
    centralGrass(strip, plane === "middle");
    mainSprig = false;
    // Resume the original seed sequence for all surrounding plants.
    seed = plane === "sharp" ? 519087641 : 2278455078;
  }
  stems[plane].forEach((spec, i) => grow(spec, (i + Number(central) + 0.25) / total));
  // A second, defocused stalk grazes the light just behind the main stem.
  if (plane === "middle") {
    root = 352;
    phase = 2.3;
    threshold = 0.5;
    strip([root, -110], [553, 249], [879, 529], 4.2, 1.2, 32);
    seedHead([879, 529], 1.03, 1.18);
    seedHead([813, 470], 0.8, 1.25);
    seedHead([762, 421], 2.0, 0.97);
  }
  // Only the soft bank nearest the lens needs fill. Keep the gaps between
  // flowering stems on all other planes clear of individual bare blades.
  const count = plane === "nearField" ? 320 : 0;
  for (let i = 0; i < count; i++) {
    root = rand() * 2000 - 200;
    phase = rand() * 6.28;
    threshold = rand() * 1.5;
    const edge = Math.abs(root / 800 - 1);
    const h =
      (166 + edge * edge * 350 + 57 * Math.sin(0.006 * root) + 40 * Math.cos(0.012 * root)) *
      (0.38 + rand() * 0.74);
    const lean = (rand() - 0.33) * 410;
    strip(
      [root, -92],
      [root + lean * 0.19, h * (0.61 + rand() * 0.52)],
      [root + lean, h],
      11 + rand() * 42,
      0.13,
      10,
    );
  }
  // Overlapping low tufts close the foreground under the reflection. Plant
  // them last so the surrounding grass keeps its original shape and sway.
  if (plane === "nearField") {
    for (const [x, height, lean] of [[606, 174, 128], [744, 137, 84], [872, 194, -64], [934, 167, 120]]) {
      for (let i = 0; i < 20; i++) {
        root = x + (rand() - 0.5) * 135;
        phase = rand() * 6.28;
        threshold = (i + 0.5) / 20;
        const reach = lean + (rand() - 0.5) * 170;
        const h = height * (0.64 + rand() * 0.55);
        strip([root, -92], [root + reach * 0.28, h * 0.8], [root + reach, h], 22 + rand() * 21, 0.2, 10);
      }
    }
    grow([581, 832, 204, -28, 115, 1.8], 0.34);
    grow([762, 1010, 248, -45, 162, 2.1], 0.52);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("motion", new Float32BufferAttribute(motion, 4));
  geometry.setAttribute("leaf", new Float32BufferAttribute(leaves, 4));
  geometry.setAttribute("visibility", new Float32BufferAttribute(visibility, 1));
  geometry.setAttribute("stemDepth", new Float32BufferAttribute(depth, 2));
  geometry.setIndex(indices);
  return geometry;
}

export const stemVertex = `
attribute vec4 motion;
attribute vec4 leaf;
attribute float visibility;
attribute vec2 stemDepth;
varying float vOpacity;
varying vec2 vFocus;
uniform float time, wind, flutter, density, focus, focusShift;
uniform float leafBend, leafTwist;
varying vec3 vStem;

// Sample the same breeze at neighbouring stems. Randomise the events, never
// individual frames, so pausing and changing the playback speed stay smooth.
float windHash(float n) {
  float x = fract((n+31.7)*.1031);
  x *= x+33.33;
  return fract(x*(x+x));
}
float drift(float t) {
  float i = floor(t);
  return mix(windHash(i),windHash(i+1.),smoothstep(0.,1.,fract(t)))*2.-1.;
}

void main() {
  vec2 p = position.xy;
  vec2 root = vec2(motion.x,-110.);
  float phase = motion.y;
  float h = (p.y+110.)/850.;
  float flex = .5+.5*cos(phase);
  float t = time - root.x*.0012 - h*(.18+.26*flex) - .16*sin(phase);

  // Pairs of gusts, a lull, then a more sustained run. The rhythm repeats
  // every 49 seconds, but each pass varies in strength and recovery time.
  const float starts[7] = float[7](0.,5.9,15.1,20.6,28.2,33.9,42.8);
  float beat = mod(t,49.);
  int index = 0;
  for (int i=1; i<7; i++) {
    if (beat >= starts[i]) index = i;
  }
  float eventId = floor(t/49.)*7.+float(index);
  float age = beat-starts[index]-.12-.32*windHash(eventId);
  // Each envelope finishes within even the shortest 5.5 second interval.
  float rise = 1.39+.54*windHash(eventId+14.)+.10*flex;
  float fall = 2.18+.55*windHash(eventId+37.)+.28*flex;
  float push = smoothstep(0.,rise,age)*(1.-smoothstep(rise,rise+fall,age));
  float gust = push*(.62+.42*windHash(eventId+71.));

  // Slow wander between gusts. Small eddies ruffle the tips as the wind
  // picks up, then the stems ease back a little past their resting pose.
  float bend = .018*drift(t*.32+8.) + .009*drift(t*.55+phase*3.);
  bend += gust*(.078+.015*drift(t*1.35+phase*.31));
  bend -= .009*push*sin(3.8*(age-rise)-flex);
  float flutterTime = 1.55*t+phase+3.4*(eventId+smoothstep(0.,rise+fall,age));
  bend += flutter*h*(.0009+.0045*gust)*sin(flutterTime+p.x*.008);
  float a = wind*h*bend*(.72+.46*flex);
  // The breeze also pushes the tips towards the camera. Use the same bend
  // as the silhouette so focus settles with the stalk and stops in still air.
  float travel = clamp(a*h*focusShift*2.05,-.14,.14);
  float metres = max(.4,stemDepth.x-travel);
  vFocus = vec2(clamp((1./metres-1./focus)*5.+.5,0.,1.),stemDepth.y);

  // The whole sprig follows the same gust. Each leaf catches it at a
  // different angle and rolls slightly edge-on around its long axis.
  vec2 normal = leaf.zw;
  if (dot(normal,normal) > .5) {
    float id = windHash(dot(leaf.xy,vec2(.37,.61))+phase);
    float localTime = time*(.76+.48*id)+6.283*id;
    float ripple = drift(localTime*1.8)+.35*drift(localTime*3.1+13.);
    float response = min(wind,1.6)*mix(.46,1.,stemDepth.y);
    float angle = leafBend*response*(.105*gust*normal.x+(.036+.11*gust)*ripple);
    float roll = leafTwist*response*(.15+.44*gust)*sin(localTime*3.2+ripple);
    vec2 offset = p-leaf.xy;
    offset += normal*dot(offset,normal)*(cos(roll)-1.);
    p = leaf.xy+mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*offset;
  }
  p = root+mat2(cos(a),-sin(a),sin(a),cos(a))*(p-root);
  vec2 uv = p/vec2(1600.,900.);
  vStem = vec3(uv,position.z*.5+.5+motion.w*.15);
  vOpacity = visibility;
  gl_Position = motion.z > density ? vec4(2.,2.,0.,1.) : vec4(uv*2.-1.,0.,1.);
}
`;

export const stemFragment = `
varying vec3 vStem;
varying float vOpacity;
varying vec2 vFocus;
uniform vec2 sun;
void main() {
  float rim = exp(-length((vStem.xy-sun)*vec2(1.778,1.))*8.);
  // Pack rim light, signed defocus, main sprig mask and coverage together.
  // The lens resolves these over the same samples, including thin edges.
  gl_FragColor = vec4(.55*rim*pow(vStem.z,4.),vFocus,1.)*vOpacity;
}
`;
