// Birds that come to a still cursor and peck at the square as if it were food,
// then run off when it moves (SquareCursor, loaded the first time they come).
// Each bird lives on its own clock: it walks in, looks about, comes closer, eats
// in short bursts and runs off when it has had enough. Everything it does takes a
// random time, so no two visits are alike.
import { bird, HEIGHT, SCALE, WIDTH } from '@/lib/cursor-bird';

const REACH = 22; // from the middle of the square to a feeding bird's feet
const GROUND = 8; // the birds' feet, below the middle of the square
const ROOM = 64; // what a bird needs beside the square
const PECK = { lean: 82, nod: 10 };
// How far each drawing carries it: as far as its planted foot goes back in the
// walk (5.5) and in the run (8, taken two drawings at a time), so it never slides.
const WALKS = 5.5 * SCALE;
const RUNS = 16 * SCALE;
// The body through half a run, two drawings at a time: how low it is, and its lean.
const BOUNCE = [[0.6, 2], [2.6, 3.6], [0, 2.2], [-2.4, 0.6]];

const easeInOut = (t) => t * t * (3 - 2 * t);

// Brings one or two birds to `spot`. Calls `onPeck(side)` as a beak lands and
// `onDone` when they have all gone by themselves. Returns null with no room
// for any, or a function that scares them off: `scare({ x })`.
export function invite({ layer, spot, onPeck, onDone, random = Math.random }) {
  const between = (low, high) => low + random() * (high - low);
  const chance = (odds) => random() < odds;
  const ground = spot.y + GROUND;
  if (ground < 60 || ground > innerHeight - 4) return null;
  const sides = [-1, 1].filter((side) => spot.x + side * ROOM > 0 && spot.x + side * ROOM < innerWidth);
  if (!sides.length) return null;
  if (sides.length > 1 && chance(0.5)) sides.reverse();
  if (chance(0.2)) sides.length = 1; // usually a pair

  // What a bird does is a list of steps, written as generators. A step takes
  // `ms` and moves it to `x`, `y` (over an `arc`), showing `draw(i)` for its
  // i-th drawing, a new one each `every` ms.
  const hold = (ms, pose) => ({ ms, draw: () => pose });

  // Covers the ground to `x` in whole drawings, each `every` ms and `per` pixels.
  const travel = (me, x, per, every, draw, more) => ({ ms: Math.max(1, Math.round(Math.abs(x - me.x) / per)) * every, x, every, stepped: true, draw, ...more });
  const run = (me, x, every, more) => travel(me, x, RUNS, every, (i) => {
    const [dip, lean] = BOUNCE[i % 4];
    return { step: (i * 2) % 16, dip, lean };
  }, more);
  // Its head bobs as it walks.
  const walk = (me, x, every) => travel(me, x, WALKS, every, (i) => ({ walk: i % 8, dip: i % 4 === 0 ? 1.6 : i % 4 === 2 ? 0 : 0.8, nod: i % 4 < 2 ? 5 : -3 }));

  function* hop(me, x, high = between(4, 8)) {
    yield hold(between(60, 110), { dip: 5, lean: 10 });
    yield { ms: between(130, 180), x, arc: high, draw: () => ({ air: true, lean: 14 }) };
    yield hold(80, { dip: 4, lean: 8 });
    yield hold(50, { dip: 1 });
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

  function* arrive(me) {
    const pace = between(52, 74);
    // Part of the way, perhaps a stop to look, then to a safe distance.
    if (chance(0.5)) {
      yield walk(me, me.x - me.side * between(30, 60), pace);
      yield* lookAbout(me);
    }
    yield walk(me, spot.x + me.side * between(46, 72), pace);
    yield* lookAbout(me);
    // Closer a little at a time, stopping to check, sometimes losing its nerve.
    const seat = spot.x + me.side * REACH;
    let nervous = chance(0.35);
    while (Math.abs(me.x - seat) > 1) {
      const left = seat - me.x;
      const stride = Math.abs(left) < 22 ? left : Math.sign(left) * between(13, 22);
      if (chance(0.5)) yield* hop(me, me.x + stride);
      else yield walk(me, me.x + stride, between(60, 85));
      yield hold(between(60, 420), { nod: chance(0.5) ? 16 : 0 });
      if (nervous && Math.abs(me.x - seat) < 30) {
        nervous = false;
        yield* hop(me, me.x + me.side * between(10, 16));
        yield* lookAbout(me);
      }
    }
  }

  function* eat(me) {
    for (let bursts = Math.floor(between(2, 6)); bursts > 0; bursts -= 1) {
      for (let pecks = Math.floor(between(1, 5)); pecks > 0; pecks -= 1) {
        yield hold(60, { lean: 48, nod: 14 });
        onPeck(me.side);
        yield hold(between(70, 120), PECK);
        yield hold(between(50, 150), { lean: 56, nod: 16 });
      }
      yield hold(70, { lean: 24, nod: 6 });
      yield* lookAbout(me);
    }
  }

  // Off at a run, fading as it goes. `every` is its pace: fewer ms is faster.
  function* runOff(me, away, every) {
    me.face = away;
    yield run(me, me.x + away * between(170, 320), every, { fade: true });
  }

  function* visit(me) {
    yield* arrive(me);
    yield* eat(me);
    yield hold(between(150, 500), { nod: -6 });
    yield* runOff(me, me.side, between(46, 58));
  }

  function* flee(me, away) {
    // Each one takes a moment to notice, starts, and bolts.
    yield hold(between(0, 170), me.pose);
    yield { ms: 90, arc: 5, draw: () => ({ air: true, nod: -10 }) };
    me.face = away;
    yield hold(50, { dip: 6, lean: 8 });
    yield* runOff(me, away, between(32, 42));
  }

  const birds = sides.map((side, i) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.setAttribute('viewBox', `0 0 ${WIDTH} ${HEIGHT}`);
    el.setAttribute('width', WIDTH);
    el.setAttribute('height', HEIGHT);
    el.style.opacity = 0;
    layer.append(el);
    const me = {
      el, side, face: -side, x: spot.x + side * between(120, 210), y: ground,
      wait: i ? between(500, 2600) : 0, step: null, pose: {}, seen: false, born: 0, gone: false,
    };
    me.life = visit(me);
    return me;
  });

  let frame = 0;
  let before = performance.now();

  const next = (me, now) => {
    const { value, done } = me.life.next();
    if (done) {
      me.gone = true;
      me.el.remove();
      return;
    }
    me.step = { ...value, from: me.x, start: now, drawn: -1 };
  };

  const show = (me, now) => {
    const { ms, x = me.step.from, arc = 0, every = 1e6, stepped, fade, draw, from, start } = me.step;
    const t = Math.min(1, (now - start) / ms);
    // Walking and running, it moves a drawing at a time, like its feet.
    me.x = from + (x - from) * (stepped ? Math.min(1, (Math.floor((now - start) / every) * every) / ms) : easeInOut(t));
    const lift = arc * 4 * t * (1 - t);
    me.el.style.transform = `translate(${me.x - WIDTH / 2}px, ${me.y - lift - HEIGHT}px)`;
    if (!me.seen) {
      me.seen = true;
      me.born = now;
    }
    // It fades in over its first steps, and out over its last.
    me.el.style.opacity = Math.min(1, (now - me.born) / 350, fade ? (1 - t) * 2.5 : 1);
    const i = Math.floor((now - start) / every);
    if (i === me.step.drawn) return;
    me.step.drawn = i;
    me.pose = draw(i);
    me.el.innerHTML = bird({ ...me.pose, flip: me.face < 0 });
  };

  let scared = false;
  const tick = (now) => {
    // After a stall (a hidden tab), carry on from where they were.
    const passed = Math.min(100, Math.max(0, now - before));
    const skipped = Math.max(0, now - before - 100);
    before = now;
    birds.forEach((me) => {
      if (me.gone) return;
      if (me.wait > 0) {
        me.wait -= passed;
        return;
      }
      if (me.step) me.step.start += skipped;
      if (!me.step || now >= me.step.start + me.step.ms) {
        if (me.step) show(me, now);
        next(me, now);
      }
      if (!me.gone) show(me, now);
    });
    if (birds.some((me) => !me.gone)) frame = requestAnimationFrame(tick);
    else if (!scared) onDone();
  };
  frame = requestAnimationFrame(tick);

  const scare = ({ x }) => {
    if (scared) return;
    scared = true;
    birds.forEach((me) => {
      if (me.gone) return;
      me.wait = 0;
      // Away from the pointer, or its own way if the pointer is right there.
      const away = Math.abs(me.x - x) > 12 ? Math.sign(me.x - x) : me.side;
      if (!me.seen) {
        me.gone = true;
        me.el.remove();
        return;
      }
      me.life = flee(me, away);
      me.step = null;
    });
  };
  scare.stop = () => {
    scared = true;
    cancelAnimationFrame(frame);
    birds.forEach(({ el }) => el.remove());
  };
  return scare;
}
