// The ink bird in the middle of the home footer, facing the reader. It is the
// approved front pose from the ink-bird skill, drawn for about 40px tall like
// the cursor bird, so with a heavier line, larger eyes and simpler wings.
// STILL is what the page is served with; MOVES are the small things it does
// when the pointer reaches it, each a list of [drawing, how many ticks it is
// held], starting and ending near STILL.
export const WIDTH = 48;
export const HEIGHT = 48;
export const TICK = 45; // ms

const SCALE = 0.58;
const LINE = 2.8;
const MIDDLE = 72.1;
const GROUND = 79.3;
const NECK = [72, 31];

const OUTLINE = [
  [72.1, 51.4], [65.5, 50.1], [61.2, 46.3], [59.7, 40], [61.3, 33.1], [63.9, 26.2], [65.1, 19.7], [65.7, 13.9], [68, 10],
  [72.1, 8.8], [76.5, 10.2], [78.7, 14.5], [79, 20.8], [80.2, 26.3], [82.8, 33.2], [84.5, 39.9], [83, 46], [78.7, 50],
];
const WINGS = 'M64 24.4C62.4 28.2 57.4 31.8 56.6 37.4C55.9 41.1 57.6 44.1 60.5 45.3C58.9 41.9 60.2 35.5 62.2 30.3Z'
  + 'M80 24.4C81.6 28.3 87.4 32.3 87.6 37.8C87.8 41.3 86.3 44.1 83.6 45.4C85 41.4 83.8 35.6 81.8 30.5Z';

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

// `tilt` tips the head, in degrees; `look` moves the face across it, minus to
// its left on the page; `sway` moves the weight over one leg. `dip` bends the
// knees, `y` lifts it off the ground (minus) and `air` lets the feet hang.
function draw({ tilt = 0, look = 0, sway = 0, dip = 0, y = 0, air = false, blink = false } = {}) {
  const legs = [-1, 1].map((side) => {
    const ankle = [MIDDLE + side * 5.6, GROUND - 0.4];
    const toe = [ankle[0] + side * 5.8, GROUND];
    return [
      [MIDDLE + side * 5.4 + sway, 50.2 + dip],
      [MIDDLE + side * (5.6 + dip * 0.6) + sway * 0.5, 63 + dip * 0.5],
      ankle,
      air ? rotate(toe, ankle, side * 48) : toe,
    ];
  });
  const outline = OUTLINE.map((point) => rotate(point, NECK, tilt * Math.min(1, Math.max(0, (NECK[1] - point[1]) / 13))));
  const [left, right, beak] = [69.1 + look, 74.9 + look, 72 + look * 1.25];
  const eye = (x) => (blink
    ? `<path d="M${round(x - 1.4)} 15.3Q${round(x)} 17.8 ${round(x + 1.4)} 15.3" fill="none" stroke="var(--ink)" stroke-width="1.7"/>`
    : `<circle cx="${round(x)}" cy="15.8" r="1.35" fill="var(--ink)"/>`);
  return `<g transform="translate(${WIDTH / 2} ${round(HEIGHT - 1 + y)}) scale(${SCALE}) translate(${-MIDDLE} ${-GROUND})" stroke-linecap="round" stroke-linejoin="round">`
    + legs.map((leg) => `<path d="M${leg.map(at).join('L')}" fill="none" stroke="var(--ink)" stroke-width="${LINE}"/>`).join('')
    + `<g transform="translate(${round(sway)} ${round(dip)})">`
    + `<path d="${WINGS}" fill="var(--ink)" stroke="var(--ink)"/>`
    + `<path d="${curve(outline)}" fill="var(--canvas)" stroke="var(--ink)" stroke-width="${LINE}"/>`
    + `<g transform="rotate(${tilt} ${NECK.join(' ')})">${eye(left)}${eye(right)}`
    + `<path d="M${round(beak - 1.5)} 18.9H${round(beak + 1.5)}L${round(beak)} 23Z" fill="var(--ink)" stroke="var(--ink)" stroke-width="0.9"/></g>`
    + '</g></g>';
}

const play = (...poses) => poses.map(([ticks, pose]) => [draw(pose), ticks]);

export const STILL = draw();

export const MOVES = [
  // Puzzled by whoever is there: tips its head one way, then the other.
  play(
    [2, { tilt: -5, sway: -0.5 }], [2, { tilt: -11, sway: -1.2 }], [10, { tilt: -15, sway: -1.8 }], [3, { tilt: -15, sway: -1.8, blink: true }],
    [5, { tilt: -15, sway: -1.8 }], [2, { tilt: -8, sway: -0.8 }], [2, { tilt: 2, sway: 0.4 }], [2, { tilt: 11, sway: 1.4 }],
    [11, { tilt: 15, sway: 1.8 }], [2, { tilt: 9, sway: 1 }], [2, { tilt: 3, sway: 0.3 }], [4, {}], [3, { blink: true }],
  ),
  // Looks at the words on either side of it, then back at you.
  play(
    [2, { look: -0.7 }], [10, { look: -1.5, tilt: -3, sway: -0.6 }], [2, { look: -0.7, tilt: -1 }], [2, { look: 0.7, tilt: 1 }],
    [10, { look: 1.5, tilt: 3, sway: 0.6 }], [2, { look: 0.7, tilt: 1 }], [6, {}], [3, { blink: true }], [3, {}], [3, { blink: true }],
  ),
  // Pleased to be noticed: two little hops on the spot.
  play(
    [2, { dip: 2 }], [3, { dip: 5 }], [2, { y: -3.6, air: true }], [2, { y: -6, air: true }], [2, { y: -4, air: true }], [2, { dip: 4 }],
    [2, { dip: 5 }], [2, { y: -3.2, air: true }], [2, { y: -4, air: true }], [2, { y: -3.2, air: true }], [3, { dip: 4 }], [2, { dip: 1.5 }],
    [7, {}], [3, { blink: true }],
  ),
];
