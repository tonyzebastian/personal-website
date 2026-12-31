// What the birds do when they visit a still cursor (cursor-visitors.js plays
// these). A story is a cast of birds, each a generator of steps, on a line with
// the square at 0: they are written for one side and mirrored half the time.
// `often` is how likely it is next to the others, and `room` is what it needs
// to the left and right of the square. Birds in a story share `scene`, where
// one leaves word for another (`until`). Waits are random, so no two are alike.
import { SCALE } from '@/lib/cursor-bird';

export const ROOM = 64; // what a bird needs beside the square
const REACH = 22; // from the middle of the square to a feeding bird's feet
const PECK = { lean: 82, nod: 10 };
// How far each drawing carries it: as far as its planted foot goes back in the
// walk (5.5) and in the run (8, taken two drawings at a time), so it never slides.
const WALKS = 5.5 * SCALE;
const RUNS = 16 * SCALE;
// The body through half a run, two drawings at a time: how low it is, and its lean.
const BOUNCE = [[0.6, 2], [2.6, 3.6], [0, 2.2], [-2.4, 0.6]];

// The things a bird can do. A step takes `ms` and moves it to `x` (over an
// `arc`), showing `draw(i)` for its i-th drawing, a new one each `every` ms.
export function movesWith(random) {
  const between = (low, high) => low + random() * (high - low);
  const chance = (odds) => random() < odds;

  const hold = (ms, pose = {}) => ({ ms, draw: () => pose });
  // Waits for something in the scene. `away` is off the page, not yet seen.
  const until = (ready, pose = {}, away = false) => ({ ms: Infinity, ready, away, draw: () => pose });

  // Covers the ground to `x` in whole drawings, facing the way it goes.
  const travel = (me, x, per, every, draw, more) => {
    me.face = Math.sign(x - me.x) || me.face;
    return { ms: Math.max(1, Math.round(Math.abs(x - me.x) / per)) * every, x, every, stepped: true, draw, ...more };
  };
  const run = (me, x, every, pose, more) => travel(me, x, RUNS, every, (i) => {
    const [dip, lean] = BOUNCE[i % 4];
    return { step: (i * 2) % 16, dip, lean, ...pose };
  }, more);
  // Its head bobs as it walks.
  const walk = (me, x, every, pose, more) => travel(me, x, WALKS, every, (i) => ({
    walk: i % 8, dip: i % 4 === 0 ? 1.6 : i % 4 === 2 ? 0 : 0.8, nod: i % 4 < 2 ? 5 : -3, ...pose,
  }), more);
  // Off and out of sight, fading as it goes.
  const runOff = (me, way, every, pose) => run(me, me.x + way * between(170, 300), every, pose, { fade: true });
  const strollOff = (me, way, every, pose) => walk(me, me.x + way * between(130, 180), every, pose, { fade: true });

  function* hop(me, x, high = between(4, 8), pose) {
    yield hold(between(60, 110), { dip: 5, lean: 10, ...pose });
    yield { ms: between(110, 140) + high * 6, x, arc: high, draw: () => ({ air: true, lean: 14, ...pose }) };
    yield hold(80, { dip: 4, lean: 8, ...pose });
    yield hold(50, { dip: 1, ...pose });
  }
  // Right over the square, landing on its other side and turning back to it.
  function* hopOver(me, pose) {
    me.face = -Math.sign(me.x);
    yield* hop(me, -me.x, 26, pose);
    me.face = -me.face;
  }

  function* lookAbout(me) {
    const facing = me.face;
    for (let n = Math.floor(between(1, 4)); n > 0; n -= 1) {
      if (chance(0.35)) me.face = -me.face;
      yield hold(between(160, 700), { nod: [-8, 0, 14, 22][Math.floor(random() * 4)] });
      if (chance(0.5)) yield hold(110, { blink: true });
    }
    me.face = facing;
  }

  function* peck(me, times, slow = 1) {
    for (let n = Math.round(times); n > 0; n -= 1) {
      yield hold(60 * slow, { lean: 48, nod: 14 });
      me.bite();
      yield hold(between(70, 120) * slow, PECK);
      yield hold(between(50, 150) * slow, { lean: 56, nod: 16 });
    }
    yield hold(70, { lean: 24, nod: 6 });
  }

  function* shakeHead(me, times) {
    const facing = me.face;
    for (let n = 0; n < times; n += 1) {
      me.face = -me.face;
      yield hold(85, { nod: 12, blink: true });
    }
    me.face = facing;
  }

  return { between, chance, hold, until, run, walk, runOff, strollOff, hop, hopOver, lookAbout, peck, shakeHead };
}

