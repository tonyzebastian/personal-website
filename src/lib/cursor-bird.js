// The ink bird that stands on the cursor's label and acts out its word
// (SquareCursor). Drawn for about 40px tall, so its line is heavier than on
// the covers. The poses are the profile and run from the ink-bird skills,
// reduced to their points. Loaded on the first label the pointer rests on.
//
// frames(action) gives the loop as SVG strings, in a box WIDTH x HEIGHT whose
// bottom edge is the top of the label. Each is held for `ms`. A loop can also
// have `letters`: for each frame, which letter of the word it is on, or null. A
// `restless` one never pauses between rounds.
export const WIDTH = 84;
export const HEIGHT = 48;
export const SCALE = 0.58;

const LINE = 2.8;
const EDGE = 10; // the paper round it, half of it each side
const FOOT = [75, 79.6];
const HIP = [73, 50];

const STAND = {
  legs: [
    [[69.3, 52.9], [66.1, 63.3], [68.4, 79.3], [73.7, 79.6]],
    [[76.2, 52.2], [73.2, 63.4], [77.5, 79.4], [83.3, 79.5]],
  ],
  outline: [
    [69.9, 53.3], [64.7, 52.6], [59.1, 50.3], [53.6, 46.7], [50.5, 43.4], [50.7, 42.2], [54.5, 41.4], [58.6, 38.8],
    [63.3, 33.6], [68, 29.9], [72.8, 26.6], [74.4, 21.4], [75.4, 15.5], [77.4, 11.6], [81, 10.4], [84.4, 12.1],
    [86, 15.8], [85.9, 24.7], [86.2, 35.9], [84.8, 43.5], [80.9, 49.1], [76.1, 52.2],
  ],
  beak: [[86, 17.9], [94.5, 18]],
  eye: [81.8, 16.4],
  wing: 'M59 43.3C63.5 40.8 69.5 34.3 74.7 31.1C77.9 29.2 79.2 31.1 77.9 35.3C76.2 41.5 71 45.7 65 46.5C61.3 47 57.4 46.1 58.6 44.2Z',
  neck: { pivot: [80, 28], from: 36, to: 20 },
};

const RUN = {
  outline: [
    [72.9, 57.9], [67.7, 57.5], [62.4, 55.5], [58.5, 52], [55.2, 48], [53.1, 44.1], [53.7, 42.9], [59.3, 42.9],
    [64.9, 39.1], [71.6, 36.2], [77.1, 36.2], [78.2, 34.4], [79.4, 27.9], [82.1, 24.7], [85.8, 24.1], [89, 26.7],
    [89.8, 30.4], [88.6, 38.3], [86.9, 46.2], [84.4, 51.7], [78.9, 55.9],
  ],
  beak: [[89.8, 31], [97, 31]],
  eye: [86, 29.8],
  wing: 'M61.4 46.2C66.1 44.8 72 40.9 76 40.3C79.5 39.7 79.1 42 77 45C73.3 50.2 66.3 52 61.6 50.2C59.1 49.2 59 47.3 61.4 46.2Z',
  neck: { pivot: [84, 36], from: 40, to: 30 },
};

// One foot through a stride: the ankle, then the way the toe points. The other
// foot is half a cycle behind.
const STRIDE = [
  [92, 78.2, -10], [84, 78.9, 0], [76, 78.9, 1], [68, 78.7, 4], [60, 77.2, 18], [52, 73.6, 46], [43, 67.5, 84], [36.5, 61.5, 118],
  [35.5, 57, 140], [39.5, 56, 148], [51, 60, 138], [64, 64, 112], [77, 68, 80], [88, 70.5, 44], [95, 71.5, 10], [97, 73.8, -14],
];

// One foot through a walking step: how far it is ahead of the hip, and off the
// ground. Planted, it goes back 5.5 a drawing. The other foot is half a cycle
// behind.
const PACES = [[11, 0], [5.5, 0], [0, 0], [-5.5, 0], [-11, 0], [-8, 6], [0, 8], [8, 4]];

const round = (n) => +n.toFixed(1);
const at = ([x, y]) => `${round(x)} ${round(y)}`;

function rotate([x, y], [cx, cy], degrees) {
  const r = (degrees * Math.PI) / 180;
  const [dx, dy] = [x - cx, y - cy];
  return [cx + dx * Math.cos(r) - dy * Math.sin(r), cy + dx * Math.sin(r) + dy * Math.cos(r)];
}

// A closed curve through every point.
function curve(points) {
  const n = points.length;
  const parts = points.map((b, i) => {
    const [a, c, d] = [points[(i + n - 1) % n], points[(i + 1) % n], points[(i + 2) % n]];
    return `C${at([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${at([c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6])} ${at(c)}`;
  });
  return `M${at(points[0])}${parts.join('')}Z`;
}

const stroke = (points, width = LINE) => `<path d="M${points.map(at).join('L')}" fill="none" stroke="var(--ink)" stroke-width="${width}"/>`;