// One or (usually) two come up a little at a time, eat in bursts and run off.
function visitors({ between, chance, hold, walk, runOff, hop, lookAbout, peck }, room) {
  function* visit(me) {
    const side = Math.sign(me.x);
    const pace = between(52, 74);
    // Part of the way, perhaps a stop to look, then to a safe distance.
    if (chance(0.5)) {
      yield walk(me, me.x - side * between(30, 60), pace);
      yield* lookAbout(me);
    }
    yield walk(me, side * between(46, 72), pace);
    yield* lookAbout(me);
    // Closer a little at a time, stopping to check, sometimes losing its nerve.
    const seat = side * REACH;
    let nervous = chance(0.35);
    while (Math.abs(me.x - seat) > 1) {
      const left = seat - me.x;
      const stride = Math.abs(left) < 22 ? left : Math.sign(left) * between(13, 22);
      if (chance(0.5)) yield* hop(me, me.x + stride);
      else yield walk(me, me.x + stride, between(60, 85));
      me.face = -side;
      yield hold(between(60, 420), { nod: chance(0.5) ? 16 : 0 });
      if (nervous && Math.abs(me.x - seat) < 30) {
        nervous = false;
        yield* hop(me, me.x + side * between(10, 16));
        yield* lookAbout(me);
      }
    }
    for (let bursts = Math.floor(between(2, 6)); bursts > 0; bursts -= 1) {
      yield* peck(me, between(1, 4));
      yield* lookAbout(me);
    }
    yield hold(between(150, 500), { nod: -6 });
    yield runOff(me, side, between(46, 58));
  }
  const sides = [-1, 1].filter((side) => room[side < 0 ? 0 : 1] >= ROOM);
  if (sides.length > 1 && chance(0.2)) sides.length = 1;
  return sides.map((side, i) => ({ x: side * between(120, 210), wait: i ? between(500, 2600) : 0, life: visit }));
}

// Runs straight past, skids to a stop, looks back and returns for it.
function doubleTake({ between, hold, run, walk, runOff, peck }) {
  return [{ x: -between(170, 210), * life(me) {
    yield run(me, between(58, 72), between(44, 50));
    yield hold(70, { dip: 6, lean: -16 });
    yield hold(90, { dip: 4, lean: -10 });
    yield hold(between(300, 600));
    yield hold(between(200, 400), { nod: -8 });
    me.face = -1;
    yield hold(between(300, 500), { nod: 14 });
    yield hold(110, { blink: true });
    yield hold(between(150, 350), { nod: 18 });
    yield walk(me, REACH, between(58, 68));
    yield hold(between(200, 450), { nod: 18 });
    yield* peck(me, 1);
    yield hold(between(200, 450), { nod: -8 });
    yield hold(110, { blink: true });
    yield* peck(me, between(2, 6));
    yield hold(between(200, 400), { nod: -8 });
    yield runOff(me, 1, between(44, 52));
  } }];
}

// Creeps up low, freezing on the way, then grabs a piece and bolts with it.
function thief({ between, hold, runOff, walk }) {
  const low = { lean: 26, nod: -14 };
  return [{ x: between(135, 165), * life(me) {
    let x = between(98, 110);
    while (x > REACH + 6) {
      yield walk(me, x, between(96, 112), low);
      yield hold(between(240, 950), { ...low, dip: 2 });
      x -= between(16, 30);
    }
    yield walk(me, REACH + 2, 110, low);
    yield hold(between(400, 800), { ...low, dip: 2 });
    // Is anyone looking?
    me.face = 1;
    yield hold(between(250, 450), { nod: 4 });
    yield hold(110, { blink: true });
    me.face = -1;
    yield hold(between(150, 300), low);
    yield hold(50, { lean: 48, nod: 14 });
    me.bite(true);
    yield hold(110, { ...PECK, carry: true });
    yield hold(150, { nod: -6, carry: true });
    yield runOff(me, 1, 34, { carry: true });
  } }];
}

// One is eating when another barges in. It hops over the square, they square
// up, and the newcomer backs down.
function squabble({ between, hold, until, run, walk, runOff, strollOff, hopOver, hop, peck }) {
  const threats = Math.round(between(1, 3));
  return [
    { x: -between(135, 165), * life(me, scene) {
      yield walk(me, -REACH, between(52, 62));
      yield* peck(me, between(2, 4));
      scene.eating = true;
      while (!scene.shove) {
        yield hold(between(120, 320), { nod: 10 });
        if (!scene.shove) yield* peck(me, 1);
      }
      yield* hopOver(me, { nod: -8 });
      scene.clear = true;
      yield hold(300, { nod: -10 });
      for (let i = 0; i < threats; i += 1) {
        yield hold(170, { lean: 26, nod: -22 });
        yield hold(between(180, 300), { lean: 4, nod: -8 });
      }
      yield* hop(me, REACH - 2, 9, { lean: 24, nod: -18 });
      scene.won = true;
      yield hold(between(400, 700), { lean: 10, nod: -10 });
      yield hold(110, { blink: true });
      yield* peck(me, between(2, 6));
      yield hold(between(200, 400), { nod: -8 });
      yield strollOff(me, 1, between(54, 64));
    } },
    { x: -between(180, 210), * life(me, scene) {
      yield until(() => scene.eating, {}, true);
      yield run(me, -REACH - 24, 42);
      scene.shove = true;
      yield hold(120, { lean: 22, dip: 3 });
      yield until(() => scene.clear, { lean: 12, nod: -10 });
      yield walk(me, -REACH, 60);
      yield* peck(me, 1);
      while (!scene.won) {
        yield hold(between(180, 280), { lean: 4, nod: -8 });
        if (!scene.won) yield hold(170, { lean: 24, nod: -22 });
      }
      yield { ms: 150, x: -REACH - 16, arc: 8, draw: () => ({ air: true, lean: -8, nod: -10 }) };
      yield hold(160, { dip: 4 });
      yield runOff(me, -1, 36);
    } },
  ];
}

// Has a taste, hops about, and a second one comes running to share.
function friend({ between, hold, until, run, walk, runOff, strollOff, hop, hopOver, peck }) {
  const turns = Math.round(between(2, 4));
  return [
    { x: between(145, 175), * life(me, scene) {
      yield walk(me, REACH, between(56, 66));
      yield hold(between(200, 400), { nod: 16 });
      yield hold(110, { blink: true });
      yield* peck(me, 2);
      yield hold(260, { nod: -8 });
      for (let n = Math.round(between(2, 4)); n > 0; n -= 1) yield* hop(me, me.x, 11, { lean: -2, nod: -14 });
      scene.called = true;
      yield until(() => scene.here, { nod: -4 });
      yield hold(260);
      for (let i = 0; i < turns; i += 1) {
        yield* peck(me, 1);
        yield hold(300, { nod: 8 });
      }
      yield hold(between(400, 600), { nod: -4 });
      yield strollOff(me, 1, 54);
    } },
    { x: -between(180, 210), * life(me, scene) {
      yield until(() => scene.called, {}, true);
      yield hold(between(250, 600));
      yield run(me, -REACH - 8, 42);
      yield hold(90, { dip: 5, lean: -10 });
      yield walk(me, -REACH, 60);
      scene.here = true;
      yield hold(560, { nod: 14 });
      for (let i = 0; i < turns; i += 1) {
        yield* peck(me, 1);
        yield hold(300, { nod: 8 });
      }
      yield* peck(me, 2);
      yield hold(between(300, 500), { nod: -6 });
      yield* hopOver(me);
      yield runOff(me, 1, 48);
    } },
  ];
}

// A bite, a shake of the head, the same from the other side, and it leaves.
function fussy({ between, hold, walk, strollOff, hopOver, peck, shakeHead }) {
  return [{ x: -between(135, 165), * life(me) {
    yield walk(me, -REACH, between(64, 76));
    yield hold(between(250, 450), { nod: 18 });
    yield hold(110, { blink: true });
    yield* peck(me, 1, 1.4);
    yield hold(between(350, 550), { nod: 6 });
    yield hold(130, { lean: -8, nod: -10 });
    yield* shakeHead(me, 4);
    yield hold(between(300, 600));
    yield* hopOver(me);
    yield hold(between(300, 550), { nod: 18 });
    yield* peck(me, 1, 1.4);
    yield hold(between(400, 650), { nod: 6 });
    yield* shakeHead(me, 6);
    yield hold(350, { nod: -12 });
    yield strollOff(me, 1, between(72, 84), { nod: -12 });
  } }];
}

// Eats its fill, settles down beside the square and dozes, then wakes with a
// start and wanders off.
function nap({ between, hold, walk, strollOff, peck }) {
  return [{ x: between(135, 165), * life(me) {
    yield walk(me, REACH, between(60, 72));
    yield* peck(me, between(3, 5));
    yield hold(between(200, 400), { nod: -6 });
    yield* peck(me, 2, 1.3);
    yield hold(between(300, 600));
    yield walk(me, REACH + 8, 80);
    for (const dip of [3, 7, 11, 14]) yield hold(90, { dip });
    for (let i = 0; i < 2; i += 1) {
      yield hold(between(400, 650), { dip: 14, asleep: true });
      yield hold(between(200, 350), { dip: 14, nod: 6 });
    }
    for (let breaths = Math.round(between(2, 5)); breaths > 0; breaths -= 1) {
      yield hold(650, { dip: 14, nod: 16, asleep: true });
      yield hold(650, { dip: 14.8, nod: 21, asleep: true });
    }
    yield hold(90, { dip: 12, nod: -14 });
    yield hold(between(350, 550), { dip: 12, nod: -8 });
    for (const dip of [7, 3, 0]) yield hold(80, { dip });
    yield hold(between(250, 500));
    yield strollOff(me, 1, between(60, 72));
  } }];
}

export const STORIES = {
  visitors: { often: 3, room: [0, 0], cast: visitors },
  doubleTake: { often: 3, room: [ROOM, 92], cast: doubleTake },
  thief: { often: 3, room: [0, ROOM], cast: thief },
  fussy: { often: 3, room: [ROOM, ROOM], cast: fussy },
  squabble: { often: 1.5, room: [ROOM, ROOM], cast: squabble },
  friend: { often: 1.5, room: [ROOM, ROOM], cast: friend },
  nap: { often: 1, room: [0, 72], cast: nap },
};