// The knee of a leg between a hip and an ankle, bending forward.
function kneeOf(hip, ankle, bone) {
  const [dx, dy] = [ankle[0] - hip[0], ankle[1] - hip[1]];
  const length = Math.hypot(dx, dy);
  const bend = Math.sqrt(Math.max(0, bone * bone - (length * length) / 4));
  return [(hip[0] + ankle[0]) / 2 + (dy / length) * bend, (hip[1] + ankle[1]) / 2 - (dx / length) * bend];
}

function walkLegs(step, dip) {
  return STAND.legs.map(([[x, y]], i) => {
    const [ahead, up] = PACES[(step + i * 4) % PACES.length];
    const hip = [x, y + dip];
    const ankle = [x + ahead, 79.2 - up];
    return [hip, kneeOf(hip, ankle, 14.6), ankle, rotate([ankle[0] + 6, ankle[1]], ankle, up * 4)];
  });
}

function runLeg(step) {
  const [x, y, angle] = STRIDE[step % STRIDE.length];
  const hip = [71 + (x - 71) * 0.1, 50];
  return [hip, kneeOf(hip, [x, y], 18), [x, y], rotate([x + 8, y], [x, y], angle)];
}

// The standing legs bent by `dip` (how far the hips drop, feet planted), or
// with the toes hanging when it is `air`borne.
function standLegs(dip, air) {
  return STAND.legs.map(([hip, knee, ankle, toe]) => [
    [hip[0], hip[1] + dip],
    [knee[0] + dip * 0.7, knee[1] + dip * 0.55],
    ankle,
    air ? rotate(toe, ankle, 48) : toe,
  ]);
}

// `x` is where it stands, `nod` tips the head down and `lean` the
// whole body from the hips, in degrees; `step` runs. `y` lifts it (minus) or
// sinks it behind the label, and `flip` faces it left. `walk` is a drawing of
// the walk, as `step` is of the run. `carry` puts a green piece in its beak, and
// `asleep` closes its eye in a small curve, clear of the beak.
// A paper edge under the ink keeps it readable over text and pictures.
export function bird({ x = WIDTH / 2, scale = SCALE, nod = 0, lean = 0, blink = false, step = null, y = 0, flip = false, dip = 0, air = false, walk = null, carry = false, asleep = false }) {
  const pose = step === null ? STAND : RUN;
  const legs = walk !== null ? walkLegs(walk, dip) : step === null ? standLegs(dip, air) : [runLeg(step + 8), runLeg(step)];
  const { pivot, from, to } = pose.neck;
  const bend = (point) => rotate(point, pivot, nod * Math.min(1, Math.max(0, (from - point[1]) / (from - to))));
  const turn = (point) => {
    const [px, py] = rotate(bend(point), HIP, lean);
    return [px, py + dip];
  };
  const outline = curve(pose.outline.map(turn));
  const beak = pose.beak.map(turn);
  const eye = turn(pose.eye);
  // Bent over, the gap between its legs and head is papered in as well, or
  // scraps of the page show through it.
  const gap = lean > 45 ? `M${[HIP, legs[1][3], beak[1]].map(at).join('L')}Z` : '';
  const edge = [...legs, beak].map((points) => `M${points.map(at).join('L')}`).join('') + outline;
  return `<g transform="translate(${round(x)} ${round(HEIGHT + y)}) scale(${flip ? -scale : scale} ${scale}) translate(${-FOOT[0]} ${-FOOT[1]})" stroke-linecap="round" stroke-linejoin="round">`
    + (gap && `<path d="${gap}" fill="var(--canvas)"/>`)
    + `<path d="${edge}" fill="none" stroke="var(--canvas)" stroke-width="${LINE + EDGE}"/>`
    + legs.map((leg) => stroke(leg)).join('')
    + `<path d="${outline}" fill="var(--canvas)" stroke="var(--ink)" stroke-width="${LINE}"/>`
    + `<path d="${pose.wing}" fill="var(--ink)" transform="translate(0 ${round(dip)}) rotate(${round(lean)} ${HIP.join(' ')})"/>`
    + stroke(beak, LINE * 1.05)
    + (carry ? `<rect x="${round(beak[1][0] - 3)}" y="${round(beak[1][1] - 4)}" width="8" height="8" fill="var(--color-green-700)"/>` : '')
    + (asleep ? `<path d="M${at(turn([77.8, 14.8]))}Q${at(turn([79.9, 18]))} ${at(turn([82, 14.8]))}" fill="none" stroke="var(--ink)" stroke-width="1.9"/>` : blink
      ? stroke([[eye[0] - 1.9, eye[1]], [eye[0] + 1.9, eye[1]]], 2.2)
      : `<ellipse cx="${round(eye[0])}" cy="${round(eye[1])}" rx="1.7" ry="2.4" fill="var(--ink)"/>`)
    + '</g>';
}

const MID = WIDTH / 2;
const ease = (t) => t * t * (3 - 2 * t);
const loop = (length, draw) => Array.from({ length }, (_, i) => draw(i));

// Where it stands to put its beak on each letter of "Read", from the middle of
// the label, and how it bends there (the first is close to its feet, so that it
// doesn't stand off the label's end).
const SPOTS = [
  { x: -16.5, lean: 99, nod: 48 },
  { x: -11.5, lean: 94, nod: 40 },
  { x: -5.2, lean: 94, nod: 40 },
  { x: 1.4, lean: 94, nod: 40 },
];

// Hops along the label putting its beak to each letter, looks up pleased, then
// turns round and hops back to the start.
function reading() {
  const poses = [];
  const add = (letter, ...frames) => frames.forEach((pose) => poses.push({ letter, ...pose }));
  // From one spot to the next: a crouch, up and over, and a soft landing.
  const hop = (from, to, high, bend, flip = false) => add(null,
    { x: from, dip: 5, ...bend, flip },
    { x: from + (to - from) * 0.3, y: -high * 0.8, air: true, ...bend, flip },
    { x: from + (to - from) * 0.7, y: -high, air: true, ...bend, flip },
    { x: to, dip: 4, ...bend, flip });

  add(null, { x: SPOTS[0].x }, { x: SPOTS[0].x }, { x: SPOTS[0].x, dip: 1, lean: 14, nod: 10 });
  SPOTS.forEach(({ x, lean, nod }, i) => {
    add(null, { x, dip: 1, lean: lean * 0.62, nod: nod * 0.6 });
    // Beak on the letter, a small nod while it takes it in.
    add(i, { x, lean, nod }, { x, lean, nod }, { x, lean: lean - 7, nod }, { x, lean: lean - 7, nod }, { x, lean, nod }, { x, lean, nod });
    add(null, { x, lean: lean * 0.55, nod: nod * 0.5 });
    if (i < SPOTS.length - 1) hop(x, SPOTS[i + 1].x, 4, { lean: 30, nod: 14 });
  });

  const { x: end } = SPOTS[3];
  const start = SPOTS[0].x;
  add(null, { x: end, lean: 14, nod: 6 }, { x: end, lean: -5, nod: -8 });
  add(null, { x: end, lean: -5, nod: -10 }, { x: end, lean: -5, nod: -10 }, { x: end, dip: 5 }, { x: end, y: -5, air: true, nod: -8 },
    { x: end, y: -3, air: true, nod: -8 }, { x: end, dip: 5 }, { x: end, dip: 1 }, { x: end }, { x: end }, { x: end, blink: true }, { x: end, blink: true }, { x: end }, { x: end });
  add(null, { x: end, flip: true, dip: 3 }, { x: end, flip: true }, { x: end, flip: true });
  const step = (start - end) / 3;
  [0, 1, 2].forEach((n) => hop(end + step * n, end + step * (n + 1), 5, { lean: 8 }, true));
  add(null, { x: start, flip: true }, { x: start, flip: true }, { x: start, dip: 3 }, { x: start }, { x: start }, { x: start, blink: true }, { x: start, blink: true });

  return {
    ms: 90,
    letters: poses.map(({ letter }) => letter),
    frames: () => poses.map(({ x, letter, ...pose }) => bird({ x: MID + x, scale: 0.56, ...pose })),
  };
}

const ACTIONS = {
  // Reads the word on the label a letter at a time.
  read: reading(),
  // Two pecks at the label, then a look at what happened.
  open: { ms: 105, frames: () => loop(22, (i) => {
    const [nod, lean] = [[0, 0], [-6, -4], [20, 40], [18, 90], [28, 56], [18, 90], [20, 40], [0, 6]][i] ?? [0, 0];
    return bird({ x: MID - 12, nod, lean, blink: i === 15 });
  }) },
  visit: { ms: 55, restless: true, frames: () => loop(STRIDE.length, (step) => bird({ step })) },
  // One bird wiggles and splits in two. They turn to face each other, nod one
  // after the other, and slide back into one.
  copy: { ms: 105, frames: () => loop(44, (i) => {
    const scale = 0.54;
    if (i < 5 || i >= 36) return bird({ x: MID + ([0, 0, -1.5, 1.5, 0][i] ?? 0), scale, nod: i === 4 ? 10 : 0, blink: i === 40 });
    const apart = 15 * (i < 9 ? ease((i - 4) / 5) : i < 32 ? 1 : ease((36 - i) / 4));
    const y = -([2, 4, 3, 1][i - 5] ?? 0);
    return bird({ x: MID + apart, scale, y, flip: i >= 11 && i < 32, nod: i >= 19 && i < 23 ? 18 : 0, blink: i === 27 })
      + bird({ x: MID - apart, scale, y, nod: i >= 16 && i < 20 ? 18 : 0, blink: i === 25 });
  }) },
  // Leans in for a look, then straightens up.
  look: { ms: 105, frames: () => loop(26, (i) => bird({ x: MID - 4, nod: [0, 0, 0, 8, 16, 20, 20, 20, 20, 20, 12, 4][i] ?? 0, blink: i === 7 || i === 19 })) },
};

const WORDS = { Read: 'read', Open: 'open', 'Visit ↗': 'visit', Copy: 'copy' };
const drawn = {};

// The loop for a label's word. Words without an action of their own get `look`.
export function loopFor(word) {
  const name = WORDS[word] ?? 'look';
  drawn[name] ??= { ...ACTIONS[name], frames: ACTIONS[name].frames() };
  return drawn[name];
}
